import { useState } from 'react'
import { download } from '../audio/export'
import { uniekeNaam, veiligeNaam } from '../lib/audioFile'
import { stillDataUrl } from '../lib/foto'
import { fmt } from '../lib/format'
import type { PdfLogo, PdfRij } from '../lib/pdf'
import { actieveVersie } from '../lib/routines'
import { stats } from '../lib/timeline'
import { poseLabel } from '../model/poseLabel'
import type { Routine } from '../model/types'
import { useApp } from '../store'
import logoUrl from '../assets/merk-logo.png'
import { trimDuur } from '../audio/trim'
import { Icon } from '../ui/Icon'
import { Spinner, useUi } from '../ui/Ui'

const blobNaarDataUrl = (b: Blob) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.onerror = () => rej(r.error); r.readAsDataURL(b) })

/** Laadt het logo als data-URL, met afmetingen (voor de juiste verhouding in de PDF). */
async function laadLogo(): Promise<PdfLogo | undefined> {
  try {
    const blob = await (await fetch(logoUrl)).blob()
    const bmp = await createImageBitmap(blob)
    return { data: await blobNaarDataUrl(blob), breedte: bmp.width, hoogte: bmp.height }
  } catch { return undefined }
}

export function PdfKnop({ routine }: { routine: Routine }) {
  const { data, storage } = useApp()
  const ui = useUi()
  const [bezig, setBezig] = useState(false)
  const maak = async () => {
    setBezig(true)
    try {
      const v = actieveVersie(routine)
      const st = stats(v.items, data.poses)
      const rijen: PdfRij[] = []
      let nr = 1
      for (const i of [...v.items].sort((a, b) => a.start - b.start)) {
        const p = data.poses.find((x) => x.id === i.poseId)
        const fotoBlob = p?.foto ? await storage.readFile(`foto/${p.foto}`) : null
        rijen.push({ nr: nr++, tijd: fmt(i.start, true), duur: `${i.duur.toFixed(1)} s`, pose: poseLabel(p, data.poses), notitie: i.notitie ?? p?.notitie ?? '', startS: i.start, duurS: i.duur, transitie: p?.type === 'transitie', kleur: p?.kleur, foto: fotoBlob ? (/\.gif$/i.test(p!.foto!) ? await stillDataUrl(fotoBlob) : await blobNaarDataUrl(fotoBlob)) : undefined })
      }
      const { bouwPdf } = await import('../lib/pdf')
      const lied = data.songs.find((s) => s.id === routine.liedId)
      const teLang = !!routine.maxDuur && st.totaal > routine.maxDuur + 1e-6
      const doc = bouwPdf({ titel: routine.naam, lied: lied?.naam ?? '—', liedDuur: lied ? trimDuur(lied) : st.totaal, teLang, logo: await laadLogo(), versie: v.naam, totaal: fmt(st.totaal), maxDuur: routine.maxDuur ? fmt(routine.maxDuur) : undefined, aantalPoses: st.poses, aantalTransities: st.transities, rijen })
      const blob = doc.output('blob')
      const naam = await uniekeNaam(storage, 'exports', `${veiligeNaam(routine.naam)} - ${veiligeNaam(v.naam)}.pdf`)
      await storage.writeFile(`exports/${naam}`, blob)
      download(blob, naam)
      ui.toast(`PDF opgeslagen in exports/${naam}`)
    } catch (e) { ui.toast(`PDF maken mislukt: ${(e as Error).message}`, 'fout') }
    setBezig(false)
  }
  return <button className="btn tonal icon-l" disabled={bezig} onClick={() => void maak()}>{bezig ? <Spinner tekst="PDF maken…" /> : <><Icon naam="doc" size={20} />PDF</>}</button>
}
