import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Building2, Plus } from 'lucide-react'
import { EmptyState } from '../components/parts'
import { RentalArt } from '../components/art'
import { AddressSearch, Dialog, FieldError, useToast } from '../components/ui'
import { fmtHours, formatDate, hours, totals, yearOf } from '../calc'
import { joinAddress, parseAddress, type Property, type PropType } from '../data'
import { PropertySnapshot } from '../components/PropertySnapshot'
import { aerialUrl, type Lookup } from '../services/propertyLookup'
import type { AddressResult } from '../services/addressProvider'
import { AddressParts, DetailsFields, Req, TypeCards, validateAddr, type AddrErrors, detailsFromProperty, detailsToProperty, emptyDetails, type Details } from '../components/details'
import { useStore } from '../store'


function PropertyForm({ property, onClose }: { property?: Property; onClose: () => void }) {
  const { addProperty, updateProperty } = useStore()
  const toast = useToast()
  const [name, setName] = useState(property?.name ?? '')
  const [address, setAddress] = useState(property?.address ?? '')
  const [line1, setLine1] = useState(property?.line1 ?? parseAddress(property?.address ?? '').line1)
  const [line2, setLine2] = useState(property?.line2 ?? '')
  const [city, setCity] = useState(property?.city ?? '')
  const [state, setState] = useState(property?.state ?? '')
  const [zip, setZip] = useState(property?.zip ?? '')
  const [type, setType] = useState<PropType>(property?.type ?? 'LTR')
  const [d, setD] = useState<Details>(property ? detailsFromProperty(property) : emptyDetails('LTR'))
  const [addrErr, setAddrErr] = useState(false)
  const [errs, setErrs] = useState<AddrErrors>({})
  const [lookup, setLookup] = useState<Lookup>({})
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(property?.lat !== undefined && property?.lng !== undefined ? { lat: property.lat, lng: property.lng } : null)

  const pick = (a: string, r?: AddressResult) => {
    setAddress(a)
    const p = r ?? parseAddress(a)
    setLine1(p.line1)
    setCity(p.city)
    setState(p.state)
    setZip(p.zip)
    setCoords(r?.lat !== undefined && r.lng !== undefined ? { lat: r.lat, lng: r.lng } : null)
    setLookup({})
    setAddrErr(false)
  }

  const chooseType = (t: PropType) => {
    setType(t)
    if (!property && (d.goal === '' || d.goal === '100')) setD((x) => ({ ...x, goal: t === 'STR' ? '100' : '' }))
  }

  const save = (e: FormEvent) => {
    e.preventDefault()
    if (!address && !property) {
      setAddrErr(true)
      return
    }
    const found = validateAddr({ line1, line2, city, state, zip })
    setErrs(found)
    if (Object.keys(found).length) {
      window.setTimeout(() => document.querySelector<HTMLElement>('.addr-parts [aria-invalid="true"]')?.focus(), 0)
      return
    }
    const full = joinAddress({ line1: line1.trim(), line2: line2.trim(), city: city.trim(), state: state.trim(), zip: zip.trim() })
    const data = {
      name: name.trim() || line1.trim(),
      address: full || address,
      line1: line1.trim(),
      line2: line2.trim() || undefined,
      city: city.trim(),
      state: state.trim(),
      zip: zip.trim(),
      lat: coords?.lat,
      lng: coords?.lng,
      image: lookup.image ?? property?.image,
      type,
      ...detailsToProperty(d, type),
    }
    if (property) {
      updateProperty(property.id, data)
      toast('Property updated.')
    } else {
      addProperty(data)
      toast('Property added.')
    }
    onClose()
  }

  return (
    <form onSubmit={save} noValidate className="sheet-form">
      <div className="sheet-body">
        <div className="field">
          <span className="label">Address<Req /></span>
          <AddressSearch value={address} onChange={pick} invalid={addrErr && !address} describedBy={addrErr ? 'pf-addr-err' : undefined} />
          {addrErr && <FieldError id="pf-addr-err">Enter the property address.</FieldError>}
          {!address && <p className="hint">Start with the house number, for example “1600 Pennsylvania Ave”.</p>}
        </div>
        {coords && <PropertySnapshot lat={coords.lat} lng={coords.lng} onData={setLookup} />}

        {(address || property) && (
          <AddressParts v={{ line1, line2, city, state, zip }} set={(p) => { if (p.line1 !== undefined) setLine1(p.line1); if (p.line2 !== undefined) setLine2(p.line2); if (p.city !== undefined) setCity(p.city); if (p.state !== undefined) setState(p.state); if (p.zip !== undefined) setZip(p.zip) }} idPrefix="pf" errors={errs} />
        )}

        <div className="field">
          <label className="label" htmlFor="pf-name">Property name <span className="opt-l">(optional)</span></label>
          <input id="pf-name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder={line1 || 'e.g. Lakeview Cabin'} />
          <p className="hint">Leave blank to use the street address.</p>
        </div>

        <div className="field">
          <span className="label">Rental type<Req /></span>
          <TypeCards type={type} onChange={chooseType} name="pf-rt" />
        </div>

        <DetailsFields type={type} v={d} set={(p) => setD((x) => ({ ...x, ...p }))} idPrefix="pf" />
      </div>
      <div className="sheet-foot">
        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn btn-primary">{property ? 'Save changes' : 'Add property'}</button>
      </div>
    </form>
  )
}

export default function Properties() {
  const { properties, entries, taxYear, updateProperty } = useStore()
  const toast = useToast()
  const [editing, setEditing] = useState<string | 'new' | null>(null)
  const [confirm, setConfirm] = useState<string | null>(null)

  const active = properties.filter((p) => !p.archived)
  const archived = properties.filter((p) => p.archived)
  const editingProp = editing && editing !== 'new' ? properties.find((p) => p.id === editing) : undefined

  const stats = (id: string) => {
    const list = entries.filter((e) => e.propertyId === id)
    const year = list.filter((e) => yearOf(e.date) === taxYear)
    const last = list.map((e) => e.date).sort().at(-1)
    return { counted: totals(year).counted, n: year.length, last }
  }

  const archive = (id: string) => {
    updateProperty(id, { archived: true })
    setConfirm(null)
    toast('Property archived. Its entries are kept.', { label: 'Undo', run: () => updateProperty(id, { archived: false }) })
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Properties</h1>
          <p className="page-sub">Hours for {taxYear}. Entries are logged against a property.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>
          <Plus size={17} aria-hidden="true" /> Add property
        </button>
      </div>

      {active.length === 0 ? (
        <section className="panel">
          <EmptyState
            icon={<Building2 size={26} />}
            title="No properties yet"
            why="Properties are what your hours are logged against, and they let you see where your time goes."
            action={<button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>Add your first property</button>}
            hint="You can add the rest any time."
          />
        </section>
      ) : (
        <ul className="plist">
          {active.map((p) => {
            const s = stats(p.id)
            const pct = p.goal ? Math.min(100, (hours(s.counted) / p.goal) * 100) : 0
            return (
              <li key={p.id} className="prop">
                <div className="prop-ico" aria-hidden={p.image ? undefined : true}>
                  {p.image ? <img src={p.image.url} alt="" loading="lazy" referrerPolicy="no-referrer" title={`Photo: ${p.image.source}, ${p.image.license}`} /> : p.lat !== undefined && p.lng !== undefined ? <img src={aerialUrl(p.lat, p.lng, 152, 120)} alt="" loading="lazy" referrerPolicy="no-referrer" title="Aerial photo: USGS National Map" /> : <RentalArt kind={p.type} />}
                </div>
                <div className="prop-main">
                  <h2>{p.name}</h2>
                  <p>{p.address}</p>
                  {p.goal ? (
                    <div className="prop-goal">
                      <div className="meter" role="img" aria-label={`${fmtHours(s.counted)} of ${p.goal} hours`}><i style={{ width: `${pct}%` }} /></div>
                      <span className="num">{fmtHours(s.counted)} of {p.goal}h goal</span>
                    </div>
                  ) : null}
                </div>
                <span className="tag tag-accent">{p.type === 'LTR' ? 'Long-term' : 'Short-term'}</span>
                <dl className="prop-stats num">
                  <div><dt>Counted hours</dt><dd>{fmtHours(s.counted)}h</dd></div>
                  <div><dt>Entries</dt><dd>{s.n}</dd></div>
                  <div><dt>Last entry</dt><dd>{s.last ? formatDate(s.last, false) : 'None'}</dd></div>
                </dl>
                <div className="prop-act">
                  <button type="button" className="btn btn-quiet btn-sm" onClick={() => setEditing(p.id)}>Edit</button>
                  <Link to="/app/entries" className="btn btn-quiet btn-sm">View entries</Link>
                  {confirm === p.id ? (
                    <span className="confirm">
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => archive(p.id)}>Archive</button>
                      <button type="button" className="btn btn-quiet btn-sm" onClick={() => setConfirm(null)}>Cancel</button>
                    </span>
                  ) : (
                    <button type="button" className="btn btn-quiet btn-sm" onClick={() => setConfirm(p.id)}>Archive</button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {archived.length > 0 && (
        <details className="archived">
          <summary>Archived ({archived.length})</summary>
          <ul>
            {archived.map((p) => (
              <li key={p.id}>
                <span>{p.name}</span>
                <span>
                  <button type="button" className="btn btn-quiet btn-sm" onClick={() => setEditing(p.id)}>Edit</button>
                  <button type="button" className="btn btn-quiet btn-sm" onClick={() => updateProperty(p.id, { archived: false })}>Restore</button>
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}

      <Dialog open={editing !== null} onClose={() => setEditing(null)} variant="wide" title={editingProp ? 'Edit property' : 'Add property'}>
        {editing && <PropertyForm key={editing} property={editingProp} onClose={() => setEditing(null)} />}
      </Dialog>
    </div>
  )
}
