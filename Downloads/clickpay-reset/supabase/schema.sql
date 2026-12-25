-- Run once in Supabase: SQL Editor > New query > paste > Run.
create table public.profiles (id uuid primary key references auth.users on delete cascade, email text, is_admin boolean not null default false);
create table public.settings (id int primary key default 1 check (id = 1), payments_enabled boolean not null default false);
insert into public.settings default values;
create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references public.profiles,
  name text not null check (char_length(name) between 2 and 60),
  url text not null check (url ~ '^https://[^[:space:]]+$' and char_length(url) <= 500),
  daily_budget_cents int not null check (daily_budget_cents between 10 and 100000),
  status text not null default 'pending' check (status in ('pending','active','paused','rejected')),
  created_at timestamptz not null default now());
create table public.links (
  id uuid primary key default gen_random_uuid(),
  campaign uuid not null references public.campaigns,
  publisher uuid not null default auth.uid() references public.profiles,
  unique (campaign, publisher));
create table public.clicks (
  id bigint generated always as identity primary key,
  link uuid not null references public.links,
  campaign uuid not null references public.campaigns,
  visitor text not null, billed boolean not null, reason text,
  created_at timestamptz not null default now());
create index on public.clicks (campaign, visitor, created_at);
create table public.requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles,
  kind text not null check (kind in ('deposit','withdraw')),
  amount_cents int not null check (amount_cents between 50 and 1000000),
  details text not null check (char_length(details) between 3 and 200),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  flagged boolean not null default false,
  flag_reason text,
  created_at timestamptz not null default now());
-- the same Airtm transaction can never be credited twice
create unique index one_deposit_ref on public.requests (lower(details)) where kind = 'deposit' and status <> 'rejected';
create table public.ledger (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles,
  cents int not null, kind text not null,
  created_at timestamptz not null default now());

create table public.publisher_ip_links (
  id uuid primary key default gen_random_uuid(),
  publisher uuid not null references public.profiles,
  ip_hash text not null,
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  click_count int not null default 1,
  unique (publisher, ip_hash)
);

alter table public.publisher_ip_links enable row level security;

create policy pil_admin_read on public.publisher_ip_links for select
  to authenticated using (is_admin());

create function public.new_profile() returns trigger language plpgsql security definer set search_path = public as $$
begin insert into profiles (id, email) values (new.id, new.email); return new; end $$;
create trigger on_signup after insert on auth.users for each row execute function public.new_profile();

create function public.is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select coalesce((select is_admin from profiles where id = auth.uid()), false) $$;
create function public.my_balance() returns bigint language sql stable security definer set search_path = public as
$$ select coalesce(sum(cents), 0) from ledger where user_id = auth.uid() $$;

create function public.request_money(p_kind text, p_cents int, p_details text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Please sign in'; end if;
  if not (select payments_enabled from settings) then raise exception 'Payments are not open yet'; end if;
  if p_kind = 'deposit' and p_cents < 50 then raise exception 'Minimum deposit is $0.50'; end if;
  perform 1 from profiles where id = auth.uid() for update;
  if p_kind = 'withdraw' then
    if p_cents < 500 then raise exception 'Minimum withdrawal is $5'; end if;
    if my_balance() < p_cents then raise exception 'Not enough balance'; end if;
    insert into ledger (user_id, cents, kind) values (auth.uid(), -p_cents, 'withdraw hold');
  end if;
  insert into requests (user_id, kind, amount_cents, details) values (auth.uid(), p_kind, p_cents, trim(p_details));
end $$;

create function public.decide_request(p_id uuid, p_approve boolean) returns void
language plpgsql security definer set search_path = public as $$
declare r requests;
begin
  if not is_admin() then raise exception 'Admins only'; end if;
  select * into r from requests where id = p_id and status = 'pending' for update;
  if not found then raise exception 'Already decided'; end if;
  update requests set status = case when p_approve then 'approved' else 'rejected' end where id = p_id;
  if r.kind = 'deposit' and p_approve then insert into ledger (user_id, cents, kind) values (r.user_id, r.amount_cents, 'deposit'); end if;
  if r.kind = 'withdraw' and not p_approve then insert into ledger (user_id, cents, kind) values (r.user_id, r.amount_cents, 'withdraw refund'); end if;
end $$;

create function public.set_campaign_status(p_id uuid, p_status text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if is_admin() then update campaigns set status = p_status where id = p_id;
  elsif p_status in ('active','paused') then
    -- owners may only pause or resume something an admin already approved
    update campaigns set status = p_status where id = p_id and owner = auth.uid() and status in ('active','paused');
  else raise exception 'Not allowed'; end if;
end $$;

-- Test money, only while real payments are off.
create function public.add_test_credit() returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Admins only'; end if;
  if (select payments_enabled from settings) then raise exception 'Payments are live'; end if;
  insert into ledger (user_id, cents, kind) values (auth.uid(), 1000, 'test credit');
end $$;

-- Called only by the website server. Returns the destination, or null if the link is off.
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
  if exists (select 1 from publisher_ip_links where publisher = l.publisher and ip_hash = p_visitor) then
    why := 'publisher IP';
  elsif l.publisher = c.owner then
    why := 'own link';
  elsif p_user_id is not null and l.publisher = p_user_id then
    why := 'own link';
  elsif exists (select 1 from clicks where campaign = c.id and visitor = p_visitor and billed and created_at > now() - interval '24 hours') then
    why := 'repeat visitor';
  elsif (select count(*) from clicks where link = p_link and billed and created_at >= date_trunc('day', now())) >= 100 then
    why := 'link daily limit';
  elsif (select count(*) * 10 from clicks where campaign = c.id and billed and created_at >= date_trunc('day', now())) + 10 > c.daily_budget_cents then
    why := 'daily budget reached';
  elsif (select coalesce(sum(cents),0) from ledger where user_id = c.owner) < 10 then
    why := 'no balance';
  end if;

  insert into clicks (link, campaign, visitor, billed, reason) values (p_link, c.id, p_visitor, why is null, why);

  if why is null then
    insert into ledger (user_id, cents, kind) values (c.owner, -10, 'click charge'), (l.publisher, 7, 'click earning');
  end if;

  -- Remember this hashed IP for this publisher ONLY when a signed-in publisher clicks their own link.
  -- Ordinary visitors are never stored here.
  if p_user_id is not null and l.publisher = p_user_id then
    insert into publisher_ip_links (publisher, ip_hash) values (l.publisher, p_visitor)
    on conflict (publisher, ip_hash) do update set last_seen = now(), click_count = publisher_ip_links.click_count + 1;
  end if;

  return c.url;
end $$;

alter table public.profiles enable row level security;
alter table public.settings enable row level security;
alter table public.campaigns enable row level security;
alter table public.links enable row level security;
alter table public.clicks enable row level security;
alter table public.requests enable row level security;
alter table public.ledger enable row level security;

create function public.record_publisher_ip(p_ip_hash text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Please sign in'; end if;
  insert into public.publisher_ip_links (publisher, ip_hash) values (auth.uid(), p_ip_hash)
  on conflict (publisher, ip_hash) do update set last_seen = now(), click_count = public.publisher_ip_links.click_count + 1;
end $$;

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

create policy p_read on public.profiles for select to authenticated using (id = auth.uid() or is_admin());
create policy s_read on public.settings for select to anon, authenticated using (true);
create policy c_read on public.campaigns for select to authenticated using (status = 'active' or owner = auth.uid() or is_admin());
create policy c_add on public.campaigns for insert to authenticated with check (owner = auth.uid() and status = 'pending');
create policy l_read on public.links for select to authenticated using (publisher = auth.uid() or is_admin());
create policy l_add on public.links for insert to authenticated with check (publisher = auth.uid() and exists (select 1 from public.campaigns where id = campaign and status = 'active'));
create policy k_read on public.clicks for select to authenticated using (is_admin() or exists (select 1 from public.links where id = link and publisher = auth.uid()) or exists (select 1 from public.campaigns where id = campaign and owner = auth.uid()));
create policy r_read on public.requests for select to authenticated using (user_id = auth.uid() or is_admin());
create policy g_read on public.ledger for select to authenticated using (user_id = auth.uid() or is_admin());

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.is_admin(), public.my_balance(), public.request_money(text,int,text), public.decide_request(uuid,boolean), public.set_campaign_status(uuid,text), public.add_test_credit(), public.record_publisher_ip(text), public.evaluate_suspicious_clicks() to authenticated;
grant execute on function public.record_click(uuid,text,uuid) to service_role;
