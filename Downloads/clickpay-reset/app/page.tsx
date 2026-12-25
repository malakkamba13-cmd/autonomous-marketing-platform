import Link from "next/link";
import { createClient } from "@/utils/supabase/server";

export default async function Home() {
  const db = await createClient();
  const { data } = await db.from("settings").select("payments_enabled").maybeSingle();
  return (<>
    <h1>Send visitors to your website, or earn by sharing links</h1>
    {!data?.payments_enabled && <p className="msg">Test mode: payments are off. Please don&apos;t send money.</p>}
    <section><h2>Advertisers</h2><p>Create a campaign with your https address and a daily budget. Each approved click costs $0.10.</p></section>
    <section><h2>Publishers</h2><p>Get a tracking link for an approved campaign. Each approved click earns $0.07. Repeat visitors within 24 hours are not counted.</p></section>
    <Link className="btn" href="/signup">Create my account</Link>
  </>);
}
