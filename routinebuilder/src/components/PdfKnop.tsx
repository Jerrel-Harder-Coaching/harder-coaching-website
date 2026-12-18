import { useState } from 'react'
import { download } from '../audio/export'
import { uniekeNaam, veiligeNaam } from '../lib/audioFile'
import { stillDataUrl } from '../lib/foto'
import { fmt } from '../lib/format'
import type { PdfRij } from '../lib/pdf'
import { actieveVersie } from '../lib/routines'
import { stats } from '../lib/timeline'
import { poseLabel } from '../model/poseLabel'
import type { Routine } from '../model/types'
import { useApp } from '../store'

const blobNaarDataUrl = (b: Blob) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.onerror = () => rej(r.error); r.readAsDataURL(b) })

export function PdfKnop({ routine }: { routine: Routine }) {
  const { data, storage } = useApp()
  const [bezig, setBezig] = useState(false)
  const [melding, setMelding] = useState('')
  const maak = async () => {
    setBezig(true); setMelding('')
    try {
      const v = actieveVersie(routine)
      const st = stats(v.items, data.poses)
      const rijen: PdfRij[] = []
      let nr = 1
      for (const i of [...v.items].sort((a, b) => a.start - b.start)) {
        const p = data.poses.find((x) => x.id === i.poseId)
        const fotoBlob = p?.foto ? await storage.readFile(`foto/${p.foto}`) : null
        rijen.push({ nr: nr++, tijd: fmt(i.start, true), duur: `${i.duur.toFixed(1)} s`, pose: poseLabel(p), notitie: i.notitie ?? p?.notitie ?? '', foto: fotoBlob ? (/\.gif$/i.test(p!.foto!) ? await stillDataUrl(fotoBlob) : await blobNaarDataUrl(fotoBlob)) : undefined })
      }
      const { bouwPdf } = await import('../lib/pdf')
      const doc = bouwPdf({ titel: routine.naam, lied: data.songs.find((s) => s.id === routine.liedId)?.naam ?? '—', versie: v.naam, totaal: fmt(st.totaal), maxDuur: routine.maxDuur ? fmt(routine.maxDuur) : undefined, aantalPoses: st.poses, aantalTransities: st.transities, rijen })
      const blob = doc.output('blob')
      const naam = await uniekeNaam(storage, 'exports', `${veiligeNaam(routine.naam)} - ${veiligeNaam(v.naam)}.pdf`)
      await storage.writeFile(`exports/${naam}`, blob)
      download(blob, naam)
      setMelding(`Opgeslagen in exports/${naam}`)
    } catch (e) { setMelding(`PDF maken mislukt: ${(e as Error).message}`) }
    setBezig(false)
  }
  return (<>
    <button className="btn sec" disabled={bezig} onClick={() => void maak()}>{bezig ? 'PDF maken…' : 'PDF'}</button>
    {melding && <span className="small" role="status">{melding}</span>}
  </>)
}
