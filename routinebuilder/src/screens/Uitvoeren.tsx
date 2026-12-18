import { useEffect, useRef, useState } from 'react'
import type { Nav } from '../App'
import { RunLog } from '../components/RunLog'
import { Oefenmotor, type Fase } from '../audio/oefenmotor'
import { Opnemer } from '../lib/recorder'
import type { Run } from '../model/types'
import { useFotoUrl } from '../lib/foto'
import { fmt } from '../lib/format'
import { actieveVersie } from '../lib/routines'
import { volgende } from '../lib/schedule'
import { actiefItem, einde } from '../lib/timeline'
import { useSongPlayer } from '../lib/useSongPlayer'
import { poseLabel } from '../model/poseLabel'
import { useApp } from '../store'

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
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(tg.tagName) && e.key !== 'Escape') return
      const k = e.key
      if (k === 'Escape') { if (document.fullscreenElement) return; m.stop(); return }
      if (k === ' ') { e.preventDefault(); m.togglePauze() }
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

  const m = motor.current
  const t = m?.tijd ?? 0
  const fase: Fase = m?.fase ?? 'aftellen'
  const nu = actiefItem(items, t)
  const nuPose = data.poses.find((p) => p.id === nu?.poseId)
  const vlg = volgende(items, t)
  const vlgPose = data.poses.find((p) => p.id === vlg.item?.poseId)
  const fotoUrl = useFotoUrl(storage, vlgPose?.foto)
  const nuUrl = useFotoUrl(storage, nuPose?.type === 'transitie' ? nuPose.foto : undefined)
  const tot = nu ? einde(nu) - t : vlg.in
  const notitie = nu ? (nu.notitie ?? nuPose?.notitie ?? '') : ''
  const eind = items.length ? Math.max(...items.map(einde)) : 1
  const dur = player?.dur ?? 1

  if (!routine || !versie || !song) return <div className="uitvoer"><div className="card"><p>Routine of liedje niet gevonden.</p><button className="btn" onClick={sluit}>Sluiten</button></div></div>

  return (
    <div className="uitvoer dark">
      <div className="u-top">
        <span className="eyebrow" style={{ color: 'var(--lichtrood)' }}>{routine.naam} · {versie.naam}</span>
        <span className="spacer" />
        <span className="u-info">Tempo {Math.round((m?.tempo ?? tempo) * 100)}%</span>
        {m?.loop && <span className="u-info" style={{ color: 'var(--geel)' }}>Loop {m.loop.aan ? 'aan' : 'uit'} {fmt(m.loop.a)}–{fmt(m.loop.b)}</span>}
        <button className="btn sec klein" onClick={() => m?.stop()}>Stoppen (Esc)</button>
      </div>
      {(fout || recFout) && <div className="melding fout" role="alert">{fout || recFout}</div>}
      <video ref={preview} className="u-preview" muted autoPlay playsInline style={{ display: opnemen ? 'block' : 'none' }} />

      {(fase === 'aftellen' || fase === 'pauze') && (
        <div className="u-overlay" role="status" aria-live="polite">
          <div className="eyebrow" style={{ color: 'var(--lichtrood)', fontSize: 20 }}>{fase === 'aftellen' ? 'Start over' : 'Loop herstart over'}</div>
          <div className="u-groot">{Math.ceil(m?.rest ?? 0)}</div>
        </div>
      )}

      <div className="u-midden">
        <div className="u-nu">
          <div className="eyebrow" style={{ color: 'var(--lichtrood)' }}>{nu ? (nuPose?.type === 'transitie' ? 'Transitie' : 'Nu') : 'Wacht'}</div>
          <div className="u-pose">{nu ? poseLabel(nuPose) : vlg.item ? '—' : 'Klaar'}</div>
          {nuUrl && <img src={nuUrl} alt="" className="u-gif" />}
          {notitie && <div className="u-notitie">{notitie}</div>}
          <div className="u-count" aria-label="Tijd tot de volgende wissel">{isFinite(tot) ? tot.toFixed(1) : ''}<span>{isFinite(tot) ? ' s' : ''}</span></div>
        </div>
        <div className="u-volgende">
          <div className="eyebrow" style={{ color: '#bbb' }}>Straks</div>
          {vlg.item ? (<>
            {fotoUrl && <img src={fotoUrl} alt="" className="u-foto" />}
            <div className="u-vlgnaam">{poseLabel(vlgPose)}</div>
            <div className="muted" style={{ color: '#bbb' }}>over {vlg.in.toFixed(1)} s</div>
          </>) : <div className="u-vlgnaam">Einde routine</div>}
        </div>
      </div>

      <div className="u-balk" role="group" aria-label="Blokken en voortgang" onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect(); m?.seek(((e.clientX - r.left) / r.width) * eind)
      }}>
        {[...items].sort((a, b) => a.start - b.start).map((i) => {
          const p = data.poses.find((x) => x.id === i.poseId)
          return <div key={i.id} className={`u-blok ${i.id === nu?.id ? 'nu' : ''} ${p?.type === 'transitie' ? 'trans' : ''}`} style={{ left: `${(i.start / eind) * 100}%`, width: `${(i.duur / eind) * 100}%`, ['--c' as string]: p?.kleur }} title={poseLabel(p)}>{poseLabel(p)}</div>
        })}
        <div className="u-voortgang" style={{ left: `${Math.min(100, (t / eind) * 100)}%` }} />
        {m?.loop && <div className="u-loopbalk" style={{ left: `${(m.loop.a / eind) * 100}%`, width: `${((m.loop.b - m.loop.a) / eind) * 100}%`, opacity: m.loop.aan ? 1 : 0.4 }} />}
      </div>
      <div className="u-tijd">{fmt(t, true)} / {fmt(dur)}{fase === 'stil' ? ' · gepauzeerd' : ''}</div>

      <div className="u-bediening">
        <button className="btn" onClick={() => m?.togglePauze()}>{fase === 'stil' ? 'Doorgaan' : 'Pauze'}</button>
        <button className="btn sec" onClick={() => zetTempo((m?.tempo ?? 1) - 0.1)} aria-label="Tempo lager">Tempo −</button>
        <button className="btn sec" onClick={() => zetTempo((m?.tempo ?? 1) + 0.1)} aria-label="Tempo hoger">Tempo +</button>
        <label><input type="checkbox" checked={geluid.transitie} onChange={(e) => bewaarGeluid({ ...geluid, transitie: e.target.checked })} /> Toon transitie</label>
        <label><input type="checkbox" checked={geluid.pose} onChange={(e) => bewaarGeluid({ ...geluid, pose: e.target.checked })} /> Toon pose</label>
        <label><input type="checkbox" checked={opnemen} onChange={(e) => void schakelOpname(e.target.checked)} /> Neem mezelf op</label>
        {!opnemen && <label><input type="checkbox" checked={mic} onChange={(e) => setMic(e.target.checked)} /> met microfoon</label>}
        <label>Volume <input type="range" min={0} max={1} step={0.05} value={geluid.volume} onChange={(e) => bewaarGeluid({ ...geluid, volume: +e.target.value })} /></label>
        <span className="small" style={{ color: '#999' }}>Spatie pauze · ←/→ 5 s (shift: blok) · A/B/L loop · [ ] tempo · M geluid · Esc stop</span>
      </div>
      {klaar && <RunLog routineId={routineId} versieId={versie.id} opname={opname} onSluit={sluit} />}
    </div>
  )
}
