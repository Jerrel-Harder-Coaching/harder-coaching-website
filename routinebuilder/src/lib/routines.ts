import { uid } from './id'
import { SCHEMA_VERSION, type Routine, type Versie } from '../model/types'

export const nieuweVersie = (naam: string, items: Versie['items'] = []): Versie => ({
  id: uid(), naam, gemaakt: new Date().toISOString(),
  items: items.map((i) => ({ ...i, id: uid() })),
})

export function nieuweRoutine(naam: string, liedId: string, maxDuur?: number): Routine {
  const v = nieuweVersie('Opbouw A')
  return { id: uid(), schemaVersion: SCHEMA_VERSION, naam, liedId, maxDuur, versies: [v], actieveVersieId: v.id }
}

export function dupliceerRoutine(r: Routine): Routine {
  const versies = r.versies.map((v) => ({ ...nieuweVersie(v.naam, v.items), gemaakt: v.gemaakt }))
  const idx = Math.max(0, r.versies.findIndex((v) => v.id === r.actieveVersieId))
  return { ...r, id: uid(), naam: `${r.naam} (kopie)`, versies, actieveVersieId: versies[idx].id }
}

export const actieveVersie = (r: Routine): Versie => r.versies.find((v) => v.id === r.actieveVersieId) ?? r.versies[0]
