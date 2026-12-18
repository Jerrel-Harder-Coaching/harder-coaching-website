import { StorageError, type Sink, type Storage } from './types'

/** In-memory opslag voor tests. */
export class MemoryStorage implements Storage {
  naam = 'Geheugen'
  files = new Map<string, Blob>()

  async readJson<T>(path: string): Promise<T | null> {
    const b = this.files.get(path)
    if (!b) return null
    try { return JSON.parse(await b.text()) as T } catch { throw new StorageError(`${path} is beschadigd.`, path) }
  }
  async writeJson(path: string, data: unknown) {
    this.files.set(path, new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
  }
  async readFile(path: string) { return this.files.get(path) ?? null }
  async writeFile(path: string, data: Blob | ArrayBuffer | Uint8Array) {
    this.files.set(path, data instanceof Blob ? data : new Blob([data as BlobPart]))
  }
  async openWritable(path: string): Promise<Sink> {
    const parts: BlobPart[] = []
    return {
      write: async (c) => { parts.push(c instanceof Blob ? c : (c as BlobPart)) },
      close: async () => { this.files.set(path, new Blob(parts)) },
    }
  }
  async remove(path: string) { this.files.delete(path) }
  async list(dir: string) {
    const pre = dir ? dir.replace(/\/$/, '') + '/' : ''
    return [...this.files.keys()].filter((k) => k.startsWith(pre) && !k.slice(pre.length).includes('/')).map((k) => k.slice(pre.length))
  }
  async exists(path: string) { return this.files.has(path) }
}
