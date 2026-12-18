import { describe, expect, it } from 'vitest'
import { eventsInVenster, lookaheadLied, naarCtxTijd, pauzePiepjes, toonEvents, volgende } from '../src/lib/schedule'
import type { Item, Pose } from '../src/model/types'

const poses = [{ id: 'p', type: 'pose' }, { id: 't', type: 'transitie' }] as Pose[]
const items: Item[] = [{ id: 'b', poseId: 'p', start: 6, duur: 4 }, { id: 'a', poseId: 't', start: 4, duur: 2 }]

describe('geluidjes', () => {
  const ev = toonEvents(items, poses)
  it('liggen op de blokgrenzen, op volgorde', () => expect(ev).toEqual([{ t: 4, itemId: 'a', soort: 'transitie' }, { t: 6, itemId: 'b', soort: 'pose' }]))
  it('venster is (van, tot]', () => {
    expect(eventsInVenster(ev, 3.9, 4)).toHaveLength(1)
    expect(eventsInVenster(ev, 4, 6)).toHaveLength(1)
    expect(eventsInVenster(ev, 6, 99)).toHaveLength(0)
  })
  it('tijdstip klopt bij tempo 0,5 tot 1,0', () => {
    for (const r of [0.5, 0.6, 0.75, 0.9, 1]) {
      // 2 liedseconden vooruit = 2/r echte seconden
      expect(naarCtxTijd(6, 4, 100, r)).toBeCloseTo(100 + 2 / r, 9)
    }
    expect(naarCtxTijd(6, 4, 100, 0.5)).toBe(104)
  })
  it('geen drift: opeenvolgende ticks geven hetzelfde absolute tijdstip', () => {
    const r = 0.75, start = 50
    const abs = (liedNu: number) => naarCtxTijd(10, liedNu, start + (liedNu) / r, r)
    expect(abs(0)).toBeCloseTo(abs(3), 9)
    expect(abs(0)).toBeCloseTo(abs(9.9), 9)
  })
  it('lookahead schaalt met tempo', () => expect(lookaheadLied(0.2, 0.5)).toBeCloseTo(0.1))
})

describe('loop-pauze', () => {
  it('pieptonen in de laatste 3 tellen', () => expect(pauzePiepjes(10)).toEqual([7, 8, 9]))
  it('korte pauzes', () => { expect(pauzePiepjes(2)).toEqual([0, 1]); expect(pauzePiepjes(0)).toEqual([]) })
})

describe('volgende wissel', () => {
  it('geeft het volgende blok en de tijd erheen', () => {
    expect(volgende(items, 1)).toMatchObject({ in: 3, item: { id: 'a' } })
    expect(volgende(items, 4)).toMatchObject({ in: 2, item: { id: 'b' } })
    expect(volgende(items, 7).in).toBe(Infinity)
  })
})
