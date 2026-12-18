import { useEffect, useRef, useState } from 'react'
import type { Nav } from '../App'
import { Timeline } from '../components/Timeline'
import { trimDuur } from '../audio/trim'
import { fmt } from '../lib/format'
import { poseLabel } from '../model/poseLabel'
import { useApp } from '../store'

const SNELHEDEN = [0.25, 0.5, 0.75, 1]

export function Terugkijken({ runId, nav }: { runId: string; nav: Nav }) {
  const { data, storage, update } = useApp()
  const run = data.runs.find((r) => r.id === runId)
  const routine = data.routines.find((r) => r.id === run?.routineId)
  const versie = routine?.versies.find((v) => v.id === run?.versieId)
  const song = data.songs.find((s) => s.id === routine?.liedId)
  const video = useRef<HTMLVideoElement>(null)
  const [url, setUrl] = useState('')
  const [fout, setFout] = useState('')
  const [snelheid, setSnelheid] = useState(1)
  const [sel, setSel] = useState<string>()
  const offset = run?.opname?.liedStartOffset ?? 0

  useEffect(() => {
    if (!run?.opname) return
    let u = ''
    void storage.readFile(`opnames/${run.opname.bestand}`).then((b) => {
      if (!b) return setFout(`De opname "${run.opname!.bestand}" staat niet meer in de map opnames/.`)
      u = URL.createObjectURL(b); setUrl(u)
    })
    return () => { if (u) URL.revokeObjectURL(u) }
  }, [storage, run?.opname?.bestand]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (video.current) video.current.playbackRate = snelheid }, [snelheid, url])

  const terug = () => nav({ tab: 'oefenlog' })
  if (!run || !routine || !versie || !song) return <main className="page"><div className="card"><p>Deze run of routine bestaat niet meer.</p><button className="btn" onClick={terug}>Terug</button></div></main>
  const seekLied = (t: number) => { if (video.current) video.current.currentTime = Math.max(0, offset + t) }
  const verwijder = () => {
    if (!confirm('Opname verwijderen? Het bestand wordt uit de map opnames/ gewist. De run blijft in het oefenlog staan.')) return
    void storage.remove(`opnames/${run.opname!.bestand}`)
    update(['oefenlog'], (d) => ({ ...d, runs: d.runs.map((r) => (r.id === run.id ? { ...r, opname: undefined } : r)) }))
    terug()
  }
  return (
    <main className="page" style={{ maxWidth: 1400 }}>
      <div className="row"><button className="btn sec klein" onClick={terug}>Terug</button>
        <div><p className="eyebrow">Terugkijken</p><h2>{routine.naam} · {versie.naam}</h2></div><span className="spacer" />
        <label className="lbl" htmlFor="vsn">Snelheid</label>
        <select id="vsn" value={snelheid} onChange={(e) => setSnelheid(+e.target.value)}>{SNELHEDEN.map((s) => <option key={s} value={s}>{Math.round(s * 100)}%</option>)}</select>
        <button className="btn sec klein" onClick={verwijder}>Opname verwijderen</button></div>
      <div className="bar" />
      {fout && <div className="melding fout" role="alert">{fout}</div>}
      <p className="muted small">Deze opname staat als bestand in de map opnames/ op jouw computer.</p>
      <div className="terug-grid">
        <video ref={video} className="terug-video" src={url || undefined} controls playsInline />
        <div>
          <Timeline items={versie.items} poses={data.poses} song={song} dur={trimDuur(song)} pps={Math.max(8, Math.min(60, 640 / Math.max(1, trimDuur(song))))} snap={0.25} selected={sel} loop={null} readOnly
            getTime={() => (video.current ? video.current.currentTime - offset : 0)} playing={() => !!video.current && !video.current.paused}
            onChange={() => undefined} onSelect={(id) => { setSel(id); const i = versie.items.find((x) => x.id === id); if (i) seekLied(i.start) }}
            onSeek={seekLied} onLoop={() => undefined} onDropPose={() => undefined} />
          <table className="t" style={{ marginTop: 14 }}><thead><tr><th>#</th><th>Tijd</th><th>Pose</th></tr></thead><tbody>
            {[...versie.items].sort((a, b) => a.start - b.start).map((i, n) => (
              <tr key={i.id} className={`klik ${sel === i.id ? 'actief' : ''}`} onClick={() => { setSel(i.id); seekLied(i.start) }}>
                <td>{n + 1}</td><td>{fmt(i.start, true)}</td><td>{poseLabel(data.poses.find((p) => p.id === i.poseId))}{run.zwakkeItems.includes(i.id) ? ' — zit nog niet' : ''}</td></tr>))}
          </tbody></table>
        </div>
      </div>
    </main>
  )
}
