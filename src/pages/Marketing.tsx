import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Ban, Check, ChevronDown, Download, RotateCcw } from 'lucide-react'
import { Logo } from '../components/ui'
import { csvFor, download, formatDate, formatDuration, formatLogged, fmtHours, yearOf } from '../calc'
import { sampleEntries, sampleProperties, toISO, WHO_LABEL, type Who } from '../data'
import { useStore } from '../store'

interface Row {
  id: string
  when: string
  text: string
  prop: string
  min: number
  who: Who
  extra?: boolean
}

const daysAgo = (n: number) => formatDate(toISO(new Date(Date.now() - n * 86400000)), false)

const START_ROWS: Row[] = [
  { id: 's1', when: daysAgo(6), text: 'Replaced bathroom faucet', prop: 'Alder Street duplex', min: 150, who: 'me' },
  { id: 's2', when: daysAgo(9), text: 'Called plumber for a quote', prop: 'Lakeview cabin', min: 30, who: 'me' },
  { id: 's3', when: daysAgo(12), text: 'Reconciled monthly rent', prop: 'Marigold Avenue house', min: 90, who: 'me' },
  { id: 's4', when: daysAgo(15), text: 'Met a roofer for a bid walkthrough', prop: 'Alder Street duplex', min: 60, who: 'me', extra: true },
  { id: 's5', when: daysAgo(19), text: 'Updated listing photos and pricing', prop: 'Lakeview cabin', min: 120, who: 'me', extra: true },
]
const EARLIER_MIN = 300 * 60

const PRESETS: { id: string; label: string; text: string; prop: string; min: number; who: Who }[] = [
  { id: 'p1', label: 'Hardware store run', text: 'Hardware store run for flooring', prop: 'Marigold Avenue house', min: 120, who: 'me' },
  { id: 'p2', label: 'Tenant call about a leak', text: 'Called tenant about a leaking tap', prop: 'Alder Street duplex', min: 30, who: 'me' },
  { id: 'p3', label: 'Monthly rent roll review', text: 'Monthly rent roll review', prop: 'All properties', min: 90, who: 'me' },
  { id: 'p4', label: 'Spouse repainted unit 4', text: 'Spouse repainted unit 4', prop: 'Alder Street duplex', min: 240, who: 'spouse' },
]

function Ledger() {
  const [rows, setRows] = useState<Row[]>(START_ROWS)
  const [used, setUsed] = useState<string[]>([])
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 250)
    return () => window.clearTimeout(t)
  }, [])

  const countedMin = EARLIER_MIN + rows.filter((r) => r.who === 'me').reduce((a, r) => a + r.min, 0)
  const notCountedMin = rows.filter((r) => r.who !== 'me').reduce((a, r) => a + r.min, 0)
  const pct = ready ? Math.min(100, (countedMin / 60 / 750) * 100) : 0

  const add = (p: (typeof PRESETS)[number]) => {
    setUsed((u) => [...u, p.id])
    setRows((r) => [{ id: p.id, when: 'Today', text: p.text, prop: p.prop, min: p.min, who: p.who }, ...r])
  }
  const reset = () => {
    setUsed([])
    setRows(START_ROWS)
  }

  return (
    <div className="ledger">
      <div className="ledger-rail">
        <p className="ledger-sum num" aria-live="polite">
          <strong>{fmtHours(countedMin)}</strong> of 750 hours counted
        </p>
        <div className="meter" role="img" aria-label={`${fmtHours(countedMin)} of 750 hours counted`}>
          <i style={{ width: `${pct}%` }} />
        </div>
        <p className={`ledger-aside num ${notCountedMin ? 'is-warn' : ''}`}>
          {notCountedMin ? (
            <>
              <Ban size={14} aria-hidden="true" /> {fmtHours(notCountedMin)} hours logged, not counted
            </>
          ) : (
            'Hours by others are logged but kept out of this total.'
          )}
        </p>

        <p className="ledger-h">
          Log something <span>Tap one to add it to the sheet</span>
        </p>
        <div className="presets">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className="preset"
              onClick={() => add(p)}
              disabled={used.includes(p.id)}
            >
              <span>{p.label}</span>
              <span className="num preset-d">{formatDuration(p.min)}</span>
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-quiet btn-sm ledger-reset" onClick={reset} disabled={!used.length}>
          <RotateCcw size={15} aria-hidden="true" /> Start over
        </button>
      </div>

      <div className="ledger-sheet">
        <ul className="ledger-rows">
          {rows.map((r) => (
            <li key={r.id} className={`lrow ${r.extra ? 'lrow-extra' : ''}`} data-new={r.when === 'Today' || undefined}>
              <span className="lrow-when num">{r.when}</span>
              <span className="lrow-main">
                <span className="lrow-text">{r.text}</span>
                <span className="lrow-sub">
                  {r.prop} · {WHO_LABEL[r.who]}
                </span>
              </span>
              <span className="lrow-dur num">{formatDuration(r.min)}</span>
              {r.who === 'me' ? (
                <span className="tag tag-ok">
                  <Check size={12} aria-hidden="true" /> Counts
                </span>
              ) : (
                <span className="tag tag-warn">
                  <Ban size={12} aria-hidden="true" /> Doesn’t count
                </span>
              )}
            </li>
          ))}
          <li className="lrow lrow-earlier">
            <span className="lrow-when num">Earlier</span>
            <span className="lrow-main">
              <span className="lrow-text">Entries from earlier this year</span>
              <span className="lrow-sub">Collapsed in this sample</span>
            </span>
            <span className="lrow-dur num">300h</span>
            <span className="tag tag-ok">
              <Check size={12} aria-hidden="true" /> Counts
            </span>
          </li>
        </ul>
        <div className="ledger-total num">
          <p>
            <span>Counted</span>
            <strong>{fmtHours(countedMin)}h</strong>
          </p>
          <p className={notCountedMin ? 'is-warn' : ''}>
            <span>Not counted</span>
            <strong>{fmtHours(notCountedMin)}h</strong>
          </p>
          <small>Sample data. Nothing here is saved.</small>
        </div>
      </div>
    </div>
  )
}

const FAQ = [
  {
    q: 'What is Real Estate Professional Status?',
    a: 'It is an IRS classification that can change how rental losses are treated for tax. The general requirements involve more than 750 hours a year in real property trades or businesses, and more than half of your total working time. Details and exceptions apply, so confirm the rules for your situation with a CPA.',
  },
  {
    q: 'Do my spouse’s hours count?',
    a: 'The rules differ depending on which test is being applied. TRUrei lets you tag each entry as yours, your spouse’s or a contractor’s, and shows only your own hours in your total. Your CPA decides how the others apply.',
  },
  {
    q: 'Is TRUrei tax advice?',
    a: 'No. TRUrei is a record-keeping tool, and its estimates are for planning. It is not a law firm or a CPA, and nothing in it is legal or tax advice.',
  },
  {
    q: 'Where is my data stored?',
    a: 'In this demo, your log is kept only in your own browser and the sample portfolio is made up. Attached files keep only their names. The exceptions are address search and the map preview, which send the address you type to OpenStreetMap services.',
  },
  {
    q: 'Can I give my CPA access?',
    a: 'Yes. You can invite someone with read-only access, or full access if they should add entries. You can also export your log as a CSV.',
  },
]

export default function Marketing() {
  const nav = useNavigate()
  const { signInDemo } = useStore()
  const tryDemo = () => {
    signInDemo()
    nav('/app/overview')
  }

  const sample = useMemo(() => {
    const props = sampleProperties()
    const all = sampleEntries(props).sort((a, b) => b.date.localeCompare(a.date))
    const year = new Date().getFullYear()
    const thisYear = all.filter((e) => yearOf(e.date) === year)
    const list = thisYear.length ? thisYear : all
    const pick = [
      ...list.filter((e) => e.who === 'me').slice(0, 4),
      ...list.filter((e) => e.who === 'spouse').slice(0, 1),
      ...list.filter((e) => e.who === 'contractor').slice(0, 1),
    ].sort((a, b) => b.date.localeCompare(a.date))
    return { props, list, pick, name: (id: string) => props.find((p) => p.id === id)?.name ?? '' }
  }, [])

  const downloadSample = () => download('trurei-sample-log.csv', csvFor(sample.list, sample.props, WHO_LABEL))

  return (
    <div className="mk">
      <header className="mk-nav">
        <Logo />
        <nav aria-label="Page sections" className="mk-links">
          <a href="#how">How it works</a>
          <a href="#features">Features</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div className="mk-nav-cta">
          <Link to="/login" className="btn btn-quiet btn-sm">
            Log in
          </Link>
          <button type="button" className="btn btn-primary btn-sm" onClick={tryDemo}>
            Try the demo
          </button>
        </div>
      </header>

      <main>
        <section className="mk-hero mk-wrap">
          <h1>Keep the log that backs up your hours.</h1>
          <p className="mk-lede">
            TRUrei is a log for real estate investors working toward Real Estate Professional Status. Write down what
            you did, see which hours count, and hand your CPA a clean record.
          </p>
          <div className="mk-actions">
            <button type="button" className="btn btn-primary btn-lg" onClick={tryDemo}>
              Try the demo <ArrowRight size={18} aria-hidden="true" />
            </button>
            <a href="#sample" className="btn btn-quiet btn-lg">
              See a sample export
            </a>
          </div>
          <Ledger />
        </section>

        <section className="mk-section mk-wrap" id="how">
          <h2>From the job site to the audit file</h2>
          <div className="how">
            <article className="how-row">
              <div className="how-text">
                <h3>Log it while you remember it</h3>
                <p>
                  A sentence, a duration and a property. That is a complete entry. The date defaults to today, so you
                  can save it in seconds, even from a phone in the parking lot.
                </p>
              </div>
              <dl className="kv" aria-hidden="true">
                <div><dt>What</dt><dd>Hardware store run for flooring</dd></div>
                <div><dt>How long</dt><dd className="num">2h</dd></div>
                <div><dt>Property</dt><dd>Marigold Avenue house</dd></div>
              </dl>
            </article>
            <article className="how-row">
              <div className="how-text">
                <h3>See what counts, and what doesn’t</h3>
                <p>
                  Mark who did the work. Your hours go toward your totals. A spouse’s or contractor’s hours stay in the
                  log, clearly separate, so nothing gets mixed up at tax time.
                </p>
              </div>
              <dl className="kv" aria-hidden="true">
                <div><dt>Performed by</dt><dd>Spouse</dd></div>
                <div>
                  <dt>Toward your hours</dt>
                  <dd><span className="tag tag-warn"><Ban size={12} /> Doesn’t count</span></dd>
                </div>
                <div><dt>Your total</dt><dd className="num">Unchanged</dd></div>
              </dl>
            </article>
            <article className="how-row">
              <div className="how-text">
                <h3>Hand over a record that stands up</h3>
                <p>
                  Every entry keeps the activity date and the moment you wrote it down. Export the year as a CSV, or
                  invite your CPA to look for themselves.
                </p>
              </div>
              <dl className="kv" aria-hidden="true">
                <div><dt>Activity date</dt><dd className="num">Mar 5</dd></div>
                <div><dt>Logged on</dt><dd className="num">Mar 5, 6:12 PM</dd></div>
                <div><dt>Export</dt><dd>CSV, one row per entry</dd></div>
              </dl>
            </article>
          </div>
        </section>

        <section className="mk-section mk-wrap" id="features">
          <div className="split">
            <h2>Built around how the rules actually work</h2>
            <dl className="feat">
              <div><dt>Two tests, one view</dt><dd>See your hours against 750 and against your other work, side by side, for each tax year.</dd></div>
              <div><dt>Who did the work</dt><dd>Tag each entry as yours, your spouse’s or a contractor’s, and see the difference at a glance.</dd></div>
              <div><dt>Logged-on time</dt><dd>Each entry keeps the date of the activity and when you wrote it down.</dd></div>
              <div><dt>Evidence on the entry</dt><dd>Attach receipts and photos to the entry they support. This demo keeps file names only.</dd></div>
              <div><dt>Access for your CPA</dt><dd>Invite someone with read-only access, or full access if they should add entries.</dd></div>
              <div><dt>Your data, exported</dt><dd>Download the log as a CSV whenever you need it.</dd></div>
            </dl>
          </div>
        </section>

        <section className="mk-section mk-wrap" id="sample">
          <h2>What your CPA receives</h2>
          <p className="mk-sub">
            A clean, dated log with a logged-on time for every entry. This one is made up, and the download holds the
            same data.
          </p>
          <div className="paper">
            <ul className="ledger-rows">
              {sample.pick.map((e) => (
                <li key={e.id} className="lrow">
                  <span className="lrow-when num">{formatDate(e.date, false)}</span>
                  <span className="lrow-main">
                    <span className="lrow-text">{e.title}</span>
                    <span className="lrow-sub">
                      {sample.name(e.propertyId)} · {WHO_LABEL[e.who]}
                      <span className="logged"> · logged {formatLogged(e.loggedAt)}</span>
                    </span>
                  </span>
                  <span className="lrow-dur num">{formatDuration(e.minutes)}</span>
                  {e.who === 'me' ? (
                    <span className="tag tag-ok"><Check size={12} aria-hidden="true" /> Counts</span>
                  ) : (
                    <span className="tag tag-warn"><Ban size={12} aria-hidden="true" /> Doesn’t count</span>
                  )}
                </li>
              ))}
            </ul>
            <p className="ledger-note">Sample data.</p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={downloadSample}>
            <Download size={16} aria-hidden="true" /> Download sample CSV
          </button>
        </section>

        <section className="mk-section mk-wrap" id="faq">
          <div className="split faq">
            <h2>Questions</h2>
            <div>
              {FAQ.map((f) => (
                <details key={f.q}>
                  <summary>
                    {f.q}
                    <ChevronDown size={20} aria-hidden="true" />
                  </summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="mk-close">
          <div className="mk-wrap close-in">
            <div>
              <h2>See it with a sample portfolio.</h2>
              <p>One click opens the app with three made-up properties and a year of entries.</p>
            </div>
            <button type="button" className="btn btn-light btn-lg" onClick={tryDemo}>
              Try the demo <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </section>
      </main>

      <footer className="mk-foot mk-wrap">
        <Logo />
        <p>
          TRUrei is a record-keeping tool. It is not a law firm or a CPA, and nothing here is legal, tax or financial
          advice. Confirm the rules for your situation with a qualified professional.
        </p>
        <Link to="/login">Log in</Link>
      </footer>
    </div>
  )
}
