import { describe, expect, it } from 'vitest'
import { detectOnsets, drempelVoor, zichtbarePunten } from '../src/audio/onsets'

/** Zacht ruisje met korte harde klappen op vaste momenten. */
function maakSignaal(klappen: number[], sr = 22050, sec = 8) {
  const x = new Float32Array(sr * sec)
  let seed = 1
  for (let i = 0; i < x.length; i++) { seed = (seed * 16807) % 2147483647; x[i] = ((seed / 2147483647) - 0.5) * 0.02 }
  for (const t of klappen) for (let j = 0; j < 800; j++) x[Math.floor(t * sr) + j] += Math.sin(j * 0.9) * 0.9 * Math.exp(-j / 250)
  return { x, sr }
}

describe('onsets', () => {
  it('vindt harde klappen op het juiste moment', () => {
    const klappen = [1, 2.5, 4, 6.2]
    const { x, sr } = maakSignaal(klappen)
    const punten = detectOnsets([x], sr)
    for (const k of klappen) expect(punten.some((p) => Math.abs(p.t - k) < 0.06)).toBe(true)
    expect(punten.length).toBeLessThanOrEqual(klappen.length + 2)
  })
  it('geeft niets bij stilte', () => { expect(detectOnsets([new Float32Array(22050 * 3)], 22050)).toEqual([]) })
  it('houdt minimale afstand', () => {
    const { x, sr } = maakSignaal([1, 1.1, 1.2, 3])
    const p = detectOnsets([x], sr, 0.4)
    for (let i = 1; i < p.length; i++) expect(p[i].t - p[i - 1].t).toBeGreaterThanOrEqual(0.4)
  })
  it('filtert op gevoeligheid en trim', () => {
    const song = { punten: [{ t: 1, s: 0.2 }, { t: 3, s: 0.9 }, { t: 9, s: 0.9 }], puntenGevoeligheid: 30, trim: { start: 0.5, eind: 8 } }
    expect(zichtbarePunten(song)).toEqual([2.5])
    expect(zichtbarePunten({ ...song, puntenGevoeligheid: 100 })).toEqual([0.5, 2.5])
    expect(drempelVoor(0)).toBeCloseTo(0.9); expect(drempelVoor(100)).toBeCloseTo(0.1)
  })
})
