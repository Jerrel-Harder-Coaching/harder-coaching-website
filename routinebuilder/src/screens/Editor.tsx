import { useCallback, useEffect, useRef, useState } from 'react'
import type { Nav } from '../App'
import { PoseFilters } from '../components/PoseFilters'
import { Timeline, type Loop } from '../components/Timeline'
import { trimDuur } from '../audio/trim'
import { fmt, parseTime } from '../lib/format'
import { uid } from '../lib/id'
import { actieveVersie, nieuweVersie } from '../lib/routines'
import { addItem, einde, fit, maxEinde, moveItem, resizeItem, stats, type SnapMode } from '../lib/timeline'
import { useSongPlayer } from '../lib/useSongPlayer'
import { filterPoses, type PoseFilter } from '../model/poseFilter'
import { poseLabel } from '../model/poseLabel'
import type { Item, Pose, Routine } from '../model/types'
import { useApp } from '../store'

const TEMPOS = [0.5, 0.6, 0.75, 0.9, 1]
export const itemNotitie = (i: Item, p?: Pose) => i.notitie ?? p?.notitie ?? ''

export function Editor({ routineId, nav }: { routineId: string; nav: Nav }) {
  const { data, storage, update } = useApp()
  const routine = data.routines.find((r) => r.id === routineId)
  const song = data.songs.find((s) => s.id === routine?.liedId)
  const { player, fout } = useSongPlayer(storage, song)
  const [sel, setSel] = useState<string>()
  const [snap, setSnap] = useState<SnapMode>(data.config.snap)
  const [pps, setPps] = useState(40)
  const [tempo, setTempo] = useState(1)
  const [loop, setLoop] = useState<Loop | null>(null)
  const [spelend, setSpelend] = useState(false)
  const [filter, setFilter] = useState<PoseFilter>({})
  const loopRef = useRef(loop); loopRef.current = loop
  const stand = useRef(0)

  const versie = routine ? actieveVersie(routine) : undefined
  const dur = song ? trimDuur(song) : 0
  const items = versie?.items ?? []
  const itemsRef = useRef(items); itemsRef.current = items

  const setRoutine = useCallback((fn: (r: Routine) => Routine) => {
    update([`routine:${routineId}`], (d) => ({ ...d, routines: d.routines.map((r) => (r.id === routineId ? fn(r) : r)) }))
  }, [routineId, update])
  const setItems = useCallback((nieuw: Item[]) => {
    setRoutine((r) => ({ ...r, versies: r.versies.map((v) => (v.id === r.actieveVersieId ? { ...v, items: [...nieuw].sort((a, b) => a.start - b.start) } : v)) }))
  }, [setRoutine])

  useEffect(() => {
    if (!player) return
    player.rate = tempo
    player.volume = data.config.liedVolume
    player.time = Math.min(stand.current, player.dur)
    player.onTick = (t) => {
      stand.current = t
      const l = loopRef.current
      if (l?.aan && player.playing && t >= l.b) player.time = l.a
    }
    player.onEnded = () => setSpelend(false)
    return () => { player.pause(); player.onTick = undefined; player.onEnded = undefined }
  }, [player]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (player) player.rate = tempo }, [player, tempo])

  // Beginzoom: past het hele liedje in beeld
  useEffect(() => { if (dur) setPps(Math.max(8, Math.min(60, 900 / dur))) }, [dur])

  const seek = useCallback((t: number) => { stand.current = t; if (player) player.time = t }, [player])
  const toggle = useCallback(async () => {
    if (!player) return
    if (player.playing) { player.pause(); setSpelend(false); return }
    const l = loopRef.current
    if (l?.aan && (player.time < l.a || player.time >= l.b)) player.time = l.a
    else if (player.time >= player.dur - 0.05) player.time = 0
    await player.play(); setSpelend(true)
  }, [player])

  const toevoegen = useCallback((poseId: string, t: number) => {
    const pose = data.poses.find((p) => p.id === poseId)
    if (!pose) return
    const nieuw: Item = { id: uid(), poseId, start: t, duur: pose.standaardDuur }
    const r = addItem(itemsRef.current, nieuw, dur)
    if (!r) return alert('Er is op deze plek geen ruimte meer voor dit blok.')
    setItems(r); setSel(nieuw.id)
  }, [data.poses, dur, setItems])

  const dupliceer = useCallback((id: string) => {
    const it = itemsRef.current.find((i) => i.id === id); if (!it) return
    const kopie: Item = { ...it, id: uid(), start: einde(it) }
    const r = addItem(itemsRef.current, kopie, dur)
    if (r) { setItems(r); setSel(kopie.id) }
  }, [dur, setItems])
  const verwijder = useCallback((id: string) => { setItems(itemsRef.current.filter((i) => i.id !== id)); setSel(undefined) }, [setItems])

  // Sneltoetsen
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const tg = e.target as HTMLElement
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tg.tagName) || tg.isContentEditable) return
      if (e.code === 'Space') { e.preventDefault(); void toggle() }
      else if (e.key === 'Delete' || e.key === 'Backspace') { if (sel) { e.preventDefault(); verwijder(sel) } }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') { e.preventDefault(); if (sel) dupliceer(sel) }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        const d = (e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 5 : 1)
        seek(Math.max(0, Math.min(dur, stand.current + d)))
      } else if (e.key.toLowerCase() === 'a') setLoop((l) => ({ a: stand.current, b: Math.max(l?.b ?? 0, stand.current + 0.25), aan: true }))
      else if (e.key.toLowerCase() === 'b') setLoop((l) => ({ a: Math.min(l?.a ?? 0, stand.current - 0.25), b: stand.current, aan: true }))
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [toggle, sel, verwijder, dupliceer, seek, dur])

  if (!routine || !versie) return <div className="card empty">Routine niet gevonden. <button className="btn" onClick={() => nav({ tab: 'routines' })}>Terug</button></div>
  const st = stats(items, data.poses)
  const maxE = maxEinde(items, routine.maxDuur)
  const te_lang = !!routine.maxDuur && st.totaal > routine.maxDuur + 1e-6
  const selItem = items.find((i) => i.id === sel)
  const lijst = [...filterPoses(data.poses.filter((p) => p.type === 'pose'), filter, poseLabel), ...data.poses.filter((p) => p.type === 'transitie')]

  const nieuweVersieKnop = () => {
    const naam = prompt('Naam van de nieuwe versie (een kopie van de huidige):', `Opbouw ${String.fromCharCode(65 + routine.versies.length)}`)
    if (!naam) return
    const v = nieuweVersie(naam, items)
    setRoutine((r) => ({ ...r, versies: [...r.versies, v], actieveVersieId: v.id })); setSel(undefined)
  }
  const hernoem = () => {
    const naam = prompt('Nieuwe naam voor deze versie:', versie.naam)
    if (naam) setRoutine((r) => ({ ...r, versies: r.versies.map((v) => (v.id === versie.id ? { ...v, naam } : v)) }))
  }
  const verwijderVersie = () => {
    if (routine.versies.length < 2 || !confirm(`Versie "${versie.naam}" verwijderen?`)) return
    setRoutine((r) => { const rest = r.versies.filter((v) => v.id !== versie.id); return { ...r, versies: rest, actieveVersieId: rest[0].id } }); setSel(undefined)
  }

  return (
    <div>
      <div className="row">
        <button className="btn sec klein" onClick={() => nav({ tab: 'routines' })}>Terug</button>
        <div><input aria-label="Naam routine" className="oswald" style={{ fontSize: '1.6rem', border: 0, background: 'transparent', padding: 0, minWidth: 280 }}
          value={routine.naam} onChange={(e) => setRoutine((r) => ({ ...r, naam: e.target.value }))} /><div className="muted small">{song?.naam ?? 'Liedje ontbreekt'}</div></div>
        <span className="spacer" />
        <button className="btn" disabled={!items.length || !song} onClick={() => nav({ full: 'uitvoeren', routineId, versieId: versie.id })}>Oefenen</button>
        <PdfKnop routine={routine} />
      </div>
      <div className="bar" />
      {fout && <div className="melding fout" role="alert">{fout}</div>}
      {!song && <div className="melding fout">Het liedje van deze routine bestaat niet meer.</div>}

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="row">
          <div className={`teller ${te_lang ? 'over' : ''}`} aria-live="polite">
            <span><span className="n tot">{fmt(st.totaal)}</span> <span className="eyebrow" style={{ display: 'inline' }}>totaal</span></span>
            <span><span className="n">{st.poses}</span> <span className="eyebrow" style={{ display: 'inline' }}>poses</span></span>
            <span><span className="n">{st.transities}</span> <span className="eyebrow" style={{ display: 'inline' }}>transities</span></span>
          </div>
          {te_lang && <strong style={{ color: '#c00' }}>{fmt(st.totaal - routine.maxDuur!)} te lang</strong>}
          <span className="spacer" />
          <label className="lbl" htmlFor="mx">Max duur</label>
          <input id="mx" key={routine.maxDuur ?? 'x'} defaultValue={routine.maxDuur ? fmt(routine.maxDuur) : ''} placeholder="geen" style={{ width: 80 }}
            onBlur={(e) => { const n = parseTime(e.target.value); setRoutine((r) => ({ ...r, maxDuur: n || undefined })) }} onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} />
        </div>
        <div className="row" style={{ marginTop: 12 }}>
          <label className="lbl" htmlFor="vs">Versie</label>
          <select id="vs" value={versie.id} onChange={(e) => { setRoutine((r) => ({ ...r, actieveVersieId: e.target.value })); setSel(undefined) }}>{routine.versies.map((v) => <option key={v.id} value={v.id}>{v.naam}</option>)}</select>
          <button className="btn sec klein" onClick={nieuweVersieKnop}>Nieuwe versie</button><button className="btn sec klein" onClick={hernoem}>Hernoemen</button>
          <button className="btn sec klein" disabled={routine.versies.length < 2} onClick={verwijderVersie}>Versie verwijderen</button>
        </div>
      </div>

      <div className="editor-grid">
        <div>
          <div className="row" style={{ marginBottom: 10 }}>
            <button className="btn" onClick={() => void toggle()} disabled={!player}>{spelend ? 'Pauze' : 'Afspelen'}</button>
            <label className="lbl" htmlFor="tp">Tempo</label>
            <select id="tp" value={tempo} onChange={(e) => setTempo(+e.target.value)}>{TEMPOS.map((t) => <option key={t} value={t}>{Math.round(t * 100)}%</option>)}</select>
            <label className="lbl" htmlFor="sn">Snap</label>
            <select id="sn" value={String(snap)} onChange={(e) => setSnap(e.target.value === 'beat' ? 'beat' : +e.target.value)}>
              {[0.1, 0.25, 0.5, 1].map((n) => <option key={n} value={n}>{n} s</option>)}
              <option value="beat" disabled={!song?.bpm}>Op de tel{song?.bpm ? '' : ' (vul BPM in)'}</option>
            </select>
            <label className="lbl" htmlFor="zm">Zoom</label>
            <input id="zm" type="range" min={5} max={200} value={pps} onChange={(e) => setPps(+e.target.value)} style={{ width: 110 }} />
            <span className="spacer" />
            <button className={`btn klein ${loop?.aan ? '' : 'sec'}`} onClick={() => setLoop((l) => (l ? { ...l, aan: !l.aan } : { a: stand.current, b: Math.min(dur, stand.current + 8), aan: true }))} aria-pressed={!!loop?.aan}>Loop {loop?.aan ? 'aan' : 'uit'}</button>
            {loop && <button className="btn sec klein" onClick={() => setLoop(null)}>Loop wissen</button>}
          </div>
          {song && <Timeline items={items} poses={data.poses} song={song} dur={dur} pps={pps} snap={snap} selected={sel} maxEinde={maxE} loop={loop}
            getTime={() => (player ? player.time : stand.current)} playing={() => !!player?.playing}
            onChange={setItems} onSelect={setSel} onSeek={seek} onLoop={setLoop} onDropPose={toevoegen} />}
          <p className="muted small" style={{ margin: '6px 0 0' }}>Spatie speelt af · pijltjes springen 1 s (shift 5 s) · A en B zetten de loop · sleep op de liniaal voor een loop · Delete verwijdert · Ctrl+D dupliceert</p>

          {selItem && <Inspector item={selItem} items={items} dur={dur} poses={data.poses} onItems={setItems} onDup={() => dupliceer(selItem.id)} onDel={() => verwijder(selItem.id)} />}

          <section className="card" style={{ marginTop: 16 }}>
            <h3>Cue-lijst</h3><div className="bar" />
            {items.length === 0 ? <p className="muted">Sleep poses uit het paneel op de tijdlijn, of klik op + om ze op de afspeelpositie te zetten.</p> : (
              <table className="t"><thead><tr><th>#</th><th>Tijd</th><th>Duur</th><th>Pose</th><th>Notitie</th></tr></thead><tbody>
                {items.map((i, n) => { const p = data.poses.find((x) => x.id === i.poseId); return (
                  <tr key={i.id} className={`klik ${sel === i.id ? 'actief' : ''}`} onClick={() => { setSel(i.id); seek(i.start) }}>
                    <td>{n + 1}</td><td>{fmt(i.start, true)}</td><td>{i.duur.toFixed(1)} s</td><td>{poseLabel(p)}</td><td>{itemNotitie(i, p)}</td></tr>) })}
              </tbody></table>)}
          </section>
        </div>

        <aside className="card" aria-label="Poses en transities">
          <h3>Poses</h3><div className="bar" />
          <PoseFilters f={filter} onChange={setFilter} />
          <div className="paneel">
            {lijst.map((p) => (
              <div key={p.id} className={`paneel-item ${p.type === 'transitie' ? 'trans' : ''}`} draggable onDragStart={(e) => e.dataTransfer.setData('text/pose-id', p.id)}>
                <span className="kleurstip" style={{ ['--c' as string]: p.kleur }} /><span className="naam">{poseLabel(p)}</span><span className="muted small">{p.standaardDuur}s</span>
                <button className="btn klein" aria-label={`${poseLabel(p)} toevoegen op afspeelpositie`} onClick={() => toevoegen(p.id, fit(items, stand.current, p.standaardDuur, dur) ?? stand.current)}>+</button>
              </div>))}
          </div>
        </aside>
      </div>
    </div>
  )
}

function Inspector({ item, items, dur, poses, onItems, onDup, onDel }: { item: Item; items: Item[]; dur: number; poses: Pose[]; onItems: (l: Item[]) => void; onDup: () => void; onDel: () => void }) {
  const pose = poses.find((p) => p.id === item.poseId)
  const set = (p: Partial<Item>) => onItems(items.map((i) => (i.id === item.id ? { ...i, ...p } : i)))
  return (
    <section className="card" style={{ marginTop: 16 }} aria-label="Geselecteerd blok">
      <h3>Blok</h3><div className="bar" />
      <div className="row" style={{ alignItems: 'flex-start' }}>
        <div className="field"><label className="lbl" htmlFor="ip">Pose</label>
          <select id="ip" value={item.poseId} onChange={(e) => set({ poseId: e.target.value })}>{poses.map((p) => <option key={p.id} value={p.id}>{poseLabel(p)}</option>)}</select></div>
        <div className="field"><label className="lbl" htmlFor="is">Start (m:ss)</label>
          <input id="is" key={item.start.toFixed(2)} defaultValue={fmt(item.start, true)} style={{ width: 100 }}
            onBlur={(e) => { const n = parseTime(e.target.value); if (n !== null) onItems(moveItem(items, item.id, n, dur)); else e.target.value = fmt(item.start, true) }} onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} /></div>
        <div className="field"><label className="lbl" htmlFor="id">Duur (s)</label>
          <input id="id" type="number" min={0.25} step={0.25} style={{ width: 100 }} value={+item.duur.toFixed(2)} onChange={(e) => onItems(resizeItem(items, item.id, 'eind', item.start + +e.target.value, dur))} /></div>
      </div>
      <div className="field"><label className="lbl" htmlFor="in">Notitie</label>
        <textarea id="in" value={item.notitie ?? ''} placeholder={pose?.notitie || 'Cue voor dit blok'} onChange={(e) => set({ notitie: e.target.value || undefined })} /></div>
      <div className="row"><button className="btn sec klein" onClick={onDup}>Dupliceren</button><button className="btn sec klein" onClick={onDel}>Verwijderen</button></div>
    </section>
  )
}

// Wordt in fase 8 gevuld met PDF-export.
function PdfKnop(_: { routine: Routine }) { return null }
