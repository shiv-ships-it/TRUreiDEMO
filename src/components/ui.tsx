import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, Check, MapPin, Search, X } from 'lucide-react'
import { parseAddress } from '../data'
import { photonSearch, sampleSearch, type AddressResult } from '../services/addressProvider'

export function Logo({ to = '/' }: { to?: string }) {
  return (
    <Link to={to} className="logo" aria-label="TRUrei home">
      <b>TRU</b>rei
    </Link>
  )
}

export function Seg<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
  label: string
}) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function FieldError({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p className="error-text" id={id} role="alert">
      <AlertCircle size={15} aria-hidden="true" />
      <span>{children}</span>
    </p>
  )
}

/* Native <dialog> wrapper: focus trap, Escape and inert background come from the browser. */
export function Dialog({
  open,
  onClose,
  variant,
  title,
  children,
  footer,
}: {
  open: boolean
  onClose: () => void
  variant: 'drawer' | 'modal' | 'wide'
  title: string
  children: ReactNode
  footer?: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog
      ref={ref}
      className={variant === 'wide' ? 'modal wide' : variant}
      aria-labelledby={id}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
    >
      {open && (
        <div className="sheet">
          <div className="sheet-head">
            <h2 id={id}>{title}</h2>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          {children}
          {footer}
        </div>
      )}
    </dialog>
  )
}

/* Toasts */
interface ToastItem {
  id: number
  text: string
  action?: { label: string; run: () => void }
}
const ToastCtx = createContext<(text: string, action?: ToastItem['action']) => void>(() => {})
export const useToast = () => useContext(ToastCtx)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const toast = useCallback((text: string, action?: ToastItem['action']) => {
    const id = Date.now() + Math.random()
    setItems((p) => [...p, { id, text, action }])
    window.setTimeout(() => setItems((p) => p.filter((t) => t.id !== id)), action ? 7000 : 3500)
  }, [])
  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {items.map((t) => (
          <div className="toast" key={t.id}>
            <span>{t.text}</span>
            {t.action && (
              <button
                type="button"
                onClick={() => {
                  t.action?.run()
                  setItems((p) => p.filter((x) => x.id !== t.id))
                }}
              >
                {t.action.label}
              </button>
            )}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}

/* Address search: live suggestions from a free OpenStreetMap service (Photon), the made-up
   sample list as a fallback, and "use as entered" for anything else. */
export function AddressSearch({
  value,
  onChange,
  invalid,
  describedBy,
}: {
  value: string
  onChange: (v: string, result?: AddressResult) => void
  invalid?: boolean
  describedBy?: string
}) {
  const [q, setQ] = useState('')
  const [editing, setEditing] = useState(!value)
  const [results, setResults] = useState<AddressResult[]>([])
  const [loading, setLoading] = useState(false)
  const [offline, setOffline] = useState(false)
  const listId = useId()
  const trimmed = q.trim()

  useEffect(() => {
    if (trimmed.length < 4) {
      setResults(trimmed.length >= 2 ? sampleSearch(trimmed) : [])
      setLoading(false)
      setOffline(false)
      return
    }
    const ctrl = new AbortController()
    setLoading(true)
    const t = window.setTimeout(async () => {
      try {
        const live = await photonSearch(trimmed, ctrl.signal)
        setOffline(false)
        setResults(live.length ? live : sampleSearch(trimmed))
      } catch (e) {
        if ((e as Error).name === 'AbortError') return
        setOffline(true)
        setResults(sampleSearch(trimmed))
      }
      setLoading(false)
    }, 350)
    return () => {
      window.clearTimeout(t)
      ctrl.abort()
    }
  }, [trimmed])

  const canUseTyped = trimmed.length >= 5 && !results.some((m) => m.label.toLowerCase() === trimmed.toLowerCase())

  const pick = (r: AddressResult) => {
    onChange(r.label, r)
    setEditing(false)
    setQ('')
    setResults([])
  }
  const pickTyped = () => {
    onChange(trimmed, { label: trimmed, ...parseAddress(trimmed) })
    setEditing(false)
    setQ('')
    setResults([])
  }

  if (!editing && value) {
    return (
      <div className="addr-picked">
        <MapPin size={18} aria-hidden="true" />
        <span>{value}</span>
        <button type="button" className="btn btn-quiet btn-sm" onClick={() => setEditing(true)}>
          Change
        </button>
      </div>
    )
  }

  return (
    <div className="addr">
      <div className="addr-input">
        <Search size={17} aria-hidden="true" />
        <input
          className="input"
          type="text"
          autoComplete="off"
          placeholder="Start typing a street address"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          aria-controls={listId}
          aria-label="Property address"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              if (results[0]) pick(results[0])
              else if (canUseTyped) pickTyped()
            }
          }}
        />
      </div>
      {loading && <p className="addr-note" role="status">Searching…</p>}
      {offline && !loading && <p className="addr-note">Live address search isn’t reachable, so these are sample addresses. You can still type your own.</p>}
      {(results.length > 0 || canUseTyped) && (
        <ul className="addr-list" id={listId}>
          {results.map((m) => (
            <li key={m.label}>
              <button type="button" onClick={() => pick(m)}>
                <MapPin size={16} aria-hidden="true" /> {m.label}
              </button>
            </li>
          ))}
          {canUseTyped && (
            <li>
              <button type="button" onClick={pickTyped}>
                <Check size={16} aria-hidden="true" /> Use “{trimmed}” as entered
              </button>
            </li>
          )}
        </ul>
      )}
      {trimmed.length >= 4 && <p className="addr-note">Suggestions from OpenStreetMap (Photon). What you type is sent to that service.</p>}
    </div>
  )
}
