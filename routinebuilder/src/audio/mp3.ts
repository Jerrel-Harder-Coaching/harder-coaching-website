import { toInt16 } from './wav'

type Encoder = { encodeBuffer(l: Int16Array, r?: Int16Array): Int8Array; flush(): Int8Array }
type Lame = { Mp3Encoder: new (ch: number, sr: number, kbps: number) => Encoder }

let lame: Promise<Lame> | null = null
/** lamejs is een oude UMD-bundel zonder exports; we evalueren hem lokaal (gebundeld, geen netwerk). */
function laadLame(): Promise<Lame> {
  lame ??= import('lamejs/lame.min.js?raw').then((m) => new Function(`${m.default};return lamejs;`)() as Lame)
  return lame
}

/** Codeert naar mp3 (mono of stereo). `onVoortgang` krijgt 0..1. */
export async function encodeMp3(channels: Float32Array[], sampleRate: number, kbps = 192, onVoortgang?: (p: number) => void): Promise<Blob> {
  const { Mp3Encoder } = await laadLame()
  const nCh = Math.min(2, channels.length)
  const enc = new Mp3Encoder(nCh, sampleRate, kbps)
  const len = channels[0].length, blok = 1152 * 20
  const delen: BlobPart[] = []
  const naarInt = (c: Float32Array, a: number, b: number) => { const o = new Int16Array(b - a); for (let i = a; i < b; i++) o[i - a] = toInt16(c[i]); return o }
  for (let i = 0; i < len; i += blok) {
    const e = Math.min(len, i + blok)
    const out = nCh === 1 ? enc.encodeBuffer(naarInt(channels[0], i, e)) : enc.encodeBuffer(naarInt(channels[0], i, e), naarInt(channels[1], i, e))
    if (out.length) delen.push(new Uint8Array(out))
    onVoortgang?.(e / len)
    if ((i / blok) % 10 === 0) await new Promise((r) => setTimeout(r, 0))
  }
  const rest = enc.flush()
  if (rest.length) delen.push(new Uint8Array(rest))
  return new Blob(delen, { type: 'audio/mpeg' })
}
