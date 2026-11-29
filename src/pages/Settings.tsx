import { useNavigate } from 'react-router-dom'
import { Minus, Plus } from 'lucide-react'
import { targetFor } from '../calc'
import { useToast } from '../components/ui'
import { useStore } from '../store'

export default function Settings() {
  const nav = useNavigate()
  const toast = useToast()
  const { email, jobHours, jobWeeks, setJobHours, setJobWeeks, loadSample, resetFresh, signOut, entries, properties } = useStore()
  const { target } = targetFor(jobHours, jobWeeks)

  return (
    <div className="page narrow">
      <div className="page-head">
        <div>
          <h1>Settings</h1>
          <p className="page-sub">{email}</p>
        </div>
      </div>

      <section className="panel" aria-labelledby="s-track">
        <h2 id="s-track" className="panel-h">Tracking</h2>
        <div className="field">
          <label className="label" htmlFor="s-job">Hours per week at your other work</label>
          <div className="stepper">
            <button type="button" className="icon-btn" aria-label="Decrease hours" onClick={() => setJobHours(Math.max(0, jobHours - 5))}><Minus size={18} aria-hidden="true" /></button>
            <input id="s-job" className="input num" inputMode="numeric" value={jobHours} onChange={(e) => setJobHours(Math.min(120, Number(e.target.value.replace(/\D/g, '')) || 0))} />
            <button type="button" className="icon-btn" aria-label="Increase hours" onClick={() => setJobHours(Math.min(120, jobHours + 5))}><Plus size={18} aria-hidden="true" /></button>
          </div>
        </div>
        <div className="field">
          <label className="label" htmlFor="s-weeks">Weeks per year at your other work</label>
          <div className="stepper">
            <button type="button" className="icon-btn" aria-label="Decrease weeks" onClick={() => setJobWeeks(Math.max(0, jobWeeks - 2))}><Minus size={18} aria-hidden="true" /></button>
            <input id="s-weeks" className="input num" inputMode="numeric" value={jobWeeks} onChange={(e) => setJobWeeks(Math.min(52, Number(e.target.value.replace(/\D/g, '')) || 0))} />
            <button type="button" className="icon-btn" aria-label="Increase weeks" onClick={() => setJobWeeks(Math.min(52, jobWeeks + 2))}><Plus size={18} aria-hidden="true" /></button>
          </div>
          <p className="hint num">Your estimated yearly target is {target.toLocaleString('en-US')} hours. An estimate for planning, not tax advice.</p>
        </div>
      </section>

      <section className="panel" aria-labelledby="s-demo">
        <h2 id="s-demo" className="panel-h">Demo data</h2>
        <p className="hint">
          You have {properties.length} {properties.length === 1 ? 'property' : 'properties'} and {entries.length} entries. Everything is stored in this browser only.
        </p>
        <div className="btn-row">
          <button type="button" className="btn btn-secondary" onClick={() => { loadSample(); toast('Sample portfolio loaded.') }}>Load sample portfolio</button>
          <button type="button" className="btn btn-secondary" onClick={() => { resetFresh(); nav('/onboarding') }}>Start a fresh account</button>
        </div>
      </section>

      <section className="panel" aria-labelledby="s-acct">
        <h2 id="s-acct" className="panel-h">Account</h2>
        <div className="btn-row">
          <button type="button" className="btn btn-secondary" onClick={() => { signOut(); nav('/') }}>Log out</button>
        </div>
        <p className="hint">TRUrei is a record-keeping tool. It is not a law firm or a CPA, and nothing here is legal, tax or financial advice.</p>
      </section>
    </div>
  )
}
