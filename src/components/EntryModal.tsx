import { useRef, useState, type FormEvent } from 'react'
import { Ban, CalendarDays } from 'lucide-react'
import { FieldError, Seg, useToast } from './ui'
import { VoiceField } from './voice'
import { formatDate, formatDuration, yearOf } from '../calc'
import { ACTIVITY_TYPES, CATEGORIES, GENERAL_ID, QUICK_FILL, countsTowardMine, toISO, titleOf, WHO_LABEL, type Entry, type Who } from '../data'
import { useStore } from '../store'
import { FileDrop, fmtSize } from './files'

export interface Preset {
  title: string
  activityType: string
  minutes: number
  category: string
}

const DURATIONS = [10, 20, 30, 45, 60, 120]

const toMin = (t: string) => {
  const m = t.match(/^(\d{1,2}):(\d{2})$/)
  return m ? Number(m[1]) * 60 + Number(m[2]) : null
}

/* Label and date on one line. Shows "Nov 28, 2026" and opens the browser calendar on click. */
function DateRow({ value, onChange, max }: { value: string; onChange: (v: string) => void; max: string }) {
  const ref = useRef<HTMLInputElement>(null)
  const canPick = typeof HTMLInputElement !== 'undefined' && typeof HTMLInputElement.prototype.showPicker === 'function'
  const open = () => {
    try {
      ref.current?.showPicker()
    } catch {
      ref.current?.focus()
    }
  }
  return (
    <div className="date-row">
      <label className="label" htmlFor={canPick ? 'e-date-btn' : 'e-date'}>Date</label>
      <div className="date-pick">
        {canPick && (
          <button id="e-date-btn" type="button" className="date-btn" onClick={open} aria-label={`Date, ${formatDate(value)}. Open calendar`}>
            <span className="num">{formatDate(value)}</span>
            <CalendarDays size={18} aria-hidden="true" />
          </button>
        )}
        <input
          id="e-date" ref={ref} type="date" className={canPick ? 'date-native' : 'input'} value={value} max={max}
          aria-required="true" tabIndex={canPick ? -1 : undefined} aria-hidden={canPick || undefined}
          onChange={(e) => e.target.value && onChange(e.target.value)}
        />
      </div>
    </div>
  )
}

type Errors = { title?: string; atype?: string; time?: string }

export function EntryModal({ id, preset, onClose }: { id: string | 'new'; preset?: Preset; onClose: () => void }) {
  const { entries, properties, docs, addEntry, updateEntry, deleteEntry, restoreEntry, addDocuments, deleteDoc } = useStore()
  const toast = useToast()
  const existing = id === 'new' ? undefined : entries.find((e) => e.id === id)
  const active = properties.filter((p) => !p.archived || p.id === existing?.propertyId)
  const lastProp = entries[0]?.propertyId

  const startMinutes = existing?.minutes ?? preset?.minutes ?? 60
  const [title, setTitle] = useState(existing ? titleOf(existing) : preset?.title ?? '')
  const [desc, setDesc] = useState(existing?.title ? existing.description : '')
  const [atype, setAtype] = useState(existing?.activityType ?? preset?.activityType ?? '')
  const [date, setDate] = useState(existing?.date ?? toISO(new Date()))
  const [mode, setMode] = useState<'dur' | 'se'>(existing?.start && existing?.end ? 'se' : 'dur')
  const [minutes, setMinutes] = useState(startMinutes)
  const [hh, setHh] = useState(String(Math.floor(startMinutes / 60)))
  const [mm, setMm] = useState(String(startMinutes % 60))
  const [start, setStart] = useState(existing?.start ?? '')
  const [end, setEnd] = useState(existing?.end ?? '')
  const [prop, setProp] = useState(existing?.propertyId ?? (active.find((p) => p.id === lastProp)?.id ?? (lastProp === GENERAL_ID ? GENERAL_ID : active[0]?.id ?? GENERAL_ID)))
  const [who, setWho] = useState<Who>(existing?.who ?? 'me')
  const [category, setCategory] = useState(existing?.category && existing.category !== 'Other' ? existing.category : preset?.category ?? '')
  const attachedDocs = docs.filter((d) => existing && d.entryId === existing.id)
  const [pending, setPending] = useState<File[]>([])
  const [removedDocs, setRemovedDocs] = useState<string[]>([])
  const [legacy, setLegacy] = useState<string[]>(() => (existing?.files ?? []).filter((n) => !docs.some((d) => d.entryId === existing?.id && d.name === n)))
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [usedQuick, setUsedQuick] = useState('')
  const titleRef = useRef<HTMLDivElement>(null)

  const seStart = toMin(start)
  const seEnd = toMin(end)
  const seMinutes = seStart !== null && seEnd !== null && seEnd > seStart ? seEnd - seStart : 0
  const effective = mode === 'se' ? seMinutes : minutes
  const clearTime = () => setErrors((e) => (e.time ? { ...e, time: undefined } : e))

  const daysBack = Math.floor((new Date(toISO(new Date())).getTime() - new Date(date).getTime()) / 86400000)

  const setDuration = (total: number) => {
    setMinutes(total)
    setHh(String(Math.floor(total / 60)))
    setMm(String(total % 60))
    clearTime()
  }
  const setCustomValue = (h: string, m: string) => {
    setHh(h)
    setMm(m)
    setMinutes((Number(h) || 0) * 60 + (Number(m) || 0))
    clearTime()
  }
  const changeMode = (m: 'dur' | 'se') => {
    setMode(m)
    clearTime()
  }

  const quick = (q: (typeof QUICK_FILL)[number]) => {
    setTitle(q.title)
    setAtype(q.activityType)
    setCategory(q.category)
    setMode('dur')
    setDuration(q.minutes)
    setUsedQuick(q.title)
    setErrors({})
  }

  const timeError = () => {
    if (mode === 'se') {
      if (seStart !== null && seEnd !== null && seEnd < seStart) {
        return 'The end time is before the start time. Overnight entries aren’t supported, so log two entries or use Duration.'
      }
      return 'Enter a start time and an end time after it.'
    }
    return 'Enter how long it took.'
  }

  const submit = async (e: FormEvent, keepOpen = false) => {
    e.preventDefault()
    const next: Errors = {}
    if (!title.trim()) next.title = 'Add a short title for what you did.'
    if (!atype) next.atype = 'Choose an activity type.'
    if (effective <= 0) next.time = timeError()
    setErrors(next)
    if (Object.keys(next).length) {
      const target = next.title ? 'e-title' : next.atype ? 'e-type' : mode === 'se' ? 'e-start' : 'e-hh'
      window.setTimeout(() => {
        const el = document.getElementById(target)
        el?.scrollIntoView({ block: 'center' })
        el?.focus()
      }, 0)
      return
    }
    const data = {
      title: title.trim(),
      description: desc.trim(),
      activityType: atype,
      date,
      minutes: effective,
      start: mode === 'se' ? start : undefined,
      end: mode === 'se' ? end : undefined,
      propertyId: prop,
      who,
      category: category || 'Other',
      files: [...legacy, ...attachedDocs.filter((d) => !removedDocs.includes(d.id)).map((d) => d.name), ...pending.map((f) => f.name)],
    }
    setSaving(true)
    const entryId = existing ? existing.id : addEntry(data)
    if (existing) updateEntry(existing.id, data)
    removedDocs.forEach((id) => deleteDoc(id))
    let storeFailed = false
    if (pending.length) {
      try {
        await addDocuments(pending.map((file) => ({ file, meta: { propertyId: prop, year: yearOf(date), entryId } })))
      } catch {
        storeFailed = true
      }
    }
    setSaving(false)
    toast(storeFailed ? 'Entry saved, but this browser couldn’t store the attached files.' : existing ? 'Entry updated.' : 'Entry saved.')
    if (!existing && keepOpen) {
      setTitle('')
      setDesc('')
      setPending([])
      setUsedQuick('')
      setErrors({})
      window.setTimeout(() => titleRef.current?.querySelector('input')?.focus(), 0)
    } else onClose()
  }

  const remove = () => {
    if (!existing) return
    const copy: Entry = existing
    deleteEntry(existing.id)
    onClose()
    toast('Entry deleted.', { label: 'Undo', run: () => restoreEntry(copy) })
  }

  const total = effective > 0 ? formatDuration(effective) : ''
  const timeInvalid = !!errors.time

  return (
    <form className="sheet-form" onSubmit={submit} noValidate>
      <div className="sheet-body">
        {!existing && (
          <div className="qf">
            <span className="qf-l" id="qf-l">Quick fill</span>
            <div className="qf-row" role="group" aria-labelledby="qf-l">
              {QUICK_FILL.map((q) => (
                <button key={q.title} type="button" className="chip" aria-pressed={usedQuick === q.title} onClick={() => quick(q)}>
                  {q.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <fieldset className="sec">
          <legend className="sec-h">What you did</legend>
          <div className="field" ref={titleRef}>
            <label className="label" htmlFor="e-title">Title</label>
            <VoiceField
              id="e-title" value={title} onChange={(v) => { setTitle(v); if (errors.title) setErrors((x) => ({ ...x, title: undefined })) }} label="title" autoFocus
              placeholder="e.g. Fixed leaking faucet in guest bathroom"
              invalid={!!errors.title} describedBy={errors.title ? 'e-title-err' : undefined} required
            />
            {errors.title && <FieldError id="e-title-err">{errors.title}</FieldError>}
          </div>

          <div className="field">
            <label className="label" htmlFor="e-desc">Description <span className="opt-l">(optional)</span></label>
            <VoiceField id="e-desc" value={desc} onChange={setDesc} label="description" multiline placeholder="Any additional details…" />
          </div>

          <div className="field">
            <label className="label" htmlFor="e-type">Activity type</label>
            <select
              id="e-type" className="select" value={atype} aria-required="true"
              onChange={(e) => { setAtype(e.target.value); if (errors.atype) setErrors((x) => ({ ...x, atype: undefined })) }}
              aria-invalid={!!errors.atype} aria-describedby={errors.atype ? 'e-type-err' : undefined}
            >
              <option value="">Choose an activity type</option>
              {ACTIVITY_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
            {errors.atype && <FieldError id="e-type-err">{errors.atype}</FieldError>}
          </div>
        </fieldset>

        <fieldset className="sec">
          <legend className="sec-h">When</legend>
          <fieldset className="time-field">
            <legend className="label">
              Time <span className="time-total num" aria-live="polite">{total}</span>
            </legend>
            <div className="time-seg">
              <Seg label="How you enter the time" value={mode} onChange={changeMode} options={[{ value: 'dur', label: 'Duration' }, { value: 'se', label: 'Start / End' }]} />
            </div>
            <div className="time-body">
              {mode === 'dur' ? (
                <>
                  <div className="chips time-chips" role="group" aria-label="Quick durations">
                    {DURATIONS.map((d) => (
                      <button key={d} type="button" className="chip" aria-pressed={minutes === d} onClick={() => setDuration(d)}>
                        {d < 60 ? `${d}m` : `${d / 60}h`}
                      </button>
                    ))}
                  </div>
                  <div className="hm">
                    <label className="hm-f">
                      <input id="e-hh" className="input num" inputMode="numeric" aria-label="Hours" aria-invalid={timeInvalid} aria-describedby={timeInvalid ? 'e-time-err' : undefined} value={hh} onChange={(e) => setCustomValue(e.target.value.replace(/D/g, '').slice(0, 2), mm)} />
                      <span>hours</span>
                    </label>
                    <label className="hm-f">
                      <input className="input num" inputMode="numeric" aria-label="Minutes" aria-invalid={timeInvalid} aria-describedby={timeInvalid ? 'e-time-err' : undefined} value={mm} onChange={(e) => setCustomValue(hh, e.target.value.replace(/D/g, '').slice(0, 2))} />
                      <span>minutes</span>
                    </label>
                  </div>
                </>
              ) : (
                <div className="se">
                  <label className="hm-f">
                    <span className="sub-l">Start</span>
                    <input id="e-start" type="time" className="input" value={start} aria-invalid={timeInvalid} aria-describedby={timeInvalid ? 'e-time-err' : undefined} onChange={(e) => { setStart(e.target.value); clearTime() }} />
                  </label>
                  <label className="hm-f">
                    <span className="sub-l">End</span>
                    <input type="time" className="input" value={end} aria-invalid={timeInvalid} aria-describedby={timeInvalid ? 'e-time-err' : undefined} onChange={(e) => { setEnd(e.target.value); clearTime() }} />
                  </label>
                </div>
              )}
            </div>
            {errors.time && <FieldError id="e-time-err">{errors.time}</FieldError>}
          </fieldset>

          <DateRow value={date} onChange={setDate} max={toISO(new Date())} />
          {daysBack > 3 && (
            <p className="notice notice-info">
              You are logging this {daysBack} days after the fact. We save the activity date and the time you entered it.
            </p>
          )}
        </fieldset>

        <fieldset className="sec">
          <legend className="sec-h">Where and who</legend>
          <div className="two">
            <div className="field">
              <label className="label" htmlFor="e-prop">Property</label>
              <select id="e-prop" className="select" value={prop} onChange={(e) => setProp(e.target.value)}>
                <option value={GENERAL_ID}>General (not tied to a property)</option>
                {active.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="field">
              <label className="label" htmlFor="e-who">Who performed it</label>
              <select id="e-who" className="select" value={who} aria-required="true" onChange={(e) => setWho(e.target.value as Who)}>
                {(Object.keys(WHO_LABEL) as Who[]).map((w) => <option key={w} value={w}>{WHO_LABEL[w]}</option>)}
              </select>
            </div>
          </div>
          {!countsTowardMine(who) && (
            <p className="notice notice-warn">
              <Ban size={16} aria-hidden="true" /> Doesn’t count toward your REPS hours. It stays in the log.
            </p>
          )}
          <div className="field">
            <label className="label" htmlFor="e-cat">Category <span className="opt-l">(optional)</span></label>
            <select id="e-cat" className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">Choose a category</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
        </fieldset>

        <fieldset className="sec">
          <legend className="sec-h">Attachments <span className="opt-l">(optional)</span></legend>
          <FileDrop onFiles={(f) => setPending((x) => [...x, ...f])} />
          {(legacy.length > 0 || attachedDocs.some((d) => !removedDocs.includes(d.id)) || pending.length > 0) && (
            <ul className="files">
              {legacy.map((n) => (
                <li key={'l' + n}>
                  <span>{n} <span className="opt-l">(name only)</span></span>
                  <button type="button" className="btn btn-quiet btn-sm" onClick={() => setLegacy((x) => x.filter((y) => y !== n))}>Remove</button>
                </li>
              ))}
              {attachedDocs.filter((d) => !removedDocs.includes(d.id)).map((d) => (
                <li key={d.id}>
                  <span>{d.name} <span className="opt-l num">({fmtSize(d.size)})</span></span>
                  <button type="button" className="btn btn-quiet btn-sm" onClick={() => setRemovedDocs((x) => [...x, d.id])}>Remove</button>
                </li>
              ))}
              {pending.map((f, i) => (
                <li key={f.name + i}>
                  <span>{f.name} <span className="opt-l num">({fmtSize(f.size)})</span></span>
                  <button type="button" className="btn btn-quiet btn-sm" onClick={() => setPending((x) => x.filter((_, j) => j !== i))}>Remove</button>
                </li>
              ))}
            </ul>
          )}
        </fieldset>

        {existing && <p className="hint">Activity date {existing.date}. Logged {new Date(existing.loggedAt).toLocaleString('en-US')}.</p>}
      </div>

      <div className="sheet-foot split-foot">
        {existing ? (
          <button type="button" className="btn btn-danger" onClick={remove}>Delete</button>
        ) : (
          <button type="button" className="btn btn-secondary" onClick={(e) => submit(e as unknown as FormEvent, true)}>Save and add another</button>
        )}
        <span className="foot-right">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className={`btn btn-primary ${saving ? 'is-loading' : ''}`} aria-disabled={saving}>{existing ? 'Save changes' : 'Save entry'}</button>
        </span>
      </div>
    </form>
  )
}
