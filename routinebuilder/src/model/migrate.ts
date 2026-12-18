import { SCHEMA_VERSION } from './types'

export type Migration = (data: any) => any

/** Migraties per versienummer: migrations[1] zet versie 1 om naar 2, enzovoort. */
export const migrations: Record<number, Migration> = {}

export class FutureSchemaError extends Error {}

export interface MigrateResult<T> { data: T; migrated: boolean; fromVersion: number }

export function migrate<T extends { schemaVersion?: number }>(
  raw: T, target = SCHEMA_VERSION, table: Record<number, Migration> = migrations,
): MigrateResult<T> {
  let v = raw.schemaVersion ?? 1
  const from = v
  if (v > target) throw new FutureSchemaError(`Bestand is gemaakt met een nieuwere versie van de app (schema ${v}).`)
  let data: any = raw
  while (v < target) {
    const m = table[v]
    if (!m) throw new Error(`Geen migratie van schema ${v} naar ${v + 1}.`)
    data = { ...m(data), schemaVersion: v + 1 }
    v++
  }
  return { data, migrated: v !== from, fromVersion: from }
}

export function backupName(path: string, datum = new Date()): string {
  const stamp = datum.toISOString().slice(0, 10)
  return path.replace(/\.json$/, `.bak-${stamp}.json`)
}
