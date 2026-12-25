import { signUp } from "../actions";
import Link from "next/link";

export default async function Signup({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const { msg } = await searchParams;
  return (<>
    <div className="top">
      <div>
        <div className="eyebrow">Get started</div>
        <h1>Create your account</h1>
        <div className="muted">Join our network and start earning.</div>
      </div>
    </div>
    {msg && <p className="msg">{msg}</p>}
    <div className="signup-wrap">
      <div className="signup-panel">
        <h2>Why join?</h2>
        <ul className="benefits">
          <li>Track every click on your links</li>
          <li>Earn $0.07 per approved click</li>
          <li>Run ad campaigns with daily budgets</li>
          <li>Withdraw earnings to your wallet</li>
        </ul>
        <div className="signup-note">No credit card required. Start in minutes.</div>
      </div>
      <div className="signup-card">
        <form>
          <div className="field"><label>Email</label><input name="email" type="email" required autoComplete="email" /></div>
          <div className="field"><label>Password (8 characters or more)</label><input name="password" type="password" required minLength={8} autoComplete="new-password" /></div>
          <div className="field"><label>Confirm Password</label><input name="confirm" type="password" required minLength={8} autoComplete="new-password" /></div>
          <div className="actions">
            <button formAction={signUp}>Create account</button>
          </div>
          <div className="muted" style={{marginTop: 16}}>Already have an account? <Link href="/login">Sign in</Link></div>
        </form>
      </div>
    </div>
  </>);
}