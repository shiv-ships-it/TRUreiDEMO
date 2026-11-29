import { SAMPLE_ADDRESSES, STATE_ABBR, parseAddress } from '../data'

/* One small interface so the source of suggestions can change (sample list, Photon, Google...)
   without touching the screens. */
export interface AddressResult {
  label: string
  line1: string
  city: string
  state: string
  zip: string
  lat?: number
  lng?: number
}

interface PhotonFeature {
  geometry?: { coordinates?: [number, number] }
  properties: {
    housenumber?: string
    street?: string
    name?: string
    city?: string
    town?: string
    village?: string
    county?: string
    state?: string
    postcode?: string
    countrycode?: string
  }
}

const PHOTON = 'https://photon.komoot.io/api/'

function fromPhoton(f: PhotonFeature): AddressResult | null {
  const p = f.properties
  if (p.countrycode !== 'US' || !p.street) return null
  const state = (p.state && STATE_ABBR[p.state]) || ''
  const city = p.city ?? p.town ?? p.village ?? p.county ?? ''
  const line1 = [p.housenumber, p.street].filter(Boolean).join(' ')
  const zip = p.postcode?.slice(0, 5) ?? ''
  const label = [line1, city, `${state} ${zip}`.trim()].filter(Boolean).join(', ')
  const [lng, lat] = f.geometry?.coordinates ?? []
  return { label, line1, city, state, zip, lat, lng }
}

/* Free, no key. Photon is an OpenStreetMap search made for type-ahead. Fair use: we debounce
   and only search once there are 4+ characters. OSM house-number coverage is patchy, so the
   caller keeps "use as entered" as a fallback. */
export async function photonSearch(q: string, signal?: AbortSignal): Promise<AddressResult[]> {
  const url = `${PHOTON}?q=${encodeURIComponent(q)}&limit=8&lang=en`
  const res = await fetch(url, { signal })
  if (!res.ok) throw new Error(`Photon ${res.status}`)
  const json = (await res.json()) as { features?: PhotonFeature[] }
  const seen = new Set<string>()
  const out: AddressResult[] = []
  for (const f of json.features ?? []) {
    const r = fromPhoton(f)
    if (r && !seen.has(r.label)) {
      seen.add(r.label)
      out.push(r)
    }
  }
  return out.slice(0, 5)
}

/* Made-up addresses used when offline or when the service finds nothing. No coordinates. */
export function sampleSearch(q: string): AddressResult[] {
  const needle = q.trim().toLowerCase()
  return SAMPLE_ADDRESSES.filter((a) => a.toLowerCase().includes(needle))
    .slice(0, 4)
    .map((label) => ({ label, ...parseAddress(label) }))
}
