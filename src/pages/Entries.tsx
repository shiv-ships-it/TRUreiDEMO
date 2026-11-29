import { useMemo, useState } from 'react'
import { Download, ListChecks, Plus, Search } from 'lucide-react'
import { CountTag, EmptyState } from '../components/parts'
import { csvFor, download, fmtHours, formatDay, formatDuration, formatLogged, totals, yearOf } from '../calc'
import { CATEGORIES, GENERAL_ID, WHO_LABEL, titleOf, type Who } from '../data'
import { useStore } from '../store'
import { useAppUi } from './AppLayout'

const PAGE = 50

export default function Entries() {
  const { entries, properties, taxYear, setTaxYear } = useStore()
  const { openEntry } = useAppUi()
  const [q, setQ] = useState('')
  const [prop, setProp] = useState('')
  const [who, setWho] = useState<'' | Who>('')
  const [cat, setCat] = useState('')
  const [limit, setLimit] = useState(PAGE)

  const years = [...new Set([new Date().getFullYear(), taxYear, ...entries.map((e) => yearOf(e.date))])].sort((a, b) => b - a)
  const propName = (id: string) => (id === GENERAL_ID ? 'General' : properties.find((p) => p.id === id)?.name ?? '')

  const filtered = useMemo(
    () =>
      entries
        .filter((e) => yearOf(e.date) === taxYear)
        .filter((e) => !prop || e.propertyId === prop)
        .filter((e) => !who || e.who === who)
        .filter((e) => !cat || e.category === cat)
        .filter((e) => !q.trim() || `${titleOf(e)} ${e.description} ${e.activityType ?? ''} ${e.category}`.toLowerCase().includes(q.trim().toLowerCase()))
        .sort((a, b) => b.date.localeCompare(a.date) || b.loggedAt.localeCompare(a.loggedAt)),
    [entries, taxYear, prop, who, cat, q],
  )
  const shown = filtered.slice(0, limit)
  const groups = useMemo(() => {
    const m = new Map<string, typeof shown>()
    for (const e of shown) m.set(e.date, [...(m.get(e.date) ?? []), e])
    return [...m.entries()]
  }, [shown])
  const t = totals(filtered)
  const filtering = !!(q || prop || who || cat)
  const clear = () => {
    setQ('')
    setProp('')
    setWho('')
    setCat('')
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Entries</h1>
          <p className="page-sub">Everything you have logged for {taxYear}.</p>
        </div>
        <div className="page-tools">
          <button
            type="button" className="btn btn-secondary" disabled={filtered.length === 0}
            onClick={() => download(`trurei-entries-${taxYear}.csv`, csvFor(filtered, properties, WHO_LABEL))}
          >
            <Download size={16} aria-hidden="true" /> Export CSV
          </button>
          <button type="button" className="btn btn-primary" onClick={() => openEntry()}>
            <Plus size={17} aria-hidden="true" /> Add entry
          </button>
        </div>
      </div>

      {entries.length === 0 ? (
        <section className="panel">
          <EmptyState
            icon={<ListChecks size={26} />}
            title="No entries yet"
            why="Entries are the record that backs up your hours: what you did, when, and for which property."
            action={<button type="button" className="btn btn-primary" onClick={() => openEntry()}>Add your first entry</button>}
            hint="You can attach receipts or photos to any entry."
          />
        </section>
      ) : (
        <>
          <div className="filters">
            <div className="search">
              <Search size={17} aria-hidden="true" />
              <input className="input" type="search" placeholder="Search entries" aria-label="Search entries" value={q} onChange={(e) => { setQ(e.target.value); setLimit(PAGE) }} />
            </div>
            <select className="select" aria-label="Tax year" value={taxYear} onChange={(e) => setTaxYear(Number(e.target.value))}>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
            <select className="select" aria-label="Property" value={prop} onChange={(e) => { setProp(e.target.value); setLimit(PAGE) }}>
              <option value="">All properties</option>
              <option value={GENERAL_ID}>General</option>
              {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <select className="select" aria-label="Performed by" value={who} onChange={(e) => { setWho(e.target.value as '' | Who); setLimit(PAGE) }}>
              <option value="">Anyone</option>
              {(Object.keys(WHO_LABEL) as Who[]).map((w) => <option key={w} value={w}>{WHO_LABEL[w]}</option>)}
            </select>
            <select className="select" aria-label="Category" value={cat} onChange={(e) => { setCat(e.target.value); setLimit(PAGE) }}>
              <option value="">All categories</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>

          <p className="summary num" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'} · <strong>{fmtHours(t.counted)}h counted</strong>
            {t.notCounted > 0 && <> · {fmtHours(t.notCounted)}h not counted</>}
          </p>

          {filtered.length === 0 ? (
            <section className="panel">
              <EmptyState
                icon={<Search size={26} />}
                title={filtering ? 'No entries match these filters' : `No entries in ${taxYear}`}
                why={filtering ? 'Try a different search or clear the filters.' : 'Pick another tax year, or add an entry for this one.'}
                action={filtering ? <button type="button" className="btn btn-secondary" onClick={clear}>Clear filters</button> : undefined}
              />
            </section>
          ) : (
            <div className="days">
              {groups.map(([date, list]) => (
                <section key={date} aria-label={formatDay(date)}>
                  <h2 className="day-h">
                    <span>{formatDay(date)}</span>
                    <span className="num">{fmtHours(totals(list).counted)}h counted</span>
                  </h2>
                  <ul className="rows panel-flat">
                    {list.map((e) => (
                      <li key={e.id}>
                        <button type="button" className="row row-lg" onClick={() => openEntry(e.id)}>
                          <span className="row-main">
                            <span className="row-text">{titleOf(e)}</span>
                            <span className="row-sub">
                              {propName(e.propertyId)} · {e.activityType ?? e.category} · {WHO_LABEL[e.who]}
                              {e.loggedAt.slice(0, 10) !== e.date && <> · Logged {formatLogged(e.loggedAt)}</>}
                            </span>
                          </span>
                          <span className="row-dur num">{formatDuration(e.minutes)}</span>
                          <CountTag who={e.who} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
              {filtered.length > shown.length && (
                <button type="button" className="btn btn-secondary more" onClick={() => setLimit((l) => l + PAGE)}>
                  Show {Math.min(PAGE, filtered.length - shown.length)} more
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
