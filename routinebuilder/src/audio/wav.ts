/** Schrijft 16-bit PCM wav (kanalen worden geïnterleaved). */
export function encodeWav(channels: Float32Array[], sampleRate: number): Blob {
  const nCh = channels.length, len = channels[0]?.length ?? 0
  const dataLen = len * nCh * 2
  const buf = new ArrayBuffer(44 + dataLen)
  const v = new DataView(buf)
  const tekst = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)) }
  tekst(0, 'RIFF'); v.setUint32(4, 36 + dataLen, true); tekst(8, 'WAVE'); tekst(12, 'fmt ')
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, nCh, true)
  v.setUint32(24, sampleRate, true); v.setUint32(28, sampleRate * nCh * 2, true); v.setUint16(32, nCh * 2, true); v.setUint16(34, 16, true)
  tekst(36, 'data'); v.setUint32(40, dataLen, true)
  let o = 44
  for (let i = 0; i < len; i++) for (let c = 0; c < nCh; c++) { v.setInt16(o, toInt16(channels[c][i]), true); o += 2 }
  return new Blob([buf], { type: 'audio/wav' })
}

export function toInt16(x: number): number {
  const s = Math.max(-1, Math.min(1, x))
  return s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7fff)
}
