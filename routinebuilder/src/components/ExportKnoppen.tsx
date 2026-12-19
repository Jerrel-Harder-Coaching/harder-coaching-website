import { useState } from 'react'
import { getBuffer } from '../audio/cache'
import { download, kanalen, renderTrimmed } from '../audio/export'
import { encodeWav } from '../audio/wav'
import { uniekeNaam, veiligeNaam } from '../lib/audioFile'
import type { Song } from '../model/types'
import { useApp } from '../store'
import { Icon } from '../ui/Icon'
import { Banner, Spinner, useUi } from '../ui/Ui'

/** Exporteert het getrimde liedje met fades als wav of mp3 naar exports/ en als download. */
export function AudioExport({ song }: { song: Song }) {
  const { storage } = useApp()
  const ui = useUi()
  const [bezig, setBezig] = useState('')
  const [pct, setPct] = useState<number | null>(null)
  const [fout, setFout] = useState('')

  const exporteer = async (soort: 'wav' | 'mp3') => {
    setFout(''); setPct(null)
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
      ui.toast(`Opgeslagen in exports/${naam}`)
    } catch (e) { setFout(`Exporteren mislukt: ${(e as Error).message}`) }
    setBezig(''); setPct(null)
  }
  return (
    <div>
      <div className="row">
        <button className="btn tonal icon-l" disabled={!!bezig} onClick={() => void exporteer('wav')}><Icon naam="download" size={20} />Exporteer wav</button>
        <button className="btn tonal icon-l" disabled={!!bezig} onClick={() => void exporteer('mp3')}><Icon naam="download" size={20} />Exporteer mp3</button>
        {bezig && <span className="muted small" role="status"><Spinner tekst={`${bezig}${pct !== null ? ` ${Math.round(pct * 100)}%` : ''}`} /></span>}
      </div>
      {pct !== null && <div className="progress" style={{ marginTop: 12 }}><div style={{ width: `${pct * 100}%` }} /></div>}
      {fout && <div style={{ marginTop: 12 }}><Banner soort="fout">{fout}</Banner></div>}
    </div>
  )
}
