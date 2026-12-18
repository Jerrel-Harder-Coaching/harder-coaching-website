import { describe, expect, it } from 'vitest'
import { bouwPdf } from '../src/lib/pdf'

describe('pdf', () => {
  it('maakt een A4-pdf met meerdere pagina\'s bij veel rijen', () => {
    const rijen = Array.from({ length: 60 }, (_, i) => ({ nr: i + 1, tijd: '0:10.0', duur: '4.0 s', pose: `Pose ${i}`, notitie: 'Een lange notitie die over meerdere regels heen moet lopen om te testen. '.repeat(2) }))
    const doc = bouwPdf({ titel: 'Test', lied: 'Lied', versie: 'Opbouw A', totaal: '1:30', maxDuur: '2:00', aantalPoses: 40, aantalTransities: 20, rijen })
    expect(doc.getNumberOfPages()).toBeGreaterThan(1)
    expect(doc.internal.pageSize.getWidth()).toBeCloseTo(210)
    const bytes = new Uint8Array(doc.output('arraybuffer'))
    expect(String.fromCharCode(...bytes.slice(0, 5))).toBe('%PDF-')
  })
})
