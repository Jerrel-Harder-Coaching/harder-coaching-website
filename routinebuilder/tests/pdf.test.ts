import { describe, expect, it } from 'vitest'
import { bouwPdf } from '../src/lib/pdf'

describe('pdf', () => {
  it('maakt een A4-pdf met meerdere pagina\'s bij veel rijen', () => {
    const rijen = Array.from({ length: 60 }, (_, i) => ({ nr: i + 1, tijd: '0:10.0', duur: '4.0 s', pose: `Pose ${i}`, startS: i * 3, duurS: 3, transitie: i % 3 === 0, kleur: '#780000', notitie: 'Een lange notitie die over meerdere regels heen moet lopen om te testen. '.repeat(2) }))
    const doc = bouwPdf({ titel: 'Test', lied: 'Lied', versie: 'Opbouw A', totaal: '1:30', liedDuur: 180, maxDuur: '2:00', aantalPoses: 40, aantalTransities: 20, rijen })
    expect(doc.getNumberOfPages()).toBeGreaterThan(1)
    expect(doc.internal.pageSize.getWidth()).toBeCloseTo(210)
    const bytes = new Uint8Array(doc.output('arraybuffer'))
    expect(String.fromCharCode(...bytes.slice(0, 5))).toBe('%PDF-')
  })
  it('plaatst een foto zonder te crashen', () => {
    const jpg = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/2wBDAQMEBAUEBQkFBQkUDQsNFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBT/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAj/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFAEBAAAAAAAAAAAAAAAAAAAAAP/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/AL+AB//Z'
    const doc = bouwPdf({ titel: 'Met foto', lied: 'Lied', versie: 'A', totaal: '0:10', liedDuur: 20, aantalPoses: 1, aantalTransities: 0, rijen: [{ nr: 1, tijd: '0:00.0', duur: '4.0 s', pose: 'Front Double Biceps', notitie: 'cue', startS: 0, duurS: 4, transitie: false, kleur: '#780000', foto: jpg }] })
    expect(doc.getNumberOfPages()).toBe(1)
  })
})
