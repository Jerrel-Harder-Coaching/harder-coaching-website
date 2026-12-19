import { useEffect, useRef, useState } from 'react'
import type { Nav } from '../App'
import { AudioExport } from '../components/ExportKnoppen'
import { Waveform } from '../components/Waveform'
import { getBuffer } from '../audio/cache'
import { detectOnsets, STANDAARD_GEVOELIGHEID, zichtbarePunten } from '../audio/onsets'
import { clampFades, normalizeTrim, trimDuur } from '../audio/trim'
import { importSong } from '../lib/audioFile'
import { fmt, parseTime } from '../lib/format'
import { useSongPlayer } from '../lib/useSongPlayer'
import type { Song } from '../model/types'
import { useApp } from '../store'
import { Icon } from '../ui/Icon'
import { Banner, EmptyState, InfoKnop, PageHead, ProcentRange, Spinner, useUi } from '../ui/Ui'

export function Liedjes({ nav }: { nav: Nav }) {
  const { data, storage, update } = useApp()
  const [sel, setSel] = useState<string>(data.songs[0]?.id ?? '')
  const [bezig, setBezig] = useState('')
  const [fout, setFout] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const song = data.songs.find((s) => s.id === sel) ?? data.songs[0]

  const upload = async (files: FileList | null) => {
    if (!files?.length) return
    setFout('')
    let laatste = ''
    for (const f of Array.from(files)) {
      setBezig(f.name)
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
  const kies = <button className="btn icon-l" onClick={() => input.current?.click()} disabled={!!bezig}><Icon naam="upload" size={20} />Liedjes toevoegen</button>

  return (
    <div>
      <PageHead titel="Liedjes" info={{ titel: 'Liedjes', children: <>
        <p>Hier beheer je de muziek waar je routines op staan. Voeg een liedje toe (mp3, m4a, wav of ogg), snijd het bij en stel de fades in.</p>
        <ul><li>Kies links een liedje om het te bewerken. Het originele bestand blijft altijd ongewijzigd.</li><li>Klik in de golfvorm om naar dat punt te springen. Speelt de muziek al, dan gaat hij vanaf daar door.</li><li>Gebruik daarna <strong>Routines</strong> om poses en transities op de muziek te zetten.</li></ul></> }}>{kies}</PageHead>
      <input ref={input} type="file" multiple accept="audio/*,.mp3,.m4a,.wav,.ogg" hidden onChange={(e) => void upload(e.target.files)} data-testid="song-upload" />
      {bezig && <Banner><Spinner tekst={`Verwerken: ${bezig}`} /></Banner>}
      {fout && <Banner soort="fout">{fout}</Banner>}
      {data.songs.length === 0 ? (
        <div className="card"><EmptyState icoon="music" titel="Begin met een liedje" actie={kies}>Voeg een liedje toe (mp3, m4a, wav of ogg). Daarna kun je een routine maken en poses op de muziek zetten.</EmptyState></div>
      ) : (
        <div className="master-detail">
          <div className="list" role="list">
            {data.songs.map((s) => (
              <button key={s.id} role="listitem" className="list-item" aria-current={s.id === song?.id} onClick={() => setSel(s.id)}>
                <span className="lead"><Icon naam="music" size={20} /></span>
                <span className="txt"><strong>{s.naam}</strong><span className="muted small">{fmt(trimDuur(s))} getrimd{s.bpm ? ` · ${s.bpm} BPM` : ''}</span></span>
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
  const ui = useUi()
  const { player, fout } = useSongPlayer(storage, song)
  const [pos, setPos] = useState(0)
  const [spelend, setSpelend] = useState(false)
  const [zoekt, setZoekt] = useState(false)
  const set = (p: Partial<Song>) => update(['liedjes'], (d) => ({ ...d, songs: d.songs.map((s) => (s.id === song.id ? { ...s, ...p } : s)) }))
  const dur = trimDuur(song)

  // Muziekpunten automatisch zoeken (bij liedjes die er nog geen hebben).
  const zoekPunten = async () => {
    setZoekt(true)
    try {
      const b = await getBuffer(storage, song)
      const punten = detectOnsets(Array.from({ length: b.numberOfChannels }, (_, i) => b.getChannelData(i)), b.sampleRate)
      set({ punten })
    } catch { set({ punten: [] }) }
    setZoekt(false)
  }
  useEffect(() => { if (!song.punten) void zoekPunten() }, [song.id]) // eslint-disable-line react-hooks/exhaustive-deps
  const punten = zichtbarePunten(song)

  useEffect(() => {
    if (!player) return
    player.onTick = (t) => { setPos(t); setSpelend(player.playing) }
    player.onEnded = () => setSpelend(false)
    return () => { player.onTick = undefined; player.onEnded = undefined }
  }, [player])

  const setTrim = (t: { start: number; eind: number }) => {
    const trim = normalizeTrim(t, song.duur)
    set({ trim, ...clampFades(song.fadeIn, song.fadeOut, trim.eind - trim.start) })
  }
  const toggle = async () => {
    if (!player) return
    if (player.playing) player.pause()
    else { if (player.time >= dur - 0.05) player.time = 0; await player.play() }
    setSpelend(player.playing)
  }
  const gebruikt = data.routines.filter((r) => r.liedId === song.id)
  const verwijder = async () => {
    if (gebruikt.length) return void (await ui.bevestig({ titel: 'Liedje in gebruik', tekst: `Dit liedje wordt gebruikt door: ${gebruikt.map((r) => r.naam).join(', ')}. Verwijder of wijzig eerst die routine(s).`, ja: 'Begrepen', alleenOk: true }))
    if (!(await ui.bevestig({ titel: `${song.naam} uit de lijst halen?`, tekst: 'Het audiobestand blijft staan in de map liedjes/.', ja: 'Uit de lijst halen', gevaar: true }))) return
    update(['liedjes'], (d) => ({ ...d, songs: d.songs.filter((s) => s.id !== song.id) }))
    onGone()
  }
  const tijdVeld = (label: string, waarde: number, zet: (n: number) => void, id: string) => (
    <div className="field"><label className="lbl" htmlFor={id}>{label}</label>
      <input id={id} key={waarde.toFixed(2)} defaultValue={fmt(waarde, true)} onBlur={(e) => { const n = parseTime(e.target.value); if (n !== null) zet(n); else e.target.value = fmt(waarde, true) }}
        onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} /></div>
  )

  return (
    <section className="stack">
      <div className="card">
        <div className="card-head"><h2>Bijsnijden en afspelen</h2>
          <InfoKnop titel="Bijsnijden, fades en afspelen"><p>Boven de golfvorm zie je het hele liedje. Wat je hoort en gebruikt in routines is alleen het stuk tussen de twee rode handvatten.</p>
            <h3>Bijsnijden</h3><ul><li>Sleep het linker en rechter handvat, of typ een tijd bij <em>Begin</em> en <em>Eind</em>.</li><li>Met de pijltjestoetsen verschuif je een geselecteerd handvat 0,1 s (met Shift 1 s).</li></ul>
            <h3>Fade-in en fade-out</h3><ul><li>Een fade laat het geluid geleidelijk aanzwellen aan het begin of wegsterven aan het eind.</li><li>De rode golf is wat je hoort: je ziet hem smaller worden waar de fade zit. De grijze schaduw is het origineel.</li><li>Sleep het gele bolletje, of typ het aantal seconden. De gele lijnen laten het volumeverloop zien.</li></ul>
            <h3>Afspelen</h3><p>Klik ergens in de golf om naar dat punt te springen. Speelt de muziek al, dan gaat hij vanaf daar door; anders blijft hij staan en druk je zelf op afspelen. Je hoort de fades ook tijdens het afspelen.</p></InfoKnop>
          <button className="ibtn" aria-label="Liedje verwijderen" title="Uit de lijst halen" onClick={() => void verwijder()}><Icon naam="trash" size={20} /></button></div>
        <div className="field"><label className="lbl" htmlFor="sn">Naam</label><input id="sn" value={song.naam} onChange={(e) => set({ naam: e.target.value })} /></div>
        {fout && <Banner soort="fout">{fout}</Banner>}
        <Waveform peaks={song.peaks} duur={song.duur} trim={song.trim} onTrim={setTrim} fadeIn={song.fadeIn} fadeOut={song.fadeOut} onFades={(f) => set(f)}
          punten={punten.map((t) => t + song.trim.start)} playhead={spelend || pos > 0 ? song.trim.start + pos : undefined}
          onSeek={(t) => { if (player && t >= song.trim.start && t <= song.trim.eind) { player.time = t - song.trim.start; setPos(t - song.trim.start) } }} />
        <p className="muted small" style={{ margin: '8px 0 16px' }}>Klik in de golf om naar die plek te springen (de muziek speelt door als hij al liep). Sleep de rode handvatten om bij te snijden en de gele bolletjes om de fades in te stellen.</p>
        <div className="row" style={{ marginBottom: 20 }}>
          <button className="ibtn filled lg" aria-label={spelend ? 'Pauze' : 'Afspelen'} onClick={() => void toggle()} disabled={!player}><Icon naam={spelend ? 'pause' : 'play'} size={28} /></button>
          <span className="num" style={{ fontSize: '1.4rem' }}>{fmt(pos, true)} <span className="muted" style={{ fontWeight: 400 }}>/ {fmt(dur, true)}</span></span>
        </div>
        <div className="row top">
          <div style={{ width: 130 }}>{tijdVeld('Begin (m:ss)', song.trim.start, (n) => setTrim({ ...song.trim, start: n }), 'tb')}</div>
          <div style={{ width: 130 }}>{tijdVeld('Eind (m:ss)', song.trim.eind, (n) => setTrim({ ...song.trim, eind: n }), 'te')}</div>
          <div className="field" style={{ width: 130 }}><label className="lbl" htmlFor="fi">Fade-in (s)</label><input id="fi" type="number" min={0} step={0.5} value={song.fadeIn} onChange={(e) => set(clampFades(+e.target.value, song.fadeOut, dur))} /></div>
          <div className="field" style={{ width: 130 }}><label className="lbl" htmlFor="fo">Fade-out (s)</label><input id="fo" type="number" min={0} step={0.5} value={song.fadeOut} onChange={(e) => set(clampFades(song.fadeIn, +e.target.value, dur))} /></div>
        </div>
      </div>
      <div className="card">
        <div className="card-head"><h2>Muziekpunten</h2>
          <InfoKnop titel="Muziekpunten"><p>De app zoekt zelf naar momenten waarop de muziek plotseling harder of scherper wordt: een klap, een nieuwe maat, een drop. Dat zijn goede momenten om een pose of transitie te laten beginnen.</p>
            <ul><li>Je ziet ze als gele streepjes in de golf hierboven en in de tijdlijn van je routine.</li><li>Met <strong>Gevoeligheid</strong> bepaal je hoeveel punten je ziet. Hoger = meer punten, ook zachtere.</li><li>Kies in de routine bij Snap de optie <em>Op muziekpunten</em>: blokken klikken dan automatisch vast op het dichtstbijzijnde punt.</li><li>Is het resultaat niet goed? Zet de gevoeligheid lager of zoek opnieuw.</li></ul></InfoKnop></div>
        {zoekt ? <p><Spinner tekst="Muziekpunten zoeken…" /></p> : (
          <div className="row top">
            <div className="field" style={{ width: 340 }}><label className="lbl" htmlFor="gev">Gevoeligheid</label>
              <ProcentRange id="gev" min={0} max={100} step={5} value={song.puntenGevoeligheid ?? STANDAARD_GEVOELIGHEID} label="Gevoeligheid" onChange={(v) => set({ puntenGevoeligheid: v })} />
              <span className="hint">{punten.length ? `${punten.length} punten in het getrimde stuk` : 'Geen punten gevonden bij deze gevoeligheid'}</span></div>
            <button className="btn tonal icon-l" style={{ alignSelf: 'center' }} onClick={() => void zoekPunten()}><Icon naam="wave" size={18} />Opnieuw zoeken</button>
          </div>)}
      </div>
      <div className="card">
        <div className="card-head"><h2>Ritme</h2>
          <InfoKnop titel="Ritme (BPM)"><p>Vul de BPM (beats per minuut) van het liedje in als je blokken op de tel wilt laten vastklikken. Staat de BPM niet in de bestandsnaam of weet je hem niet, zoek hem dan op of tel mee met de muziek.</p><p><strong>Eerste tel op</strong> is het moment (in seconden vanaf het getrimde begin) waarop de eerste tel valt. Zonder die waarde klopt het raster niet met de muziek.</p></InfoKnop></div>
        <div className="row top">
          <div className="field" style={{ width: 150 }}><label className="lbl" htmlFor="bpm">BPM (optioneel)</label><input id="bpm" type="number" min={30} max={300} step={0.1} value={song.bpm ?? ''} onChange={(e) => set({ bpm: e.target.value ? +e.target.value : undefined })} /></div>
          <div className="field" style={{ width: 220 }}><label className="lbl" htmlFor="off">Eerste tel op (s)</label><input id="off" type="number" min={0} step={0.01} value={song.beatOffset ?? ''} onChange={(e) => set({ beatOffset: e.target.value ? +e.target.value : undefined })} /><span className="hint">Seconden vanaf het getrimde begin. Nodig voor snappen op de tel.</span></div>
        </div>
      </div>
      <div className="card">
        <div className="card-head"><h2>Exporteren</h2></div>
        <p className="muted small">Het bijgesneden liedje met fades, opgeslagen in de map exports/ en als download.</p>
        <AudioExport song={song} />
      </div>
    </section>
  )
}
