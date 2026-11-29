export type Who = 'me' | 'spouse' | 'contractor'
export type PropType = 'LTR' | 'STR'
export type Kind = 'LTR' | 'STR' | 'BOTH'

export type AvgStay = 'le7' | '8to30' | 'gt30'

export interface Property {
  id: string
  name: string
  address: string
  type: PropType
  archived?: boolean
  line1?: string
  line2?: string
  city?: string
  state?: string
  zip?: string
  avgStay?: AvgStay // short-term only
  goal?: number // optional annual goal in hours
  acquired?: string // 'always' or a year such as '2022'
  lat?: number
  lng?: number
  image?: { url: string; source: string; license: string; link: string; distanceM: number }
  beds?: number
  baths?: number
  sqft?: number
}

export const GOALS = [
  { id: 'reps', title: 'Qualify as a Real Estate Professional', desc: 'Track toward more than 750 hours and more than half of your working time.' },
  { id: 'material', title: 'Show material participation', desc: 'Track hours property by property, mainly for short-term rentals.' },
  { id: 'cpa', title: 'Keep an audit-ready log for my CPA', desc: 'Dated entries, evidence on each entry, and exports.' },
  { id: 'explore', title: 'Just exploring', desc: 'Look around first. You can set goals later.' },
] as const

export function parseAddress(a: string) {
  const parts = a.split(',').map((s) => s.trim())
  const m = (parts[2] ?? '').match(/^([A-Za-z]{2})\s*(\d{5})?/)
  return { line1: parts[0] ?? a, city: parts[1] ?? '', state: m?.[1]?.toUpperCase() ?? '', zip: m?.[2] ?? '' }
}

export function joinAddress(p: { line1: string; line2?: string; city: string; state: string; zip: string }) {
  return [p.line1 + (p.line2 ? ` ${p.line2}` : ''), p.city, `${p.state} ${p.zip}`.trim()].filter(Boolean).join(', ')
}

export interface Entry {
  id: string
  date: string // YYYY-MM-DD, when the activity happened
  minutes: number
  propertyId: string
  who: Who
  category: string
  title: string
  description: string // optional notes
  activityType?: string
  start?: string // HH:MM, when entered as start/end
  end?: string
  loggedAt: string // ISO, when it was written down
  files: string[]
}

export const CATEGORIES = [
  'Administrative',
  'Tenant Communication',
  'Guest Relations',
  'Property Maintenance',
  'Property Improvements',
  'Rental Management',
  'Marketing',
  'Property Selling',
  'Property Acquisition',
  'Property Development',
  'Operations',
  'Legal',
  'Other',
]

export const GENERAL_ID = 'general'

export const ACTIVITY_TYPES = [
  'Maintenance',
  'Repairs',
  'Cleaning and turnover',
  'Showing and leasing',
  'Communication',
  'Administration',
  'Research and purchasing',
  'Travel',
  'Other',
]

export const typeFor = (category: string) =>
  ({
    'Tenant Communication': 'Communication',
    'Guest Relations': 'Communication',
    'Property Maintenance': 'Maintenance',
    'Property Improvements': 'Repairs',
    'Rental Management': 'Administration',
    Administrative: 'Administration',
    Marketing: 'Administration',
    Operations: 'Cleaning and turnover',
    'Property Acquisition': 'Research and purchasing',
    Legal: 'Administration',
  })[category] ?? 'Other'

export const QUICK_FILL = [
  { title: 'Called a tenant about a repair request', label: 'Tenant call', activityType: 'Communication', minutes: 30, category: 'Tenant Communication' },
  { title: 'Hardware store run for repair materials', label: 'Hardware store run', activityType: 'Maintenance', minutes: 90, category: 'Property Maintenance' },
  { title: 'Collected rent and checked payments', label: 'Collect rent', activityType: 'Administration', minutes: 30, category: 'Rental Management' },
  { title: 'Reviewed rent roll and expenses', label: 'Rent roll review', activityType: 'Administration', minutes: 60, category: 'Administrative' },
  { title: 'Toured a possible purchase', label: 'Tour a purchase', activityType: 'Research and purchasing', minutes: 180, category: 'Property Acquisition' },
]

export const titleOf = (e: { title?: string; description: string }) => e.title || e.description

export const WHO_LABEL: Record<Who, string> = {
  me: 'Me',
  spouse: 'Spouse',
  contractor: 'Contractor or manager',
}

export const countsTowardMine = (w: Who) => w === 'me'

export const SAMPLE_ADDRESSES = [
  '418 Alder Street, Fresno, CA 93703',
  '92 Lakeview Court, Big Bear Lake, CA 92315',
  '1507 Marigold Avenue, Sacramento, CA 95819',
  '260 Cedar Lane, Austin, TX 78704',
  '77 Harbor View Road, Portland, ME 04101',
  '3310 Birchwood Drive, Boise, ID 83702',
  '15 Orchard Way, Asheville, NC 28801',
  '845 Summit Ridge Road, Denver, CO 80206',
]

export const uid = () => Math.random().toString(36).slice(2, 10)

const pad = (n: number) => String(n).padStart(2, '0')
export const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface Template {
  d: string
  c: string
  t?: PropType
  m: number[]
}

const TEMPLATES: Template[] = [
  { d: 'Called tenant about a repair request and scheduled the visit', c: 'Tenant Communication', t: 'LTR', m: [30, 45, 60] },
  { d: 'Screened applicants and returned calls', c: 'Rental Management', t: 'LTR', m: [90, 120, 150] },
  { d: 'Replaced fixtures and patched drywall', c: 'Property Maintenance', m: [180, 240, 300] },
  { d: 'Hardware store run for repair materials', c: 'Property Maintenance', m: [60, 90, 120] },
  { d: 'Reconciled rent and expenses for the month', c: 'Administrative', m: [60, 90, 120] },
  { d: 'Monthly portfolio review and rent roll check', c: 'Rental Management', m: [90, 120] },
  { d: 'Answered guest messages and coordinated check-in', c: 'Guest Relations', t: 'STR', m: [30, 45, 60] },
  { d: 'Updated listing photos, description and pricing', c: 'Marketing', t: 'STR', m: [90, 120, 180] },
  { d: 'Coordinated turnover cleaning and restocked supplies', c: 'Operations', t: 'STR', m: [60, 90, 120] },
  { d: 'Painted rooms and touched up trim', c: 'Property Improvements', m: [360, 420, 480] },
  { d: 'Met a contractor for a bid walkthrough', c: 'Property Improvements', m: [60, 90, 120] },
  { d: 'Toured a possible purchase and ran the numbers', c: 'Property Acquisition', m: [180, 240, 300] },
  { d: 'Reviewed lease terms with the property attorney', c: 'Legal', m: [45, 60] },
  { d: 'Seasonal maintenance: filters, gutters, smoke detectors', c: 'Property Maintenance', m: [180, 240, 330] },
]

export function sampleProperties(): Property[] {
  const mk = (id: string, name: string, address: string, type: PropType, extra: Partial<Property> = {}): Property => ({
    id,
    name,
    address,
    type,
    ...parseAddress(address),
    acquired: 'always',
    ...extra,
  })
  return [
    mk('p1', 'Alder Street duplex', '418 Alder Street, Fresno, CA 93703', 'LTR'),
    mk('p2', 'Lakeview cabin', '92 Lakeview Court, Big Bear Lake, CA 92315', 'STR', { avgStay: 'le7', goal: 100 }),
    mk('p3', 'Marigold Avenue house', '1507 Marigold Avenue, Sacramento, CA 95819', 'LTR'),
  ]
}

/** Synthetic entries for the previous and current tax year, up to yesterday. */
export function sampleEntries(properties: Property[]): Entry[] {
  const rand = rng(20260);
  const now = new Date()
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1)
  const out: Entry[] = []
  for (let d = new Date(now.getFullYear() - 1, 0, 1); d <= end; d.setDate(d.getDate() + 1)) {
    if (rand() > 0.55) continue
    const prop = properties[Math.floor(rand() * properties.length)]
    const pool = TEMPLATES.filter((t) => !t.t || t.t === prop.type)
    const tpl = pool[Math.floor(rand() * pool.length)]
    const minutes = tpl.m[Math.floor(rand() * tpl.m.length)]
    const r = rand()
    const who: Who = r < 0.08 ? 'spouse' : r < 0.14 ? 'contractor' : 'me'
    const date = toISO(d)
    const lag = rand() < 0.15 ? 1 + Math.floor(rand() * 3) : 0
    const logged = new Date(d.getFullYear(), d.getMonth(), d.getDate() + lag, 18, 5 + Math.floor(rand() * 50))
    out.push({
      id: uid(),
      date,
      minutes,
      propertyId: prop.id,
      who,
      category: tpl.c,
      title: tpl.d,
      description: '',
      activityType: typeFor(tpl.c),
      loggedAt: logged.toISOString(),
      files: [],
    })
  }
  return out
}

export const US_STATES = 'AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC'.split(' ')

export const STATE_ABBR: Record<string, string> = {
  Alabama: 'AL', Alaska: 'AK', Arizona: 'AZ', Arkansas: 'AR', California: 'CA', Colorado: 'CO', Connecticut: 'CT', Delaware: 'DE',
  'District of Columbia': 'DC', Florida: 'FL', Georgia: 'GA', Hawaii: 'HI', Idaho: 'ID', Illinois: 'IL', Indiana: 'IN', Iowa: 'IA',
  Kansas: 'KS', Kentucky: 'KY', Louisiana: 'LA', Maine: 'ME', Maryland: 'MD', Massachusetts: 'MA', Michigan: 'MI', Minnesota: 'MN',
  Mississippi: 'MS', Missouri: 'MO', Montana: 'MT', Nebraska: 'NE', Nevada: 'NV', 'New Hampshire': 'NH', 'New Jersey': 'NJ',
  'New Mexico': 'NM', 'New York': 'NY', 'North Carolina': 'NC', 'North Dakota': 'ND', Ohio: 'OH', Oklahoma: 'OK', Oregon: 'OR',
  Pennsylvania: 'PA', 'Rhode Island': 'RI', 'South Carolina': 'SC', 'South Dakota': 'SD', Tennessee: 'TN', Texas: 'TX', Utah: 'UT',
  Vermont: 'VT', Virginia: 'VA', Washington: 'WA', 'West Virginia': 'WV', Wisconsin: 'WI', Wyoming: 'WY',
}

/* Documents */
export const DOC_TYPES = ['Receipt', 'Lease', 'Closing or purchase', 'Insurance', 'Tax form', 'Photo', 'Other'] as const
export type DocType = (typeof DOC_TYPES)[number]
export const MAX_FILE_BYTES = 5 * 1024 * 1024 // demo limit: 5 MB per file

export interface Doc {
  id: string
  name: string
  type: DocType
  propertyId: string // a property id or GENERAL_ID
  year: number
  addedAt: string // ISO
  size: number
  mime: string
  entryId?: string
  shared: boolean // shared with the user's CPA
}

export const guessDocType = (mime: string, name: string): DocType => {
  if (/lease/i.test(name)) return 'Lease'
  if (/receipt|invoice/i.test(name)) return 'Receipt'
  if (/insurance|policy/i.test(name)) return 'Insurance'
  if (/closing|settlement|deed/i.test(name)) return 'Closing or purchase'
  if (/1099|k-?1|w-?2|1040/i.test(name)) return 'Tax form'
  if (mime.startsWith('image/')) return 'Photo'
  return 'Other'
}
