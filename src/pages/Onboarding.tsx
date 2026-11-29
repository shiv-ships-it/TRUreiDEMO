import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Award, Check, Compass, FileCheck, Plus, Timer } from 'lucide-react'
import { RentalArt } from '../components/art'
import { AddressParts, DetailsFields, Req, TypeCards, detailsToProperty, emptyDetails, validateAddr, type AddrErrors, type AddrParts, type Details } from '../components/details'
import { AddressSearch, FieldError, Logo } from '../components/ui'
import { PropertySnapshot } from '../components/PropertySnapshot'
import type { Lookup } from '../services/propertyLookup'
import type { AddressResult } from '../services/addressProvider'
import { GOALS, joinAddress, parseAddress, type Kind, type Property, type PropType } from '../data'
import { useStore } from '../store'

const KINDS: { value: Kind; title: string; eg: string }[] = [
  { value: 'LTR', title: 'Long-term rentals', eg: 'e.g. single-family home, duplex, apartment building, student housing' },
  { value: 'STR', title: 'Short-term rentals', eg: 'e.g. Airbnb or VRBO listing, lake cabin, beach condo, city apartment' },
  { value: 'BOTH', title: 'Both', eg: 'e.g. a duplex on yearly leases plus a cabin on Airbnb' },
]

const GOAL_ICONS = { reps: Award, material: Timer, cpa: FileCheck, explore: Compass }
const STEPS = ['type', 'goals', 'address', 'details'] as const

type NewProperty = Omit<Property, 'id'>
const noAddr: AddrParts = { line1: '', line2: '', city: '', state: '', zip: '' }

export default function Onboarding() {
  const nav = useNavigate()
  const { completeOnboarding } = useStore()
  const [step, setStep] = useState(0)
  const [kind, setKind] = useState<Kind>('BOTH')
  const [goals, setGoals] = useState<string[]>(['reps'])
  const [address, setAddress] = useState('')
  const [name, setName] = useState('')
  const [addr, setAddr] = useState<AddrParts>(noAddr)
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [lookup, setLookup] = useState<Lookup>({})
  const [type, setType] = useState<PropType>('LTR')
  const [d, setD] = useState<Details>(emptyDetails('LTR'))
  const [added, setAdded] = useState<NewProperty[]>([])
  const [err, setErr] = useState(false)
  const [errs, setErrs] = useState<AddrErrors>({})
  const head = useRef<HTMLHeadingElement>(null)

  const current = STEPS[step]
  const street = address ? parseAddress(address).line1 : ''

  useEffect(() => {
    head.current?.focus()
  }, [step])

  const build = (details: Details): NewProperty => ({
    name: name.trim() || addr.line1.trim() || street,
    address: joinAddress({ ...addr, line1: addr.line1.trim() }) || address,
    type,
    line1: addr.line1.trim(),
    line2: addr.line2.trim() || undefined,
    city: addr.city.trim(),
    state: addr.state,
    zip: addr.zip,
    lat: coords?.lat,
    lng: coords?.lng,
    image: lookup.image,
    ...detailsToProperty(details, type),
  })

  const finish = (list: NewProperty[]) => {
    completeOnboarding({ kind, goals: goals.length ? goals : ['explore'], properties: list })
    nav('/app/overview')
  }

  const defaultType = (k: Kind): PropType => (k === 'STR' ? 'STR' : 'LTR')

  const chooseKind = (k: Kind) => {
    setKind(k)
    const t = defaultType(k)
    setType(t)
    setD(emptyDetails(t))
  }

  const toggleGoal = (id: string) =>
    setGoals((g) => {
      if (id === 'explore') return g.includes('explore') ? [] : ['explore']
      const rest = g.filter((x) => x !== 'explore')
      return rest.includes(id) ? rest.filter((x) => x !== id) : [...rest, id]
    })

  const chooseType = (t: PropType) => {
    setType(t)
    setD((x) => ({ ...x, goal: t === 'STR' ? '100' : x.goal === '100' ? '' : x.goal }))
  }

  const pickAddress = (a: string, r?: AddressResult) => {
    setAddress(a)
    setAddr(r ? { line1: r.line1, line2: '', city: r.city, state: r.state, zip: r.zip } : { ...parseAddress(a), line2: '' })
    setCoords(r?.lat !== undefined && r.lng !== undefined ? { lat: r.lat, lng: r.lng } : null)
    setLookup({})
    setErr(false)
  }

  const next = () => {
    if (current === 'address' && !address) {
      setErr(true)
      return
    }
    if (current === 'details') {
      if (!checkAddr()) return
      return finish([...added, build(d)])
    }
    setErr(false)
    setStep((s) => s + 1)
  }

  const checkAddr = () => {
    const found = validateAddr(addr)
    setErrs(found)
    if (Object.keys(found).length) {
      window.setTimeout(() => document.querySelector<HTMLElement>('.addr-parts [aria-invalid="true"]')?.focus(), 0)
      return false
    }
    return true
  }

  const addAnother = () => {
    if (!checkAddr()) return
    setAdded((a) => [...a, build(d)])
    setAddress('')
    setName('')
    setAddr(noAddr)
    setCoords(null)
    setLookup({})
    setType(defaultType(kind))
    setD(emptyDetails(defaultType(kind)))
    setStep(2)
  }

  const skipDetails = () => finish([...added, build(emptyDetails(type))])

  const titles: Record<(typeof STEPS)[number], string> = {
    type: 'What kind of rentals do you own?',
    goals: 'What are your goals with TRUrei?',
    address: added.length ? 'Add another property' : 'Add your first property',
    details: `Tell us about ${street || 'this property'}`,
  }

  return (
    <div className="ob">
      <header className="ob-top">
        <Logo />
        <div className="ob-prog">
          <p className="num">Step {step + 1} of {STEPS.length}</p>
          <ol aria-hidden="true">
            {STEPS.map((s, i) => (
              <li key={s} className={i < step ? 'is-done' : i === step ? 'is-now' : ''} />
            ))}
          </ol>
        </div>
        <button type="button" className="btn btn-quiet ob-skip" onClick={() => finish(added)}>
          Skip setup
        </button>
      </header>

      <main className="ob-main">
        <div className="ob-col">
          <div className="ob-headrow">
            <h1 ref={head} tabIndex={-1}>{titles[current]}</h1>
            {current === 'details' && (
              <button type="button" className="btn btn-quiet btn-sm" onClick={skipDetails}>
                Skip details
              </button>
            )}
          </div>

          {current === 'type' && (
            <>
              <p className="ob-sub">Pick the one that fits best. You can add the other kind later.</p>
              <div className="rows-pick" role="radiogroup" aria-label="Rental type">
                {KINDS.map((k) => (
                  <label key={k.value} className={`pick ${kind === k.value ? 'is-on' : ''}`}>
                    <input type="radio" name="kind" value={k.value} checked={kind === k.value} onChange={() => chooseKind(k.value)} />
                    <span className="pick-art"><RentalArt kind={k.value} /></span>
                    <span className="pick-text">
                      <strong>{k.title}</strong>
                      <span>{k.eg}</span>
                    </span>
                    <span className="pick-check" aria-hidden="true"><Check size={14} /></span>
                  </label>
                ))}
              </div>
              <p className="ob-fine">How hours count differs for each type. We explain it on your dashboard.</p>
            </>
          )}

          {current === 'goals' && (
            <>
              <p className="ob-sub">Pick all that apply. It decides which numbers we show first.</p>
              <div className="rows-pick" role="group" aria-label="Goals">
                {GOALS.map((g) => {
                  const Icon = GOAL_ICONS[g.id]
                  const on = goals.includes(g.id)
                  return (
                    <label key={g.id} className={`pick pick-goal ${on ? 'is-on' : ''}`}>
                      <input type="checkbox" checked={on} onChange={() => toggleGoal(g.id)} />
                      <span className="pick-icon"><Icon size={22} aria-hidden="true" /></span>
                      <span className="pick-text">
                        <strong>{g.title}</strong>
                        <span>{g.desc}</span>
                      </span>
                      <span className="pick-check" aria-hidden="true"><Check size={14} /></span>
                    </label>
                  )
                })}
              </div>
            </>
          )}

          {current === 'address' && (
            <>
              <p className="ob-sub">Hours are logged against a property. You can add more at any time.</p>
              {added.length > 0 && <p className="ob-added">{added.length} {added.length === 1 ? 'property' : 'properties'} added so far.</p>}
              <div className="ob-form">
                <div className="field">
                  <span className="label">Address</span>
                  <AddressSearch value={address} onChange={pickAddress} invalid={err} describedBy={err ? 'addr-err' : undefined} />
                  {err && <FieldError id="addr-err">Enter a property address to continue, or skip setup.</FieldError>}
                  {!address && <p className="hint">Start with the house number, for example “1600 Pennsylvania Ave”.</p>}
                </div>
                {coords && <PropertySnapshot lat={coords.lat} lng={coords.lng} onData={setLookup} />}
              </div>
            </>
          )}

          {current === 'details' && (
            <>
              <p className="ob-sub">Check the details we filled in and add a few more. You can change any of this later.</p>
              <div className="ob-form">
                <AddressParts v={addr} set={(p) => setAddr((a) => ({ ...a, ...p }))} idPrefix="ob-addr" errors={errs} />
                <div className="field">
                  <label className="label" htmlFor="ob-name">Property name <span className="opt-l">(optional)</span></label>
                  <input id="ob-name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder={addr.line1 || 'e.g. Lakeview Cabin'} />
                  <p className="hint">Leave blank to use the street address.</p>
                </div>
                <div className="field">
                  <span className="label">Rental type<Req /></span>
                  <TypeCards type={type} onChange={chooseType} name="ob-rt" />
                </div>
                <DetailsFields type={type} v={d} set={(p) => setD((x) => ({ ...x, ...p }))} idPrefix="ob" />
              </div>
            </>
          )}

          <div className="ob-actions">
            {current === 'details' && (
              <button type="button" className="btn btn-secondary btn-lg btn-block" onClick={addAnother}>
                <Plus size={18} aria-hidden="true" /> Add another property
              </button>
            )}
            <button type="button" className="btn btn-primary btn-lg btn-block" onClick={next} disabled={current === 'goals' && goals.length === 0}>
              {current === 'details' ? 'Finish setup' : 'Continue'}
            </button>
            {step > 0 && (
              <div className="ob-sub-actions">
                <button type="button" className="btn btn-quiet" onClick={() => setStep((s) => s - 1)}>
                  <ArrowLeft size={17} aria-hidden="true" /> Back
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
