import { Building2, CalendarDays } from 'lucide-react'
import { FieldError } from './ui'
import { US_STATES, type AvgStay, type Property, type PropType } from '../data'

export const STAY_LABEL: Record<AvgStay, string> = { le7: '7 days or fewer', '8to30': '8 to 30 days', gt30: 'More than 30 days' }

/* ---------- Address parts (line 1, line 2, city, state, ZIP) ---------- */
export interface AddrParts {
  line1: string
  line2: string
  city: string
  state: string
  zip: string
}

export type AddrErrors = Partial<Record<keyof AddrParts, string>>

export function validateAddr(v: AddrParts): AddrErrors {
  const e: AddrErrors = {}
  if (!v.line1.trim()) e.line1 = 'Enter the street address.'
  if (!v.city.trim()) e.city = 'Enter the city.'
  if (!v.state) e.state = 'Choose a state.'
  if (v.zip.length !== 5) e.zip = 'Enter a 5-digit ZIP code.'
  return e
}

export const Req = () => (
  <span className="req" aria-hidden="true">
    {' '}*
  </span>
)

export function AddressParts({ v, set, idPrefix, errors = {} }: { v: AddrParts; set: (p: Partial<AddrParts>) => void; idPrefix: string; errors?: AddrErrors }) {
  const id = (s: string) => `${idPrefix}-${s}`
  const bad = (k: keyof AddrParts) => !!errors[k]
  return (
    <div className="addr-parts">
      <div className="field full">
        <label className="label" htmlFor={id('l1')}>Address line 1<Req /></label>
        <input id={id('l1')} className="input" value={v.line1} onChange={(e) => set({ line1: e.target.value })} autoComplete="address-line1" aria-required="true" aria-invalid={bad('line1')} aria-describedby={bad('line1') ? id('l1-err') : undefined} />
        {errors.line1 && <FieldError id={id('l1-err')}>{errors.line1}</FieldError>}
      </div>
      <div className="field full">
        <label className="label" htmlFor={id('l2')}>Address line 2 <span className="opt-l">(optional)</span></label>
        <input id={id('l2')} className="input" value={v.line2} onChange={(e) => set({ line2: e.target.value })} autoComplete="address-line2" />
      </div>
      <div className="field">
        <label className="label" htmlFor={id('city')}>City<Req /></label>
        <input id={id('city')} className="input" value={v.city} onChange={(e) => set({ city: e.target.value })} autoComplete="address-level2" aria-required="true" aria-invalid={bad('city')} aria-describedby={bad('city') ? id('city-err') : undefined} />
        {errors.city && <FieldError id={id('city-err')}>{errors.city}</FieldError>}
      </div>
      <div className="field">
        <label className="label" htmlFor={id('state')}>State<Req /></label>
        <select id={id('state')} className="select" value={v.state} onChange={(e) => set({ state: e.target.value })} aria-required="true" aria-invalid={bad('state')} aria-describedby={bad('state') ? id('state-err') : undefined}>
          <option value="">Select</option>
          {US_STATES.map((s) => <option key={s}>{s}</option>)}
        </select>
        {errors.state && <FieldError id={id('state-err')}>{errors.state}</FieldError>}
      </div>
      <div className="field">
        <label className="label" htmlFor={id('zip')}>ZIP code<Req /></label>
        <input id={id('zip')} className="input num" inputMode="numeric" value={v.zip} onChange={(e) => set({ zip: e.target.value.replace(/\D/g, '').slice(0, 5) })} autoComplete="postal-code" aria-required="true" aria-invalid={bad('zip')} aria-describedby={bad('zip') ? id('zip-err') : undefined} />
        {errors.zip && <FieldError id={id('zip-err')}>{errors.zip}</FieldError>}
      </div>
    </div>
  )
}

/* ---------- Rental type cards ---------- */
export function TypeCards({ type, onChange, name }: { type: PropType; onChange: (t: PropType) => void; name: string }) {
  return (
    <div className="rt" role="radiogroup" aria-label="Rental type">
      <label className={`rt-card ${type === 'LTR' ? 'is-on' : ''}`}>
        <input type="radio" name={name} checked={type === 'LTR'} onChange={() => onChange('LTR')} />
        <Building2 size={20} aria-hidden="true" />
        <strong>Long-term</strong>
        <span>Annual lease or longer</span>
      </label>
      <label className={`rt-card ${type === 'STR' ? 'is-on' : ''}`}>
        <input type="radio" name={name} checked={type === 'STR'} onChange={() => onChange('STR')} />
        <CalendarDays size={20} aria-hidden="true" />
        <strong>Short-term</strong>
        <span>Vacation rental, stays of days or weeks</span>
      </label>
    </div>
  )
}

/* ---------- Other details ---------- */
export interface Details {
  avgStay: AvgStay
  beds: string
  baths: string
  sqft: string
  acquired: string
  goal: string
}

export const emptyDetails = (type: PropType): Details => ({
  avgStay: 'le7',
  beds: '',
  baths: '',
  sqft: '',
  acquired: 'always',
  goal: type === 'STR' ? '100' : '',
})

export const detailsFromProperty = (p: Property): Details => ({
  avgStay: p.avgStay ?? 'le7',
  beds: p.beds ? String(p.beds) : '',
  baths: p.baths ? String(p.baths) : '',
  sqft: p.sqft ? String(p.sqft) : '',
  acquired: p.acquired ?? 'always',
  goal: p.goal ? String(p.goal) : '',
})

const num = (s: string) => (s.trim() === '' ? undefined : Number(s))

export const detailsToProperty = (v: Details, type: PropType): Partial<Property> => ({
  avgStay: type === 'STR' ? v.avgStay : undefined,
  beds: num(v.beds),
  baths: num(v.baths),
  sqft: num(v.sqft),
  acquired: v.acquired,
  goal: num(v.goal),
})

const digits = (s: string, max = 6) => s.replace(/[^\d.]/g, '').slice(0, max)

export function DetailsFields({ type, v, set, idPrefix }: { type: PropType; v: Details; set: (p: Partial<Details>) => void; idPrefix: string }) {
  const thisYear = new Date().getFullYear()
  const years = Array.from({ length: 16 }, (_, i) => String(thisYear - i))
  const id = (s: string) => `${idPrefix}-${s}`
  return (
    <>
      {type === 'STR' && (
        <div className="field">
          <label className="label" htmlFor={id('stay')}>Average guest stay<Req /></label>
          <select id={id('stay')} className="select" value={v.avgStay} onChange={(e) => set({ avgStay: e.target.value as AvgStay })}>
            {(Object.keys(STAY_LABEL) as AvgStay[]).map((k) => <option key={k} value={k}>{STAY_LABEL[k]}</option>)}
          </select>
          <p className="hint">The average stay affects how the rules treat the property. Ask your CPA which applies.</p>
        </div>
      )}

      <fieldset className="opt-details">
        <legend className="label">Details <span className="opt-l">(optional)</span></legend>
        <div className="three">
          <div className="field">
            <label className="label" htmlFor={id('beds')}>Beds</label>
            <input id={id('beds')} className="input num" inputMode="numeric" value={v.beds} onChange={(e) => set({ beds: digits(e.target.value, 2) })} />
          </div>
          <div className="field">
            <label className="label" htmlFor={id('baths')}>Baths</label>
            <input id={id('baths')} className="input num" inputMode="decimal" value={v.baths} onChange={(e) => set({ baths: digits(e.target.value, 3) })} />
          </div>
          <div className="field">
            <label className="label" htmlFor={id('sqft')}>Size (sq ft)</label>
            <input id={id('sqft')} className="input num" inputMode="numeric" value={v.sqft} onChange={(e) => set({ sqft: digits(e.target.value, 6) })} />
          </div>
        </div>
      </fieldset>

      <div className="field">
        <label className="label" htmlFor={id('acq')}>When did you acquire this property?<Req /></label>
        <select id={id('acq')} className="select" value={v.acquired} onChange={(e) => set({ acquired: e.target.value })}>
          <option value="always">Always owned</option>
          {years.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
        <p className="hint">Used to scope reports to the years you owned it.</p>
      </div>

      <div className="field">
        <label className="label" htmlFor={id('goal')}>Annual goal, in hours <span className="opt-l">(optional)</span></label>
        <input id={id('goal')} className="input num" inputMode="numeric" value={v.goal} placeholder={type === 'STR' ? '100' : 'e.g. 250'} onChange={(e) => set({ goal: digits(e.target.value, 5) })} />
        <p className="hint">Shows a progress bar for this property.</p>
      </div>
    </>
  )
}
