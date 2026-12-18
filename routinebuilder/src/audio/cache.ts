import type { Song } from '../model/types'
import type { Storage } from '../storage/types'
import { getCtx } from './ctx'

const buffers = new Map<string, Promise<AudioBuffer>>()

export async function readSongBlob(storage: Storage, song: Pick<Song, 'bestand'>): Promise<Blob> {
  const b = await storage.readFile(`liedjes/${song.bestand}`)
  if (!b) throw new Error(`Het audiobestand "${song.bestand}" staat niet meer in de map liedjes/.`)
  return b
}

/** Gedecodeerde audio van een liedje (gecachet). */
export function getBuffer(storage: Storage, song: Pick<Song, 'id' | 'bestand'>): Promise<AudioBuffer> {
  const key = `${song.id}/${song.bestand}`
  let p = buffers.get(key)
  if (!p) {
    p = readSongBlob(storage, song).then(async (b) => getCtx().decodeAudioData(await b.arrayBuffer()))
    p.catch(() => buffers.delete(key))
    buffers.set(key, p)
  }
  return p
}
