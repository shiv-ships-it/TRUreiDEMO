import { useMemo, useState, type FormEvent } from 'react'
import { zipSync } from 'fflate'
import { Download, FileText, Link2, Search, Share2, Upload } from 'lucide-react'
import { DEMO_LIMIT, DocThumb, FileDrop, downloadStored, fileExt, fmtSize, useBlobUrl } from '../components/files'
import { EmptyState } from '../components/parts'
import { Dialog, FieldError, useToast } from '../components/ui'
import { formatDate, yearOf } from '../calc'
import { DOC_TYPES, GENERAL_ID, titleOf, type Doc, type DocType } from '../data'
import { getFile } from '../services/fileStore'
import { useStore } from '../store'
import { useAppUi } from './AppLayout'

const csvCell = (s: string) => `"${s.replace(/"/g, '""')}"`

export default function Documents() {
  const { docs, entries, properties, taxYear } = useStore()
  const toast = useToast()
  const [q, setQ] = useState('')
  const [year, setYear] = useState<'all' | number>('all')
  const [prop, setProp] = useState('')
  const [type, setType] = useState<'' | DocType>('')
  const [sharedOnly, setSharedOnly] = useState(false)
  const [upload, setUpload] = useState(false)
  const [detail, setDetail] = useState<string | null>(null)
  const [zipping, setZipping] = useState(false)

  const propName = (id: string) => (id === GENERAL_ID ? 'General' : properties.find((p) => p.id === id)?.name ?? 'Unknown property')
  const years = [...new Set([new Date().getFullYear(), taxYear, ...docs.map((d) => d.year)])].sort((a, b) => b - a)

  const filtered = useMemo(
    () =>
      docs
        .filter((d) => year === 'all' || d.year === year)
        .filter((d) => !prop || d.propertyId === prop)
        .filter((d) => !type || d.type === type)
        .filter((d) => !sharedOnly || d.shared)
        .filter((d) => !q.trim() || d.name.toLowerCase().includes(q.trim().toLowerCase()))
        .sort((a, b) => b.addedAt.localeCompare(a.addedAt)),
    [docs, year, prop, type, sharedOnly, q],
  )
  const filtering = !!(q || prop || type || sharedOnly || year !== 'all')

  const zipAll = async () => {
    setZipping(true)
    try {
      const files: Record<string, Uint8Array> = {}
      const used = new Set<string>()
      const rows = [['File', 'Type', 'Property', 'Tax year', 'Added', 'Linked entry', 'Shared with CPA']]
      for (const d of filtered) {
        const blob = await getFile(d.id)
        if (!blob) continue
        let name = d.name
        let n = 2
        while (used.has(name)) name = d.name.replace(/(\.[^.]+)?$/, ` (${n++})$1`)
        used.add(name)
        files[name] = new Uint8Array(await blob.arrayBuffer())
        const entry = entries.find((e) => e.id === d.entryId)
        rows.push([name, d.type, propName(d.propertyId), String(d.year), d.addedAt.slice(0, 10), entry ? titleOf(entry) : '', d.shared ? 'Yes' : 'No'])
      }
      files['documents.csv'] = new TextEncoder().encode(rows.map((r) => r.map(csvCell).join(',')).join('\r\n'))
      const zip = zipSync(files, { level: 0 })
      const url = URL.createObjectURL(new Blob([zip as BlobPart], { type: 'application/zip' }))
      const a = document.createElement('a')
      a.href = url
      a.download = 'trurei-documents.zip'
      a.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      toast(`Zip of ${filtered.length} ${filtered.length === 1 ? 'document' : 'documents'} downloaded.`)
    } catch {
      toast('Couldn’t build the zip file. Try fewer documents.')
    }
    setZipping(false)
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Documents</h1>
          <p className="page-sub">Receipts, leases and photos behind your hours.</p>
        </div>
        <div className="page-tools">
          <button type="button" className={`btn btn-secondary ${zipping ? 'is-loading' : ''}`} disabled={filtered.length === 0 || zipping} onClick={zipAll}>
            <Download size={16} aria-hidden="true" /> Download all as zip
          </button>
          <button type="button" className="btn btn-primary" onClick={() => setUpload(true)}>
            <Upload size={16} aria-hidden="true" /> Upload
          </button>
        </div>
      </div>

      {docs.length === 0 ? (
        <section className="panel">
          <EmptyState
            icon={<FileText size={26} />}
            title="No documents yet"
            why="Files you attach to an entry appear here automatically. You can also upload leases, closing papers and receipts on their own."
            action={<button type="button" className="btn btn-primary" onClick={() => setUpload(true)}>Upload your first document</button>}
            hint={DEMO_LIMIT}
          />
        </section>
      ) : (
        <>
          <div className="filters doc-filters">
            <div className="search">
              <Search size={17} aria-hidden="true" />
              <input className="input" type="search" placeholder="Search documents" aria-label="Search documents" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <select className="select" aria-label="Tax year" value={String(year)} onChange={(e) => setYear(e.target.value === 'all' ? 'all' : Number(e.target.value))}>
              <option value="all">All years</option>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
            <select className="select" aria-label="Property" value={prop} onChange={(e) => setProp(e.target.value)}>
              <option value="">All properties</option>
              <option value={GENERAL_ID}>General</option>
              {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <select className="select" aria-label="Type" value={type} onChange={(e) => setType(e.target.value as '' | DocType)}>
              <option value="">All types</option>
              {DOC_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
            <button type="button" className="chip" aria-pressed={sharedOnly} onClick={() => setSharedOnly((v) => !v)}>
              <Share2 size={14} aria-hidden="true" /> Shared with CPA
            </button>
          </div>
          <p className="summary num" aria-live="polite">{filtered.length} of {docs.length} {docs.length === 1 ? 'document' : 'documents'}</p>

          {filtered.length === 0 ? (
            <section className="panel">
              <EmptyState
                icon={<Search size={26} />}
                title="No documents match"
                why="Try a different search, or clear the filters."
                action={filtering ? <button type="button" className="btn btn-secondary" onClick={() => { setQ(''); setProp(''); setType(''); setSharedOnly(false); setYear('all') }}>Clear filters</button> : undefined}
              />
            </section>
          ) : (
            <ul className="doc-grid">
              {filtered.map((d) => {
                const entry = entries.find((e) => e.id === d.entryId)
                return (
                  <li key={d.id}>
                    <button type="button" className="doc-card" onClick={() => setDetail(d.id)}>
                      <span className="doc-thumb"><DocThumb doc={d} /></span>
                      <span className="doc-body">
                        <span className="doc-name">{d.name}</span>
                        <span className="doc-meta">{d.type} · {propName(d.propertyId)}</span>
                        <span className="doc-meta num">{d.year} · {formatDate(d.addedAt.slice(0, 10), false)} · {fmtSize(d.size)}</span>
                        <span className="doc-tags">
                          {d.shared && <span className="tag tag-accent"><Share2 size={12} aria-hidden="true" /> Shared with CPA</span>}
                          {entry && <span className="tag"><Link2 size={12} aria-hidden="true" /> From entry</span>}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </>
      )}

      <Dialog open={upload} onClose={() => setUpload(false)} variant="wide" title="Upload documents">
        {upload && <UploadForm onClose={() => setUpload(false)} />}
      </Dialog>
      <Dialog open={detail !== null} onClose={() => setDetail(null)} variant="wide" title="Document">
        {detail && <DetailForm id={detail} onClose={() => setDetail(null)} />}
      </Dialog>
    </div>
  )
}

/* ---------- Upload ---------- */
function UploadForm({ onClose }: { onClose: () => void }) {
  const { entries, properties, taxYear, addDocuments } = useStore()
  const toast = useToast()
  const [files, setFiles] = useState<File[]>([])
  const [name, setName] = useState('')
  const [type, setType] = useState<'' | DocType>('')
  const [prop, setProp] = useState(GENERAL_ID)
  const [year, setYear] = useState(taxYear)
  const [entryId, setEntryId] = useState('')
  const [shared, setShared] = useState(false)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const recent = [...entries].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 60)
  const years = [...new Set([new Date().getFullYear(), taxYear, new Date().getFullYear() - 1, new Date().getFullYear() - 2])].sort((a, b) => b - a)

  const pickEntry = (id: string) => {
    setEntryId(id)
    const e = entries.find((x) => x.id === id)
    if (e) {
      setProp(e.propertyId)
      setYear(yearOf(e.date))
    }
  }

  const save = async (e: FormEvent) => {
    e.preventDefault()
    if (files.length === 0) {
      setErr('Add at least one file.')
      return
    }
    setBusy(true)
    try {
      await addDocuments(
        files.map((file) => ({
          file,
          meta: { name: files.length === 1 ? name : undefined, type: type || undefined, propertyId: prop, year, entryId: entryId || undefined, shared },
        })),
      )
      toast(`${files.length} ${files.length === 1 ? 'document' : 'documents'} added.`)
      onClose()
    } catch {
      setBusy(false)
      setErr('This browser couldn’t store the file. Its storage may be full or blocked.')
    }
  }

  return (
    <form className="sheet-form" onSubmit={save} noValidate>
      <div className="sheet-body">
        <div className="field">
          <span className="label">Files</span>
          <FileDrop onFiles={(f) => { setFiles((x) => [...x, ...f]); setErr('') }} />
          {files.length > 0 && (
            <ul className="files">
              {files.map((f, i) => (
                <li key={f.name + i}>
                  <span>{f.name} <span className="opt-l num">({fmtSize(f.size)})</span></span>
                  <button type="button" className="btn btn-quiet btn-sm" onClick={() => setFiles((x) => x.filter((_, j) => j !== i))}>Remove</button>
                </li>
              ))}
            </ul>
          )}
          {err && <FieldError>{err}</FieldError>}
        </div>

        {files.length === 1 && (
          <div className="field">
            <label className="label" htmlFor="u-name">Name <span className="opt-l">(optional)</span></label>
            <input id="u-name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder={files[0].name} />
          </div>
        )}

        <div className="two">
          <div className="field">
            <label className="label" htmlFor="u-type">Type</label>
            <select id="u-type" className="select" value={type} onChange={(e) => setType(e.target.value as '' | DocType)}>
              <option value="">Detect from the file</option>
              {DOC_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="u-year">Tax year</label>
            <select id="u-year" className="select" value={year} onChange={(e) => setYear(Number(e.target.value))}>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>

        <div className="field">
          <label className="label" htmlFor="u-entry">Link to an entry <span className="opt-l">(optional)</span></label>
          <select id="u-entry" className="select" value={entryId} onChange={(e) => pickEntry(e.target.value)}>
            <option value="">Not linked</option>
            {recent.map((e) => <option key={e.id} value={e.id}>{formatDate(e.date, false)} · {titleOf(e)}</option>)}
          </select>
        </div>

        <div className="field">
          <label className="label" htmlFor="u-prop">Property</label>
          <select id="u-prop" className="select" value={prop} onChange={(e) => setProp(e.target.value)}>
            <option value={GENERAL_ID}>General (not tied to a property)</option>
            {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>

        <label className="check-row">
          <input type="checkbox" checked={shared} onChange={(e) => setShared(e.target.checked)} />
          <span>Share with my CPA</span>
        </label>
      </div>
      <div className="sheet-foot">
        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className={`btn btn-primary ${busy ? 'is-loading' : ''}`} aria-disabled={busy}>Add {files.length > 1 ? `${files.length} documents` : 'document'}</button>
      </div>
    </form>
  )
}

/* ---------- Detail ---------- */
function DetailForm({ id, onClose }: { id: string; onClose: () => void }) {
  const { docs, entries, properties, updateDoc, deleteDoc, restoreDoc } = useStore()
  const { openEntry } = useAppUi()
  const toast = useToast()
  const doc = docs.find((d) => d.id === id)
  const [name, setName] = useState(doc?.name ?? '')
  const [type, setType] = useState<DocType>(doc?.type ?? 'Other')
  const [prop, setProp] = useState(doc?.propertyId ?? GENERAL_ID)
  const [year, setYear] = useState(doc?.year ?? new Date().getFullYear())
  const [entryId, setEntryId] = useState(doc?.entryId ?? '')
  const [shared, setShared] = useState(doc?.shared ?? false)
  const isImage = !!doc?.mime.startsWith('image/')
  const isPdf = doc?.mime === 'application/pdf'
  const url = useBlobUrl(doc?.id, isImage || isPdf)
  if (!doc) return null

  const recent = [...entries].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 60)
  const linked = entries.find((e) => e.id === doc.entryId)
  const years = [...new Set([new Date().getFullYear(), new Date().getFullYear() - 1, new Date().getFullYear() - 2, doc.year])].sort((a, b) => b - a)

  const save = (e: FormEvent) => {
    e.preventDefault()
    updateDoc(doc.id, { name: name.trim() || doc.name, type, propertyId: prop, year, entryId: entryId || undefined, shared })
    toast('Document updated.')
    onClose()
  }
  const remove = () => {
    const copy: Doc = doc
    deleteDoc(doc.id)
    onClose()
    toast('Document deleted.', { label: 'Undo', run: () => restoreDoc(copy) })
  }

  return (
    <form className="sheet-form" onSubmit={save} noValidate>
      <div className="sheet-body">
        <div className="doc-preview">
          {isImage && url ? <img src={url} alt={`Preview of ${doc.name}`} /> : isPdf && url ? <iframe title={`Preview of ${doc.name}`} src={url} /> : (
            <div className="doc-tile big" aria-hidden="true"><FileText size={40} /><span>{fileExt(doc.name)}</span></div>
          )}
        </div>
        <p className="hint num">{fmtSize(doc.size)} · added {formatDate(doc.addedAt.slice(0, 10))}</p>

        <div className="field">
          <label className="label" htmlFor="d-name">Name</label>
          <input id="d-name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="two">
          <div className="field">
            <label className="label" htmlFor="d-type">Type</label>
            <select id="d-type" className="select" value={type} onChange={(e) => setType(e.target.value as DocType)}>
              {DOC_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="d-year">Tax year</label>
            <select id="d-year" className="select" value={year} onChange={(e) => setYear(Number(e.target.value))}>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>
        <div className="field">
          <label className="label" htmlFor="d-prop">Property</label>
          <select id="d-prop" className="select" value={prop} onChange={(e) => setProp(e.target.value)}>
            <option value={GENERAL_ID}>General (not tied to a property)</option>
            {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div className="field">
          <label className="label" htmlFor="d-entry">Linked entry</label>
          <select id="d-entry" className="select" value={entryId} onChange={(e) => setEntryId(e.target.value)}>
            <option value="">Not linked</option>
            {recent.map((e) => <option key={e.id} value={e.id}>{formatDate(e.date, false)} · {titleOf(e)}</option>)}
            {entryId && !recent.some((e) => e.id === entryId) && linked && <option value={entryId}>{titleOf(linked)}</option>}
          </select>
          {linked && (
            <button type="button" className="btn btn-quiet btn-sm link-btn" onClick={() => { onClose(); openEntry(linked.id) }}>
              <Link2 size={14} aria-hidden="true" /> Open this entry
            </button>
          )}
        </div>
        <label className="check-row">
          <input type="checkbox" checked={shared} onChange={(e) => setShared(e.target.checked)} />
          <span>Share with my CPA</span>
        </label>
      </div>
      <div className="sheet-foot split-foot">
        <span className="foot-left">
          <button type="button" className="btn btn-danger" onClick={remove}>Delete</button>
          <button type="button" className="btn btn-secondary" onClick={() => void downloadStored(doc)}>
            <Download size={16} aria-hidden="true" /> Download
          </button>
        </span>
        <span className="foot-right">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary">Save changes</button>
        </span>
      </div>
    </form>
  )
}
