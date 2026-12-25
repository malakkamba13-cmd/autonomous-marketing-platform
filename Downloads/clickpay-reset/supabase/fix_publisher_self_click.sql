-- ClickPay: block publisher self-clicks by remembered IP (signed-out) and user_id (signed-in)
-- Run once in Supabase: SQL Editor > New query > paste > Run.
-- DO NOT deploy the new app code until this SQL has been run.

begin;

-- 1. Drop the old 2-argument record_click function
drop function if exists public.record_click(uuid,text);

-- 2. New table: remember IPs that belong to publishers (signed-in publisher interactions only)
create table public.publisher_ip_links (
  id uuid primary key default gen_random_uuid(),
  publisher uuid not null references public.profiles,
  ip_hash text not null,
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  click_count int not null default 1,
  unique (publisher, ip_hash)
);

-- 3. Admin-only flags on withdrawal requests for suspicious click patterns
alter table public.requests add column if not exists flagged boolean not null default false;
alter table public.requests add column if not exists flag_reason text;

-- 4. New record_click: 3 arguments (p_link, p_visitor hashed IP, p_user_id optional)
drop function if exists public.record_click(uuid,text,uuid);
create function public.record_click(p_link uuid, p_visitor text, p_user_id uuid default null) returns text
language plpgsql security definer set search_path = public as $$
declare l links; c campaigns; why text;
begin
  select * into l from links where id = p_link;
  if not found then return null; end if;
  select * into c from campaigns where id = l.campaign for update;
  if c.status <> 'active' then return null; end if;
  perform 1 from profiles where id = c.owner for update;

  -- Block clicks from IPs previously associated with this publisher (catches signed-out self-clicks)
  if exists (select 1 from public.publisher_ip_links where publisher = l.publisher and ip_hash = p_visitor) then
    why := 'publisher IP';
  elsif l.publisher = c.owner then
    why := 'own link';
  elsif p_user_id is not null and l.publisher = p_user_id then
    why := 'own link';
  elsif exists (select 1 from public.clicks where campaign = c.id and visitor = p_visitor and billed and created_at > now() - interval '24 hours') then
    why := 'repeat visitor';
  elsif (select count(*) from public.clicks where link = p_link and billed and created_at >= date_trunc('day', now())) >= 100 then
    why := 'link daily limit';
  elsif (select count(*) * 10 from public.clicks where campaign = c.id and billed and created_at >= date_trunc('day', now())) + 10 > c.daily_budget_cents then
    why := 'daily budget reached';
  elsif (select coalesce(sum(cents),0) from public.ledger where user_id = c.owner) < 10 then
    why := 'no balance';
  end if;

  insert into public.clicks (link, campaign, visitor, billed, reason) values (p_link, c.id, p_visitor, why is null, why);

  if why is null then
    insert into public.ledger (user_id, cents, kind) values (c.owner, -10, 'click charge'), (l.publisher, 7, 'click earning');
  end if;

  -- Remember this hashed IP for this publisher ONLY when a signed-in publisher clicks their own link.
  -- Ordinary visitors are never stored here.
  if p_user_id is not null and l.publisher = p_user_id then
    insert into public.publisher_ip_links (publisher, ip_hash) values (l.publisher, p_visitor)
    on conflict (publisher, ip_hash) do update set last_seen = now(), click_count = public.publisher_ip_links.click_count + 1;
  end if;

  return c.url;
end $$;

-- 5. Enable RLS on the new table
alter table public.publisher_ip_links enable row level security;

-- 6. RLS: admins only can read publisher_ip_links; no insert policy for anyone (server-only writes via record_publisher_ip RPC)
drop policy if exists pil_admin_read on public.publisher_ip_links;
create policy pil_admin_read on public.publisher_ip_links for select
  to authenticated using (is_admin());

-- Remove the old admin-flags update policy (replaced by evaluate_suspicious_clicks + admin page)
drop policy if exists r_admin_flags on public.requests;

-- 7. Function for the server to record a publisher's hashed IP on dashboard visit or link creation
drop function if exists public.record_publisher_ip(text);
create function public.record_publisher_ip(p_ip_hash text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Please sign in'; end if;
  insert into public.publisher_ip_links (publisher, ip_hash) values (auth.uid(), p_ip_hash)
  on conflict (publisher, ip_hash) do update set last_seen = now(), click_count = public.publisher_ip_links.click_count + 1;
end $$;

-- 8. Function to evaluate suspicious click patterns (admin-only, security definer)
drop function if exists public.evaluate_suspicious_clicks();
create function public.evaluate_suspicious_clicks() returns void
language plpgsql security definer set search_path = public as $$
declare
  burst_threshold int := 20;  -- change this threshold as needed
begin
  if not is_admin() then raise exception 'Admins only'; end if;

  -- Signal 1: Burst of click attempts (billed OR blocked) across all the publisher's links within 1 hour.
  -- Detectable from clicks.visitor and clicks.reason without storing raw IPs.
  update public.requests r
  set flagged = true, flag_reason = 'Burst of click attempts across links within 1 hour'
  where r.kind = 'withdraw'
    and r.status = 'pending'
    and not r.flagged
    and exists (
      select 1 from public.clicks c
      join public.links l on l.id = c.link
      where l.publisher = r.user_id
        and c.created_at > now() - interval '1 hour'
      having count(*) > burst_threshold
    );

  -- Signal 2: Many blocked self-click attempts — clicks blocked as 'own link' or 'publisher IP'.
  -- Detectable from clicks.reason without storing raw IPs.
  update public.requests r
  set flagged = true, flag_reason = 'Many blocked self-click attempts'
  where r.kind = 'withdraw'
    and r.status = 'pending'
    and not r.flagged
    and exists (
      select 1 from public.clicks c
      join public.links l on l.id = c.link
      where l.publisher = r.user_id
        and c.reason in ('own link', 'publisher IP')
      group by c.link
      having count(*) > 5
    );

  -- Signal 3: Many visitors from the same IP range CANNOT be detected here.
  -- publisher_ip_links stores only SHA256 hashes of IPs, not raw IPs or IP prefixes.
  -- Hashes cannot be compared for IP-range similarity (e.g. /24 subnet).
  -- Detecting this would require storing raw IPs or IP prefixes, which we deliberately do not do.
  -- We do NOT flag on visitor count alone (distinct visitor count), per requirement.
end $$;

-- 9. Revoke execute from public, anon, authenticated; grant to service_role only
revoke execute on function public.record_click(uuid,text,uuid) from public, anon, authenticated;
grant execute on function public.record_click(uuid,text,uuid) to service_role;

revoke execute on function public.evaluate_suspicious_clicks() from public, anon;
grant execute on function public.evaluate_suspicious_clicks() to authenticated;

revoke execute on function public.record_publisher_ip(text) from public, anon, authenticated;
grant execute on function public.record_publisher_ip(text) to authenticated;

commit;
