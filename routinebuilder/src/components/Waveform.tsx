import { useEffect, useRef } from 'react'
import { drawPeaks } from './drawPeaks'
import { fmt } from '../lib/format'

interface Props {
  peaks?: number[]
  duur: number
  trim: { start: number; eind: number }
  onTrim: (t: { start: number; eind: number }) => void
  playhead?: number // seconden in het volledige liedje
  onSeek?: (t: number) => void
}

/** Golfvorm met twee handvatten voor begin en eind van het bijgesneden stuk. */
export function Waveform({ peaks, duur, trim, onTrim, playhead, onSeek }: Props) {
  const cv = useRef<HTMLCanvasElement>(null)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const draw = () => cv.current && drawPeaks(cv.current, peaks, duur, 0, duur)
    draw()
    const ro = new ResizeObserver(draw)
    if (cv.current) ro.observe(cv.current)
    return () => ro.disconnect()
  }, [peaks, duur])

  const pct = (t: number) => `${(t / duur) * 100}%`
  const toTime = (clientX: number) => {
    const r = box.current!.getBoundingClientRect()
    return Math.max(0, Math.min(duur, ((clientX - r.left) / r.width) * duur))
  }
  const drag = (welk: 'start' | 'eind') => (e: React.PointerEvent) => {
    e.preventDefault(); e.stopPropagation()
    const move = (ev: PointerEvent) => {
      const t = toTime(ev.clientX)
      onTrim(welk === 'start' ? { start: Math.min(t, trim.eind - 0.5), eind: trim.eind } : { start: trim.start, eind: Math.max(t, trim.start + 0.5) })
    }
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up) }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up)
  }
  const key = (welk: 'start' | 'eind') => (e: React.KeyboardEvent) => {
    const d = e.key === 'ArrowLeft' ? -0.1 : e.key === 'ArrowRight' ? 0.1 : 0
    if (!d) return
    e.preventDefault()
    const step = e.shiftKey ? d * 10 : d
    onTrim(welk === 'start' ? { start: Math.max(0, Math.min(trim.eind - 0.5, trim.start + step)), eind: trim.eind } : { start: trim.start, eind: Math.min(duur, Math.max(trim.start + 0.5, trim.eind + step)) })
  }
  return (
    <div ref={box} className="wave" onClick={(e) => onSeek?.(toTime(e.clientX))}>
      <canvas ref={cv} aria-label="Geluidsgolf" />
      <div className="wave-dim" style={{ left: 0, width: pct(trim.start) }} />
      <div className="wave-dim" style={{ left: pct(trim.eind), right: 0 }} />
      {playhead !== undefined && <div className="wave-play" style={{ left: pct(playhead) }} />}
      {(['start', 'eind'] as const).map((w) => (
        <div key={w} className="wave-handle" tabIndex={0} role="slider" aria-label={w === 'start' ? 'Begin bijsnijden' : 'Eind bijsnijden'}
          aria-valuemin={0} aria-valuemax={duur} aria-valuenow={trim[w]} aria-valuetext={fmt(trim[w], true)}
          style={{ left: pct(trim[w]) }} onPointerDown={drag(w)} onKeyDown={key(w)} onClick={(e) => e.stopPropagation()} />
      ))}
    </div>
  )
}
