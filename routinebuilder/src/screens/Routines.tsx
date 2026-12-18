import { useState } from 'react'
import type { Nav } from '../App'
import { trimDuur } from '../audio/trim'
import { fmt } from '../lib/format'
import { dupliceerRoutine, nieuweRoutine, actieveVersie } from '../lib/routines'
import { stats } from '../lib/timeline'
import { parseTime } from '../lib/format'
import { useApp } from '../store'

export function Routines({ nav }: { nav: Nav }) {
  const { data, update } = useApp()
  const [nieuw, setNieuw] = useState(false)
  const [naam, setNaam] = useState('')
  const [lied, setLied] = useState(data.songs[0]?.id ?? '')
  const [max, setMax] = useState('2:00')

  const maak = () => {
    const r = nieuweRoutine(naam.trim() || 'Nieuwe routine', lied, parseTime(max) ?? undefined)
    update([`routine:${r.id}`], (d) => ({ ...d, routines: [...d.routines, r] }))
    setNieuw(false); setNaam('')
    nav({ tab: 'routines', editor: r.id })
  }
  const dup = (id: string) => {
    const r = data.routines.find((x) => x.id === id)!
    const k = dupliceerRoutine(r)
    update([`routine:${k.id}`], (d) => ({ ...d, routines: [...d.routines, k] }))
  }
  const del = (id: string) => {
    const r = data.routines.find((x) => x.id === id)!
    if (!confirm(`Routine "${r.naam}" met al zijn versies verwijderen?`)) return
    update([`del:${id}`], (d) => ({ ...d, routines: d.routines.filter((x) => x.id !== id) }))
  }

  return (
    <div>
      <div className="row"><div><p className="eyebrow">Posing routines</p><h1>Routines</h1></div><span className="spacer" />
        <button className="btn" disabled={!data.songs.length} onClick={() => setNieuw(true)}>Nieuwe routine</button></div>
      <div className="bar" />
      {!data.songs.length ? (
        <div className="card empty"><h2>Eerst een liedje</h2><div className="bar" style={{ margin: '10px auto 16px' }} />
          <p>Een routine hoort bij een liedje. Voeg eerst een liedje toe, dan kun je je routine maken.</p>
          <button className="btn" onClick={() => nav({ tab: 'liedjes' })}>Naar liedjes</button></div>
      ) : data.routines.length === 0 ? (
        <div className="card empty"><h2>Nog geen routines</h2><div className="bar" style={{ margin: '10px auto 16px' }} /><p>Maak je eerste routine en zet poses op de muziek.</p>
          <button className="btn" onClick={() => setNieuw(true)}>Nieuwe routine</button></div>
      ) : (
        <div className="grid">
          {data.routines.map((r) => {
            const song = data.songs.find((s) => s.id === r.liedId)
            const st = stats(actieveVersie(r).items, data.poses)
            return (
              <div key={r.id} className="card">
                <h3>{r.naam}</h3><div className="bar" />
                <p className="muted small" style={{ margin: 0 }}>{song ? song.naam : 'Liedje ontbreekt'}{song ? ` · ${fmt(trimDuur(song))}` : ''}</p>
                <p style={{ margin: '8px 0' }}><strong>{st.poses}</strong> poses · <strong>{fmt(st.totaal)}</strong>{r.maxDuur ? ` van max ${fmt(r.maxDuur)}` : ''} · {r.versies.length} {r.versies.length === 1 ? 'versie' : 'versies'}</p>
                <div className="row"><button className="btn klein" onClick={() => nav({ tab: 'routines', editor: r.id })}>Openen</button>
                  <button className="btn sec klein" onClick={() => dup(r.id)}>Dupliceren</button><button className="btn sec klein" onClick={() => del(r.id)}>Verwijderen</button></div>
              </div>
            )
          })}
        </div>
      )}
      {nieuw && (
        <div className="modal-bg" role="dialog" aria-modal="true" aria-label="Nieuwe routine" onKeyDown={(e) => e.key === 'Escape' && setNieuw(false)}>
          <div className="card modal" style={{ width: 460 }}>
            <h2>Nieuwe routine</h2><div className="bar" />
            <div className="field"><label className="lbl" htmlFor="rn">Naam</label><input id="rn" autoFocus value={naam} onChange={(e) => setNaam(e.target.value)} placeholder="Bijv. Voorronde 2026" /></div>
            <div className="field"><label className="lbl" htmlFor="rl">Liedje</label><select id="rl" value={lied} onChange={(e) => setLied(e.target.value)}>{data.songs.map((s) => <option key={s.id} value={s.id}>{s.naam}</option>)}</select></div>
            <div className="field"><label className="lbl" htmlFor="rm">Maximale duur (m:ss, leeg = geen)</label><input id="rm" value={max} onChange={(e) => setMax(e.target.value)} style={{ width: 120 }} /></div>
            <div className="row"><button className="btn" onClick={maak}>Aanmaken</button><button className="btn sec" onClick={() => setNieuw(false)}>Annuleren</button></div>
          </div>
        </div>
      )}
    </div>
  )
}
