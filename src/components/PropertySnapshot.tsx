import { useEffect, useState } from 'react'
import { MapPin } from 'lucide-react'
import { MapPreview } from './MapPreview'
import { Seg } from './ui'
import { aerialUrl, findImage, type Lookup } from '../services/propertyLookup'

/* Everything we can learn about a picked address from open data, fetched at the same time:
   an aerial photo (USGS), the map, and a nearby street-level photo if any. */
export function PropertySnapshot({ lat, lng, onData }: { lat: number; lng: number; onData?: (l: Lookup) => void }) {
  const [state, setState] = useState<{ key: string; loading: boolean; data: Lookup }>({ key: '', loading: true, data: {} })
  const [view, setView] = useState<'aerial' | 'map'>('aerial')
  const [aerialOk, setAerialOk] = useState(true)
  const key = `${lat},${lng}`

  useEffect(() => {
    setAerialOk(true)
    const ctrl = new AbortController()
    setState({ key, loading: true, data: {} })
    findImage(lat, lng, ctrl.signal).then((image) => {
      if (ctrl.signal.aborted) return
      const data: Lookup = { image: image ?? undefined }
      setState({ key, loading: false, data })
      onData?.(data)
    })
    return () => ctrl.abort()
    // onData is intentionally not a dependency: callers pass a new function each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lat, lng])

  const { loading, data } = state.key === key ? state : { loading: true, data: {} as Lookup }
  const img = data.image
  const showAerial = view === 'aerial' && aerialOk

  return (
    <div className="snap">
      <div className="snap-view">
        <Seg label="Property view" value={view} onChange={setView} options={[{ value: 'aerial', label: 'Aerial photo' }, { value: 'map', label: 'Map' }]} />
        {showAerial ? (
          <figure className="aerial">
            <div className="aerial-frame">
              <img src={aerialUrl(lat, lng)} alt="Aerial photo of the area around the address" onError={() => setAerialOk(false)} referrerPolicy="no-referrer" />
              <span className="aerial-pin" aria-hidden="true" />
            </div>
            <figcaption>Aerial photo from the USGS National Map (US government imagery, public domain). The dot marks the address and can be off by a few metres.</figcaption>
          </figure>
        ) : (
          <MapPreview lat={lat} lng={lng} />
        )}
        {view === 'aerial' && !aerialOk && <p className="snap-empty">No aerial photo available here, so the map is shown.</p>}
      </div>

      <div className="snap-photo" aria-live="polite">
        {img ? (
          <figure>
            <img src={img.url} alt="Street-level photo near the address" loading="lazy" referrerPolicy="no-referrer" />
            <figcaption>
              Street-level photo about {img.distanceM} m from the address, so it may not show the property. {img.source}, {img.license}.{' '}
              <a href={img.link} target="_blank" rel="noreferrer">Source</a>
            </figcaption>
          </figure>
        ) : (
          <p className="snap-empty">
            {loading ? 'Looking for a street-level photo…' : 'No open street-level photo was found for this address. Open data covers only some streets.'}
          </p>
        )}
      </div>

      <dl className="snap-facts">
        <div><dt>Coordinates</dt><dd className="num"><MapPin size={14} aria-hidden="true" /> {lat.toFixed(5)}, {lng.toFixed(5)}</dd></div>
      </dl>
      <p className="hint">Bedrooms, bathrooms, year built, parcel number and lot size aren’t in free open data. Enter them yourself below.</p>
    </div>
  )
}
