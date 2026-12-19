import { jsPDF } from 'jspdf'

export interface PdfRij {
  nr: number; tijd: string; duur: string; pose: string; notitie: string
  startS: number; duurS: number; transitie: boolean; kleur?: string
  foto?: string // data-URL (jpeg)
}
export interface PdfLogo { data: string; breedte: number; hoogte: number }
export interface PdfInput {
  titel: string; lied: string; versie: string; totaal: string; maxDuur?: string; teLang?: boolean
  liedDuur: number // seconden van het getrimde liedje (schaal van de overzichtsbalk)
  aantalPoses: number; aantalTransities: number; rijen: PdfRij[]
  logo?: PdfLogo; datum?: string
}
type RGB = [number, number, number]

const ROOD: RGB = [120, 0, 0]
const DONKER: RGB = [17, 17, 17]
const GRIJS: RGB = [90, 90, 90]
const LICHT: RGB = [158, 158, 158]
const VLAK: RGB = [242, 242, 242]
const LIJN: RGB = [226, 226, 226]
const TEKST_OP_DONKER: RGB = [175, 175, 175]

export const hexNaarRgb = (hex?: string, terugval: RGB = [120, 120, 120]): RGB => {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((hex ?? '').trim())
  if (!m) return terugval
  const h = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1]
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

/** Maakt de A4-PDF (staand) van een routine-versie, in dezelfde stijl als de app. */
export function bouwPdf(d: PdfInput): jsPDF {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' })
  const W = 210, M = 16, B = W - 2 * M
  const datum = d.datum ?? new Date().toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' })
  const fill = (c: RGB) => doc.setFillColor(c[0], c[1], c[2])
  const tekstKleur = (c: RGB) => doc.setTextColor(c[0], c[1], c[2])
  const lijnKleur = (c: RGB) => doc.setDrawColor(c[0], c[1], c[2])
  const logo = (hoogte: number, x: number, y: number) => {
    if (!d.logo) return
    try { doc.addImage(d.logo.data, 'PNG', x, y, (hoogte * d.logo.breedte) / d.logo.hoogte, hoogte, undefined, 'FAST') } catch { /* logo overslaan */ }
  }
  /** Zet de grootste lettergrootte die nog op één regel past. */
  const pasOpRegel = (tekst: string, max: number, min: number, breedte: number) => {
    let fs = max
    doc.setFontSize(fs)
    while (fs > min && doc.getTextWidth(tekst) > breedte) { fs -= 0.5; doc.setFontSize(fs) }
    return tekst.length && doc.getTextWidth(tekst) > breedte ? (doc.splitTextToSize(tekst, breedte) as string[])[0] : tekst
  }

  // Kop eerste pagina
  fill(DONKER); doc.rect(0, 0, W, 42, 'F')
  logo(11, M, 8)
  doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5); tekstKleur(TEKST_OP_DONKER)
  doc.text('ROUTINE BUILDER', W - M, 13, { align: 'right', charSpace: 0.8 })
  doc.setFont('helvetica', 'bold'); tekstKleur([255, 255, 255])
  doc.text(pasOpRegel(d.titel.toUpperCase(), 24, 13, B), M, 34)
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); tekstKleur(TEKST_OP_DONKER)
  doc.text(`Versie: ${d.versie}`, W - M, 34, { align: 'right' })

  // Kaarten
  const kw = (B - 12) / 4, ky = 51, kh = 19
  const kaart = (i: number, label: string, waarde: string, sub?: string, kleur: RGB = DONKER) => {
    const x = M + i * (kw + 4)
    fill(VLAK); doc.roundedRect(x, ky, kw, kh, 2.5, 2.5, 'F')
    doc.setFont('helvetica', 'bold'); doc.setFontSize(6.5); tekstKleur(GRIJS)
    doc.text(label, x + 4, ky + 6, { charSpace: 0.7 })
    tekstKleur(kleur); doc.setFont('helvetica', 'bold')
    const w = pasOpRegel(waarde, 15, 8, kw - 8)
    doc.text(w, x + 4, ky + 14)
    if (sub) { const bw = doc.getTextWidth(w); doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); tekstKleur(GRIJS); doc.text(sub, x + 4 + bw + 1.5, ky + 14) }
  }
  kaart(0, 'DUUR', d.totaal, d.maxDuur ? `max ${d.maxDuur}` : undefined, d.teLang ? [176, 0, 32] : DONKER)
  kaart(1, 'POSES', String(d.aantalPoses))
  kaart(2, 'TRANSITIES', String(d.aantalTransities))
  kaart(3, 'LIEDJE', d.lied)

  // Overzichtsbalk: de routine in één blik
  let y = ky + kh + 9
  doc.setFont('helvetica', 'bold'); doc.setFontSize(6.5); tekstKleur(GRIJS)
  doc.text('OVERZICHT', M, y, { charSpace: 0.7 })
  const by = y + 3, bh = 9
  fill(VLAK); doc.roundedRect(M, by, B, bh, 1.5, 1.5, 'F')
  const sch = d.liedDuur > 0 ? B / d.liedDuur : 0
  for (const r of d.rijen) {
    fill(hexNaarRgb(r.kleur, r.transitie ? [150, 150, 150] : ROOD))
    const bx = M + r.startS * sch, bw = Math.max(0.5, r.duurS * sch)
    if (r.transitie) doc.rect(bx, by + 3, bw, bh - 6, 'F'); else doc.rect(bx, by, bw, bh, 'F')
  }
  doc.setFont('helvetica', 'normal'); doc.setFontSize(6.5); tekstKleur(LICHT)
  doc.text('0:00', M, by + bh + 4)
  const eindTxt = `${Math.floor(d.liedDuur / 60)}:${String(Math.floor(d.liedDuur % 60)).padStart(2, '0')}`
  doc.text(eindTxt, M + B, by + bh + 4, { align: 'right' })
  y = by + bh + 14

  // Tabel
  const kol = { nr: M, tijd: M + 9, pose: M + 32, notitie: M + 96 }
  const fotoB = 24, notW = W - M - fotoB - 4 - kol.notitie
  const koprij = () => {
    doc.setFont('helvetica', 'bold'); doc.setFontSize(6.5); tekstKleur(GRIJS)
    for (const [k, t] of [['nr', '#'], ['tijd', 'TIJD'], ['pose', 'POSE'], ['notitie', 'NOTITIE']] as const) doc.text(t, kol[k], y, { charSpace: 0.7 })
    doc.text('FOTO', W - M - fotoB, y, { charSpace: 0.7 })
    lijnKleur([200, 200, 200]); doc.setLineWidth(0.3); doc.line(M, y + 2.5, W - M, y + 2.5)
    y += 3.5
  }
  const compacteKop = () => {
    fill(DONKER); doc.rect(0, 0, W, 16, 'F')
    logo(6, M, 5)
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9); tekstKleur([255, 255, 255])
    doc.text(pasOpRegel(d.titel.toUpperCase(), 9, 6, 100), W - M, 10, { align: 'right', charSpace: 0.4 })
  }
  koprij()

  d.rijen.forEach((r) => {
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10)
    const poseRegels = doc.splitTextToSize(r.pose, kol.notitie - kol.pose - 8) as string[]
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5)
    const notRegels = doc.splitTextToSize(r.notitie || '', notW) as string[]
    let fw = 0, fh = 0
    if (r.foto) {
      try { const pr = doc.getImageProperties(r.foto); const s = Math.min(fotoB / pr.width, 28 / pr.height); fw = pr.width * s; fh = pr.height * s } catch { fw = 0 }
    }
    const h = Math.max(r.transitie ? 10 : 12, poseRegels.length * 4.6 + 6, notRegels.length * 4 + 6, fh ? fh + 4 : 0)
    if (y + h > 280) { doc.addPage(); compacteKop(); y = 27; koprij() }
    if (r.transitie) { fill([248, 248, 248]); doc.rect(M, y, B, h, 'F') }
    // nummer, tijd en duur
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); tekstKleur(LICHT); doc.text(String(r.nr), kol.nr, y + 6.2)
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10); tekstKleur(ROOD); doc.text(r.tijd, kol.tijd, y + 6.2)
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); tekstKleur(GRIJS); doc.text(r.duur, kol.tijd, y + 10.2)
    // kleurstip en posenaam
    fill(hexNaarRgb(r.kleur, r.transitie ? [150, 150, 150] : ROOD)); doc.circle(kol.pose + 1.3, y + 5.2, 1.3, 'F')
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10); tekstKleur(r.transitie ? GRIJS : DONKER)
    doc.text(poseRegels, kol.pose + 5, y + 6.2)
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); tekstKleur(GRIJS)
    doc.text(notRegels, kol.notitie, y + 6.2)
    if (r.foto && fw) { try { doc.addImage(r.foto, 'JPEG', W - M - fotoB + (fotoB - fw) / 2, y + (h - fh) / 2, fw, fh, undefined, 'FAST') } catch { /* foto overslaan */ } }
    y += h
    lijnKleur(LIJN); doc.setLineWidth(0.2); doc.line(M, y, W - M, y)
  })

  // Voettekst
  const paginas = doc.getNumberOfPages()
  for (let p = 1; p <= paginas; p++) {
    doc.setPage(p)
    lijnKleur(LIJN); doc.setLineWidth(0.2); doc.line(M, 284, W - M, 284)
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); tekstKleur(LICHT)
    doc.text(`Harder Coaching · Routine Builder · ${datum}`, M, 289)
    doc.text(`Pagina ${p} van ${paginas}`, W - M, 289, { align: 'right' })
  }
  return doc
}
