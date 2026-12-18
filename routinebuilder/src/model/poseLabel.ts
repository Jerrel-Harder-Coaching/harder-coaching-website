import type { Pose } from './types'

const RICHTING: Record<string, string> = { voorkant: 'Voorkant', zijkant: 'Zijkant', achterkant: 'Achterkant' }

/** Naam van een pose; zonder naam wordt het "Core 3 · Achterkant" of "Naamloos". */
export function poseLabel(p: Pick<Pose, 'naam' | 'core' | 'richting' | 'type'> | undefined): string {
  if (!p) return 'Onbekend'
  if (p.naam && p.naam.trim()) return p.naam.trim()
  const delen: string[] = []
  if (p.core) delen.push(`Core ${p.core}`)
  if (p.richting) delen.push(RICHTING[p.richting])
  if (delen.length) return delen.join(' · ')
  return p.type === 'transitie' ? 'Transitie' : 'Naamloos'
}
