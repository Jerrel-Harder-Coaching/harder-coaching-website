import { useEffect, useRef, useState } from 'react'
import type { Nav } from '../App'
import { Waveform } from '../components/Waveform'
import { clampFades, normalizeTrim, trimDuur } from '../audio/trim'
import { importSong } from '../lib/audioFile'
import { fmt, parseTime } from '../lib/format'
import { useSongPlayer } from '../lib/useSongPlayer'
import type { Song } from '../model/types'
import { useApp } from '../store'

export function Liedjes({ nav }: { nav: Nav }) {
  const { data, storage, update } = useApp()
  const [sel, setSel] = useState<string>(data.songs[0]?.id ?? '')
  const [bezig, setBezig] = useState('')
  const [fout, setFout] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const song = data.songs.find((s) => s.id === sel)

  const upload = async (files: FileList | null) => {
    if (!files?.length) return
    setFout('')
    let laatste = ''
    for (const f of Array.from(files)) {
      setBezig(`Verwerken: ${f.name}…`)
      try {
        const { song: s } = await importSong(storage, f)
        update(['liedjes'], (d) => ({ ...d, songs: [...d.songs, s] }))
        laatste = s.id
      } catch (e) { setFout(`"${f.name}" kon niet worden toegevoegd: ${(e as Error).message || 'onbekend audioformaat'}`) }
    }
    setBezig('')
    if (laatste) setSel(laatste)
    if (input.current) input.current.value = ''
  }

  return (
    <div>
      <div className="row"><div><p className="eyebrow">Liedjes</p><h1>Liedjes</h1></div><span className="spacer" />
        <input ref={input} type="file" multiple accept="audio/*,.mp3,.m4a,.wav,.ogg" hidden onChange={(e) => void upload(e.target.files)} data-testid="song-upload" />
        <button className="btn" onClick={() => input.current?.click()} disabled={!!bezig}>Liedjes toevoegen</button></div>
      <div className="bar" />
      {bezig && <div className="melding" role="status">{bezig}</div>}
      {fout && <div className="melding fout" role="alert">{fout}</div>}
      {data.songs.length === 0 ? (
        <div className="card empty"><h2>Begin met een liedje</h2><div className="bar" style={{ margin: '10px auto 16px' }} />
          <p>Voeg eerst een liedje toe (mp3, m4a, wav of ogg). Daarna kun je een routine maken en poses op de muziek zetten.</p>
          <button className="btn" onClick={() => input.current?.click()}>Liedjes toevoegen</button></div>
      ) : (
        <div className="twee">
          <div className="songlijst">
            {data.songs.map((s) => (
              <button key={s.id} className={`songitem ${s.id === sel ? 'actief' : ''}`} onClick={() => setSel(s.id)}>
                <strong>{s.naam}</strong><br /><span className="muted small">{fmt(trimDuur(s))} getrimd{s.bpm ? ` · ${s.bpm} BPM` : ''}</span>
              </button>
            ))}
          </div>
          {song && <SongDetail key={song.id} song={song} nav={nav} onGone={() => setSel('')} />}
        </div>
      )}
    </div>
  )
}

function SongDetail({ song, onGone }: { song: Song; nav: Nav; onGone: () => void }) {
  const { data, storage, update } = useApp()
  const { player, fout } = useSongPlayer(storage, song)
  const [pos, setPos] = useState(0)
  const [spelend, setSpelend] = useState(false)
  const set = (p: Partial<Song>) => update(['liedjes'], (d) => ({ ...d, songs: d.songs.map((s) => (s.id === song.id ? { ...s, ...p } : s)) }))
  const dur = trimDuur(song)

  useEffect(() => {
    if (!player) return
    player.onTick = (t) => { setPos(t); setSpelend(player.playing) }
    player.onEnded = () => setSpelend(false)
    return () => { player.onTick = undefined; player.onEnded = undefined }
  }, [player])

  const setTrim = (t: { start: number; eind: number }) => {
    const trim = normalizeTrim(t, song.duur)
    const f = clampFades(song.fadeIn, song.fadeOut, trim.eind - trim.start)
    set({ trim, ...f })
  }
  const toggle = async () => {
    if (!player) return
    if (player.playing) player.pause()
    else { if (player.time >= dur - 0.05) player.time = 0; await player.play() }
    setSpelend(player.playing)
  }
  const gebruikt = data.routines.filter((r) => r.liedId === song.id)
  const verwijder = () => {
    if (gebruikt.length) return alert(`Dit liedje wordt gebruikt door: ${gebruikt.map((r) => r.naam).join(', ')}. Verwijder of wijzig eerst die routine(s).`)
    if (!confirm(`"${song.naam}" uit de lijst halen? Het audiobestand blijft staan in de map liedjes/.`)) return
    update(['liedjes'], (d) => ({ ...d, songs: d.songs.filter((s) => s.id !== song.id) }))
    onGone()
  }
  const tijdVeld = (label: string, waarde: number, zet: (n: number) => void, id: string) => (
    <div className="field"><label className="lbl" htmlFor={id}>{label}</label>
      <input id={id} key={waarde.toFixed(2)} defaultValue={fmt(waarde, true)} onBlur={(e) => { const n = parseTime(e.target.value); if (n !== null) zet(n); else e.target.value = fmt(waarde, true) }}
        onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} /></div>
  )

  return (
    <section className="card">
      <div className="field"><label className="lbl" htmlFor="sn">Naam</label><input id="sn" value={song.naam} onChange={(e) => set({ naam: e.target.value })} /></div>
      {fout && <div className="melding fout" role="alert">{fout}</div>}
      <Waveform peaks={song.peaks} duur={song.duur} trim={song.trim} onTrim={setTrim} playhead={spelend || pos > 0 ? song.trim.start + pos : undefined}
        onSeek={(t) => { if (player && t >= song.trim.start && t <= song.trim.eind) player.time = t - song.trim.start }} />
      <p className="muted small" style={{ marginTop: 6 }}>Sleep de rode handvatten om het begin en eind bij te snijden. Het originele bestand blijft ongewijzigd.</p>
      <div className="row" style={{ margin: '10px 0 18px' }}>
        <button className="btn" onClick={() => void toggle()} disabled={!player}>{spelend ? 'Pauze' : 'Afspelen'}</button>
        <span className="muted">{fmt(pos, true)} / {fmt(dur, true)}</span>
      </div>
      <div className="row" style={{ alignItems: 'flex-start' }}>
        {tijdVeld('Begin (m:ss)', song.trim.start, (n) => setTrim({ ...song.trim, start: n }), 'tb')}
        {tijdVeld('Eind (m:ss)', song.trim.eind, (n) => setTrim({ ...song.trim, eind: n }), 'te')}
        <div className="field"><label className="lbl" htmlFor="fi">Fade-in (s)</label>
          <input id="fi" type="number" min={0} step={0.5} value={song.fadeIn} style={{ width: 100 }} onChange={(e) => set(clampFades(+e.target.value, song.fadeOut, dur))} /></div>
        <div className="field"><label className="lbl" htmlFor="fo">Fade-out (s)</label>
          <input id="fo" type="number" min={0} step={0.5} value={song.fadeOut} style={{ width: 100 }} onChange={(e) => set(clampFades(song.fadeIn, +e.target.value, dur))} /></div>
      </div>
      <div className="row" style={{ alignItems: 'flex-start' }}>
        <div className="field"><label className="lbl" htmlFor="bpm">BPM (optioneel)</label>
          <input id="bpm" type="number" min={30} max={300} step={0.1} style={{ width: 120 }} value={song.bpm ?? ''} onChange={(e) => set({ bpm: e.target.value ? +e.target.value : undefined })} /></div>
        <div className="field"><label className="lbl" htmlFor="off">Eerste tel op (s, vanaf begin getrimd)</label>
          <input id="off" type="number" min={0} step={0.01} style={{ width: 120 }} value={song.beatOffset ?? ''} onChange={(e) => set({ beatOffset: e.target.value ? +e.target.value : undefined })} /></div>
      </div>
      <div className="row"><ExportKnoppen song={song} /><span className="spacer" /><button className="btn sec klein" onClick={verwijder}>Verwijderen</button></div>
    </section>
  )
}

// Wordt in fase 8 gevuld met audio-export.
function ExportKnoppen(_: { song: Song }) { return null }
