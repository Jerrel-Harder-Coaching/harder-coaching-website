export interface TrimInfo { trim: { start: number; eind: number }; fadeIn: number; fadeOut: number }

/** Lengte van het getrimde stuk in seconden. */
export const trimDuur = (s: Pick<TrimInfo, 'trim'>) => Math.max(0, s.trim.eind - s.trim.start)

/** Houdt start en eind binnen het liedje en minstens `min` seconden uit elkaar. */
export function normalizeTrim(trim: { start: number; eind: number }, duur: number, min = 0.5) {
  let start = Math.min(Math.max(0, trim.start), Math.max(0, duur - min))
  let eind = Math.min(Math.max(trim.eind, start + min), duur)
  start = Math.min(start, eind - Math.min(min, duur))
  return { start: Math.max(0, start), eind }
}

/** Fades mogen samen niet langer zijn dan het getrimde stuk. */
export function clampFades(fadeIn: number, fadeOut: number, dur: number) {
  fadeIn = Math.max(0, Math.min(fadeIn, dur))
  fadeOut = Math.max(0, Math.min(fadeOut, dur - fadeIn))
  return { fadeIn, fadeOut }
}

/** Versterking (0..1) op tijdstip t binnen het getrimde stuk, met lineaire fades. */
export function fadeGain(t: number, dur: number, fadeIn: number, fadeOut: number): number {
  if (t < 0 || t > dur) return 0
  let g = 1
  if (fadeIn > 0 && t < fadeIn) g = Math.min(g, t / fadeIn)
  if (fadeOut > 0 && t > dur - fadeOut) g = Math.min(g, (dur - t) / fadeOut)
  return Math.max(0, Math.min(1, g))
}
