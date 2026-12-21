import type { Item, Pose } from '../model/types'

export const EPS = 1e-6
export const MIN_DUUR = 0.25
const byStart = (a: Item, b: Item) => a.start - b.start
export const einde = (i: Pick<Item, 'start' | 'duur'>) => i.start + i.duur

export type SnapMode = number | 'beat' | 'punten'

/** Dichtstbijzijnde rasterpunt. 'beat' gebruikt BPM en de tijd van de eerste tel. */
export function snapGrid(t: number, mode: SnapMode, bpm?: number, offset = 0): number {
  if (mode === 'punten') return t // geen raster: alleen de muziekpunten (zie snapTime)
  if (mode === 'beat') {
    if (!bpm || bpm <= 0) return t
    const b = 60 / bpm
    return offset + Math.round((t - offset) / b) * b
  }
  return Math.round(t / mode) * mode
}

/** Snapt aan het raster en, binnen `drempel` seconden, aan de randen van andere blokken (die winnen). */
export function snapTime(t: number, mode: SnapMode, bpm: number | undefined, offset: number | undefined, randen: number[], drempel: number, punten: number[] = []): number {
  let best = snapGrid(t, mode, bpm, offset ?? 0)
  if (mode === 'punten' && punten.length) best = punten.reduce((a, b) => (Math.abs(b - t) < Math.abs(a - t) ? b : a))
  let d = Infinity
  for (const r of randen) if (Math.abs(r - t) < d) { d = Math.abs(r - t); if (d <= drempel) best = r }
  return best
}

/** Alle randen (start en einde) van de blokken, zonder `skipId`. */
export const randen = (items: Item[], skipId?: string) => items.filter((i) => i.id !== skipId).flatMap((i) => [i.start, einde(i)])

/**
 * Plaatst een blok zonder overlap: zoekt de vrije plek die het dichtst bij `wens` ligt.
 * Geeft null als er nergens plek is.
 */
export function fit(items: Item[], wens: number, duur: number, totaal: number, skipId?: string): number | null {
  const rest = items.filter((i) => i.id !== skipId).sort(byStart)
  const gaten: [number, number][] = []
  let van = 0
  for (const i of rest) { gaten.push([van, i.start]); van = Math.max(van, einde(i)) }
  gaten.push([van, totaal])
  let best: number | null = null, afstand = Infinity
  for (const [a, b] of gaten) {
    if (b - a + EPS < duur) continue
    const s = Math.min(Math.max(wens, a), b - duur)
    if (Math.abs(s - wens) < afstand) { afstand = Math.abs(s - wens); best = s }
  }
  return best
}

/** Verplaatst een blok; het kan niet door buren heen en blijft binnen het liedje. */
export function moveItem(items: Item[], id: string, nieuweStart: number, totaal: number): Item[] {
  const it = items.find((i) => i.id === id)
  if (!it) return items
  const s = fit(items, nieuweStart, it.duur, totaal, id)
  return s === null ? items : items.map((i) => (i.id === id ? { ...i, start: s } : i))
}

/**
 * Verplaatst meerdere blokken tegelijk met dezelfde afstand. De blokken houden hun onderlinge afstand;
 * de groep stopt tegen de eerstvolgende buren, het begin en het einde van het liedje.
 */
export function moveGroep(items: Item[], ids: string[], delta: number, totaal: number): Item[] {
  const set = new Set(ids)
  const sel = items.filter((i) => set.has(i.id))
  if (!sel.length) return items
  const rest = items.filter((i) => !set.has(i.id))
  let min = -Math.min(...sel.map((i) => i.start)), max = totaal - Math.max(...sel.map(einde))
  for (const s of sel) {
    const links = rest.filter((r) => einde(r) <= s.start + EPS).map(einde)
    if (links.length) min = Math.max(min, Math.max(...links) - s.start)
    const rechts = rest.filter((r) => r.start >= einde(s) - EPS).map((r) => r.start)
    if (rechts.length) max = Math.min(max, Math.min(...rechts) - einde(s))
  }
  if (min > max + EPS) return items
  const d = Math.max(min, Math.min(max, delta))
  return items.map((i) => (set.has(i.id) ? { ...i, start: i.start + d } : i))
}

/** Verandert begin- of eindrand van een blok, begrensd door de buren, de minimale duur en het liedje. */
export function resizeItem(items: Item[], id: string, rand: 'start' | 'eind', t: number, totaal: number, min = MIN_DUUR): Item[] {
  const it = items.find((i) => i.id === id)
  if (!it) return items
  const rest = items.filter((i) => i.id !== id)
  const vorig = Math.max(0, ...rest.filter((i) => einde(i) <= it.start + EPS).map(einde))
  const volgend = Math.min(totaal, ...rest.filter((i) => i.start >= einde(it) - EPS).map((i) => i.start))
  if (rand === 'start') {
    const s = Math.min(Math.max(t, vorig), einde(it) - min)
    return items.map((i) => (i.id === id ? { ...i, start: s, duur: einde(it) - s } : i))
  }
  const e = Math.max(Math.min(t, volgend), it.start + min)
  return items.map((i) => (i.id === id ? { ...i, duur: e - it.start } : i))
}

/** Voegt een blok toe op de gewenste plek (zonder overlap). Is er te weinig ruimte, dan wordt het korter gemaakt. */
export function addItem(items: Item[], nieuw: Item, totaal: number): Item[] | null {
  let duur = nieuw.duur
  while (duur >= MIN_DUUR) {
    const s = fit(items, nieuw.start, duur, totaal)
    if (s !== null) return [...items, { ...nieuw, start: s, duur }].sort(byStart)
    duur = Math.floor((duur - 0.25) * 4) / 4
  }
  return null
}

export function stats(items: Item[], poses: Pose[]) {
  if (!items.length) return { totaal: 0, begin: 0, eind: 0, poses: 0, transities: 0 }
  const begin = Math.min(...items.map((i) => i.start)), eind = Math.max(...items.map(einde))
  const type = (i: Item) => poses.find((p) => p.id === i.poseId)?.type
  return { totaal: eind - begin, begin, eind, poses: items.filter((i) => type(i) === 'pose').length, transities: items.filter((i) => type(i) === 'transitie').length }
}

/** Tijdstip waarna de routine te lang is: de maximale duur telt vanaf het eerste blok. */
export function maxEinde(items: Item[], maxDuur?: number): number | undefined {
  if (!maxDuur || !items.length) return undefined
  return Math.min(...items.map((i) => i.start)) + maxDuur
}

export const actiefItem = (items: Item[], t: number) => items.find((i) => t >= i.start - EPS && t < einde(i) - EPS)
