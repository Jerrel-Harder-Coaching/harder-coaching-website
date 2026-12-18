import { jsPDF } from 'jspdf'

export interface PdfRij { nr: number; tijd: string; duur: string; pose: string; notitie: string; foto?: string /* data-URL (jpeg) */ }
export interface PdfInput { titel: string; lied: string; versie: string; totaal: string; maxDuur?: string; aantalPoses: number; aantalTransities: number; rijen: PdfRij[] }

const ROOD: [number, number, number] = [120, 0, 0]
const DONKER: [number, number, number] = [17, 17, 17]
const GRIJS: [number, number, number] = [85, 85, 85]

/** Maakt de A4-PDF (staand) van een routine-versie in Harder Coaching opmaak. */
export function bouwPdf(d: PdfInput): jsPDF {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' })
  const W = 210, M = 14
  const kop = () => {
    doc.setFillColor(...DONKER); doc.rect(0, 0, W, 34, 'F')
    doc.setFillColor(...ROOD); doc.rect(M, 27, 14, 1.2, 'F')
    doc.setTextColor(255, 138, 138); doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.text('HARDER COACHING  ·  ROUTINE BUILDER', M, 12, { charSpace: 0.6 })
    doc.setTextColor(255, 255, 255); doc.setFontSize(20); doc.text(d.titel.toUpperCase(), M, 22)
  }
  kop()
  let y = 44
  doc.setTextColor(...GRIJS); doc.setFont('helvetica', 'normal'); doc.setFontSize(10)
  const meta = [`Liedje: ${d.lied}`, `Versie: ${d.versie}`, `Totaalduur: ${d.totaal}${d.maxDuur ? ` (max ${d.maxDuur})` : ''}`, `${d.aantalPoses} poses · ${d.aantalTransities} transities`]
  doc.text(meta, M, y); y += meta.length * 5 + 6

  const kol = { nr: M, tijd: M + 9, duur: M + 28, pose: M + 44, notitie: M + 90 }
  const notW = W - M - kol.notitie - 26
  const koprij = () => {
    doc.setFillColor(...ROOD); doc.rect(M, y, W - 2 * M, 7, 'F')
    doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(8)
    for (const [k, t] of [['nr', '#'], ['tijd', 'TIJD'], ['duur', 'DUUR'], ['pose', 'POSE'], ['notitie', 'NOTITIE']] as const) doc.text(t, kol[k] + 1, y + 4.8, { charSpace: 0.5 })
    doc.text('FOTO', W - M - 24, y + 4.8, { charSpace: 0.5 })
    y += 7
  }
  koprij()
  doc.setFontSize(10)
  d.rijen.forEach((r, n) => {
    doc.setFont('helvetica', 'normal')
    const poseRegels = doc.splitTextToSize(r.pose, 42) as string[]
    const notRegels = doc.splitTextToSize(r.notitie || '', notW) as string[]
    const h = Math.max(9, Math.max(poseRegels.length, notRegels.length) * 4.6 + 4, r.foto ? 22 : 0)
    if (y + h > 285) { doc.addPage(); kop(); y = 42; koprij() }
    if (n % 2 === 0) { doc.setFillColor(248, 233, 220); doc.rect(M, y, W - 2 * M, h, 'F') }
    doc.setTextColor(...DONKER)
    doc.text(String(r.nr), kol.nr + 1, y + 6); doc.text(r.tijd, kol.tijd + 1, y + 6); doc.text(r.duur, kol.duur + 1, y + 6)
    doc.setFont('helvetica', 'bold'); doc.text(poseRegels, kol.pose + 1, y + 6)
    doc.setFont('helvetica', 'normal'); doc.setTextColor(...GRIJS); doc.text(notRegels, kol.notitie + 1, y + 6)
    if (r.foto) { try { doc.addImage(r.foto, 'JPEG', W - M - 24, y + 1.5, 20, h - 3, undefined, 'FAST') } catch { /* foto overslaan */ } }
    y += h
  })
  const paginas = doc.getNumberOfPages()
  for (let p = 1; p <= paginas; p++) {
    doc.setPage(p); doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...GRIJS)
    doc.text(`Harder Coaching · Routine Builder · pagina ${p} van ${paginas}`, W / 2, 291, { align: 'center' })
  }
  return doc
}
