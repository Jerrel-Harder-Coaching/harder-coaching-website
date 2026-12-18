import type { Beoordeling, Run } from '../model/types'

export const BEOORDELING: Record<Beoordeling, string> = { zit: 'Zit het', bijna: 'Bijna', 'nog-niet': 'Nog niet' }

export interface ZwakTelling { itemId: string; aantal: number; van: number }

/** Telt per blok hoe vaak het als zwak is gemarkeerd, binnen de runs van één versie. Meest zwak eerst. */
export function zwakkeBlokken(runs: Run[], versieId: string): ZwakTelling[] {
  const r = runs.filter((x) => x.versieId === versieId)
  const m = new Map<string, number>()
  for (const run of r) for (const id of run.zwakkeItems) m.set(id, (m.get(id) ?? 0) + 1)
  return [...m].map(([itemId, aantal]) => ({ itemId, aantal, van: r.length })).sort((a, b) => b.aantal - a.aantal)
}
