export interface Sink {
  write(chunk: Blob | ArrayBuffer | Uint8Array): Promise<void>
  close(): Promise<void>
}

/** Alles wat de app van de opslag nodig heeft. Paden zijn relatief, zoals "routines/abc.json". */
export interface Storage {
  readonly naam: string
  readJson<T>(path: string): Promise<T | null>
  writeJson(path: string, data: unknown): Promise<void>
  readFile(path: string): Promise<Blob | null>
  writeFile(path: string, data: Blob | ArrayBuffer | Uint8Array): Promise<void>
  openWritable(path: string): Promise<Sink>
  remove(path: string): Promise<void>
  list(dir: string): Promise<string[]>
  exists(path: string): Promise<boolean>
}

export class StorageError extends Error {
  constructor(message: string, readonly path?: string) { super(message) }
}
