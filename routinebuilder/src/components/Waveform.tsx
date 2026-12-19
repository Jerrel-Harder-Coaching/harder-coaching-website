import { useEffect, useRef } from 'react'
import { drawPeaks } from './drawPeaks'
import { clampFades, fadeGain } from '../audio/trim'
import { fmt } from '../lib/format'

interface Props {
  peaks?: number[]
  duur: number
  trim: { start: number; eind: number }
  onTrim: (t: { start: number; eind: number }) => void
  fadeIn: number
  fadeOut: number
  onFades: (f: { fadeIn: number; fadeOut: number }) => void
  punten?: number[] // muziekpunten in seconden van het volledige liedje
  playhead?: number // seconden in het volledige liedje
  onSeek?: (t: number) => void
}

/**
 * Golfvorm met handvatten voor begin en eind van het bijgesneden stuk, en voor de fades.
 * De rode golf is wat je hoort (na de fades); de grijze schaduw is het origineel.
 */
export function Waveform({ peaks, duur, trim, onTrim, fadeIn, fadeOut, onFades, punten, playhead, onSeek }: Props) {
  const cv = useRef<HTMLCanvasElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const hov = useRef<HTMLDivElement>(null)
  const dur = trim.eind - trim.start
  useEffect(() => {
    const draw = () => cv.current && drawPeaks(cv.current, peaks, duur, 0, duur, '#780000', { start: trim.start, eind: trim.eind, spook: '#d4d4d4', gain: (t) => fadeGain(t - trim.start, dur, fadeIn, fadeOut) })
    draw()
    const ro = new ResizeObserver(draw)
    if (cv.current) ro.observe(cv.current)
    return () => ro.disconnect()
  }, [peaks, duur, trim.start, trim.eind, fadeIn, fadeOut, dur])

  const pct = (t: number) => `${(t / duur) * 100}%`
  const x = (t: number) => (t / duur) * 100
  const toTime = (clientX: number) => {
    const r = box.current!.getBoundingClientRect()
    return Math.max(0, Math.min(duur, ((clientX - r.left) / r.width) * duur))
  }
  const sleep = (e: React.PointerEvent, move: (ev: PointerEvent) => void) => {
    e.preventDefault(); e.stopPropagation()
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up) }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up)
  }
  const drag = (welk: 'start' | 'eind') => (e: React.PointerEvent) => sleep(e, (ev) => {
    const t = toTime(ev.clientX)
    onTrim(welk === 'start' ? { start: Math.min(t, trim.eind - 0.5), eind: trim.eind } : { start: trim.start, eind: Math.max(t, trim.start + 0.5) })
  })
  const key = (welk: 'start' | 'eind') => (e: React.KeyboardEvent) => {
    const d = e.key === 'ArrowLeft' ? -0.1 : e.key === 'ArrowRight' ? 0.1 : 0
    if (!d) return
    e.preventDefault()
    const step = e.shiftKey ? d * 10 : d
    onTrim(welk === 'start' ? { start: Math.max(0, Math.min(trim.eind - 0.5, trim.start + step)), eind: trim.eind } : { start: trim.start, eind: Math.min(duur, Math.max(trim.start + 0.5, trim.eind + step)) })
  }
  const zetFade = (welk: 'in' | 'uit', sec: number) => onFades(welk === 'in' ? clampFades(Math.round(sec * 10) / 10, fadeOut, dur) : clampFades(fadeIn, Math.round(sec * 10) / 10, dur))
  const dragFade = (welk: 'in' | 'uit') => (e: React.PointerEvent) => sleep(e, (ev) => {
    const t = toTime(ev.clientX)
    zetFade(welk, welk === 'in' ? t - trim.start : trim.eind - t)
  })
  const keyFade = (welk: 'in' | 'uit') => (e: React.KeyboardEvent) => {
    const d = e.key === 'ArrowLeft' ? -0.5 : e.key === 'ArrowRight' ? 0.5 : 0
    if (!d) return
    e.preventDefault()
    zetFade(welk, Math.max(0, (welk === 'in' ? fadeIn : fadeOut) + (welk === 'in' ? d : -d)))
  }

  const inX = x(trim.start + fadeIn), uitX = x(trim.eind - fadeOut)
  return (
    <div ref={box} className="wave" onClick={(e) => onSeek?.(toTime(e.clientX))}
      onPointerMove={(e) => { if (hov.current) { hov.current.style.display = 'block'; hov.current.style.left = pct(toTime(e.clientX)) } }}
      onPointerLeave={() => { if (hov.current) hov.current.style.display = 'none' }}>
      <canvas ref={cv} aria-label="Geluidsgolf" />
      <div className="wave-dim" style={{ left: 0, width: pct(trim.start) }} />
      <div className="wave-dim" style={{ left: pct(trim.eind), right: 0 }} />
      <svg className="wave-fx" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        {fadeIn > 0 && <><polyline points={`${x(trim.start)},50 ${inX},2`} /><polyline points={`${x(trim.start)},50 ${inX},98`} /></>}
        {fadeOut > 0 && <><polyline points={`${uitX},2 ${x(trim.eind)},50`} /><polyline points={`${uitX},98 ${x(trim.eind)},50`} /></>}
      </svg>
      {punten?.map((t) => <div key={t} className="wave-punt" style={{ left: pct(t) }} />)}
      <div className="wave-hover" ref={hov} />
      {playhead !== undefined && <div className="wave-play" style={{ left: pct(playhead) }} />}
      {(['start', 'eind'] as const).map((w) => (
        <div key={w} className="wave-handle" tabIndex={0} role="slider" aria-label={w === 'start' ? 'Begin bijsnijden' : 'Eind bijsnijden'}
          aria-valuemin={0} aria-valuemax={duur} aria-valuenow={trim[w]} aria-valuetext={fmt(trim[w], true)}
          style={{ left: pct(trim[w]) }} onPointerDown={drag(w)} onKeyDown={key(w)} onClick={(e) => e.stopPropagation()} />
      ))}
      {(['in', 'uit'] as const).map((w) => (
        <div key={w} className="wave-fade" tabIndex={0} role="slider" aria-label={w === 'in' ? 'Fade-in' : 'Fade-out'} title={`Fade-${w}: ${(w === 'in' ? fadeIn : fadeOut).toFixed(1)} s. Sleep om de lengte aan te passen.`}
          aria-valuemin={0} aria-valuemax={dur} aria-valuenow={w === 'in' ? fadeIn : fadeOut} aria-valuetext={`${(w === 'in' ? fadeIn : fadeOut).toFixed(1)} seconden`}
          style={{ left: w === 'in' ? `${inX}%` : `${uitX}%` }} onPointerDown={dragFade(w)} onKeyDown={keyFade(w)} onClick={(e) => e.stopPropagation()} />
      ))}
    </div>
  )
}
