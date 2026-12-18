import type { Pose, Richting } from './types'

export interface PoseFilter { core?: number; richting?: Richting; zoek?: string }

/** Filtert op core en richting tegelijk; transities hebben geen tags en vallen weg zodra er gefilterd wordt. */
export function filterPoses(poses: Pose[], f: PoseFilter, label: (p: Pose) => string): Pose[] {
  const z = f.zoek?.trim().toLowerCase()
  return poses.filter((p) => {
    if (f.core && p.core !== f.core) return false
    if (f.richting && p.richting !== f.richting) return false
    if (z && !label(p).toLowerCase().includes(z)) return false
    return true
  })
}
