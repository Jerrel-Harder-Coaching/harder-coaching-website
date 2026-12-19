import type { PoseFilter } from '../model/poseFilter'
import type { Richting } from '../model/types'

const RICHTINGEN: Richting[] = ['voorkant', 'zijkant', 'achterkant']

export function PoseFilters({ f, onChange, compact }: { f: PoseFilter; onChange: (f: PoseFilter) => void; compact?: boolean }) {
  return (
    <>
      <div className="grp"><span className="lbl" style={{ color: 'var(--on-surface-var)' }}>Core</span>
        <div className="chips" role="group" aria-label="Filter op core">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} className="chip" aria-pressed={f.core === n} onClick={() => onChange({ ...f, core: f.core === n ? undefined : n })}>{compact ? n : `Core ${n}`}</button>
          ))}
        </div></div>
      <div className="grp"><span className="lbl" style={{ color: 'var(--on-surface-var)' }}>Richting</span>
        <div className="chips" role="group" aria-label="Filter op richting">
          {RICHTINGEN.map((r) => (
            <button key={r} className="chip" aria-pressed={f.richting === r} onClick={() => onChange({ ...f, richting: f.richting === r ? undefined : r })}>{r}</button>
          ))}
        </div></div>
    </>
  )
}
