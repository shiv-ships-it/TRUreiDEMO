import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, ChevronRight, FileText, Plus } from 'lucide-react'
import { BarList, CountTag, EmptyState } from '../components/parts'
import { Seg } from '../components/ui'
import { byCategory, byProperty, fmtHours, formatDate, formatDuration, hours, pace, targetFor, totals, yearOf, type Bar } from '../calc'
import { GENERAL_ID, QUICK_FILL, titleOf, type PropType } from '../data'
import { useStore } from '../store'
import { useAppUi } from './AppLayout'

const EXAMPLE_PROPS: Bar[] = [
  { key: 'x1', label: 'Maple Street duplex', counted: 310 * 60, notCounted: 0 },
  { key: 'x2', label: 'Harbor cottage', counted: 190 * 60, notCounted: 0 },
]
const EXAMPLE_CATS: Bar[] = [
  { key: 'y1', label: 'Property Maintenance', counted: 240 * 60, notCounted: 0 },
  { key: 'y2', label: 'Tenant Communication', counted: 140 * 60, notCounted: 0 },
]

const SUGGESTED = QUICK_FILL.slice(0, 4)

function Measure({ label, value, max, met, detail }: { label: string; value: number; max: number; met: boolean; detail: string }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 100
  return (
    <div className="measure">
      <div className="measure-head">
        <span>{label}</span>
        {met ? <span className="tag tag-ok"><Check size={12} aria-hidden="true" /> Met</span> : <span className="tag">Not yet</span>}
      </div>
      <div className="meter" role="img" aria-label={`${label}: ${detail}`}>
        <i style={{ width: `${pct}%` }} />
      </div>
      <p className="num">{detail}</p>
    </div>
  )
}

export default function Overview() {
  const { entries, properties, taxYear, setTaxYear, jobHours, jobWeeks, goals, name, invited } = useStore()
  const { openEntry, openInvite } = useAppUi()
  const [view, setView] = useState<'ALL' | PropType>('ALL')

  const yearEntries = entries.filter((e) => yearOf(e.date) === taxYear)
  const { counted, notCounted } = totals(yearEntries)
  const countedH = hours(counted)
  const { jobYear, target } = targetFor(jobHours, jobWeeks)
  const showMaterial = goals.includes('material')
  const showReps = !showMaterial || goals.includes('reps') || goals.length === 0
  const goalProps = properties.filter((x) => !x.archived && x.goal)
  const p = pace(countedH, target, taxYear)

  const hasBoth = new Set(properties.map((x) => x.type)).size > 1
  const viewProps = properties.filter((x) => view === 'ALL' || x.type === view)
  const viewEntries = view === 'ALL' ? yearEntries : yearEntries.filter((e) => viewProps.some((x) => x.id === e.propertyId))
  const bp = byProperty(viewEntries, viewProps)
  const bc = byCategory(viewEntries).slice(0, 6)
  const recent = [...viewEntries].sort((a, b) => b.date.localeCompare(a.date) || b.loggedAt.localeCompare(a.loggedAt)).slice(0, 5)
  const propName = (id: string) => (id === GENERAL_ID ? 'General' : properties.find((x) => x.id === id)?.name ?? '')

  const years = [...new Set([new Date().getFullYear(), taxYear, ...entries.map((e) => yearOf(e.date))])].sort((a, b) => b - a)

  const fresh = countedH === 0 && p.state !== 'future'
  const n = (v: number) => Math.ceil(v).toLocaleString('en-US')

  const status =
    fresh ? { cls: '', text: 'Just starting' }
    : p.state === 'met' ? { cls: 'tag-ok', text: 'Target reached' }
    : p.state === 'on' ? { cls: 'tag-accent', text: 'On pace' }
    : p.state === 'behind' ? { cls: 'tag-warn', text: 'Behind pace' }
    : p.state === 'closed' ? { cls: '', text: 'Year closed' }
    : { cls: '', text: 'Not started' }

  const line =
    fresh ? 'Log your first entry to start tracking your hours.'
    : p.state === 'met' ? 'You have reached the estimated target for this year.'
    : p.state === 'on' ? `At your current pace you will get there. About ${n(p.remaining)} hours to go.`
    : p.state === 'behind'
      ? p.daysLeft < 45
        ? `${n(p.remaining)} more hours needed in the ${p.daysLeft} days left.`
        : `About ${n(p.perMonth)} hours a month needed to reach it.`
    : p.state === 'closed' ? `The year ended ${n(p.short)} hours short of the estimate.`
    : 'This tax year has not started yet.'

  const checklist = [
    { done: properties.length > 0, label: 'Add a property', to: '/app/properties' },
    { done: entries.length > 0, label: 'Log your first entry', act: () => openEntry() },
    { done: invited, label: 'Invite your CPA', act: openInvite },
  ]
  const incomplete = checklist.some((c) => !c.done) && (entries.length === 0 || properties.length === 0)

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Hi, {name || 'there'}</h1>
          <p className="page-sub">Your REPS hours for {taxYear}, across all properties.</p>
        </div>
        <div className="page-tools">
          <label className="year">
            <span className="sr-only">Tax year</span>
            <select className="select" value={taxYear} onChange={(e) => setTaxYear(Number(e.target.value))} aria-label="Tax year">
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {showReps && (
      <section className="panel progress" aria-labelledby="prog-h">
        <div className="progress-head">
          <h2 id="prog-h" className="num">
            <strong>{fmtHours(counted)}</strong> of {target.toLocaleString('en-US')} hours counted
          </h2>
          <span className={`tag ${status.cls}`}>{status.text}</span>
        </div>
        <p className="progress-line">{line}</p>
        <div className="measures">
          <Measure
            label="More than 750 hours"
            value={countedH}
            max={751}
            met={countedH > 750}
            detail={`${fmtHours(counted)} hours, you need more than 750`}
          />
          {jobHours > 0 ? (
            <Measure
            label="More than half of your work time"
            value={countedH}
            max={jobYear + 1}
            met={countedH > jobYear}
            detail={
              jobYear === 0
                ? 'No other work entered, so this is met.'
                : `${fmtHours(counted)} hours vs about ${jobYear.toLocaleString('en-US')} hours of other work`
            }
          />
          ) : (
            <div className="measure">
              <div className="measure-head"><span>More than half of your work time</span></div>
              <p>Add your other work hours in <Link to="/app/settings">Settings</Link> to see this test.</p>
            </div>
          )}
        </div>
        <p className="progress-foot">
          {notCounted > 0 && (
            <span className="num">
              <strong>{fmtHours(notCounted)} more hours</strong> were logged by others and are not counted.{' '}
            </span>
          )}
          Estimate only, not tax advice. <Link to="/app/settings">Change other-work hours</Link>
        </p>
      </section>
      )}

      {showMaterial && (
        <section className="panel" aria-labelledby="goal-h">
          <h2 id="goal-h" className="panel-h">Property goals for {taxYear}</h2>
          {goalProps.length > 0 ? (
            <ul className="bars">
              {goalProps.map((p) => {
                const h = hours(totals(yearEntries.filter((e) => e.propertyId === p.id)).counted)
                return (
                  <li key={p.id}>
                    <div className="bar-head">
                      <span className="bar-label">{p.name}</span>
                      <span className="num bar-val">{h.toLocaleString('en-US')} of {p.goal}h</span>
                    </div>
                    <div className="bar-track" aria-hidden="true"><i className="c1" style={{ width: `${Math.min(100, (h / (p.goal ?? 1)) * 100)}%` }} /></div>
                    {h >= (p.goal ?? Infinity) && <span className="tag tag-ok"><Check size={12} aria-hidden="true" /> Goal reached</span>}
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="hint">Set an annual goal on a property, under Properties, to track it here.</p>
          )}
        </section>
      )}

      {incomplete && (
        <section className="panel" aria-labelledby="start-h">
          <h2 id="start-h" className="panel-h">Set up</h2>
          <ul className="checklist">
            {checklist.map((c) => (
              <li key={c.label} className={c.done ? 'is-done' : ''}>
                <span className="check" aria-hidden="true">{c.done && <Check size={14} />}</span>
                <span className="check-label">{c.label}</span>
                {c.done ? (
                  <span className="sr-only">Done</span>
                ) : c.to ? (
                  <Link to={c.to} className="btn btn-secondary btn-sm">Go <ChevronRight size={15} aria-hidden="true" /></Link>
                ) : (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={c.act}>Start</button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="panel" aria-labelledby="quick-h">
        <h2 id="quick-h" className="panel-h">Log something quickly</h2>
        <div className="suggest">
          {SUGGESTED.map((s) => (
            <button key={s.title} type="button" className="chip" onClick={() => openEntry(undefined, s)}>
              <Plus size={14} aria-hidden="true" /> {s.title}
            </button>
          ))}
        </div>
      </section>

      <div className="split-head">
        <h2 className="section-h">Where the hours went</h2>
        {hasBoth && (
          <Seg
            label="Property type"
            value={view}
            onChange={setView}
            options={[
              { value: 'ALL', label: 'All' },
              { value: 'LTR', label: 'Long-term' },
              { value: 'STR', label: 'Short-term' },
            ]}
          />
        )}
      </div>
      <div className="grid-2">
        <section className="panel" aria-labelledby="bp-h">
          <h3 id="bp-h" className="panel-h">Hours by property</h3>
          {bp.length > 0 ? (
            <BarList bars={bp} label="Hours by property" />
          ) : (
            <div className="example">
              <span className="tag">Example</span>
              <BarList bars={EXAMPLE_PROPS} label="Example hours by property" />
              <p className="hint">Log an entry to see your real numbers here.</p>
            </div>
          )}
        </section>
        <section className="panel" aria-labelledby="bc-h">
          <h3 id="bc-h" className="panel-h">Hours by category</h3>
          {bc.length > 0 ? (
            <BarList bars={bc} label="Hours by category" />
          ) : (
            <div className="example">
              <span className="tag">Example</span>
              <BarList bars={EXAMPLE_CATS} label="Example hours by category" />
              <p className="hint">Categories are optional and can be set on each entry.</p>
            </div>
          )}
        </section>
      </div>

      <section className="panel" aria-labelledby="rec-h">
        <div className="panel-top">
          <h2 id="rec-h" className="panel-h">Recent entries</h2>
          {recent.length > 0 && <Link to="/app/entries" className="btn btn-quiet btn-sm">View all</Link>}
        </div>
        {recent.length > 0 ? (
          <ul className="rows">
            {recent.map((e) => (
              <li key={e.id}>
                <button type="button" className="row" onClick={() => openEntry(e.id)}>
                  <span className="row-when num">{formatDate(e.date, false)}</span>
                  <span className="row-main">
                    <span className="row-text">{titleOf(e)}</span>
                    <span className="row-sub">{propName(e.propertyId)}</span>
                  </span>
                  <span className="row-dur num">{formatDuration(e.minutes)}</span>
                  <CountTag who={e.who} />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={<FileText size={26} />}
            title="Your entries will appear here"
            why="Each entry records what you did, when, and for which property. They add up to your hours."
            action={<button type="button" className="btn btn-primary" onClick={() => openEntry()}>Add your first entry</button>}
            hint="It takes about 20 seconds."
          />
        )}
      </section>
    </div>
  )
}
