import { createHmac } from "node:crypto";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { addCampaign, getLink, requestMoney, setStatus, signOut, updateCampaign } from "../actions";

const usd = (c: number) => `$${(c / 100).toFixed(2)}`;

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");

  // Record the publisher's hashed IP server-side when they visit the dashboard.
  const h = await headers();
  const ip = h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const ip_hash = createHmac("sha256", process.env.SUPABASE_SECRET_KEY!).update(ip).digest("hex");
  try { await db.rpc("record_publisher_ip", { p_ip_hash: ip_hash }); } catch { /* non-fatal: IP recording is best-effort */ }

  const [{ msg }, balance, settings, admin, campaigns, links, clicks, requests] = await Promise.all([
    searchParams, db.rpc("my_balance"), db.from("settings").select("payments_enabled").single(), db.rpc("is_admin"),
    db.from("campaigns").select("*").order("created_at", { ascending: false }),
    db.from("links").select("id, campaign").eq("publisher", user.id),
    db.from("clicks").select("link").eq("billed", true),
    db.from("requests").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(20),
  ]);
  const origin = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  const all = campaigns.data ?? [];
  const mine = all.filter((c) => c.owner === user.id);
  const open = all.filter((c) => c.status === "active" && c.owner !== user.id);
  const airtm = process.env.NEXT_PUBLIC_AIRTM_LINK;

  return (<>
    <h1>Balance: {usd(balance.data ?? 0)}</h1>
    {msg && <p className="msg">{msg}</p>}
    <p>{user.email} {admin.data && <Link href="/admin">Admin</Link>}</p>

    <section><h2>My campaigns</h2>
      <form action={addCampaign}>
        <label>Name<input name="name" required minLength={2} maxLength={60} /></label>
        <label>Website address<input name="url" type="url" required placeholder="https://" /></label>
        <label>Daily budget (USD)<input name="budget" type="number" min="0.10" max="1000" step="0.10" required /></label>
        <button>Create campaign</button>
      </form>
      {mine.map((c) => (<div className="row" key={c.id}><b>{c.name}</b> ({c.status}), {usd(c.daily_budget_cents)} a day<br />{c.url}<br />
        <form action={updateCampaign} style={{marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6}}>
          <input type="hidden" name="id" value={c.id} />
          <label style={{fontSize: 12}}>Name <input name="name" defaultValue={c.name} required minLength={2} maxLength={60} /></label>
          <label style={{fontSize: 12}}>URL <input name="url" type="url" defaultValue={c.url} required /></label>
          <label style={{fontSize: 12}}>Daily Budget ($) <input name="budget" type="number" defaultValue={(c.daily_budget_cents / 100).toFixed(2)} min="0.10" max="1000" step="0.10" required /></label>
          <button style={{width: 'auto', padding: '4px 12px', fontSize: 12}}>Update Campaign</button>
        </form>
        {(c.status === "active" || c.status === "paused") && <form action={setStatus} style={{marginTop: 8}}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="status" value={c.status === "active" ? "paused" : "active"} /><button>{c.status === "active" ? "Pause" : "Resume"}</button></form>}
      </div>))}
    </section>

    <section><h2>Earn with links</h2>
      {open.length === 0 && <p>No campaigns are open yet.</p>}
      {open.map((c) => { const l = links.data?.find((x) => x.campaign === c.id); const clickCount = l ? (clicks.data?.filter(x => x.link === l.id).length ?? 0) : 0; return (<div className="row" key={c.id}><b>{c.name}</b><br />
        {l ? <>{origin}/c/{l.id}<br />Approved clicks: {clickCount}</> : <form action={getLink}><input type="hidden" name="campaign" value={c.id} /><button>Get my link</button></form>}
      </div>); })}
    </section>

    <section><h2>Money</h2>
      {!settings.data?.payments_enabled ? <p className="msg">Payments are off while we test. Please don&apos;t send money.</p> : (<>
        <p>Deposits and withdrawals are checked by hand. {airtm && <a href={airtm} target="_blank" rel="noopener noreferrer">Open Airtm payment link</a>}</p>
        <form action={requestMoney}>
          <label>Type<select name="kind"><option value="deposit">I sent a deposit (minimum $0.50)</option><option value="withdraw">Withdraw (minimum $5)</option></select></label>
          <label>Amount (USD)<input name="amount" type="number" min="0.5" step="0.01" required /></label>
          <label>Airtm transaction ID (deposit) or your Airtm email (withdrawal)<input name="details" required minLength={3} maxLength={200} /></label>
          <button>Send request</button>
        </form>
      </>)}
      {requests.data?.map((r) => (<div className="row" key={r.id}>{r.kind} {usd(r.amount_cents)}: {r.status}</div>))}
    </section>
    <form action={signOut}><button>Sign out</button></form>
  </>);
}
