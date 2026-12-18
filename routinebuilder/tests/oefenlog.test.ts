import { describe, expect, it } from 'vitest'
import { zwakkeBlokken } from '../src/lib/oefenlog'
import type { Run } from '../src/model/types'

const run = (versieId: string, zwak: string[]): Run => ({ id: Math.random().toString(), routineId: 'r', versieId, datum: '', beoordeling: 'bijna', notitie: '', zwakkeItems: zwak })
describe('zwakke blokken', () => {
  it('telt per versie en sorteert op aantal', () => {
    const r = [run('v1', ['a', 'b']), run('v1', ['b']), run('v1', ['b', 'c']), run('v2', ['a'])]
    expect(zwakkeBlokken(r, 'v1')).toEqual([{ itemId: 'b', aantal: 3, van: 3 }, { itemId: 'a', aantal: 1, van: 3 }, { itemId: 'c', aantal: 1, van: 3 }])
    expect(zwakkeBlokken(r, 'v3')).toEqual([])
  })
})
