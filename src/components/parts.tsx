import type { ReactNode } from 'react'
import { Ban, Check } from 'lucide-react'
import { fmtHours, type Bar } from '../calc'
import { countsTowardMine, type Who } from '../data'

export function BarList({ bars, label }: { bars: Bar[]; label: string }) {
  const max = Math.max(1, ...bars.map((b) => b.counted))
  return (
    <ul className="bars" aria-label={label}>
      {bars.map((b, i) => (
        <li key={b.key}>
          <div className="bar-head">
            <span className="bar-label">{b.label}</span>
            <span className="num bar-val">{fmtHours(b.counted)}h</span>
          </div>
          <div className="bar-track" aria-hidden="true">
            <i className={`c${Math.min(i, 3) + 1}`} style={{ width: `${(b.counted / max) * 100}%` }} />
          </div>
          {b.notCounted > 0 && (
            <span className="bar-sub num">+ {fmtHours(b.notCounted)}h logged by others, not counted</span>
          )}
        </li>
      ))}
    </ul>
  )
}

export function CountTag({ who }: { who: Who }) {
  return countsTowardMine(who) ? (
    <span className="tag tag-ok"><Check size={12} aria-hidden="true" /> Counts</span>
  ) : (
    <span className="tag tag-warn"><Ban size={12} aria-hidden="true" /> Doesn’t count</span>
  )
}

export function EmptyState({
  icon,
  title,
  why,
  action,
  hint,
}: {
  icon: ReactNode
  title: string
  why: string
  action?: ReactNode
  hint?: string
}) {
  return (
    <div className="empty">
      <div className="empty-icon" aria-hidden="true">{icon}</div>
      <h2>{title}</h2>
      <p>{why}</p>
      {action}
      {hint && <p className="empty-hint">{hint}</p>}
    </div>
  )
}
