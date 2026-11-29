import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { GENERAL_ID, guessDocType, sampleEntries, sampleProperties, uid, type Doc, type DocType, type Entry, type Kind, type Property } from './data'
import { allFileKeys, delFile, putFile } from './services/fileStore'

interface State {
  signedIn: boolean
  email: string
  name: string
  onboarded: boolean
  kind: Kind
  jobHours: number
  jobWeeks: number
  goals: string[]
  properties: Property[]
  entries: Entry[]
  docs: Doc[]
  taxYear: number
  invited: boolean
}

const KEY = 'trurei-demo-v1'

const blank = (): State => ({
  signedIn: false,
  email: '',
  name: '',
  onboarded: false,
  kind: 'BOTH',
  jobHours: 0,
  jobWeeks: 50,
  goals: ['reps'],
  properties: [],
  entries: [],
  docs: [],
  taxYear: new Date().getFullYear(),
  invited: false,
})

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...blank(), ...JSON.parse(raw) }
  } catch {
    /* ignore corrupt storage */
  }
  return blank()
}

const nameFromEmail = (email: string) => {
  const local = email.split('@')[0].replace(/[._-]+/g, ' ').trim()
  return local ? local.charAt(0).toUpperCase() + local.slice(1).split(' ')[0].slice(0) : 'there'
}

export interface NewDocMeta {
  name?: string
  type?: DocType
  propertyId?: string
  year: number
  entryId?: string
  shared?: boolean
}

export interface Actions {
  signIn: (email: string) => void
  signUp: (email: string) => void
  signInDemo: () => void
  signOut: () => void
  completeOnboarding: (v: { kind: Kind; goals: string[]; properties: Omit<Property, 'id'>[] }) => void
  addProperty: (p: Omit<Property, 'id'>) => void
  updateProperty: (id: string, patch: Partial<Property>) => void
  addEntry: (e: Omit<Entry, 'id' | 'loggedAt'>) => string
  addDocuments: (items: { file: File; meta: NewDocMeta }[]) => Promise<Doc[]>
  updateDoc: (id: string, patch: Partial<Doc>) => void
  deleteDoc: (id: string) => void
  restoreDoc: (d: Doc) => void
  updateEntry: (id: string, patch: Partial<Entry>) => void
  deleteEntry: (id: string) => void
  restoreEntry: (e: Entry) => void
  loadSample: () => void
  resetFresh: () => void
  setTaxYear: (y: number) => void
  setJobHours: (h: number) => void
  setJobWeeks: (w: number) => void
  markInvited: () => void
}

const Ctx = createContext<(State & Actions) | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(s))
    } catch {
      /* storage full or blocked: demo keeps working in memory */
    }
  }, [s])

  const patch = useCallback((p: Partial<State>) => setS((prev) => ({ ...prev, ...p })), [])

  // Remove stored files that no longer have a document record (for example after a reset).
  useEffect(() => {
    const keep = new Set(s.docs.map((d) => d.id))
    allFileKeys()
      .then((keys) => keys.filter((k) => !keep.has(String(k))).forEach((k) => void delFile(String(k))))
      .catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const actions = useMemo<Actions>(
    () => ({
      signIn: (email) =>
        setS((p) => ({ ...p, signedIn: true, email, name: p.name || nameFromEmail(email) })),
      signUp: (email) => setS({ ...blank(), signedIn: true, email, name: nameFromEmail(email) }),
      signInDemo: () => {
        const properties = sampleProperties()
        setS({
          ...blank(),
          signedIn: true,
          email: 'sam@example.com',
          name: 'Sam',
          onboarded: true,
          kind: 'BOTH',
          jobHours: 10,
          jobWeeks: 50,
          goals: ['reps', 'material'],
          properties,
          entries: sampleEntries(properties),
        })
      },
      signOut: () => patch({ signedIn: false }),
      completeOnboarding: ({ kind, goals, properties }) =>
        setS((p) => ({
          ...p,
          kind,
          goals,
          onboarded: true,
          properties: [...p.properties, ...properties.map((x) => ({ ...x, id: uid() }))],
        })),
      addProperty: (prop) => setS((p) => ({ ...p, properties: [...p.properties, { ...prop, id: uid() }] })),
      updateProperty: (id, pt) =>
        setS((p) => ({ ...p, properties: p.properties.map((x) => (x.id === id ? { ...x, ...pt } : x)) })),
      addEntry: (e) => {
        const id = uid()
        setS((p) => ({ ...p, entries: [{ ...e, id, loggedAt: new Date().toISOString() }, ...p.entries] }))
        return id
      },
      addDocuments: async (items) => {
        const made: Doc[] = []
        for (const { file, meta } of items) {
          const id = uid()
          await putFile(id, file)
          made.push({
            id,
            name: meta.name?.trim() || file.name,
            type: meta.type ?? guessDocType(file.type, file.name),
            propertyId: meta.propertyId ?? GENERAL_ID,
            year: meta.year,
            addedAt: new Date().toISOString(),
            size: file.size,
            mime: file.type,
            entryId: meta.entryId,
            shared: meta.shared ?? false,
          })
        }
        setS((p) => ({ ...p, docs: [...made, ...p.docs] }))
        return made
      },
      updateDoc: (id, pt) => setS((p) => ({ ...p, docs: p.docs.map((x) => (x.id === id ? { ...x, ...pt } : x)) })),
      deleteDoc: (id) => setS((p) => ({ ...p, docs: p.docs.filter((x) => x.id !== id) })),
      restoreDoc: (d) => setS((p) => ({ ...p, docs: [d, ...p.docs] })),
      updateEntry: (id, pt) =>
        setS((p) => ({ ...p, entries: p.entries.map((x) => (x.id === id ? { ...x, ...pt } : x)) })),
      deleteEntry: (id) => setS((p) => ({ ...p, entries: p.entries.filter((x) => x.id !== id) })),
      restoreEntry: (e) => setS((p) => ({ ...p, entries: [e, ...p.entries] })),
      loadSample: () => {
        const properties = sampleProperties()
        setS((p) => ({
          ...p,
          onboarded: true,
          kind: 'BOTH',
          jobHours: 10,
          jobWeeks: 50,
          goals: ['reps', 'material'],
          properties,
          entries: sampleEntries(properties),
          invited: false,
        }))
      },
      resetFresh: () => setS((p) => ({ ...blank(), signedIn: p.signedIn, email: p.email, name: p.name })),
      setTaxYear: (taxYear) => patch({ taxYear }),
      setJobHours: (jobHours) => patch({ jobHours }),
      setJobWeeks: (jobWeeks) => patch({ jobWeeks }),
      markInvited: () => patch({ invited: true }),
    }),
    [patch],
  )

  const value = useMemo(() => ({ ...s, ...actions }), [s, actions])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useStore outside StoreProvider')
  return v
}
