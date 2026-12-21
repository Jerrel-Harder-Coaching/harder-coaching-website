import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { drawPeaks } from '../components/drawPeaks'
import type { Nav } from '../App'
import { RunLog } from '../components/RunLog'
import { Oefenmotor, type Fase } from '../audio/oefenmotor'
import { Opnemer } from '../lib/recorder'
import type { Run, Song } from '../model/types'
import { useFotoUrl } from '../lib/foto'
import { useFeedback, useFeedbackContext } from '../ui/Feedback'
import { fmt } from '../lib/format'
import { actieveVersie } from '../lib/routines'
import { volgende } from '../lib/schedule'
import { actiefItem, einde } from '../lib/timeline'
import { useSongPlayer } from '../lib/useSongPlayer'
import { poseLabel } from '../model/poseLabel'
import { useApp } from '../store'
import { Icon } from '../ui/Icon'
import { InfoKnop, Range, Switch } from '../ui/Ui'

const TEMPOS = [0.5, 0.6, 0.75, 0.9, 1]

export function Uitvoeren({ routineId, versieId, nav }: { routineId: string; versieId: string; nav: Nav }) {
  const { data, storage, update } = useApp()
  const routine = data.routines.find((r) => r.id === routineId)
  const versie = routine?.versies.find((v) => v.id === versieId) ?? (routine && actieveVersie(routine))
  const song = data.songs.find((s) => s.id === routine?.liedId)
  const { player, fout } = useSongPlayer(storage, song)
  const motor = useRef<Oefenmotor | null>(null)
  const [, setFrame] = useState(0)
  const [klaar, setKlaar] = useState(false)
  const [geluid, setGeluid] = useState(data.config.geluid)
  const [tempo, setTempoState] = useState(1)
  const [opnemen, setOpnemen] = useState(false)
  const [mic, setMic] = useState(false)
  const [recFout, setRecFout] = useState('')
  const [opname, setOpname] = useState<Run['opname']>()
  const rec = useRef<Opnemer | null>(null)
  const preview = useRef<HTMLVideoElement>(null)
  const items = versie?.items ?? []
  const feedback = useFeedback()
  useFeedbackContext(() => (routine ? `Routine: ${routine.naam} (${versie?.naam ?? ''}) · Positie: ${fmt(motor.current?.tijd ?? 0, true)} · Tempo: ${Math.round((motor.current?.tempo ?? 1) * 100)}%` : ''))
  const itemsRef = useRef(items); itemsRef.current = items

  const afrondenOpname = async (m: Oefenmotor | null) => {
    const r = rec.current; rec.current = null
    if (!r) return
    try {
      const res = await r.stop()
      setOpname({ bestand: res.bestand, liedStartOffset: m?.liedStartMs ? (m.liedStartMs - res.startMs) / 1000 : 0 })
    } catch (e) { setRecFout(`Opname opslaan mislukt: ${(e as Error).message}`) }
  }
  useEffect(() => () => { void rec.current?.stop().catch(() => undefined) }, [])
  const schakelOpname = async (aan: boolean) => {
    setRecFout('')
    if (!aan) { await afrondenOpname(motor.current); setOpnemen(false); return }
    try { rec.current = await Opnemer.maak(storage, mic); setOpnemen(true); if (preview.current) preview.current.srcObject = rec.current.stream }
    catch (e) { setRecFout(`Camera niet beschikbaar: ${(e as Error).message}`); setOpnemen(false) }
  }
  const sluit = () => { motor.current?.dispose(); if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined); nav({ tab: 'routines', editor: routineId }) }

  useEffect(() => {
    if (!player || !routine) return
    player.volume = data.config.liedVolume
    const m = new Oefenmotor(player, itemsRef.current, data.poses, geluid, data.config.startAftelling, data.config.loopPauze)
    motor.current = m
    m.onKlaar = () => { void afrondenOpname(m).finally(() => setKlaar(true)) }
    m.start()
    const iv = setInterval(() => setFrame((f) => f + 1), 50)
    return () => { clearInterval(iv); m.dispose(); motor.current = null }
  }, [player]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (motor.current) motor.current.geluid = geluid }, [geluid])
  useEffect(() => { void document.documentElement.requestFullscreen?.().catch(() => undefined) }, [])

  const bewaarGeluid = (g: typeof geluid) => { setGeluid(g); update(['config'], (d) => ({ ...d, config: { ...d.config, geluid: g } })) }
  const zetTempo = (r: number) => { const t = Math.max(0.5, Math.min(1, r)); setTempoState(t); motor.current?.setTempo(t) }

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const m = motor.current
      if (!m || klaar) return
      const tg = e.target as HTMLElement
      if (tg.closest('[role=dialog]')) return
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(tg.tagName) && e.key !== 'Escape') return
      const k = e.key
      if (k === 'Escape') { if (document.fullscreenElement) return; m.stop(); return }
      if (k === ' ') { e.preventDefault(); m.togglePauze() }
      else if (k === 'Enter') { if (m.fase === 'aftellen' || m.fase === 'pauze') { e.preventDefault(); m.skipWacht() } }
      else if (k.toLowerCase() === 'r') m.herstart()
      else if (k.toLowerCase() === 'o') loopBlok()
      else if (k === 'ArrowLeft' || k === 'ArrowRight') {
        e.preventDefault()
        const dir = k === 'ArrowLeft' ? -1 : 1, t = m.tijd
        if (e.shiftKey) {
          const sorted = [...itemsRef.current].sort((a, b) => a.start - b.start)
          const doel = dir > 0 ? sorted.find((i) => i.start > t + 0.05) : [...sorted].reverse().find((i) => i.start < t - 1) ?? sorted[0]
          if (doel) m.seek(doel.start)
        } else m.seek(t + dir * 5)
      }
      else if (k.toLowerCase() === 'a') m.loop = { a: m.tijd, b: m.loop && m.loop.b > m.tijd ? m.loop.b : m.dur, aan: true }
      else if (k.toLowerCase() === 'b') m.loop = { a: m.loop && m.loop.a < m.tijd ? m.loop.a : 0, b: m.tijd, aan: true }
      else if (k.toLowerCase() === 'l') { if (m.loop) m.loop = { ...m.loop, aan: !m.loop.aan } }
      else if (k === '[') zetTempo(TEMPOS[Math.max(0, TEMPOS.findIndex((x) => x >= m.tempo - 1e-6) - 1)])
      else if (k === ']') zetTempo(TEMPOS[Math.min(TEMPOS.length - 1, TEMPOS.findIndex((x) => x >= m.tempo - 1e-6) + 1)])
      else if (k.toLowerCase() === 'm') { const aan = !(geluid.transitie || geluid.pose); bewaarGeluid({ ...geluid, transitie: aan, pose: aan }) }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }) // elke render: leest actuele geluid

  // Loop het huidige blok (of schakel die loop weer uit): handig om één pose of flow te blijven oefenen
  const loopBlok = () => {
    const mm = motor.current; if (!mm) return
    const it = actiefItem(itemsRef.current, mm.tijd) ?? volgende(itemsRef.current, mm.tijd).item
    if (!it) return
    const a = it.start, b = einde(it)
    mm.loop = mm.loop?.aan && Math.abs(mm.loop.a - a) < 0.01 && Math.abs(mm.loop.b - b) < 0.01 ? { ...mm.loop, aan: false } : { a, b, aan: true }
    if (mm.fase === 'stil' || mm.fase === 'spelen') mm.seek(a)
  }
  const spring = (dir: 1 | -1) => {
    const mm = motor.current; if (!mm) return
    const sorted = [...itemsRef.current].sort((x, y) => x.start - y.start), t0 = mm.tijd
    const doel = dir > 0 ? sorted.find((i) => i.start > t0 + 0.05) : [...sorted].reverse().find((i) => i.start < t0 - 1) ?? sorted[0]
    if (doel) mm.seek(doel.start)
  }
  const m = motor.current
  const t = m?.tijd ?? 0
  const fase: Fase = m?.fase ?? 'aftellen'
  const nu = actiefItem(items, t)
  const startBlok = fase === 'aftellen' ? (actiefItem(items, m?.startVanaf ?? 0) ?? volgende(items, m?.startVanaf ?? 0).item) : undefined
  const startPose = data.poses.find((p) => p.id === startBlok?.poseId)
  const nuPose = data.poses.find((p) => p.id === nu?.poseId)
  const vlg = volgende(items, t)
  const vlgPose = data.poses.find((p) => p.id === vlg.item?.poseId)
  const fotoUrl = useFotoUrl(storage, vlgPose?.foto)
  // Afbeelding van wat je nu doet: bij een pose de foto, bij een flow de gif of de begin- en eindpose
  const nuFlow = nuPose?.type === 'transitie'
  const vanPose = nuFlow ? data.poses.find((p) => p.id === nuPose?.van) : undefined
  const naarPose = nuFlow ? data.poses.find((p) => p.id === nuPose?.naar) : undefined
  const nuFoto = useFotoUrl(storage, nuFlow ? undefined : nuPose?.foto)
  const nuGif = useFotoUrl(storage, nuFlow ? nuPose?.foto : undefined)
  const vanUrl = useFotoUrl(storage, vanPose?.foto)
  const naarUrl = useFotoUrl(storage, naarPose?.foto)
  const tot = nu ? einde(nu) - t : vlg.in
  const notitie = nu ? (nu.notitie ?? nuPose?.notitie ?? '') : ''
  const eind = items.length ? Math.max(...items.map(einde)) : 1
  // Eigen opmerkingen verschijnen vlak voor hun moment en blijven even staan
  const opmerkingen = (routine?.comments ?? []).filter((c) => (c.eind !== undefined ? t >= c.t - 4 && t <= c.eind : t >= c.t - 4 && t <= c.t + 2))
  const dur = player?.dur ?? 1
  const totaal = Math.max(dur, eind, 1) // breedte van de muziektijdlijn

  if (!routine || !versie || !song) return <div className="uitvoer"><div className="card"><p>Routine of liedje niet gevonden.</p><button className="btn" onClick={sluit}>Sluiten</button></div></div>

  return (
    <div className="uitvoer dark">
      <div className="u-top">
        <span className="eyebrow">{routine.naam} · {versie.naam}</span>
        <span className="spacer" />
        <InfoKnop donker titel="Oefenen"><p>Het liedje start na de aftelling. Tijdens het aftellen kun je meteen starten, de aftelling pauzeren of een ander blok kiezen om bij te beginnen. Je ziet welke pose nu is en welke straks komt, met de bijbehorende cues. Een korte toon geeft het moment aan waarop een pose of flow begint.</p>
          <h3>Sneltoetsen</h3><ul><li><kbd>Spatie</kbd> pauze of verder (ook bij de aftelling)</li><li><kbd>Enter</kbd> slaat de aftelling over</li><li><kbd>R</kbd> begint opnieuw vanaf het begin</li><li><kbd>O</kbd> herhaalt alleen het huidige blok</li><li><kbd>←</kbd> <kbd>→</kbd> 5 s terug of vooruit (met <kbd>Shift</kbd> naar het vorige of volgende blok)</li><li><kbd>A</kbd> en <kbd>B</kbd> zetten het begin en eind van een loop, <kbd>L</kbd> zet de loop aan of uit</li><li><kbd>[</kbd> en <kbd>]</kbd> maken het tempo langzamer of sneller</li><li><kbd>M</kbd> zet de geluidjes aan of uit</li><li><kbd>Esc</kbd> stopt</li></ul>
          <p>Aan het eind kun je beoordelen hoe het ging. Dat komt in je oefenlog.</p></InfoKnop>
        <button className="btn tonal on-dark sm icon-l" onClick={feedback.open} title="Feedback noteren (F). De muziek loopt door."><Icon naam="chat" size={16} />Feedback</button>
        <button className="btn outlined on-dark sm icon-l" onClick={() => m?.stop()}><Icon naam="stop" size={14} />Stoppen (Esc)</button>
      </div>
      {(fout || recFout) && <div className="banner fout" role="alert" style={{ color: '#111' }}><Icon naam="alert" size={20} /><div>{fout || recFout}</div></div>}
      <video ref={preview} className="u-preview" muted autoPlay playsInline style={{ display: opnemen ? 'block' : 'none' }} />

      {(fase === 'aftellen' || fase === 'pauze') && (
        <div className="u-overlay" role="group" aria-label="Aftelling">
          <div role="status" aria-live="polite">
            <div className="eyebrow">{m?.wachtStil ? 'Aftelling gepauzeerd' : fase === 'aftellen' ? 'Start over' : 'Loop herstart over'}</div>
            <div className="u-groot">{Math.ceil(m?.rest ?? 0)}</div>
            {fase === 'aftellen' && <div className="u-startbij">Start bij {fmt(m?.startVanaf ?? 0)}{startBlok ? ` · ${poseLabel(startPose, data.poses)}` : ''}</div>}
          </div>
          <div className="u-overlay-knoppen">
            {fase === 'aftellen' && <button className="ibtn tonal on-dark hit" aria-label="Start bij het vorige blok" title="Vorig blok (shift+←)" onClick={() => spring(-1)}><Icon naam="prev" size={22} /></button>}
            <button className="btn lg icon-l on-dark" onClick={() => m?.skipWacht()} autoFocus><Icon naam="play" size={22} />Nu starten</button>
            {fase === 'aftellen' && <button className="ibtn tonal on-dark hit" aria-label="Start bij het volgende blok" title="Volgend blok (shift+→)" onClick={() => spring(1)}><Icon naam="nextblock" size={22} /></button>}
          </div>
          <div className="u-overlay-knoppen">
            <button className="btn tonal on-dark icon-l" onClick={() => m?.togglePauze()}><Icon naam={m?.wachtStil ? 'play' : 'pause'} size={18} />{m?.wachtStil ? 'Doorgaan' : 'Aftelling pauzeren'}</button>
            <button className="btn outlined on-dark icon-l" onClick={() => m?.stop()}><Icon naam="stop" size={16} />Stoppen</button>
          </div>
          <div className="u-overlay-hint">Enter = nu starten · Spatie = pauzeren · ← → = 5 s · Shift + ← → = ander blok</div>
        </div>
      )}

      <div className="u-midden">
        <div className="u-nu">
          {(nuFoto || nuGif || vanUrl || naarUrl) && (
            <div className="u-beeld" aria-hidden>
              {nuFoto && <img src={nuFoto} alt="" />}
              {nuGif && <img src={nuGif} alt="" />}
              {!nuGif && nuFlow && vanUrl && <img src={vanUrl} alt="" />}
              {!nuGif && nuFlow && vanUrl && naarUrl && <span className="u-pijl"><Icon naam="next" size={28} /></span>}
              {!nuGif && nuFlow && naarUrl && <img src={naarUrl} alt="" />}
            </div>
          )}
          <div className="u-tekst">
            <div className="eyebrow" style={{ color: 'var(--accent-on-dark)' }}>{nu ? (nuFlow ? 'Flow' : 'Nu') : 'Wacht'}</div>
            <div className="u-pose">{nu ? poseLabel(nuPose, data.poses) : vlg.item ? '—' : 'Klaar'}</div>
            {notitie && <div className="u-notitie">{notitie}</div>}
            {opmerkingen.map((c) => <div key={c.id} className="u-notitie u-opm">{c.tekst}</div>)}
            <div className="u-count" aria-label="Tijd tot de volgende wissel">{isFinite(tot) ? tot.toFixed(1) : ''}<span>{isFinite(tot) ? ' s' : ''}</span></div>
          </div>
        </div>
        <div className="u-volgende">
          <div className="eyebrow">Straks</div>
          {vlg.item ? (<>
            {fotoUrl && <img src={fotoUrl} alt="" className="u-foto" />}
            <div className="u-vlgnaam">{poseLabel(vlgPose, data.poses)}</div>
            <div style={{ color: 'var(--on-inverse-var)' }}>over {vlg.in.toFixed(1)} s</div>
          </>) : <div className="u-vlgnaam">Einde routine</div>}
        </div>
      </div>

      <div className="u-tl" role="group" aria-label="Muziek en blokken" onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect(); m?.seek(((e.clientX - r.left) / r.width) * totaal)
      }}>
        <UGolf song={song} />
        <div className="u-gespeeld" style={{ width: `${Math.min(100, (t / totaal) * 100)}%` }} />
        {m?.loop && <div className="u-loopbalk" style={{ left: `${(m.loop.a / totaal) * 100}%`, width: `${((m.loop.b - m.loop.a) / totaal) * 100}%`, opacity: m.loop.aan ? 1 : 0.4 }} />}
        <div className="u-baan">
          {[...items].sort((a, b) => a.start - b.start).map((i) => {
            const p = data.poses.find((x) => x.id === i.poseId)
            return <div key={i.id} className={`u-blok ${i.id === nu?.id ? 'nu' : ''} ${p?.type === 'transitie' ? 'trans' : ''}`} style={{ left: `${(i.start / totaal) * 100}%`, width: `${(i.duur / totaal) * 100}%`, ['--c' as string]: p?.kleur }} title={poseLabel(p, data.poses)}>{poseLabel(p, data.poses)}</div>
          })}
        </div>
        {(routine.comments ?? []).map((c) => <div key={c.id} className={`u-opmlijn ${c.eind !== undefined ? 'bereik' : ''}`} style={{ left: `${(c.t / totaal) * 100}%`, width: c.eind !== undefined ? `${((c.eind - c.t) / totaal) * 100}%` : 0 }} title={c.tekst} />)}
        <div className="u-voortgang" style={{ left: `${Math.min(100, (t / totaal) * 100)}%` }} />
      </div>
      <div className="u-tijd">{fmt(t, true)} / {fmt(dur)}{fase === 'stil' ? ' · gepauzeerd' : ''}</div>

      <div className="u-bediening">
        <div className="grp">
          <button className="ibtn tonal on-dark hit" aria-label="5 seconden terug" title="5 s terug (←)" onClick={() => m?.seek((m?.tijd ?? 0) - 5)}><Icon naam="rew" size={22} /></button>
          <button className="ibtn tonal on-dark hit" aria-label="Vorig blok" title="Vorig blok (shift+←)" onClick={() => spring(-1)}><Icon naam="prev" size={22} /></button>
          <button className="btn lg icon-l on-dark" onClick={() => m?.togglePauze()}><Icon naam={fase === 'stil' ? 'play' : 'pause'} size={22} />{fase === 'stil' ? 'Doorgaan' : 'Pauze'}</button>
          <button className="ibtn tonal on-dark hit" aria-label="Volgend blok" title="Volgend blok (shift+→)" onClick={() => spring(1)}><Icon naam="nextblock" size={22} /></button>
          <button className="ibtn tonal on-dark hit" aria-label="5 seconden vooruit" title="5 s vooruit (→)" onClick={() => m?.seek((m?.tijd ?? 0) + 5)}><Icon naam="fwd" size={22} /></button>
        </div>
        <div className="grp">
          <button className="btn tonal on-dark sm icon-l" title="Opnieuw vanaf het begin, met aftelling (R)" onClick={() => m?.herstart()}><Icon naam="rew" size={16} />Opnieuw</button>
          <button className={`btn sm icon-l ${m?.loop?.aan && nu && Math.abs(m.loop.a - nu.start) < 0.01 && Math.abs(m.loop.b - einde(nu)) < 0.01 ? '' : 'tonal on-dark'}`} title="Herhaal alleen het huidige blok (O)" onClick={loopBlok} disabled={!nu && !vlg.item}><Icon naam="loop" size={16} />Loop dit blok</button>
        </div>
        <div className="grp">
          <button className="btn tonal on-dark sm icon-l" aria-label="Loopbegin op huidige tijd (A)" onClick={() => { if (m) m.loop = { a: m.tijd, b: m.loop && m.loop.b > m.tijd ? m.loop.b : m.dur, aan: true } }}><Icon naam="loop" size={16} />A</button>
          <button className="btn tonal on-dark sm icon-l" aria-label="Loopeinde op huidige tijd (B)" onClick={() => { if (m) m.loop = { a: m.loop && m.loop.a < m.tijd ? m.loop.a : 0, b: m.tijd, aan: true } }}><Icon naam="loop" size={16} />B</button>
          <button className={`btn sm ${m?.loop?.aan ? '' : 'outlined on-dark'}`} disabled={!m?.loop} aria-pressed={!!m?.loop?.aan} onClick={() => { if (m?.loop) m.loop = { ...m.loop, aan: !m.loop.aan } }}>Loop {m?.loop?.aan ? 'aan' : 'uit'}</button>
        </div>
        <div className="grp">
          <div className="seg on-dark" role="group" aria-label="Tempo">{TEMPOS.map((t) => <button key={t} aria-pressed={Math.abs((m?.tempo ?? tempo) - t) < 0.01} onClick={() => zetTempo(t)}>{Math.round(t * 100)}%</button>)}</div>
        </div>
        <div className="grp dark">
          <Switch checked={geluid.transitie} onChange={(v) => bewaarGeluid({ ...geluid, transitie: v })}>Toon flow</Switch>
          <Switch checked={geluid.pose} onChange={(v) => bewaarGeluid({ ...geluid, pose: v })}>Toon pose</Switch>
          <Icon naam="volume" size={20} /><div style={{ width: 110 }} className="dark"><Range min={0} max={1} step={0.05} value={geluid.volume} label="Volume geluidjes" onChange={(v) => bewaarGeluid({ ...geluid, volume: v })} /></div>
        </div>
        <div className="grp dark">
          <Switch checked={opnemen} onChange={(v) => void schakelOpname(v)}><Icon naam="video" size={18} /> Neem mezelf op</Switch>
          {!opnemen && <Switch checked={mic} onChange={setMic}><Icon naam="mic" size={18} /> Met microfoon</Switch>}
        </div>
      </div>
      {klaar && <RunLog routineId={routineId} versieId={versie.id} opname={opname} onSluit={sluit} />}
    </div>
  )
}

/** Geluidsgolf van het getrimde liedje, over de volle breedte. */
function UGolf({ song }: { song: Song }) {
  const cv = useRef<HTMLCanvasElement>(null)
  const teken = () => { if (cv.current) drawPeaks(cv.current, song.peaks, song.duur, song.trim.start, song.trim.eind, 'rgba(255,255,255,.38)') }
  useLayoutEffect(() => {
    teken()
    const ro = new ResizeObserver(teken)
    ro.observe(cv.current!)
    return () => ro.disconnect()
  }, [song.peaks, song.trim.start, song.trim.eind]) // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={cv} className="u-golf" />
}
