/* Demo file storage: real files kept in this browser's IndexedDB. Nothing is uploaded.
   Data stays on this device and is lost if the browser's site data is cleared. */
const DB = 'trurei-files'
const STORE = 'files'

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open()
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, mode)
    const req = fn(tx.objectStore(STORE))
    tx.oncomplete = () => {
      db.close()
      resolve(req.result)
    }
    tx.onerror = () => {
      db.close()
      reject(tx.error)
    }
    tx.onabort = () => {
      db.close()
      reject(tx.error)
    }
  })
}

export const putFile = (id: string, file: Blob) => run<IDBValidKey>('readwrite', (s) => s.put(file, id))
export const getFile = (id: string) => run<Blob | undefined>('readonly', (s) => s.get(id))
export const delFile = (id: string) => run<undefined>('readwrite', (s) => s.delete(id))
export const allFileKeys = () => run<IDBValidKey[]>('readonly', (s) => s.getAllKeys())
