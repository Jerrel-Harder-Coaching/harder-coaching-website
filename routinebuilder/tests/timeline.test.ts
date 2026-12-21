import { describe, expect, it } from 'vitest'
import { addItem, fit, maxEinde, moveGroep, moveItem, resizeItem, snapGrid, snapTime, stats } from '../src/lib/timeline'
import type { Item, Pose } from '../src/model/types'

const it_ = (id: string, start: number, duur: number): Item => ({ id, poseId: 'p', start, duur })
const overlap = (l: Item[]) => { const s = [...l].sort((a, b) => a.start - b.start); return s.some((x, i) => i && s[i - 1].start + s[i - 1].duur > x.start + 1e-6) }

describe('fit', () => {
  const l = [it_('a', 2, 3), it_('b', 8, 2)]
  it('laat een vrije plek staan', () => expect(fit(l, 5.5, 2, 20)).toBe(5.5))
  it('schuift naar de dichtstbijzijnde vrije plek', () => {
    expect(fit(l, 3, 2, 20)).toBe(5) // past tussen 5 en 8 (3 s)
    expect(fit(l, 1, 2, 20)).toBe(0)
  })
  it('na het laatste blok en begrensd door het liedje', () => {
    expect(fit(l, 19, 2, 20)).toBe(18)
    expect(fit([it_('a', 0, 20)], 5, 1, 20)).toBeNull()
  })
  it('negeert het blok zelf', () => expect(fit(l, 2.5, 3, 20, 'a')).toBe(2.5))
})

describe('moveItem / resizeItem', () => {
  const l = [it_('a', 2, 3), it_('b', 6, 2)]
  it('verplaatst zonder overlap', () => {
    for (const t of [-5, 0, 2.5, 4, 5.5, 7, 30]) expect(overlap(moveItem(l, 'a', t, 12))).toBe(false)
    expect(moveItem(l, 'a', 3, 12).find((i) => i.id === 'a')!.start).toBe(3)
  })
  it('resize begrensd door buren', () => {
    expect(resizeItem(l, 'a', 'eind', 9, 12).find((i) => i.id === 'a')!.duur).toBe(4) // tot start b
    expect(resizeItem(l, 'b', 'start', 1, 12).find((i) => i.id === 'b')!.start).toBe(5)
    expect(resizeItem(l, 'a', 'eind', 0, 12).find((i) => i.id === 'a')!.duur).toBe(0.25)
    expect(resizeItem(l, 'b', 'eind', 99, 12).find((i) => i.id === 'b')!.duur).toBe(6)
  })
  it('addItem verkort bij te weinig ruimte', () => {
    const r = addItem([it_('a', 0, 5), it_('b', 7, 5)], { id: 'n', poseId: 'p', start: 5, duur: 4 }, 12)!
    expect(r.find((i) => i.id === 'n')!.duur).toBe(2)
    expect(addItem([it_('a', 0, 12)], { id: 'n', poseId: 'p', start: 5, duur: 4 }, 12)).toBeNull()
  })
})

describe('snap', () => {
  it('raster', () => { expect(snapGrid(1.13, 0.25)).toBe(1.25); expect(snapGrid(1.13, 1)).toBe(1) })
  it('op de tel', () => {
    expect(snapGrid(1.3, 'beat', 120, 0)).toBeCloseTo(1.5) // tel = 0,5 s
    expect(snapGrid(1.3, 'beat', 120, 0.1)).toBeCloseTo(1.1)
    expect(snapGrid(1.3, 'beat', undefined)).toBe(1.3)
  })
  it('randen winnen binnen de drempel', () => {
    expect(snapTime(4.93, 0.5, undefined, undefined, [5.07], 0.2)).toBe(5.07)
    expect(snapTime(4.8, 0.5, undefined, undefined, [5.07], 0.1)).toBe(5)
  })
})

describe('stats', () => {
  const poses = [{ id: 'p', type: 'pose' }, { id: 't', type: 'transitie' }] as Pose[]
  const l: Item[] = [{ id: '1', poseId: 'p', start: 4, duur: 3 }, { id: '2', poseId: 't', start: 7, duur: 2 }, { id: '3', poseId: 'p', start: 9, duur: 5 }]
  it('telt vanaf het eerste blok', () => expect(stats(l, poses)).toMatchObject({ totaal: 10, poses: 2, transities: 1, begin: 4, eind: 14 }))
  it('maximale duur vanaf het eerste blok', () => { expect(maxEinde(l, 8)).toBe(12); expect(maxEinde(l)).toBeUndefined() })
})

describe('snappen op muziekpunten', () => {
  it('kiest het dichtstbijzijnde punt, ook ver weg', () => {
    expect(snapTime(4.3, 'punten', undefined, undefined, [], 0.1, [2, 4.5, 7])).toBe(4.5)
    expect(snapTime(6, 'punten', undefined, undefined, [], 0.1, [2, 4.5, 7])).toBe(7)
  })
  it('zonder punten blijft de tijd gelijk', () => { expect(snapTime(3.3, 'punten', undefined, undefined, [], 0.1, [])).toBe(3.3) })
})

describe('moveGroep', () => {
  const blok = (id: string, start: number, duur: number) => ({ id, poseId: 'p', start, duur })
  const items = [blok('a', 2, 2), blok('b', 5, 2), blok('c', 10, 2)]
  it('verplaatst de groep met dezelfde afstand', () => {
    const r = moveGroep(items, ['a', 'b'], 1, 30)
    expect(r.map((i) => i.start)).toEqual([3, 6, 10])
  })
  it('stopt tegen een buur', () => {
    const r = moveGroep(items, ['a', 'b'], 10, 30) // b kan maximaal tot 10
    expect(r.map((i) => i.start)).toEqual([5, 8, 10])
  })
  it('blijft binnen het begin en einde van het liedje', () => {
    expect(moveGroep(items, ['a', 'b'], -10, 30).map((i) => i.start)).toEqual([0, 3, 10])
    expect(moveGroep(items, ['c'], 100, 30)[2].start).toBe(28)
  })
})
