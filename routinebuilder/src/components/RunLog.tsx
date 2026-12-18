import { useState } from 'react'
import { BEOORDELING } from '../lib/oefenlog'
import { fmt } from '../lib/format'
import { uid } from '../lib/id'
import { poseLabel } from '../model/poseLabel'
import type { Beoordeling, Run } from '../model/types'
import { useApp } from '../store'

/** Na een run: beoordeling, notitie en per blok "dit stuk zit nog niet". */
export function RunLog({ routineId, versieId, opname, onSluit }: { routineId: string; versieId: string; opname?: Run['opname']; onSluit: () => void }) {
  const { data, storage, update } = useApp()
  const routine = data.routines.find((r) => r.id === routineId)
  const versie = routine?.versies.find((v) => v.id === versieId)
  const [b, setB] = useState<Beoordeling>('bijna')
  const [notitie, setNotitie] = useState('')
  const [zwak, setZwak] = useState<Set<string>>(new Set())
  if (!routine || !versie) return null
  const wissel = (id: string) => setZwak((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const bewaar = () => {
    const run: Run = { id: uid(), routineId, versieId, datum: new Date().toISOString(), beoordeling: b, notitie, zwakkeItems: [...zwak], opname }
    update(['oefenlog'], (d) => ({ ...d, runs: [...d.runs, run] }))
    onSluit()
  }
  return (
    <div className="modal-bg" style={{ zIndex: 300 }} role="dialog" aria-modal="true" aria-label="Oefenlog">
      <div className="card modal" style={{ color: 'var(--tekst)' }}>
        <p className="eyebrow">Oefenlog</p><h2>Hoe ging het?</h2><div className="bar" />
        <div className="chips" role="radiogroup" aria-label="Beoordeling" style={{ marginBottom: 16 }}>
          {(Object.keys(BEOORDELING) as Beoordeling[]).map((k) => (
            <button key={k} role="radio" aria-checked={b === k} className={`chip ${b === k ? 'aan' : ''}`} onClick={() => setB(k)}>{BEOORDELING[k]}</button>
          ))}
        </div>
        <span className="lbl">Dit stuk zit nog niet</span>
        <div style={{ maxHeight: 260, overflow: 'auto', margin: '8px 0 14px' }}>
          {[...versie.items].sort((x, y) => x.start - y.start).map((i, n) => (
            <label key={i.id} className="row" style={{ padding: '4px 0', gap: 10 }}>
              <input type="checkbox" checked={zwak.has(i.id)} onChange={() => wissel(i.id)} />
              <span>{n + 1}. {poseLabel(data.poses.find((p) => p.id === i.poseId))}</span><span className="muted small">{fmt(i.start, true)}</span>
            </label>
          ))}
        </div>
        <div className="field"><label className="lbl" htmlFor="rln">Notitie</label><textarea id="rln" value={notitie} onChange={(e) => setNotitie(e.target.value)} /></div>
        {opname && <p className="muted small">Je opname staat in de map opnames/ op je computer. Bij "Niet bewaren" wordt hij verwijderd.</p>}
        <div className="row"><button className="btn" onClick={bewaar}>Opslaan</button><button className="btn sec" onClick={() => { if (opname) void storage.remove(`opnames/${opname.bestand}`); onSluit() }}>Niet bewaren</button></div>
      </div>
    </div>
  )
}
