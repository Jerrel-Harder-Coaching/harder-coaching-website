import { StorageError, type Sink, type Storage } from './types'

/** Opslag in een door de gebruiker gekozen map (File System Access API). */
export class FsStorage implements Storage {
  constructor(private root: FileSystemDirectoryHandle) {}
  get naam() { return this.root.name }

  private async dir(parts: string[], create: boolean): Promise<FileSystemDirectoryHandle | null> {
    let d = this.root
    for (const p of parts) {
      try { d = await d.getDirectoryHandle(p, { create }) } catch (e) {
        if ((e as DOMException).name === 'NotFoundError') return null
        throw e
      }
    }
    return d
  }
  private split(path: string) {
    const parts = path.split('/').filter(Boolean)
    const file = parts.pop()!
    return { parts, file }
  }
  private async fileHandle(path: string, create: boolean): Promise<FileSystemFileHandle | null> {
    const { parts, file } = this.split(path)
    const d = await this.dir(parts, create)
    if (!d) return null
    try { return await d.getFileHandle(file, { create }) } catch (e) {
      if ((e as DOMException).name === 'NotFoundError') return null
      throw e
    }
  }

  async readFile(path: string) {
    const h = await this.fileHandle(path, false)
    return h ? await h.getFile() : null
  }
  async readJson<T>(path: string): Promise<T | null> {
    const f = await this.readFile(path)
    if (!f) return null
    try { return JSON.parse(await f.text()) as T } catch { throw new StorageError(`${path} is beschadigd of geen geldige JSON.`, path) }
  }
  async openWritable(path: string): Promise<Sink> {
    const h = await this.fileHandle(path, true)
    const w = await h!.createWritable()
    return { write: (c) => w.write(c as FileSystemWriteChunkType), close: () => w.close() }
  }
  async writeFile(path: string, data: Blob | ArrayBuffer | Uint8Array) {
    const s = await this.openWritable(path)
    await s.write(data)
    await s.close()
  }
  async writeJson(path: string, data: unknown) { await this.writeFile(path, new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })) }
  async remove(path: string) {
    const { parts, file } = this.split(path)
    const d = await this.dir(parts, false)
    if (!d) return
    try { await d.removeEntry(file) } catch (e) { if ((e as DOMException).name !== 'NotFoundError') throw e }
  }
  async list(dir: string) {
    const d = await this.dir(dir.split('/').filter(Boolean), false)
    if (!d) return []
    const out: string[] = []
    // @ts-expect-error async iterator ontbreekt in sommige lib-versies
    for await (const [name, h] of d.entries()) if (h.kind === 'file') out.push(name)
    return out
  }
  async exists(path: string) { return (await this.fileHandle(path, false)) !== null }
}

export const fsSupported = () => typeof window !== 'undefined' && typeof (window as any).showDirectoryPicker === 'function'

// ---- Handle bewaren in IndexedDB ----
const DB = 'routinebuilder', STORE = 'handles', KEY = 'root'
function openDb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1)
    r.onupgradeneeded = () => r.result.createObjectStore(STORE)
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })
}
export async function saveHandle(h: FileSystemDirectoryHandle) {
  const db = await openDb()
  await new Promise<void>((res, rej) => { const t = db.transaction(STORE, 'readwrite'); t.objectStore(STORE).put(h, KEY); t.oncomplete = () => res(); t.onerror = () => rej(t.error) })
}
export async function loadHandle(): Promise<FileSystemDirectoryHandle | null> {
  try {
    const db = await openDb()
    return await new Promise((res, rej) => { const r = db.transaction(STORE).objectStore(STORE).get(KEY); r.onsuccess = () => res((r.result as FileSystemDirectoryHandle) ?? null); r.onerror = () => rej(r.error) })
  } catch { return null }
}
export async function pickDirectory(): Promise<FileSystemDirectoryHandle> {
  const h = await (window as any).showDirectoryPicker({ mode: 'readwrite' })
  await saveHandle(h)
  return h
}
export async function permissionState(h: FileSystemDirectoryHandle): Promise<PermissionState> {
  return (await (h as any).queryPermission({ mode: 'readwrite' })) as PermissionState
}
export async function requestPermission(h: FileSystemDirectoryHandle): Promise<boolean> {
  return (await (h as any).requestPermission({ mode: 'readwrite' })) === 'granted'
}
