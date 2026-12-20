import { useState } from 'react'
import { BEOORDELING } from '../lib/oefenlog'
import { fmt } from '../lib/format'
import { uid } from '../lib/id'
import { poseLabel } from '../model/poseLabel'
import type { Beoordeling, Run } from '../model/types'
import { useApp } from '../store'
import { Icon } from '../ui/Icon'
import { Check, Dialog } from '../ui/Ui'

const KLEUR: Record<Beoordeling, string> = { zit: 'ok', bijna: 'mid', 'nog-niet': 'slecht' }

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
  const verwerp = () => { if (opname) void storage.remove(`opnames/${opname.bestand}`); onSluit() }
  return (
    <Dialog breed titel="Hoe ging het?" label="Oefenlog" onSluit={verwerp}
      acties={<><button className="btn text" onClick={verwerp}>Niet bewaren</button><button className="btn" onClick={bewaar}>Opslaan</button></>}>
      <div className="chips" role="radiogroup" aria-label="Beoordeling" style={{ marginBottom: 20 }}>
        {(Object.keys(BEOORDELING) as Beoordeling[]).map((k) => (
          <button key={k} role="radio" aria-checked={b === k} className={`chip ${KLEUR[k]}`} style={{ minHeight: 40, padding: '0 16px' }} onClick={() => setB(k)}>{b === k && <Icon naam="check" size={16} />}{BEOORDELING[k]}</button>
        ))}
      </div>
      <span className="lbl" style={{ marginBottom: 6 }}>Dit stuk zit nog niet</span>
      <div style={{ maxHeight: 240, overflow: 'auto', margin: '0 0 16px', border: '1px solid var(--outline-var)', borderRadius: 'var(--r-sm)', padding: '4px 12px' }}>
        {[...versie.items].sort((x, y) => x.start - y.start).map((i, n) => (
          <div key={i.id} className="row" style={{ justifyContent: 'space-between' }}>
            <Check checked={zwak.has(i.id)} onChange={() => wissel(i.id)}>{n + 1}. {poseLabel(data.poses.find((p) => p.id === i.poseId), data.poses)}</Check>
            <span className="muted small">{fmt(i.start, true)}</span>
          </div>
        ))}
      </div>
      <div className="field"><label className="lbl" htmlFor="rln">Notitie</label><textarea id="rln" value={notitie} onChange={(e) => setNotitie(e.target.value)} /></div>
      {opname && <p className="muted small">Je opname staat in de map opnames/ op je computer. Bij "Niet bewaren" wordt hij verwijderd.</p>}
    </Dialog>
  )
}
