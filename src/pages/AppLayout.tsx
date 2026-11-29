import { createContext, useContext, useMemo, useState, type FormEvent } from 'react'
import { Navigate, NavLink, Outlet } from 'react-router-dom'
import { Bell, CircleHelp, Files, Home, LayoutGrid, ListChecks, MessageSquare, Plus, Settings as Cog, UserPlus, Building2 } from 'lucide-react'
import { Dialog, FieldError, Logo, Seg, useToast } from '../components/ui'
import { EntryModal, type Preset } from '../components/EntryModal'
import { useStore } from '../store'

interface AppUi {
  openEntry: (id?: string, preset?: Preset) => void
  openInvite: () => void
}
const UiCtx = createContext<AppUi>({ openEntry: () => {}, openInvite: () => {} })
export const useAppUi = () => useContext(UiCtx)

const NAV = [
  { to: '/app/overview', label: 'Overview', icon: LayoutGrid },
  { to: '/app/properties', label: 'Properties', icon: Building2 },
  { to: '/app/entries', label: 'Entries', icon: ListChecks },
  { to: '/app/documents', label: 'Documents', icon: Files },
  { to: '/app/settings', label: 'Settings', icon: Cog },
]


/* ---------- Layout ---------- */
export default function AppLayout() {
  const { signedIn, onboarded, name, invited, markInvited } = useStore()
  const toast = useToast()
  const [entryId, setEntryId] = useState<string | 'new' | null>(null)
  const [preset, setPreset] = useState<Preset | undefined>()
  const [invite, setInvite] = useState(false)
  const [feedback, setFeedback] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [level, setLevel] = useState<'read' | 'full'>('read')
  const [invErr, setInvErr] = useState('')
  const [note, setNote] = useState('')

  const ui = useMemo<AppUi>(
    () => ({
      openEntry: (id, p) => {
        setPreset(p)
        setEntryId(id ?? 'new')
      },
      openInvite: () => setInvite(true),
    }),
    [],
  )
  const openNew = () => ui.openEntry()

  if (!signedIn) return <Navigate to="/login" replace />
  if (!onboarded) return <Navigate to="/onboarding" replace />

  const sendInvite = (e: FormEvent) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setInvErr('Enter an email address like name@example.com.')
      return
    }
    markInvited()
    toast(`Invitation to ${email.trim()} recorded. Nothing is sent in this demo.`)
    setInvite(false)
    setEmail('')
    setInvErr('')
  }

  return (
    <UiCtx.Provider value={ui}>
      <div className="shell">
        <aside className="side">
          <div className="side-logo"><Logo to="/app/overview" /></div>
          <nav aria-label="Main" className="side-nav">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} className="nav-item">
                <n.icon size={20} aria-hidden="true" />
                <span>{n.label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>

        <div className="main-col">
          <header className="top">
            <div className="top-logo"><Logo to="/app/overview" /></div>
            <div className="top-actions">
              <button type="button" className="btn btn-primary btn-sm top-add" onClick={openNew}>
                <Plus size={16} aria-hidden="true" /> Add entry
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setInvite(true)}>
                <UserPlus size={16} aria-hidden="true" /> <span className="top-inv">Invite</span>
              </button>
              <button type="button" className="icon-btn" popoverTarget="notif" aria-label="Notifications">
                <Bell size={20} aria-hidden="true" />
              </button>
              <button type="button" className="icon-btn" onClick={() => setHelpOpen(true)} aria-label="Help">
                <CircleHelp size={20} aria-hidden="true" />
              </button>
              <div className="avatar" title={name}>{(name || 'U').slice(0, 1).toUpperCase()}</div>
            </div>
          </header>

          <div id="notif" popover="auto" className="pop">
            <h2>Notifications</h2>
            <ul>
              <li>
                <strong>Welcome to TRUrei.</strong>
                <span>This is a demo. Everything here is sample data.</span>
              </li>
              {!invited && (
                <li>
                  <strong>Invite your CPA.</strong>
                  <span>Read-only access lets them review your log.</span>
                </li>
              )}
            </ul>
          </div>

          <main className="content" id="content">
            <Outlet />
          </main>
        </div>

        <nav aria-label="Main" className="tabs">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} className="tab">
              <n.icon size={22} aria-hidden="true" />
              <span>{n.label}</span>
            </NavLink>
          ))}
        </nav>

        <button type="button" className="fab" onClick={openNew} aria-label="Add entry">
          <Plus size={24} aria-hidden="true" />
        </button>
        <button type="button" className="feedback" onClick={() => setFeedback(true)}>
          <MessageSquare size={16} aria-hidden="true" /> Feedback
        </button>
      </div>

      <Dialog open={entryId !== null} onClose={() => setEntryId(null)} variant="wide" title={entryId === 'new' ? 'Add entry' : 'Edit entry'}>
        {entryId && <EntryModal id={entryId} preset={preset} onClose={() => setEntryId(null)} />}
      </Dialog>

      <Dialog open={invite} onClose={() => setInvite(false)} variant="modal" title="Invite someone">
        <form onSubmit={sendInvite} noValidate>
          <div className="sheet-body">
            <p className="hint">Give your CPA or a family member access to your log.</p>
            <div className="field">
              <label className="label" htmlFor="inv-email">Email</label>
              <input id="inv-email" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="cpa@example.com" aria-invalid={!!invErr} autoFocus />
              {invErr && <FieldError>{invErr}</FieldError>}
            </div>
            <div className="field">
              <span className="label">Access</span>
              <Seg label="Access level" value={level} onChange={setLevel} options={[{ value: 'read', label: 'Read only' }, { value: 'full', label: 'Full access' }]} />
              <p className="hint">{level === 'read' ? 'Can view and export, but not change entries.' : 'Can view, export, and add, edit or delete entries.'}</p>
            </div>
          </div>
          <div className="sheet-foot">
            <button type="button" className="btn btn-secondary" onClick={() => setInvite(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Send invitation</button>
          </div>
        </form>
      </Dialog>

      <Dialog open={helpOpen} onClose={() => setHelpOpen(false)} variant="modal" title="How REPS hours work">
        <div className="sheet-body help">
          <p>Real Estate Professional Status generally looks at two things in a tax year: more than 750 hours in real property trades or businesses, and more than half of your total working time.</p>
          <p>TRUrei shows both against your own hours. Hours by a spouse or a contractor stay in the log but are kept out of your total.</p>
          <p className="notice notice-plain">TRUrei is a record-keeping tool, not tax advice. Confirm the rules for your situation with a CPA.</p>
          <button type="button" className="btn btn-secondary" onClick={() => { setHelpOpen(false); setFeedback(true) }}>
            <Home size={16} aria-hidden="true" /> Send feedback
          </button>
        </div>
      </Dialog>

      <Dialog open={feedback} onClose={() => setFeedback(false)} variant="modal" title="Send feedback">
        <form onSubmit={(e) => { e.preventDefault(); if (!note.trim()) return; toast('Thanks. Nothing is sent in this demo.'); setNote(''); setFeedback(false) }}>
          <div className="sheet-body">
            <div className="field">
              <label className="label" htmlFor="fb">What would make this better?</label>
              <textarea id="fb" className="textarea" value={note} onChange={(e) => setNote(e.target.value)} autoFocus />
            </div>
          </div>
          <div className="sheet-foot">
            <button type="button" className="btn btn-secondary" onClick={() => setFeedback(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={!note.trim()}>Send</button>
          </div>
        </form>
      </Dialog>
    </UiCtx.Provider>
  )
}
