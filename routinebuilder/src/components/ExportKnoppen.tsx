import { useState } from 'react'
import { getBuffer } from '../audio/cache'
import { download, kanalen, renderTrimmed } from '../audio/export'
import { encodeWav } from '../audio/wav'
import { uniekeNaam, veiligeNaam } from '../lib/audioFile'
import type { Song } from '../model/types'
import { useApp } from '../store'

/** Exporteert het getrimde liedje met fades als wav of mp3 naar exports/ en als download. */
export function AudioExport({ song }: { song: Song }) {
  const { storage } = useApp()
  const [bezig, setBezig] = useState('')
  const [pct, setPct] = useState<number | null>(null)
  const [klaar, setKlaar] = useState('')
  const [fout, setFout] = useState('')

  const exporteer = async (soort: 'wav' | 'mp3') => {
    setFout(''); setKlaar(''); setPct(null)
    try {
      setBezig('Liedje renderen…')
      const buf = await getBuffer(storage, song)
      const r = await renderTrimmed(buf, song)
      let blob: Blob
      if (soort === 'wav') { setBezig('Wav schrijven…'); blob = encodeWav(kanalen(r), r.sampleRate) }
      else {
        setBezig('Mp3 coderen…'); setPct(0)
        const { encodeMp3 } = await import('../audio/mp3')
        blob = await encodeMp3(kanalen(r), r.sampleRate, 192, setPct)
      }
      const naam = await uniekeNaam(storage, 'exports', `${veiligeNaam(song.naam)}.${soort}`)
      setBezig('Opslaan…')
      await storage.writeFile(`exports/${naam}`, blob)
      download(blob, naam)
      setKlaar(`Opgeslagen in exports/${naam}`)
    } catch (e) { setFout(`Exporteren mislukt: ${(e as Error).message}`) }
    setBezig(''); setPct(null)
  }
  return (
    <div style={{ flex: 1 }}>
      <div className="row">
        <button className="btn sec klein" disabled={!!bezig} onClick={() => void exporteer('wav')}>Exporteer wav</button>
        <button className="btn sec klein" disabled={!!bezig} onClick={() => void exporteer('mp3')}>Exporteer mp3</button>
        {bezig && <span className="muted small" role="status">{bezig}{pct !== null ? ` ${Math.round(pct * 100)}%` : ''}</span>}
        {klaar && <span className="small" role="status">{klaar}</span>}
      </div>
      {pct !== null && <div className="progress" style={{ marginTop: 6 }}><div style={{ width: `${pct * 100}%` }} /></div>}
      {fout && <div className="melding fout" role="alert" style={{ marginTop: 8 }}>{fout}</div>}
    </div>
  )
}
