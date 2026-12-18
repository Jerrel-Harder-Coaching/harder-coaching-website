import type { PoseFilter } from '../model/poseFilter'
import type { Richting } from '../model/types'

const RICHTINGEN: Richting[] = ['voorkant', 'zijkant', 'achterkant']

export function PoseFilters({ f, onChange }: { f: PoseFilter; onChange: (f: PoseFilter) => void }) {
  return (
    <div>
      <div className="chips" role="group" aria-label="Filter op core">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} className={`chip ${f.core === n ? 'aan' : ''}`} aria-pressed={f.core === n} onClick={() => onChange({ ...f, core: f.core === n ? undefined : n })}>Core {n}</button>
        ))}
      </div>
      <div className="chips" style={{ marginTop: 6 }} role="group" aria-label="Filter op richting">
        {RICHTINGEN.map((r) => (
          <button key={r} className={`chip ${f.richting === r ? 'aan' : ''}`} aria-pressed={f.richting === r} onClick={() => onChange({ ...f, richting: f.richting === r ? undefined : r })}>{r}</button>
        ))}
      </div>
    </div>
  )
}
