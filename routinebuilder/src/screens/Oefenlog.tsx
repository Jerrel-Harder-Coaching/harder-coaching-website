import { useState } from 'react'
import type { Nav } from '../App'
import { BEOORDELING, zwakkeBlokken } from '../lib/oefenlog'
import { fmt } from '../lib/format'
import { actieveVersie } from '../lib/routines'
import { poseLabel } from '../model/poseLabel'
import { useApp } from '../store'
import { Icon } from '../ui/Icon'
import { EmptyState, PageHead } from '../ui/Ui'

const KLEUR = { zit: 'ok', bijna: 'mid', 'nog-niet': 'slecht' } as const

export function Oefenlog({ nav }: { nav: Nav }) {
  const { data } = useApp()
  const [rid, setRid] = useState(data.routines[0]?.id ?? '')
  const routine = data.routines.find((r) => r.id === rid) ?? data.routines[0]
  const [vid, setVid] = useState('')
  if (!routine) return (
    <div><PageHead titel="Oefenlog" />
      <div className="card"><EmptyState icoon="log" titel="Nog niets te loggen" actie={<button className="btn" onClick={() => nav({ tab: 'routines' })}>Naar routines</button>}>Maak een routine en oefen hem. Je runs verschijnen hier.</EmptyState></div></div>
  )
  const versie = routine.versies.find((v) => v.id === vid) ?? actieveVersie(routine)
  const runs = data.runs.filter((r) => r.routineId === routine.id).sort((a, b) => b.datum.localeCompare(a.datum))
  const runsVersie = runs.filter((r) => r.versieId === versie.id).length
  const zwak = zwakkeBlokken(runs, versie.id).map((z) => { const i = versie.items.find((x) => x.id === z.itemId); return i ? { ...z, naam: poseLabel(data.poses.find((p) => p.id === i.poseId), data.poses), tijd: fmt(i.start) } : null }).filter((x): x is NonNullable<typeof x> => !!x)

  return (
    <div>
      <PageHead titel="Oefenlog" info={{ titel: 'Oefenlog', children: <>
        <p>Elke keer dat je een routine oefent, wordt een run bewaard.</p>
        <ul><li>Na afloop geef je aan hoe het ging en welke blokken nog niet zitten.</li><li>Het kader <strong>Wat zit nog niet</strong> telt welke blokken je het vaakst als lastig markeerde. Daar oefen je het eerst op.</li><li>Heb je tijdens het oefenen opgenomen, dan kun je de opname hier terugkijken, synchroon met de tijdlijn.</li></ul></> }}>
        <select aria-label="Routine" id="olr" className="compact" value={routine.id} onChange={(e) => { setRid(e.target.value); setVid('') }}>{data.routines.map((r) => <option key={r.id} value={r.id}>{r.naam}</option>)}</select>
        <select aria-label="Versie" id="olv" className="compact" value={versie.id} onChange={(e) => setVid(e.target.value)}>{routine.versies.map((v) => <option key={v.id} value={v.id}>{v.naam}</option>)}</select>
      </PageHead>
      <div className="editor-layout ol">
        <section className="card">
          <div className="card-head"><h2>Runs</h2></div>
          {runs.length === 0 ? <EmptyState icoon="play" titel="Nog geen runs">Klik in de editor op Oefenen om je eerste run te loggen.</EmptyState> : (
            <div className="table-wrap"><table className="t"><thead><tr><th>Datum</th><th>Versie</th><th>Beoordeling</th><th>Notitie</th><th /></tr></thead><tbody>
              {runs.map((r) => (
                <tr key={r.id}><td>{new Date(r.datum).toLocaleString('nl-NL', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                  <td>{routine.versies.find((v) => v.id === r.versieId)?.naam ?? '—'}</td><td><span className={`badge ${KLEUR[r.beoordeling]}`}>{BEOORDELING[r.beoordeling]}</span></td><td>{r.notitie}</td>
                  <td>{r.opname && <button className="btn tonal sm icon-l" onClick={() => nav({ full: 'terugkijken', runId: r.id })}><Icon naam="eye" size={16} />Terugkijken</button>}</td></tr>
              ))}</tbody></table></div>)}
        </section>
        <section className="card">
          <div className="card-head"><h2>Wat zit nog niet</h2></div>
          {zwak.length === 0 ? <p className="muted">Nog geen blokken als zwak gemarkeerd in deze versie.</p> : zwak.map((z) => (
            <div key={z.itemId} className="bar-rij" style={{ gridTemplateColumns: 'minmax(90px, 1.2fr) 1.4fr auto' }}>
              <span><strong>{z.naam}</strong><span className="muted small" style={{ display: 'block' }}>{z.tijd}</span></span>
              <div className="progress over" role="img" aria-label={`${z.aantal} van ${runsVersie}`}><div style={{ width: `${(z.aantal / Math.max(1, runsVersie)) * 100}%` }} /></div>
              <span className="small muted">{z.aantal}/{runsVersie}</span>
            </div>))}
        </section>
      </div>
    </div>
  )
}
