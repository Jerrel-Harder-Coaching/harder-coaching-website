import type { Item, Pose } from '../model/types'

export type ToonSoort = 'transitie' | 'pose'
export interface Toon { t: number; soort: ToonSoort; itemId: string }

/**
 * Geluidjes die op de blokgrenzen vallen (tijd in liedseconden):
 * 'transitie' als een transitie begint, 'pose' als je in de volgende pose moet staan.
 */
export function toonEvents(items: Item[], poses: Pose[]): Toon[] {
  return [...items].sort((a, b) => a.start - b.start).map((i) => ({
    t: i.start, itemId: i.id,
    soort: (poses.find((p) => p.id === i.poseId)?.type === 'transitie' ? 'transitie' : 'pose') as ToonSoort,
  }))
}

/** Events in het venster (van, tot] van liedtijd; `van` is exclusief zodat niets dubbel klinkt. */
export const eventsInVenster = (ev: Toon[], van: number, tot: number) => ev.filter((e) => e.t > van && e.t <= tot)

/** Zet liedtijd om naar AudioContext-tijd: nu + resterende liedtijd gedeeld door het tempo. */
export const naarCtxTijd = (eventT: number, liedNu: number, ctxNu: number, tempo: number) => ctxNu + (eventT - liedNu) / tempo

/** Hoeveel liedtijd valt er in `lookahead` echte seconden bij dit tempo. */
export const lookaheadLied = (lookahead: number, tempo: number) => lookahead * tempo

/** Pieptonen in de loop-pauze: de laatste 3 tellen (kortere pauze = minder pieptonen). Tijden in echte seconden vanaf pauzestart. */
export function pauzePiepjes(pauze: number): number[] {
  return [3, 2, 1].map((n) => pauze - n).filter((t) => t >= 0)
}

/** Resterende tijd tot de volgende wissel (volgende blokstart, of einde van het huidige blok in een gat). */
export function volgende(items: Item[], t: number): { item?: Item; in: number } {
  const n = [...items].sort((a, b) => a.start - b.start).find((i) => i.start > t + 1e-6)
  return n ? { item: n, in: n.start - t } : { in: Infinity }
}

export const TOON = { transitie: 660, pose: 880, piep: 1040 } as const
