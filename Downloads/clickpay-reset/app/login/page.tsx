import { sendReset, signIn } from "../actions";
import Link from "next/link";

export default async function Login({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const { msg } = await searchParams;
  return (<>
    <div className="top"><div><div className="eyebrow">Welcome back</div><h1>Sign in</h1><div className="muted">Manage your campaigns, links and earnings.</div></div></div>
    {msg && <p className="msg">{msg}</p>}
    <div className="login-center">
      <div className="card" style={{maxWidth:480}}>
        <form>
          <div className="field"><label>Email</label><input name="email" type="email" required autoComplete="email" /></div>
          <div className="field"><label>Password</label><input name="password" type="password" required autoComplete="current-password" /></div>
          <div className="actions" style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
            <button formAction={signIn} style={{width: '100%'}}>Sign in</button>
            <div style={{display: 'flex', justifyContent: 'flex-end'}}>
              <button formAction={sendReset} formNoValidate style={{background: 'none', border: 'none', padding: 0, color: 'var(--blue)', textDecoration: 'underline', cursor: 'pointer', fontSize: '13px', fontWeight: '500'}}>Forgot password?</button>
            </div>
          </div>
          <div className="divider-with-text">New to ClickPay?</div>
          <Link href="/signup" className="btn-outline-secondary">Create an account</Link>
        </form>
      </div>
    </div>
  </>);
}