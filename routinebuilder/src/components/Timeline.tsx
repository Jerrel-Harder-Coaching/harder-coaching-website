import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { drawPeaks } from './drawPeaks'
import { fmt } from '../lib/format'
import { actiefItem, einde, moveGroep, moveItem, randen, resizeItem, snapTime, type SnapMode } from '../lib/timeline'
import { useFotoUrl } from '../lib/foto'
import { poseLabel } from '../model/poseLabel'
import { useApp } from '../store'
import type { Item, Opmerking, Pose, Song } from '../model/types'

export interface Loop { a: number; b: number; aan: boolean }

interface Props {
  items: Item[]
  poses: Pose[]
  song: Song
  dur: number // lengte van het getrimde stuk
  pps: number // pixels per seconde
  snap: SnapMode
  selected?: string[]
  maxEinde?: number
  punten?: number[] // muziekpunten, seconden vanaf het getrimde begin
  markers?: number[] // eigen markers van de gebruiker
  onMarkers?: (m: number[]) => void
  onPuntMove?: (i: number, t: number) => void // muziekpunt i (in `punten`) naar tijd t
  onPuntWis?: (i: number) => void
  verbergPunten?: boolean
  comments?: Opmerking[]
  onComments?: (c: Opmerking[]) => void // verplaatst
  onCommentOpen?: (id: string) => void // klik op een opmerking
  onCommentNew?: (t: number, eind: number) => void // sleep op de opmerkingenstrook
  startScroll?: number // seconden aan de linkerkant bij het openen
  onScrollT?: (sec: number) => void
  naarStart?: number // verhoog om naar het begin te scrollen
  onHover?: (t: number | null) => void // tijd onder de muis, of null als de muis weg is
  loop: Loop | null
  getTime: () => number
  playing: () => boolean
  onChange: (items: Item[]) => void
  onSelect: (id?: string, toevoegen?: boolean) => void // toevoegen: zet het blok erbij of haal het uit de selectie
  onSelectMany?: (ids: string[]) => void
  onSeek: (t: number) => void
  onLoop: (l: Loop | null) => void
  onDropPose: (poseId: string, t: number) => void
  readOnly?: boolean
}

const HOOGTE_RULER = 28, HOOGTE_GOLF = 96, HOOGTE_BAAN = 112, HOOGTE_OPM = 30 // golf en blokken staan onder elkaar, zodat de muziek zichtbaar blijft
const TOTAAL = HOOGTE_RULER + HOOGTE_GOLF + HOOGTE_BAAN + HOOGTE_OPM

/** Kleine afbeelding in een blok, helemaal zichtbaar (niet bijgesneden). */
function BlokFoto({ foto }: { foto?: string }) {
  const { storage } = useApp()
  const url = useFotoUrl(storage, foto)
  return url ? <img className="tl-foto" src={url} alt="" draggable={false} /> : null
}

export function Timeline(p: Props) {
  const scroll = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  const ph = useRef<HTMLDivElement>(null)
  const hov = useRef<HTMLDivElement>(null)
  const [viewW, setViewW] = useState(800)
  const [mq, setMq] = useState<{ a: number; b: number } | null>(null)
  const pr = useRef(p); pr.current = p
  const breedte = Math.max(p.dur * p.pps, viewW)

  useLayoutEffect(() => {
    const el = scroll.current!
    const ro = new ResizeObserver(() => setViewW(el.clientWidth))
    ro.observe(el); setViewW(el.clientWidth)
    return () => ro.disconnect()
  }, [])

  // Eerder bewaarde scrollpositie terugzetten en wijzigingen doorgeven
  useLayoutEffect(() => { if (p.startScroll) scroll.current!.scrollLeft = p.startScroll * p.pps }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (p.naarStart) scroll.current!.scrollLeft = 0 }, [p.naarStart])
  useEffect(() => {
    const el = scroll.current!
    const f = () => pr.current.onScrollT?.(el.scrollLeft / pr.current.pps)
    el.addEventListener('scroll', f, { passive: true }); return () => el.removeEventListener('scroll', f)
  }, [])

  const teken = () => {
    const el = scroll.current, c = cv.current
    if (!el || !c) return
    const v0 = el.scrollLeft / p.pps, v1 = (el.scrollLeft + el.clientWidth) / p.pps
    drawPeaks(c, p.song.peaks, p.song.duur, p.song.trim.start + v0, p.song.trim.start + v1, '#c9c9c9')
  }
  useEffect(teken, [viewW, p.pps, p.song.peaks, p.song.trim.start, p.song.trim.eind])
  useEffect(() => { const el = scroll.current!; el.addEventListener('scroll', teken, { passive: true }); return () => el.removeEventListener('scroll', teken) })

  // Afspeellijn en actief blok: direct op de DOM, zonder React-render.
  useEffect(() => {
    let raf = 0, laatste = ''
    const loop = () => {
      const q = pr.current, t = q.getTime()
      if (ph.current) ph.current.style.transform = `translateX(${t * q.pps}px)`
      const a = actiefItem(q.items, t)?.id ?? ''
      if (a !== laatste) {
        inner.current?.querySelectorAll('.tl-blok.nu').forEach((e) => e.classList.remove('nu'))
        if (a) inner.current?.querySelector(`[data-id="${a}"]`)?.classList.add('nu')
        laatste = a
      }
      const el = scroll.current
      if (el && q.playing()) {
        const x = t * q.pps
        if (x < el.scrollLeft || x > el.scrollLeft + el.clientWidth - 40) el.scrollLeft = Math.max(0, x - 60)
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  const tijdVan = (clientX: number) => {
    const r = inner.current!.getBoundingClientRect()
    return Math.max(0, Math.min(p.dur, (clientX - r.left) / p.pps))
  }
  const drempel = () => 8 / pr.current.pps
  const snapT = (t: number, skip?: string) => { const q = pr.current; return snapTime(t, q.snap, q.song.bpm, q.song.beatOffset, [...randen(q.items, skip), ...(q.markers ?? [])], drempel(), [...(q.punten ?? []), ...(q.markers ?? [])]) }

  const sleep = (e: React.PointerEvent, fn: (ev: PointerEvent) => void, klaar?: () => void) => {
    e.preventDefault(); e.stopPropagation()
    const up = () => { window.removeEventListener('pointermove', fn); window.removeEventListener('pointerup', up); klaar?.() }
    window.addEventListener('pointermove', fn); window.addEventListener('pointerup', up)
  }

  const startMove = (e: React.PointerEvent, it: Item) => {
    const q0 = pr.current
    if (q0.readOnly) { e.stopPropagation(); p.onSelect(it.id); return }
    // Shift, Ctrl of Cmd + klik: blok toevoegen aan of weghalen uit de selectie
    if (e.shiftKey || e.ctrlKey || e.metaKey) { e.preventDefault(); e.stopPropagation(); p.onSelect(it.id, true); return }
    const sel = q0.selected ?? []
    const groep = sel.includes(it.id) && sel.length > 1 ? sel : [it.id]
    if (groep.length === 1) p.onSelect(it.id)
    const base = p.items, x0 = e.clientX
    sleep(e, (ev) => {
      const q = pr.current
      const raw = it.start + (ev.clientX - x0) / q.pps
      const a = snapT(raw, it.id), b = snapT(raw + it.duur, it.id) - it.duur
      const s = Math.abs(a - raw) <= Math.abs(b - raw) ? a : b
      q.onChange(groep.length > 1 ? moveGroep(base, groep, s - it.start, q.dur) : moveItem(base, it.id, Math.max(0, s), q.dur))
    })
  }
  // Slepen over een lege plek in de blokkenbaan selecteert alle blokken in dat stuk (met Shift erbij houd je de huidige selectie)
  const startMarquee = (e: React.PointerEvent) => {
    const q0 = pr.current
    if (q0.readOnly || !q0.onSelectMany) { p.onSelect(undefined); return }
    const additief = e.shiftKey || e.ctrlKey || e.metaKey
    const basis = additief ? (q0.selected ?? []) : []
    const t0 = tijdVan(e.clientX); let bewogen = false
    if (!additief) p.onSelect(undefined)
    sleep(e, (ev) => {
      const t1 = tijdVan(ev.clientX)
      if (!bewogen && Math.abs(t1 - t0) * pr.current.pps < 5) return
      bewogen = true
      const a = Math.min(t0, t1), b = Math.max(t0, t1)
      setMq({ a, b })
      const ids = pr.current.items.filter((i) => i.start < b && einde(i) > a).map((i) => i.id)
      pr.current.onSelectMany?.([...new Set([...basis, ...ids])])
    }, () => setMq(null))
  }
  const startResize = (e: React.PointerEvent, it: Item, rand: 'start' | 'eind') => {
    if (pr.current.readOnly) { e.stopPropagation(); return }
    p.onSelect(it.id)
    const base = p.items
    sleep(e, (ev) => { const q = pr.current; q.onChange(resizeItem(base, it.id, rand, snapT(tijdVan(ev.clientX), it.id), q.dur)) })
  }

  const startMarker = (e: React.PointerEvent, idx: number) => {
    const q0 = pr.current
    if (q0.readOnly || !q0.onMarkers) return
    sleep(e, (ev) => {
      const q = pr.current, lijst = q.markers ?? []
      const rest = lijst.filter((_, i) => i !== idx)
      const t = snapTime(tijdVan(ev.clientX), q.snap, q.song.bpm, q.song.beatOffset, [...randen(q.items), ...rest], drempel(), [...(q.punten ?? []), ...rest])
      q.onMarkers?.(lijst.map((m, i) => (i === idx ? Math.round(t * 100) / 100 : m)))
    })
  }

  const startPunt = (e: React.PointerEvent, i: number) => {
    const q0 = pr.current
    if (q0.readOnly || !q0.onPuntMove) return
    sleep(e, (ev) => { const q = pr.current; q.onPuntMove?.(i, Math.round(Math.max(0.05, Math.min(q.dur - 0.05, tijdVan(ev.clientX))) * 100) / 100) })
  }
  const r2 = (x: number) => Math.round(x * 100) / 100
  const zetOpm = (id: string, fn: (c: Opmerking) => Opmerking) => { const q = pr.current; q.onComments?.((q.comments ?? []).map((c) => (c.id === id ? fn(c) : c)).sort((a, b) => a.t - b.t)) }
  // Verplaatsen (hele opmerking) of klikken om te bewerken
  const startOpm = (e: React.PointerEvent, o: Opmerking) => {
    const q0 = pr.current
    if (q0.readOnly || !q0.onComments) return
    const x0 = e.clientX, lengte = o.eind !== undefined ? o.eind - o.t : 0; let verplaatst = false
    sleep(e, (ev) => {
      if (!verplaatst && Math.abs(ev.clientX - x0) < 4) return
      verplaatst = true
      const dur = pr.current.dur
      const t = r2(Math.max(0, Math.min(dur - lengte, o.t + (ev.clientX - x0) / pr.current.pps)))
      zetOpm(o.id, (c) => ({ ...c, t, eind: c.eind !== undefined ? r2(t + lengte) : undefined }))
    }, () => { if (!verplaatst) pr.current.onCommentOpen?.(o.id) })
  }
  // Begin of eind van een periode slepen
  const startOpmRand = (e: React.PointerEvent, o: Opmerking, rand: 'start' | 'eind') => {
    const q0 = pr.current
    if (q0.readOnly || !q0.onComments || o.eind === undefined) return
    sleep(e, (ev) => {
      const t = tijdVan(ev.clientX)
      zetOpm(o.id, (c) => (c.eind === undefined ? c : rand === 'start' ? { ...c, t: r2(Math.min(t, c.eind - 0.25)) } : { ...c, eind: r2(Math.max(t, c.t + 0.25)) }))
    })
  }
  // Slepen over de lege strook maakt een nieuwe periode
  const startOpmNieuw = (e: React.PointerEvent) => {
    const q0 = pr.current
    if (q0.readOnly || !q0.onCommentNew) return
    const x0 = e.clientX, t0 = tijdVan(e.clientX); let sleepte = false
    sleep(e, (ev) => { if (Math.abs(ev.clientX - x0) >= 6) sleepte = true }, () => {
      if (!sleepte) return
      const t1 = tijdVan(lastX.current)
      pr.current.onCommentNew?.(r2(Math.min(t0, t1)), r2(Math.max(t0, t1)))
    })
    lastX.current = e.clientX
    const mv = (ev: PointerEvent) => { lastX.current = ev.clientX }
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', () => window.removeEventListener('pointermove', mv), { once: true })
  }
  const lastX = useRef(0)

  // Liniaal: klikken = springen, slepen = loop kiezen
  const rulerDown = (e: React.PointerEvent) => {
    if (pr.current.readOnly) { e.stopPropagation(); pr.current.onSeek(tijdVan(e.clientX)); return }
    const x0 = e.clientX, t0 = snapT(tijdVan(e.clientX)); let sleepte = false
    sleep(e, (ev) => {
      if (!sleepte && Math.abs(ev.clientX - x0) < 4) return
      sleepte = true
      const t1 = snapT(tijdVan(ev.clientX))
      pr.current.onLoop({ a: Math.min(t0, t1), b: Math.max(t0, t1) + (t0 === t1 ? 0.25 : 0), aan: true })
    }, () => { if (!sleepte) pr.current.onSeek(tijdVan(x0)) })
  }
  const loopHandle = (e: React.PointerEvent, welk: 'a' | 'b') => {
    if (pr.current.readOnly) return
    sleep(e, (ev) => {
      const l = pr.current.loop; if (!l) return
      const t = snapT(tijdVan(ev.clientX))
      pr.current.onLoop(welk === 'a' ? { ...l, a: Math.min(t, l.b - 0.25) } : { ...l, b: Math.max(t, l.a + 0.25) })
    })
  }

  // Liniaalticks
  const stap = [0.5, 1, 2, 5, 10, 15, 30, 60].find((s) => s * p.pps >= 70) ?? 60
  const ticks: number[] = []
  for (let t = 0; t <= p.dur + 1e-6; t += stap) ticks.push(t)

  return (
    <div className="tl-scroll" ref={scroll}>
      <div className={`tl-inner ${p.verbergPunten ? 'tl-geen-punten' : ''}`} ref={inner} style={{ width: breedte, height: TOTAAL }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); if (p.readOnly) return; const id = e.dataTransfer.getData('text/pose-id'); if (id) p.onDropPose(id, snapT(tijdVan(e.clientX))) }}
        onPointerMove={(e) => { if (hov.current) { hov.current.style.display = 'block'; hov.current.style.transform = `translateX(${Math.max(0, Math.min(p.dur, tijdVan(e.clientX))) * p.pps}px)` }; p.onHover?.(tijdVan(e.clientX)) }}
        onPointerLeave={() => { if (hov.current) hov.current.style.display = 'none'; p.onHover?.(null) }}
        onPointerDown={startMarquee}>
        <div className="tl-baan" style={{ top: HOOGTE_RULER + HOOGTE_GOLF, height: HOOGTE_BAAN }} aria-hidden />
        <canvas ref={cv} className="tl-wave" style={{ width: viewW, height: HOOGTE_GOLF, top: HOOGTE_RULER }} onPointerDown={(e) => { e.stopPropagation(); p.onSelect(undefined); p.onSeek(tijdVan(e.clientX)) }} data-testid="golf" />
        {p.punten?.map((t, i) => (
          <div key={i} className="tl-punt" data-testid="muziekpunt" style={{ left: t * p.pps, top: HOOGTE_RULER, height: HOOGTE_GOLF }}>
            {!p.readOnly && p.onPuntMove && <span className="tl-puntgreep" title={`Muziekpunt ${fmt(t, true)}. Sleep om te verplaatsen, dubbelklik om te wissen.`} onPointerDown={(e) => startPunt(e, i)} onDoubleClick={() => p.onPuntWis?.(i)} />}
          </div>
        ))}
        <div className="tl-ruler" style={{ height: HOOGTE_RULER }} onPointerDown={rulerDown} data-testid="ruler">
          {ticks.map((t) => <span key={t} className="tl-tick" style={{ left: t * p.pps }}>{fmt(t)}</span>)}
          {p.loop && <>
            <div className={`tl-loophandle ${p.loop.aan ? 'aan' : ''}`} style={{ left: p.loop.a * p.pps }} onPointerDown={(e) => loopHandle(e, 'a')}>A</div>
            <div className={`tl-loophandle ${p.loop.aan ? 'aan' : ''}`} style={{ left: p.loop.b * p.pps }} onPointerDown={(e) => loopHandle(e, 'b')}>B</div>
          </>}
        </div>
        {p.loop && <div className={`tl-loop ${p.loop.aan ? 'aan' : ''}`} style={{ left: p.loop.a * p.pps, width: (p.loop.b - p.loop.a) * p.pps, top: HOOGTE_RULER, height: HOOGTE_GOLF + HOOGTE_BAAN }} />}
        {p.maxEinde !== undefined && p.maxEinde < p.dur && (
          <div className="tl-max" style={{ left: p.maxEinde * p.pps, width: (p.dur - p.maxEinde) * p.pps, top: 0, height: TOTAAL }} title="Voorbij de maximale duur" />
        )}
        <div className="tl-blokken" style={{ top: HOOGTE_RULER + HOOGTE_GOLF + 6 }}>
          {p.items.map((it) => {
            const pose = p.poses.find((x) => x.id === it.poseId)
            const van = pose?.type === 'transitie' ? p.poses.find((x) => x.id === pose.van) : undefined
            const naar = pose?.type === 'transitie' ? p.poses.find((x) => x.id === pose.naar) : undefined
            const breedteBlok = Math.max(4, it.duur * p.pps)
            const over = p.maxEinde !== undefined && einde(it) > p.maxEinde + 1e-6
            return (
              <div key={it.id} data-id={it.id} data-testid="blok" tabIndex={0} role="button" aria-label={`${poseLabel(pose, p.poses)}, ${fmt(it.start, true)}, ${it.duur.toFixed(1)} seconden`}
                className={`tl-blok ${pose?.type === 'transitie' ? 'trans' : ''} ${p.selected?.includes(it.id) ? 'sel' : ''} ${over ? 'over' : ''}`}
                style={{ left: it.start * p.pps, width: Math.max(4, it.duur * p.pps), ['--c' as string]: pose?.kleur }}
                onPointerDown={(e) => startMove(e, it)} onFocus={() => { if (!(p.selected ?? []).includes(it.id)) p.onSelect(it.id) }}>
                <span className="tl-grip l" onPointerDown={(e) => startResize(e, it, 'start')} />
                {pose && breedteBlok >= 56 && (pose.type === 'transitie'
                  ? <>{van?.foto && <BlokFoto foto={van.foto} />}{naar?.foto && breedteBlok >= 170 && <BlokFoto foto={naar.foto} />}{!van?.foto && !naar?.foto && <BlokFoto foto={pose.foto} />}</>
                  : <BlokFoto foto={pose.foto} />)}
                <span className="tl-lbl">{poseLabel(pose, p.poses)}</span>
                <span className="tl-grip r" onPointerDown={(e) => startResize(e, it, 'eind')} />
              </div>
            )
          })}
        </div>
        {p.markers?.map((t, i) => (
          <div key={i} className="tl-marker" data-testid="marker" style={{ left: t * p.pps, height: TOTAAL }}>
            <span className="tl-flag" title={`Marker ${fmt(t, true)}. Sleep om te verplaatsen, M erop om te wissen.`} onPointerDown={(e) => startMarker(e, i)} />
          </div>
        ))}
        <div className="tl-opmbaan" style={{ top: HOOGTE_RULER + HOOGTE_GOLF + HOOGTE_BAAN, height: HOOGTE_OPM, pointerEvents: p.readOnly ? 'none' : 'auto' }} title="Sleep hier om een opmerking over een periode te maken" onPointerDown={startOpmNieuw} />
        {p.comments?.map((o) => o.eind !== undefined ? (
          <div key={o.id} className="tl-opm bereik" data-testid="opmerking" style={{ left: o.t * p.pps, width: Math.max(6, (o.eind - o.t) * p.pps), height: TOTAAL }}>
            <button type="button" className="tl-opmbalk" title={`${fmt(o.t, true)} – ${fmt(o.eind, true)} · ${o.tekst || 'Opmerking'}. Klik om te bewerken, sleep om te verplaatsen.`} onPointerDown={(e) => startOpm(e, o)} onKeyDown={(e) => { if (e.key === 'Enter') p.onCommentOpen?.(o.id) }}>
              <span className="tl-opmgrip l" onPointerDown={(e) => startOpmRand(e, o, 'start')} /><span className="tl-opmtekst">{o.tekst || 'Opmerking'}</span><span className="tl-opmgrip r" onPointerDown={(e) => startOpmRand(e, o, 'eind')} />
            </button>
          </div>
        ) : (
          <div key={o.id} className="tl-opm" data-testid="opmerking" style={{ left: o.t * p.pps, height: TOTAAL }}>
            <button type="button" className="tl-opmlbl" title={`${fmt(o.t, true)} · ${o.tekst || 'Opmerking'}. Klik om te bewerken, sleep om te verplaatsen.`} onPointerDown={(e) => startOpm(e, o)} onKeyDown={(e) => { if (e.key === 'Enter') p.onCommentOpen?.(o.id) }}>{o.tekst || 'Opmerking'}</button>
          </div>
        ))}
        {mq && <div className="tl-marquee" style={{ left: mq.a * p.pps, width: (mq.b - mq.a) * p.pps, top: HOOGTE_RULER + HOOGTE_GOLF, height: HOOGTE_BAAN }} />}
        <div className="tl-hover" ref={hov} />
        <div className="tl-ph" ref={ph} />
      </div>
    </div>
  )
}
