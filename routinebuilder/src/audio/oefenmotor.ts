import { eventsInVenster, lookaheadLied, naarCtxTijd, pauzePiepjes, toonEvents, TOON, type Toon } from '../lib/schedule'
import type { Item, Pose } from '../model/types'
import { getCtx } from './ctx'
import type { SongPlayer } from './player'

export type Fase = 'aftellen' | 'spelen' | 'pauze' | 'stil' | 'klaar'
export interface LoopBereik { a: number; b: number; aan: boolean }
export interface Geluid { transitie: boolean; pose: boolean; volume: number }

const LOOKAHEAD = 0.15 // echte seconden vooruit plannen

/** Stuurt een oefenrun: startaftelling, afspelen, loop met pauze, tempo en de geluidjes. */
export class Oefenmotor {
  fase: Fase = 'aftellen'
  rest = 0 // seconden aftelling (start of loop-pauze)
  loop: LoopBereik | null = null
  tempo = 1
  geluid: Geluid
  onKlaar?: () => void
  /** Tijdstip (performance.now) waarop het liedje voor het eerst startte, voor de opname-synchronisatie. */
  liedStartMs = 0
  /** Waar het liedje begint na de aftelling (seconden); kies je tijdens het aftellen een ander blok, dan start het daar. */
  startVanaf = 0
  /** De aftelling of loop-pauze staat stil. */
  wachtStil = false
  private wachtRest = 0

  private events: Toon[]
  private doorTot = -0.001
  private nodes: OscillatorNode[] = []
  private faseStart = 0
  private faseDuur = 0
  private timer: ReturnType<typeof setInterval>

  constructor(private player: SongPlayer, items: Item[], poses: Pose[], geluid: Geluid, private startAftelling: number, public loopPauze: number) {
    this.events = toonEvents(items, poses)
    this.geluid = geluid
    this.player.onEnded = () => this.eind()
    this.timer = setInterval(() => this.tick(), 25)
  }

  get tijd() { return this.player.time }
  get dur() { return this.player.dur }

  start() {
    void getCtx().resume()
    this.player.pause(); this.player.time = 0
    this.player.rate = this.tempo
    this.beginWacht('aftellen', this.startAftelling, () => this.speel(this.startVanaf))
  }

  private wacht: (() => void) | null = null
  private beginWacht(fase: 'aftellen' | 'pauze', duur: number, daarna: () => void) {
    this.fase = fase; this.faseStart = performance.now(); this.faseDuur = duur; this.rest = duur; this.wacht = daarna; this.wachtStil = false
    this.stopToon()
    const ctx = getCtx(), nu = ctx.currentTime
    for (const t of pauzePiepjes(duur)) this.toon(nu + t, TOON.piep, 0.12)
    if (duur <= 0) daarna()
  }

  private speel(vanaf: number) {
    this.wacht = null; this.rest = 0
    this.player.time = vanaf
    this.doorTot = vanaf - 0.001
    this.player.rate = this.tempo
    this.fase = 'spelen'
    if (!this.liedStartMs) this.liedStartMs = performance.now()
    void this.player.play().catch(() => undefined)
  }

  private tick() {
    if (this.fase === 'aftellen' || this.fase === 'pauze') {
      if (this.wachtStil) return
      this.rest = Math.max(0, this.faseDuur - (performance.now() - this.faseStart) / 1000)
      if (this.rest <= 0 && this.wacht) { const w = this.wacht; this.wacht = null; w() }
      return
    }
    if (this.fase !== 'spelen') return
    const t = this.player.time
    const l = this.loop
    if (l?.aan && t >= l.b) {
      this.player.pause(); this.stopToon()
      this.beginWacht('pauze', this.loopPauze, () => this.speel(l.a))
      return
    }
    const ctx = getCtx()
    let tot = t + lookaheadLied(LOOKAHEAD, this.tempo)
    if (l?.aan) tot = Math.min(tot, l.b)
    for (const e of eventsInVenster(this.events, this.doorTot, tot)) {
      if (!this.geluid[e.soort]) continue
      this.toon(naarCtxTijd(e.t, t, ctx.currentTime, this.tempo), e.soort === 'transitie' ? TOON.transitie : TOON.pose, 0.14)
    }
    this.doorTot = Math.max(this.doorTot, tot)
  }

  private toon(ctxTijd: number, freq: number, duur: number) {
    const ctx = getCtx()
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.type = 'sine'; o.frequency.value = freq
    const v = Math.max(0, Math.min(1, this.geluid.volume))
    const at = Math.max(ctxTijd, ctx.currentTime)
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), at + 0.01)
    g.gain.setValueAtTime(Math.max(0.0002, v), at + duur - 0.03)
    g.gain.exponentialRampToValueAtTime(0.0001, at + duur)
    o.connect(g).connect(ctx.destination)
    o.start(at); o.stop(at + duur + 0.02)
    this.nodes.push(o)
    o.onended = () => { this.nodes = this.nodes.filter((n) => n !== o) }
  }
  private stopToon() { for (const n of this.nodes) { try { n.stop() } catch { /* al gestopt */ } } this.nodes = [] }

  /** Pauzeren en doorgaan (bij de aftelling of loop-pauze wordt er niet gepauzeerd). */
  togglePauze() {
    if (this.fase === 'aftellen' || this.fase === 'pauze') {
      if (!this.wachtStil) { this.wachtStil = true; this.wachtRest = this.rest; this.stopToon() }
      else {
        this.wachtStil = false; this.faseDuur = this.wachtRest; this.faseStart = performance.now(); this.rest = this.wachtRest
        const nu = getCtx().currentTime
        for (const t of pauzePiepjes(this.wachtRest)) this.toon(nu + t, TOON.piep, 0.12)
      }
      return
    }
    if (this.fase === 'spelen') { this.player.pause(); this.stopToon(); this.fase = 'stil' }
    else if (this.fase === 'stil') { this.doorTot = this.player.time - 0.001; this.fase = 'spelen'; void this.player.play().catch(() => undefined) }
  }
  /** Slaat de aftelling (of loop-pauze) over en begint meteen. */
  skipWacht() {
    if ((this.fase !== 'aftellen' && this.fase !== 'pauze') || !this.wacht) return
    const w = this.wacht; this.wacht = null; this.wachtStil = false; this.rest = 0; this.stopToon(); w()
  }
  /** Begint de hele run opnieuw, met aftelling, vanaf het begin van het liedje. */
  herstart() {
    if (this.fase === 'klaar') return
    this.player.pause(); this.stopToon(); this.startVanaf = 0; this.doorTot = -0.001; this.start()
  }
  seek(t: number) {
    if (this.fase === 'klaar') return
    if (this.fase === 'aftellen') { // tijdens de startaftelling: kies waar het liedje straks begint
      this.startVanaf = Math.max(0, Math.min(this.dur, t)); this.player.time = this.startVanaf; return
    }
    this.player.time = Math.max(0, Math.min(this.dur, t)); this.doorTot = this.player.time - 0.001; this.stopToon()
  }
  setTempo(r: number) { this.tempo = r; this.player.rate = r; this.doorTot = this.player.time - 0.001; this.stopToon() }

  private eind() {
    if (this.fase === 'klaar') return
    const l = this.loop
    // Loop tot het einde van het liedje: ook dan een pauze en herstart in plaats van stoppen.
    if (l?.aan && this.fase === 'spelen' && l.b >= this.dur - 0.1) {
      this.stopToon(); this.beginWacht('pauze', this.loopPauze, () => this.speel(l.a)); return
    }
    this.fase = 'klaar'; this.stopToon(); this.onKlaar?.()
  }
  stop() { this.player.pause(); this.loop = null; this.eind() }
  dispose() { clearInterval(this.timer); this.stopToon(); this.player.pause(); this.player.onEnded = undefined; this.wacht = null }
}
