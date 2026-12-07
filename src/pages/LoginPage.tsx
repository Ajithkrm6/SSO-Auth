import { ArrowUpRight, Layers3, ShieldCheck } from 'lucide-react'
import { LoginForm } from '@/components/Loginform'

export function LoginPage() {
  return (
    <main className="auth-page">
      <aside className="brand-panel">
        <div className="brand">
          <span className="brand-icon"><Layers3 size={21} aria-hidden="true" /></span>
          <span>workspace<span className="brand-light">id</span></span>
        </div>

        <div className="brand-copy">
          <div className="brand-kicker">
            <span />
            A SIMPLER WAY TO CONNECT
          </div>
          <h2>One identity.<br /><em>More possibilities.</em></h2>
          <p>
            One place to connect your people to the tools they need, using the
            identity they already know.
          </p>
        </div>

        <div className="orbit" aria-hidden="true">
          <div className="orbit__ring orbit__ring--outer" />
          <div className="orbit__ring orbit__ring--middle" />
          <div className="orbit__ring orbit__ring--inner" />
          <div className="orbit__center"><Layers3 size={33} /></div>
          <span className="orbit__point orbit__point--one" />
          <span className="orbit__point orbit__point--two" />
          <span className="orbit__point orbit__point--three" />
        </div>

        <div className="brand-footer">
          <div className="brand-footer__icon"><ShieldCheck size={18} aria-hidden="true" /></div>
          <div>
            <strong>Designed for your organization</strong>
            <span>A familiar way to access your workspace</span>
          </div>
          <ArrowUpRight size={17} aria-hidden="true" />
        </div>
      </aside>

      <LoginForm />
    </main>
  )
}
