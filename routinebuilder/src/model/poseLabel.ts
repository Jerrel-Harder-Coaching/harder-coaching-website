import type { Pose } from './types'

const RICHTING: Record<string, string> = { voorkant: 'Voorkant', zijkant: 'Zijkant', achterkant: 'Achterkant' }

type LabelPose = Pick<Pose, 'naam' | 'core' | 'richting' | 'type'> & Partial<Pick<Pose, 'van' | 'naar'>>

/**
 * Naam van een pose; zonder naam wordt het "Core 3 · Achterkant" of "Naamloos".
 * Een flow (type 'transitie') heet "Pose A → Pose B" zodra je de poses meegeeft.
 */
export function poseLabel(p: LabelPose | undefined, alle?: Pick<Pose, 'id' | 'naam' | 'core' | 'richting' | 'type'>[]): string {
  if (!p) return 'Onbekend'
  if (p.naam && p.naam.trim()) return p.naam.trim()
  if (p.type === 'transitie' && p.van && p.naar && alle) {
    const kort = (id: string) => poseLabel(alle.find((x) => x.id === id))
    return `${kort(p.van)} → ${kort(p.naar)}`
  }
  const delen: string[] = []
  if (p.core) delen.push(`Core ${p.core}`)
  if (p.richting) delen.push(RICHTING[p.richting])
  if (delen.length) return delen.join(' · ')
  return p.type === 'transitie' ? 'Flow' : 'Naamloos'
}
