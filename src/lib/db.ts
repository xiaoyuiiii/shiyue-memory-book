import type { StoredPhoto } from '../types'

const DB_NAME = 'shiyue-memory-book'
const DB_VERSION = 1
const STORE = 'photos'

let dbPromise: Promise<IDBDatabase> | null = null

function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise
  const pending = new Promise<IDBDatabase>((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'))
      return
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Unable to open database'))
    request.onblocked = () => reject(new Error('Database blocked'))
  })
  dbPromise = pending
  pending.catch(() => {
    if (dbPromise === pending) dbPromise = null
  })
  return pending
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Database request failed'))
  })
}

function transactionDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('Database transaction failed'))
    tx.onabort = () => reject(tx.error ?? new Error('Database transaction aborted'))
  })
}

export async function readAllPhotos(): Promise<StoredPhoto[]> {
  const db = await openDB()
  const tx = db.transaction(STORE, 'readonly')
  const result = await requestToPromise(tx.objectStore(STORE).getAll() as IDBRequest<StoredPhoto[]>)
  return result
}

export async function writePhotos(records: StoredPhoto[]): Promise<void> {
  if (records.length === 0) return
  const db = await openDB()
  const tx = db.transaction(STORE, 'readwrite')
  const store = tx.objectStore(STORE)
  for (const record of records) store.put(record)
  await transactionDone(tx)
}

export async function removePhoto(id: string): Promise<void> {
  const db = await openDB()
  const tx = db.transaction(STORE, 'readwrite')
  tx.objectStore(STORE).delete(id)
  await transactionDone(tx)
}

/** Rename only the caption, leaving the original image blob and album untouched. */
export async function updatePhotoCaption(id: string, caption: string): Promise<void> {
  const db = await openDB()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    const store = tx.objectStore(STORE)
    const request = store.get(id) as IDBRequest<StoredPhoto | undefined>
    request.onsuccess = () => {
      const record = request.result
      if (!record) {
        tx.abort()
        reject(new Error('Photo not found'))
        return
      }
      store.put({ ...record, caption })
    }
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('Unable to update caption'))
    tx.onabort = () => reject(tx.error ?? new Error('Caption update aborted'))
  })
}
