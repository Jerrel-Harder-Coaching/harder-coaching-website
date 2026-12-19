import { getCtx } from '../audio/ctx'
import { detectOnsets } from '../audio/onsets'
import { computePeaks } from '../audio/peaks'
import { uid } from './id'
import type { Song } from '../model/types'
import type { Storage } from '../storage/types'

export const veiligeNaam = (n: string) => n.replace(/[\\/:*?"<>|]/g, '_').trim() || 'bestand'

/** Geeft een bestandsnaam die nog niet bestaat in `dir`. */
export async function uniekeNaam(storage: Storage, dir: string, naam: string): Promise<string> {
  const bestaand = new Set(await storage.list(dir))
  naam = veiligeNaam(naam)
  if (!bestaand.has(naam)) return naam
  const i = naam.lastIndexOf('.')
  const [stam, ext] = i > 0 ? [naam.slice(0, i), naam.slice(i)] : [naam, '']
  for (let n = 2; ; n++) if (!bestaand.has(`${stam}-${n}${ext}`)) return `${stam}-${n}${ext}`
}

/** Kopieert een audiobestand naar liedjes/ en maakt de metadata (duur, peaks). */
export async function importSong(storage: Storage, file: File): Promise<{ song: Song; buffer: AudioBuffer }> {
  const bytes = await file.arrayBuffer()
  const buffer = await getCtx().decodeAudioData(bytes.slice(0))
  const bestand = await uniekeNaam(storage, 'liedjes', file.name)
  await storage.writeFile(`liedjes/${bestand}`, bytes)
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i))
  const peaks = await computePeaks(channels)
  const song: Song = {
    id: uid(), naam: file.name.replace(/\.[^.]+$/, ''), bestand, duur: buffer.duration,
    trim: { start: 0, eind: buffer.duration }, fadeIn: 0, fadeOut: 0, peaks, punten: detectOnsets(channels, buffer.sampleRate),
  }
  return { song, buffer }
}
