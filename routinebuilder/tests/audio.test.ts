import { describe, expect, it } from 'vitest'
import { clampFades, fadeGain, normalizeTrim, trimDuur } from '../src/audio/trim'
import { computePeaksRange, normalizePeaks } from '../src/audio/peaks'

describe('trim en fades', () => {
  it('trimDuur', () => expect(trimDuur({ trim: { start: 2, eind: 12.5 } })).toBe(10.5))
  it('normalizeTrim begrenst', () => {
    expect(normalizeTrim({ start: -3, eind: 999 }, 100)).toEqual({ start: 0, eind: 100 })
    const t = normalizeTrim({ start: 50, eind: 50 }, 100)
    expect(t.eind - t.start).toBeGreaterThanOrEqual(0.5)
    const e = normalizeTrim({ start: 99.9, eind: 100 }, 100)
    expect(e.eind).toBe(100); expect(e.eind - e.start).toBeGreaterThanOrEqual(0.5)
  })
  it('clampFades', () => expect(clampFades(8, 8, 10)).toEqual({ fadeIn: 8, fadeOut: 2 }))
  it('fadeGain lineair', () => {
    expect(fadeGain(0, 10, 2, 2)).toBe(0)
    expect(fadeGain(1, 10, 2, 2)).toBeCloseTo(0.5)
    expect(fadeGain(5, 10, 2, 2)).toBe(1)
    expect(fadeGain(9, 10, 2, 2)).toBeCloseTo(0.5)
    expect(fadeGain(10, 10, 2, 2)).toBe(0)
    expect(fadeGain(5, 10, 0, 0)).toBe(1)
    expect(fadeGain(11, 10, 0, 0)).toBe(0)
  })
})

describe('peaks', () => {
  it('neemt het maximum per blok en normaliseert', () => {
    const ch = new Float32Array(100); ch[5] = -0.5; ch[75] = 0.25
    const out: number[] = []
    computePeaksRange([ch], 4, 0, 4, out)
    expect(out).toEqual([0.5, 0, 0, 0.25])
    expect(normalizePeaks(out)).toEqual([1, 0, 0, 0.5])
  })
})
