/* Open-data lookups for a picked address. All free. Each one is best effort: many US
   addresses have no open street-level photo, so the UI must work without them. */

export interface PropertyImage {
  url: string
  source: 'Mapillary' | 'Panoramax'
  license: string
  link: string
  distanceM: number
}

export interface Lookup {
  image?: PropertyImage
}

const toRad = (d: number) => (d * Math.PI) / 180
function meters(aLat: number, aLng: number, bLat: number, bLng: number) {
  const R = 6371000
  const dLat = toRad(bLat - aLat)
  const dLng = toRad(bLng - aLng)
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2
  return Math.round(2 * R * Math.asin(Math.sqrt(x)))
}

const MAPILLARY_TOKEN = (import.meta.env as Record<string, string | undefined>).VITE_MAPILLARY_TOKEN

/* Mapillary: crowd-sourced street-level photos, CC BY-SA 4.0. Needs a free client token. */
async function mapillary(lat: number, lng: number, signal: AbortSignal): Promise<PropertyImage | null> {
  if (!MAPILLARY_TOKEN) return null
  const d = 0.0015
  const url = `https://graph.mapillary.com/images?access_token=${encodeURIComponent(MAPILLARY_TOKEN)}&fields=id,thumb_1024_url,computed_geometry&bbox=${lng - d},${lat - d},${lng + d},${lat + d}&limit=10`
  const res = await fetch(url, { signal })
  if (!res.ok) return null
  const json = (await res.json()) as { data?: { id: string; thumb_1024_url?: string; computed_geometry?: { coordinates: [number, number] } }[] }
  const best = (json.data ?? [])
    .filter((i) => i.thumb_1024_url && i.computed_geometry)
    .map((i) => ({ i, dist: meters(lat, lng, i.computed_geometry!.coordinates[1], i.computed_geometry!.coordinates[0]) }))
    .sort((a, b) => a.dist - b.dist)[0]
  if (!best) return null
  return {
    url: best.i.thumb_1024_url!,
    source: 'Mapillary',
    license: 'CC BY-SA 4.0',
    link: `https://www.mapillary.com/app/?pKey=${best.i.id}`,
    distanceM: best.dist,
  }
}

interface PanoramaxItem {
  id: string
  geometry?: { coordinates?: [number, number] }
  assets?: { thumb?: { href: string }; sd?: { href: string } }
}

/* Panoramax: open street-level photos (an OpenStreetMap-community project), CC BY-SA 4.0.
   No key needed. US coverage is thin. */
async function panoramax(lat: number, lng: number, signal: AbortSignal): Promise<PropertyImage | null> {
  const d = 0.0015
  const url = `https://api.panoramax.xyz/api/search?bbox=${lng - d},${lat - d},${lng + d},${lat + d}&limit=10`
  const res = await fetch(url, { signal })
  if (!res.ok) return null
  const json = (await res.json()) as { features?: PanoramaxItem[] }
  const best = (json.features ?? [])
    .filter((f) => f.assets?.sd?.href && f.geometry?.coordinates)
    .map((f) => ({ f, dist: meters(lat, lng, f.geometry!.coordinates![1], f.geometry!.coordinates![0]) }))
    .sort((a, b) => a.dist - b.dist)[0]
  if (!best) return null
  return {
    url: best.f.assets!.sd!.href,
    source: 'Panoramax',
    license: 'CC BY-SA 4.0',
    link: `https://api.panoramax.xyz/#focus=pic&pic=${best.f.id}`,
    distanceM: best.dist,
  }
}

export async function findImage(lat: number, lng: number, signal: AbortSignal): Promise<PropertyImage | null> {
  try {
    const m = await mapillary(lat, lng, signal)
    if (m) return m
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e
  }
  try {
    return await panoramax(lat, lng, signal)
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e
    return null
  }
}

/* Aerial photo from the USGS National Map (US government imagery, public domain, no key).
   Covers the whole US, so it works when street-level photos do not. */
export function aerialUrl(lat: number, lng: number, w = 640, h = 400, zoomDeg = 0.0009) {
  const dLng = zoomDeg
  const dLat = (zoomDeg * h) / w
  const bbox = `${lng - dLng},${lat - dLat},${lng + dLng},${lat + dLat}`
  return `https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/export?bbox=${bbox}&bboxSR=4326&imageSR=3857&size=${w},${h}&format=jpg&f=image`
}
