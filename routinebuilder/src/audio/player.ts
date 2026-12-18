import { fadeGain, trimDuur, type TrimInfo } from './trim'

/**
 * Speelt het getrimde stuk van een liedje af, met fades en tempo (toonhoogte blijft gelijk).
 * `time` is in seconden vanaf het getrimde begin.
 */
export class SongPlayer {
  readonly el: HTMLAudioElement
  private url: string
  private timer: ReturnType<typeof setInterval>
  private vol = 1
  onTick?: (t: number) => void
  onEnded?: () => void

  constructor(blob: Blob, private info: TrimInfo) {
    this.url = URL.createObjectURL(blob)
    this.el = new Audio(this.url)
    this.el.preload = 'auto'
    this.el.preservesPitch = true
    this.el.currentTime = info.trim.start
    this.timer = setInterval(() => this.tick(), 25)
  }

  get dur() { return trimDuur(this.info) }
  get playing() { return !this.el.paused }
  get time() { return Math.max(0, Math.min(this.dur, this.el.currentTime - this.info.trim.start)) }
  set time(t: number) { this.el.currentTime = this.info.trim.start + Math.max(0, Math.min(this.dur, t)); this.applyGain() }
  get rate() { return this.el.playbackRate }
  set rate(r: number) { this.el.preservesPitch = true; this.el.playbackRate = r }
  set volume(v: number) { this.vol = v; this.applyGain() }

  update(info: TrimInfo) { this.info = info }
  play() { return this.el.play() }
  pause() { this.el.pause() }

  private applyGain() {
    this.el.volume = Math.max(0, Math.min(1, this.vol * fadeGain(this.time, this.dur, this.info.fadeIn, this.info.fadeOut)))
  }
  private tick() {
    if (!this.el.paused && this.el.currentTime >= this.info.trim.eind - 0.005) {
      this.el.pause()
      this.el.currentTime = this.info.trim.eind
      this.onEnded?.()
    }
    this.applyGain()
    this.onTick?.(this.time)
  }
  dispose() {
    clearInterval(this.timer)
    this.el.pause()
    this.el.removeAttribute('src')
    URL.revokeObjectURL(this.url)
  }
}
