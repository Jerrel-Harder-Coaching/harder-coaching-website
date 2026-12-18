import { describe, expect, it } from 'vitest'
import { encodeWav, toInt16 } from '../src/audio/wav'
import { encodeMp3 } from '../src/audio/mp3'

const sinus = (n: number, sr: number, f = 440) => Float32Array.from({ length: n }, (_, i) => 0.5 * Math.sin((2 * Math.PI * f * i) / sr))

describe('wav', () => {
  it('schrijft een geldige header en de juiste lengte', async () => {
    const sr = 44100, n = 4410
    const blob = encodeWav([sinus(n, sr), sinus(n, sr, 880)], sr)
    const v = new DataView(await blob.arrayBuffer())
    const txt = (o: number, l: number) => String.fromCharCode(...Array.from({ length: l }, (_, i) => v.getUint8(o + i)))
    expect(txt(0, 4)).toBe('RIFF'); expect(txt(8, 4)).toBe('WAVE'); expect(txt(36, 4)).toBe('data')
    expect(v.getUint16(22, true)).toBe(2); expect(v.getUint32(24, true)).toBe(sr); expect(v.getUint16(34, true)).toBe(16)
    expect(v.getUint32(40, true)).toBe(n * 2 * 2)
    expect(blob.size).toBe(44 + n * 4)
    expect(v.getUint32(4, true)).toBe(blob.size - 8)
  })
  it('toInt16 begrenst', () => { expect(toInt16(2)).toBe(32767); expect(toInt16(-2)).toBe(-32768); expect(toInt16(0)).toBe(0) })
})

describe('mp3', () => {
  it('levert een geldig mp3-bestand (frame-sync)', async () => {
    const sr = 44100
    const blob = await encodeMp3([sinus(sr, sr), sinus(sr, sr, 660)], sr, 128)
    const b = new Uint8Array(await blob.arrayBuffer())
    expect(b.length).toBeGreaterThan(5000)
    let sync = -1
    for (let i = 0; i < b.length - 1; i++) if (b[i] === 0xff && (b[i + 1] & 0xe0) === 0xe0) { sync = i; break }
    expect(sync).toBeGreaterThanOrEqual(0)
    // ~128 kbps => ~16000 bytes per seconde
    expect(b.length).toBeGreaterThan(12000); expect(b.length).toBeLessThan(22000)
  })
  it('werkt ook mono', async () => {
    const blob = await encodeMp3([sinus(22050, 22050)], 22050, 64)
    expect(blob.size).toBeGreaterThan(1000)
  })
})
