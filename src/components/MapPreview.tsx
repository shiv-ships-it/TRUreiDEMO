import { MapPin } from 'lucide-react'

/* Location preview from OpenStreetMap's own embed: free, no key. The embed loads from
   openstreetmap.org, so opening it shares the coordinates with them. */
export function MapPreview({ lat, lng }: { lat: number; lng: number }) {
  const dLng = 0.0035
  const dLat = 0.0022
  const bbox = `${lng - dLng},${lat - dLat},${lng + dLng},${lat + dLat}`
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${lat},${lng}`
  return (
    <figure className="map-preview">
      <iframe title="Map showing the property location" src={src} loading="lazy" referrerPolicy="no-referrer" />
      <figcaption>
        <MapPin size={14} aria-hidden="true" />
        <a href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=18/${lat}/${lng}`} target="_blank" rel="noreferrer">
          View larger map
        </a>
      </figcaption>
    </figure>
  )
}
