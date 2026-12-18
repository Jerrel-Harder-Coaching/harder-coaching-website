import { useState } from 'react'
import type { Nav } from '../App'
import { BEOORDELING, zwakkeBlokken } from '../lib/oefenlog'
import { fmt } from '../lib/format'
import { actieveVersie } from '../lib/routines'
import { poseLabel } from '../model/poseLabel'
import { useApp } from '../store'

export function Oefenlog({ nav }: { nav: Nav }) {
  const { data } = useApp()
  const [rid, setRid] = useState(data.routines[0]?.id ?? '')
  const routine = data.routines.find((r) => r.id === rid) ?? data.routines[0]
  const [vid, setVid] = useState('')
  if (!routine) return (
    <div><p className="eyebrow">Terugkijken</p><h1>Oefenlog</h1><div className="bar" /><div className="card empty">Nog geen routines. Maak een routine en oefen hem, dan verschijnen je runs hier.</div></div>
  )
  const versie = routine.versies.find((v) => v.id === vid) ?? actieveVersie(routine)
  const runs = data.runs.filter((r) => r.routineId === routine.id).sort((a, b) => b.datum.localeCompare(a.datum))
  const zwak = zwakkeBlokken(runs, versie.id)
  const runsVersie = runs.filter((r) => r.versieId === versie.id).length
  const itemNaam = (id: string) => { const i = versie.items.find((x) => x.id === id); return i ? `${poseLabel(data.poses.find((p) => p.id === i.poseId))} (${fmt(i.start)})` : null }

  return (
    <div>
      <p className="eyebrow">Terugkijken</p><h1>Oefenlog</h1><div className="bar" />
      <div className="row" style={{ marginBottom: 20 }}>
        <label className="lbl" htmlFor="olr">Routine</label>
        <select id="olr" value={routine.id} onChange={(e) => { setRid(e.target.value); setVid('') }}>{data.routines.map((r) => <option key={r.id} value={r.id}>{r.naam}</option>)}</select>
        <label className="lbl" htmlFor="olv">Versie</label>
        <select id="olv" value={versie.id} onChange={(e) => setVid(e.target.value)}>{routine.versies.map((v) => <option key={v.id} value={v.id}>{v.naam}</option>)}</select>
      </div>
      <section className="card" style={{ marginBottom: 20 }}>
        <h3>Wat zit nog niet</h3><div className="bar" />
        {zwak.filter((z) => itemNaam(z.itemId)).length === 0 ? <p className="muted">Nog geen blokken als zwak gemarkeerd in deze versie.</p> : (
          <table className="t"><thead><tr><th>Blok</th><th>Gemarkeerd</th></tr></thead><tbody>
            {zwak.filter((z) => itemNaam(z.itemId)).map((z) => <tr key={z.itemId}><td>{itemNaam(z.itemId)}</td><td><strong>{z.aantal}</strong> van {runsVersie} {runsVersie === 1 ? 'run' : 'runs'}</td></tr>)}
          </tbody></table>)}
      </section>
      <section className="card">
        <h3>Runs</h3><div className="bar" />
        {runs.length === 0 ? <p className="muted">Nog geen runs voor deze routine. Klik in de editor op Oefenen.</p> : (
          <table className="t"><thead><tr><th>Datum</th><th>Versie</th><th>Beoordeling</th><th>Notitie</th><th /></tr></thead><tbody>
            {runs.map((r) => (
              <tr key={r.id}><td>{new Date(r.datum).toLocaleString('nl-NL', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                <td>{routine.versies.find((v) => v.id === r.versieId)?.naam ?? '—'}</td><td>{BEOORDELING[r.beoordeling]}</td><td>{r.notitie}</td>
                <td>{r.opname && <button className="btn klein" onClick={() => nav({ full: 'terugkijken', runId: r.id })}>Terugkijken</button>}</td></tr>
            ))}
          </tbody></table>)}
      </section>
    </div>
  )
}
