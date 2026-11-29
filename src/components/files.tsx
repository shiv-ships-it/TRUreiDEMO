import { useEffect, useState } from 'react'
import { FileText, Paperclip } from 'lucide-react'
import { FieldError } from './ui'
import { MAX_FILE_BYTES, type Doc } from '../data'
import { getFile } from '../services/fileStore'

export const fmtSize = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`)
export const fileExt = (name: string) => (name.includes('.') ? name.split('.').pop()!.slice(0, 4).toUpperCase() : 'FILE')
export const DEMO_LIMIT = 'Demo limit: 5 MB per file. Files stay in this browser only.'

/* An object URL for a stored file, released when the component goes away. */
export function useBlobUrl(id: string | undefined, enabled = true) {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    if (!id || !enabled) return
    let revoked = false
    let made: string | null = null
    getFile(id)
      .then((b) => {
        if (!b || revoked) return
        made = URL.createObjectURL(b)
        setUrl(made)
      })
      .catch(() => {})
    return () => {
      revoked = true
      if (made) URL.revokeObjectURL(made)
      setUrl(null)
    }
  }, [id, enabled])
  return url
}

export function DocThumb({ doc }: { doc: Doc }) {
  const isImage = doc.mime.startsWith('image/')
  const url = useBlobUrl(doc.id, isImage)
  if (isImage && url) return <img className="doc-img" src={url} alt="" loading="lazy" />
  return (
    <div className="doc-tile" aria-hidden="true">
      <FileText size={30} />
      <span>{fileExt(doc.name)}</span>
    </div>
  )
}

export async function downloadStored(doc: Pick<Doc, 'id' | 'name'>) {
  const blob = await getFile(doc.id)
  if (!blob) return false
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = doc.name
  a.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  return true
}

/* A drop zone that accepts files up to the demo limit and reports the ones it turned away. */
export function FileDrop({ onFiles }: { onFiles: (files: File[]) => void }) {
  const [err, setErr] = useState('')
  const take = (list: FileList | null) => {
    if (!list) return
    const ok: File[] = []
    const big: string[] = []
    for (const f of Array.from(list)) {
      if (f.size > MAX_FILE_BYTES) big.push(f.name)
      else ok.push(f)
    }
    setErr(big.length ? `${big.join(', ')} ${big.length > 1 ? 'are' : 'is'} over the 5 MB demo limit and wasn’t added.` : '')
    if (ok.length) onFiles(ok)
  }
  return (
    <>
      <label className="drop">
        <input
          type="file" multiple aria-label="Attach files" accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.csv,.txt"
          onChange={(e) => { take(e.target.files); e.target.value = '' }}
        />
        <Paperclip size={22} aria-hidden="true" />
        <strong>Drop files here or click to browse</strong>
        <small>Images, PDFs, Office docs, up to 5 MB each (demo limit)</small>
      </label>
      {err && <FieldError>{err}</FieldError>}
      <p className="hint">{DEMO_LIMIT}</p>
    </>
  )
}
