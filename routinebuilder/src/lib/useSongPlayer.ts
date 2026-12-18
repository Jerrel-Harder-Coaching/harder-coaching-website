import { useEffect, useRef, useState } from 'react'
import { readSongBlob } from '../audio/cache'
import { SongPlayer } from '../audio/player'
import type { Song } from '../model/types'
import type { Storage } from '../storage/types'

/** Maakt een SongPlayer voor een liedje en ruimt hem op. Trim/fades worden live doorgegeven. */
export function useSongPlayer(storage: Storage, song: Song | undefined) {
  const [player, setPlayer] = useState<SongPlayer | null>(null)
  const [fout, setFout] = useState('')
  const key = song ? `${song.id}/${song.bestand}` : ''
  const songRef = useRef(song)
  songRef.current = song

  useEffect(() => {
    if (!songRef.current) { setPlayer(null); return }
    let alive = true
    let p: SongPlayer | null = null
    setFout(''); setPlayer(null)
    readSongBlob(storage, songRef.current).then((b) => {
      if (!alive) return
      p = new SongPlayer(b, songRef.current!)
      setPlayer(p)
    }).catch((e) => alive && setFout((e as Error).message))
    return () => { alive = false; p?.dispose() }
  }, [storage, key])

  useEffect(() => { if (player && song) player.update(song) }, [player, song?.trim.start, song?.trim.eind, song?.fadeIn, song?.fadeOut])
  return { player, fout }
}
