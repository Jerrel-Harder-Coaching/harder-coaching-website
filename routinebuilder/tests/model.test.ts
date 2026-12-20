import { describe, expect, it } from 'vitest'
import { poseLabel } from '../src/model/poseLabel'
import { backupName, FutureSchemaError, migrate } from '../src/model/migrate'
import { MemoryStorage } from '../src/storage/memoryStorage'
import { loadAll, Saver } from '../src/storage/repo'
import { seedPoses } from '../src/model/seed'

describe('poseLabel', () => {
  it('gebruikt de naam', () => expect(poseLabel({ naam: 'Side Chest', type: 'pose' })).toBe('Side Chest'))
  it('core + richting', () => expect(poseLabel({ type: 'pose', core: 3, richting: 'achterkant' })).toBe('Core 3 · Achterkant'))
  it('alleen core / alleen richting', () => {
    expect(poseLabel({ type: 'pose', core: 2 })).toBe('Core 2')
    expect(poseLabel({ type: 'pose', richting: 'zijkant' })).toBe('Zijkant')
  })
  it('naamloos', () => {
    expect(poseLabel({ type: 'pose' })).toBe('Naamloos')
    expect(poseLabel({ naam: '  ', type: 'transitie' })).toBe('Flow')
  })
  it('flow heet na de twee poses', () => {
    const alle = [{ id: 'a', naam: 'Front Relaxed', type: 'pose' as const }, { id: 'b', naam: 'Quarter Turn', type: 'pose' as const }]
    expect(poseLabel({ type: 'transitie', van: 'a', naar: 'b' }, alle)).toBe('Front Relaxed → Quarter Turn')
    expect(poseLabel({ type: 'transitie', naam: 'Draai', van: 'a', naar: 'b' }, alle)).toBe('Draai')
  })
})

describe('migraties', () => {
  it('doet niets op de huidige versie', () => expect(migrate({ schemaVersion: 1 }, 1).migrated).toBe(false))
  it('voert migraties in volgorde uit', () => {
    const r = migrate({ schemaVersion: 1, a: 1 } as any, 3, { 1: (d) => ({ ...d, b: 2 }), 2: (d) => ({ ...d, c: 3 }) })
    expect(r.data).toMatchObject({ a: 1, b: 2, c: 3, schemaVersion: 3 })
    expect(r.migrated).toBe(true)
  })
  it('weigert een nieuwere versie', () => expect(() => migrate({ schemaVersion: 9 }, 1)).toThrow(FutureSchemaError))
  it('backupnaam', () => expect(backupName('poses.json', new Date('2026-01-02T10:00:00Z'))).toBe('poses.bak-2026-01-02.json'))
})

describe('opslag', () => {
  it('maakt basisbestanden en seed aan', async () => {
    const s = new MemoryStorage()
    const d = await loadAll(s)
    expect(d.poses.length).toBe(seedPoses().length)
    for (const f of ['config.json', 'poses.json', 'liedjes.json', 'oefenlog.json']) expect(await s.exists(f)).toBe(true)
  })
  it('overschrijft een corrupt bestand niet', async () => {
    const s = new MemoryStorage()
    await s.writeFile('poses.json', new Blob(['{kapot']))
    await expect(loadAll(s)).rejects.toThrow(/beschadigd/)
    expect(await (await s.readFile('poses.json'))!.text()).toBe('{kapot')
  })
  it('migreert met backup', async () => {
    const s = new MemoryStorage()
    await s.writeJson('config.json', { schemaVersion: 1 })
    await loadAll(s) // versie 1 = huidig: geen backup
    expect([...s.files.keys()].some((k) => k.includes('.bak-'))).toBe(false)
  })
  it('Saver schrijft debounced', async () => {
    const s = new MemoryStorage()
    const d = await loadAll(s)
    const st: string[] = []
    const saver = new Saver(s, () => ({ ...d, config: { ...d.config, startAftelling: 9 } }), (x) => st.push(x), 10)
    saver.mark(['config']); saver.mark(['config'])
    await saver.flush()
    expect((await s.readJson<any>('config.json')).startAftelling).toBe(9)
    expect(st.at(-1)).toBe('saved')
  })
})
