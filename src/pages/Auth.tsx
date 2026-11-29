import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Ban, Download, Eye, EyeOff, Files, ShieldCheck, Sparkles } from 'lucide-react'
import { FieldError, Logo, useToast } from '../components/ui'
import { useStore } from '../store'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23 12.27c0-.8-.07-1.56-.2-2.3H12v4.36h6.17a5.28 5.28 0 0 1-2.29 3.47v2.88h3.7c2.17-2 3.42-4.94 3.42-8.41Z" />
      <path fill="#34A853" d="M12 23.5c3.1 0 5.7-1.03 7.6-2.8l-3.7-2.88c-1.03.7-2.35 1.1-3.9 1.1-3 0-5.54-2.02-6.45-4.74H1.74v2.97A11.5 11.5 0 0 0 12 23.5Z" />
      <path fill="#FBBC05" d="M5.55 14.18a6.9 6.9 0 0 1 0-4.36V6.85H1.74a11.5 11.5 0 0 0 0 10.3l3.81-2.97Z" />
      <path fill="#EA4335" d="M12 5.08c1.69 0 3.2.58 4.4 1.72l3.28-3.28A11.04 11.04 0 0 0 12 .5 11.5 11.5 0 0 0 1.74 6.85l3.81 2.97C6.46 7.1 9 5.08 12 5.08Z" />
    </svg>
  )
}

function AppleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M16.37 12.64c-.03-2.7 2.2-4 2.3-4.06-1.26-1.83-3.2-2.08-3.9-2.11-1.66-.17-3.24.98-4.08.98-.85 0-2.15-.96-3.54-.93-1.82.03-3.5 1.06-4.44 2.69-1.9 3.29-.49 8.16 1.36 10.83.9 1.3 1.98 2.77 3.4 2.72 1.36-.05 1.88-.88 3.52-.88 1.65 0 2.11.88 3.55.85 1.47-.03 2.4-1.33 3.3-2.64a11.7 11.7 0 0 0 1.5-3.06c-.03-.01-2.9-1.11-2.97-4.39ZM13.7 4.67c.75-.91 1.26-2.17 1.12-3.43-1.08.04-2.39.72-3.17 1.63-.7.8-1.3 2.09-1.14 3.32 1.2.1 2.44-.61 3.19-1.52Z" />
    </svg>
  )
}

/* A sample year of logged hours, week by week. Sample data, labelled as such. */
const WEEKS = Array.from({ length: 52 }, (_, i) => {
  const quiet = i % 9 === 4
  const v = Math.abs(Math.sin(i * 2.3) * Math.cos(i * 0.7))
  return quiet ? 10 : 24 + Math.round(66 * v)
})

function YearBars() {
  return (
    <figure className="auth-chart">
      <div className="auth-bars" role="img" aria-label="Sample chart of hours logged each week across a year">
        {WEEKS.map((h, i) => (
          <i key={i} style={{ height: `${h}%`, animationDelay: `${i * 14}ms` }} />
        ))}
      </div>
      <figcaption>Hours logged per week, sample year</figcaption>
    </figure>
  )
}

function SidePanel() {
  return (
    <aside className="auth-side" aria-label="About the product">
      <span className="brand-badge brand-badge-lg"><Sparkles size={15} aria-hidden="true" /> AI-powered REPS tracking</span>

      <YearBars />

      <div className="auth-copy">
        <h2 className="auth-quote">Prove your 750 hours without the spreadsheet.</h2>
        <p className="auth-line">Log hours, see what counts, and export a clean record for your CPA.</p>
      </div>

      <div className="auth-sample" aria-hidden="true">
        <span className="sample-ico"><Ban size={16} /></span>
        <div>
          <p className="sample-title">Spouse repainted unit 4 · 4h</p>
          <p className="sample-body">Doesn’t count toward your REPS hours. <span className="sample-tag">Sample</span></p>
        </div>
      </div>

      <ul className="auth-trust">
        <li><Download size={16} aria-hidden="true" /> Export your log as a CSV</li>
        <li><Files size={16} aria-hidden="true" /> Documents tied to each entry</li>
        <li><ShieldCheck size={16} aria-hidden="true" /> Your data stays in this browser (demo)</li>
      </ul>
    </aside>
  )
}

export default function Auth({ mode }: { mode: 'login' | 'signup' }) {
  const nav = useNavigate()
  const toast = useToast()
  const { signIn, signUp, onboarded } = useStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [busy, setBusy] = useState(false)
  const isLogin = mode === 'login'

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (!EMAIL.test(email.trim())) next.email = 'Enter an email address like name@example.com.'
    if (password.length < 6) next.password = 'Use at least 6 characters.'
    setErrors(next)
    if (Object.keys(next).length || busy) return
    setBusy(true)
    window.setTimeout(() => {
      if (isLogin) {
        signIn(email.trim())
        nav(onboarded ? '/app/overview' : '/onboarding')
      } else {
        signUp(email.trim())
        nav('/onboarding')
      }
    }, 500)
  }

  const social = (name: string) => toast(`${name} sign-in isn’t connected in this demo.`)

  return (
    <div className="auth">
      <main className="auth-main">
        <div className="auth-card">
          <Logo />
          <span className="brand-badge brand-badge-sm"><Sparkles size={14} aria-hidden="true" /> AI-powered REPS tracking</span>
          <div className="auth-head">
            <h1>{isLogin ? 'Welcome back' : 'Create your account'}</h1>
            <p className="auth-sub">
              {isLogin ? 'Log in to pick up your log where you left it.' : 'Start a log that backs up your hours.'}
            </p>
          </div>

          <div className="auth-social">
            <button type="button" className="btn btn-secondary" onClick={() => social('Google')}>
              <GoogleMark /> Continue with Google
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => social('Apple')}>
              <AppleMark /> Continue with Apple
            </button>
          </div>

          <div className="or" role="separator">
            <span>or {isLogin ? 'log in' : 'sign up'} with email</span>
          </div>

          <form onSubmit={submit} noValidate className="auth-form">
            <div className="field">
              <label className="label" htmlFor="email">Email</label>
              <input
                id="email" className="input" type="email" inputMode="email" autoComplete="email"
                value={email} onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!errors.email} aria-describedby={errors.email ? 'email-err' : undefined}
                placeholder="name@example.com"
              />
              {errors.email && <FieldError id="email-err">{errors.email}</FieldError>}
            </div>
            <div className="field">
              <label className="label" htmlFor="password">Password</label>
              <div className="pw">
                <input
                  id="password" className="input" type={show ? 'text' : 'password'}
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={!!errors.password} aria-describedby={errors.password ? 'pw-err' : 'pw-hint'}
                />
                <button type="button" className="icon-btn" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
                  {show ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
                </button>
              </div>
              <div className="pw-meta">
                {errors.password ? (
                  <FieldError id="pw-err">{errors.password}</FieldError>
                ) : (
                  isLogin ? <span id="pw-hint" /> : <p className="hint" id="pw-hint">Use 6 or more characters.</p>
                )}
                {isLogin && (
                  <button type="button" className="forgot" onClick={() => toast('Password reset isn’t available in this demo.')}>
                    Forgot password?
                  </button>
                )}
              </div>
            </div>
            <button type="submit" className={`btn btn-primary btn-block ${busy ? 'is-loading' : ''}`} aria-disabled={busy}>
              {isLogin ? 'Log in' : 'Create account'}
            </button>
          </form>

          <p className="auth-switch">
            {isLogin ? (
              <>New here? <Link to="/signup">Create an account</Link></>
            ) : (
              <>Have an account? <Link to="/login">Log in</Link></>
            )}
          </p>

        </div>
      </main>

      <SidePanel />
    </div>
  )
}
