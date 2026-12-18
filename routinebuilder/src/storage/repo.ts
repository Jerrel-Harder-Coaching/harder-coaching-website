import { backupName, migrate } from '../model/migrate'
import { seedPoses } from '../model/seed'
import {
  DEFAULT_CONFIG, SCHEMA_VERSION,
  type Config, type LiedjesFile, type OefenlogFile, type PosesFile, type Routine, type Run, type Pose, type Song,
} from '../model/types'
import type { Storage } from './types'

export interface Data {
  config: Config
  poses: Pose[]
  songs: Song[]
  routines: Routine[]
  runs: Run[]
}

export const DIRS = ['liedjes', 'foto', 'opnames', 'exports', 'routines']

/** Leest een JSON-bestand, migreert zo nodig (met .bak-kopie) en geeft null als het niet bestaat. */
async function readMigrated<T extends { schemaVersion?: number }>(s: Storage, path: string): Promise<T | null> {
  const raw = await s.readJson<T>(path)
  if (!raw) return null
  const r = migrate(raw)
  if (r.migrated) {
    await s.writeJson(backupName(path), raw)
    await s.writeJson(path, r.data)
  }
  return r.data
}

/** Laadt alle data. Gooit bij een beschadigd bestand: er wordt dan niets overschreven. */
export async function loadAll(s: Storage): Promise<Data> {
  const config = (await readMigrated<Config>(s, 'config.json')) ?? { ...DEFAULT_CONFIG }
  const posesFile = await readMigrated<PosesFile>(s, 'poses.json')
  const songsFile = await readMigrated<LiedjesFile>(s, 'liedjes.json')
  const logFile = await readMigrated<OefenlogFile>(s, 'oefenlog.json')
  const routines: Routine[] = []
  for (const f of (await s.list('routines')).filter((n) => n.endsWith('.json') && !n.includes('.bak-'))) {
    const r = await readMigrated<Routine>(s, `routines/${f}`)
    if (r) routines.push(r)
  }
  const data: Data = {
    config: { ...DEFAULT_CONFIG, ...config, geluid: { ...DEFAULT_CONFIG.geluid, ...config.geluid } },
    poses: posesFile?.poses ?? seedPoses(),
    songs: songsFile?.liedjes ?? [],
    routines,
    runs: logFile?.runs ?? [],
  }
  // Eerste keer: maak de basisbestanden aan
  if (!posesFile) await s.writeJson('poses.json', { schemaVersion: SCHEMA_VERSION, poses: data.poses } satisfies PosesFile)
  if (!songsFile) await s.writeJson('liedjes.json', { schemaVersion: SCHEMA_VERSION, liedjes: [] } satisfies LiedjesFile)
  if (!logFile) await s.writeJson('oefenlog.json', { schemaVersion: SCHEMA_VERSION, runs: [] } satisfies OefenlogFile)
  await s.writeJson('config.json', data.config)
  return data
}

export type DirtyKey = 'config' | 'poses' | 'liedjes' | 'oefenlog' | `routine:${string}` | `del:${string}`
export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

/** Autosave met debounce. Schrijft alleen de gewijzigde bestanden. */
export class Saver {
  private dirty = new Set<DirtyKey>()
  private timer: ReturnType<typeof setTimeout> | null = null
  private running: Promise<void> = Promise.resolve()
  error = ''
  constructor(
    private s: Storage,
    private get: () => Data,
    private onStatus: (st: SaveStatus, msg?: string) => void,
    private delay = 400,
  ) {}

  mark(keys: DirtyKey[]) {
    keys.forEach((k) => this.dirty.add(k))
    this.onStatus('saving')
    if (this.timer) clearTimeout(this.timer)
    this.timer = setTimeout(() => void this.flush(), this.delay)
  }

  flush(): Promise<void> {
    if (this.timer) { clearTimeout(this.timer); this.timer = null }
    this.running = this.running.then(() => this.run())
    return this.running
  }

  private async run() {
    if (!this.dirty.size) return
    const keys = [...this.dirty]
    this.dirty.clear()
    const d = this.get()
    try {
      for (const k of keys) {
        if (k === 'config') await this.s.writeJson('config.json', d.config)
        else if (k === 'poses') await this.s.writeJson('poses.json', { schemaVersion: SCHEMA_VERSION, poses: d.poses } satisfies PosesFile)
        else if (k === 'liedjes') await this.s.writeJson('liedjes.json', { schemaVersion: SCHEMA_VERSION, liedjes: d.songs } satisfies LiedjesFile)
        else if (k === 'oefenlog') await this.s.writeJson('oefenlog.json', { schemaVersion: SCHEMA_VERSION, runs: d.runs } satisfies OefenlogFile)
        else if (k.startsWith('routine:')) {
          const id = k.slice(8)
          const r = d.routines.find((x) => x.id === id)
          if (r) await this.s.writeJson(`routines/${id}.json`, r)
        } else if (k.startsWith('del:')) await this.s.remove(`routines/${k.slice(4)}.json`)
      }
      this.onStatus(this.dirty.size ? 'saving' : 'saved')
    } catch (e) {
      keys.forEach((k) => this.dirty.add(k))
      this.onStatus('error', (e as Error).message)
    }
  }
}
