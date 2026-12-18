import { describe, expect, it } from 'vitest'
import { filterPoses } from '../src/model/poseFilter'
import { poseLabel } from '../src/model/poseLabel'
import { seedPoses } from '../src/model/seed'

describe('poses', () => {
  const p = seedPoses()
  it('seed bevat de 8 verplichte poses met richting', () => {
    const v = p.filter((x) => x.groep === 'verplicht')
    expect(v).toHaveLength(8)
    expect(v.every((x) => x.richting)).toBe(true)
  })
  it('filtert op core en richting tegelijk', () => {
    const lijst = [{ id: 'a', type: 'pose', groep: 'vrij', core: 3, richting: 'achterkant', standaardDuur: 3, notitie: '' }, { id: 'b', type: 'pose', groep: 'vrij', core: 3, richting: 'voorkant', standaardDuur: 3, notitie: '' }] as any
    expect(filterPoses(lijst, { core: 3, richting: 'achterkant' }, poseLabel).map((x) => x.id)).toEqual(['a'])
    expect(filterPoses(lijst, { core: 3 }, poseLabel)).toHaveLength(2)
    expect(filterPoses(lijst, { core: 4 }, poseLabel)).toHaveLength(0)
  })
})
