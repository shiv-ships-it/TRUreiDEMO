import { GENERAL_ID, countsTowardMine, titleOf, type Entry, type Property } from './data'

export const yearOf = (iso: string) => Number(iso.slice(0, 4))

export function formatDate(iso: string, withYear = true) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(withYear ? { year: 'numeric' } : {}),
  })
}

export function formatDay(iso: string) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

export function formatLogged(iso: string) {
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}

export function formatDuration(min: number) {
  const h = Math.floor(min / 60)
  const m = min % 60
  if (h && m) return `${h}h ${m}m`
  if (h) return `${h}h`
  return `${m}m`
}

/** Hours as a short decimal, e.g. 12.5 */
export function hours(min: number) {
  return Math.round(min / 6) / 10
}

export const fmtHours = (min: number) => hours(min).toLocaleString('en-US', { maximumFractionDigits: 1 })

export interface Totals {
  counted: number // minutes
  notCounted: number // minutes
}

export function totals(entries: Entry[]): Totals {
  let counted = 0
  let notCounted = 0
  for (const e of entries) {
    if (countsTowardMine(e.who)) counted += e.minutes
    else notCounted += e.minutes
  }
  return { counted, notCounted }
}

/** Estimated yearly hours of other work, and the target that follows from it. */
export function targetFor(jobHoursPerWeek: number, weeksPerYear = 50) {
  const jobYear = Math.round(jobHoursPerWeek * weeksPerYear)
  // More than 750 hours, and more than the hours spent on other work.
  return { jobYear, target: Math.max(751, jobYear + 1) }
}

export interface Bar {
  key: string
  label: string
  counted: number
  notCounted: number
}

export function byProperty(entries: Entry[], properties: Property[]): Bar[] {
  const general = entries.filter((e) => e.propertyId === GENERAL_ID)
  const list = properties.map((p) => ({ key: p.id, label: p.name, ...totals(entries.filter((e) => e.propertyId === p.id)) }))
  if (general.length) list.push({ key: GENERAL_ID, label: 'General', ...totals(general) })
  return list
    .filter((b) => b.counted + b.notCounted > 0)
    .sort((a, b) => b.counted - a.counted)
}

export function byCategory(entries: Entry[]): Bar[] {
  const map = new Map<string, Entry[]>()
  for (const e of entries) map.set(e.category || 'Uncategorized', [...(map.get(e.category || 'Uncategorized') ?? []), e])
  return [...map.entries()]
    .map(([k, list]) => ({ key: k, label: k, ...totals(list) }))
    .sort((a, b) => b.counted - a.counted)
}

export type Pace =
  | { state: 'met' }
  | { state: 'closed'; short: number }
  | { state: 'future' }
  | { state: 'on' | 'behind'; remaining: number; perMonth: number; daysLeft: number }

export function pace(countedHrs: number, target: number, year: number): Pace {
  const now = new Date()
  const cy = now.getFullYear()
  if (countedHrs >= target) return { state: 'met' }
  if (year < cy) return { state: 'closed', short: target - countedHrs }
  if (year > cy) return { state: 'future' }
  const start = new Date(year, 0, 1).getTime()
  const end = new Date(year + 1, 0, 1).getTime()
  const elapsed = Math.max(1, (now.getTime() - start) / 86400000)
  const left = Math.max(1, (end - now.getTime()) / 86400000)
  const projected = (countedHrs / elapsed) * 365
  const remaining = target - countedHrs
  return {
    state: projected >= target ? 'on' : 'behind',
    remaining,
    perMonth: remaining / (left / 30.4),
    daysLeft: Math.ceil(left),
  }
}

export function csvFor(entries: Entry[], properties: Property[], whoLabel: Record<string, string>) {
  const q = (s: string) => `"${s.replace(/"/g, '""')}"`
  const name = (id: string) => (id === GENERAL_ID ? 'General' : properties.find((p) => p.id === id)?.name ?? '')
  const addr = (id: string) => properties.find((p) => p.id === id)?.address ?? ''
  const rows = [
    ['Activity date', 'Logged at', 'Hours', 'Property', 'Address', 'Performed by', 'Counts toward my hours', 'Activity type', 'Category', 'Title', 'Notes'],
    ...[...entries]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((e) => [
        e.date,
        e.loggedAt,
        String(hours(e.minutes)),
        name(e.propertyId),
        addr(e.propertyId),
        whoLabel[e.who],
        countsTowardMine(e.who) ? 'Yes' : 'No',
        e.activityType ?? '',
        e.category,
        titleOf(e),
        e.description && e.title ? e.description : '',
      ]),
  ]
  return rows.map((r) => r.map(q).join(',')).join('\r\n')
}

export function download(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
