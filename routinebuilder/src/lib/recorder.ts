import type { Sink, Storage } from '../storage/types'
import { uid } from './id'

export interface OpnameResultaat { bestand: string; startMs: number }

/** Neemt camera (en optioneel microfoon) op en schrijft de data in stukken direct naar opnames/. */
export class Opnemer {
  stream!: MediaStream
  private rec!: MediaRecorder
  private sink!: Sink
  private wachtrij: Promise<void> = Promise.resolve()
  private fout: Error | null = null
  startMs = 0
  bestand = ''

  static async maak(storage: Storage, metMic: boolean): Promise<Opnemer> {
    const o = new Opnemer()
    o.stream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 }, audio: metMic })
    const mime = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find((m) => MediaRecorder.isTypeSupported(m))
    o.bestand = `opname-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}-${uid().slice(0, 4)}.webm`
    o.sink = await storage.openWritable(`opnames/${o.bestand}`)
    o.rec = new MediaRecorder(o.stream, mime ? { mimeType: mime } : undefined)
    o.rec.ondataavailable = (e) => {
      if (e.data.size) o.wachtrij = o.wachtrij.then(() => o.sink.write(e.data)).catch((err) => { o.fout = err as Error })
    }
    await new Promise<void>((res) => { o.rec.onstart = () => { o.startMs = performance.now(); res() }; o.rec.start(1000) })
    return o
  }

  async stop(): Promise<OpnameResultaat> {
    if (this.rec.state !== 'inactive') await new Promise<void>((res) => { this.rec.onstop = () => res(); this.rec.stop() })
    this.stream.getTracks().forEach((t) => t.stop())
    await this.wachtrij
    await this.sink.close()
    if (this.fout) throw this.fout
    return { bestand: this.bestand, startMs: this.startMs }
  }
}
