import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { decide, setStatus, testCredit } from "../actions";

export default async function Admin({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const db = await createClient();
  if (!(await db.rpc("is_admin")).data) redirect("/dashboard");

  // Run the suspicious-click evaluation before showing withdrawal requests.
  try { await db.rpc("evaluate_suspicious_clicks"); } catch { /* non-fatal: flags are best-effort */ }

  const [{ msg }, campaigns, requests] = await Promise.all([
    searchParams,
    db.from("campaigns").select("*, profiles(email)").order("created_at", { ascending: false }),
    db.from("requests").select("*, profiles(email)").eq("status", "pending").order("created_at"),
  ]);
  return (<>
    <h1>Admin</h1>
    {msg && <p className="msg">{msg}</p>}
    <form action={testCredit}><button>Give me $10 test credit</button></form>
    <section><h2>Money requests</h2><p>Check Airtm yourself before approving. For a withdrawal, send the money first.</p>
      {requests.data?.length === 0 && <p>Nothing waiting.</p>}
      {requests.data?.map((r) => (<div className="row" key={r.id}>{r.profiles?.email}: {r.kind} ${(r.amount_cents / 100).toFixed(2)}<br />{r.details}<br />
        {r.flagged ? (<><span className="flag">FLAGGED: {r.flag_reason}</span><br /></>) : null}
        {["1", "0"].map((ok) => (<form action={decide} key={ok}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="ok" value={ok} /><button>{ok === "1" ? "Approve" : "Reject"}</button></form>))}
      </div>))}
    </section>
    <section><h2>Campaigns</h2><p>Open each address and check it is safe before approving.</p>
      {campaigns.data?.map((c) => (<div className="row" key={c.id}><b>{c.name}</b> ({c.status}) by {c.profiles?.email}<br />{c.url}<br />
        {["active", "rejected"].map((s) => (<form action={setStatus} key={s}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="status" value={s} /><input type="hidden" name="back" value="/admin" /><button>{s === "active" ? "Approve" : "Reject"}</button></form>))}
      </div>))}
    </section>
  </>);
}
