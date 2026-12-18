import type { Song } from '../model/types'
import { trimDuur } from './trim'

/** Rendert het getrimde stuk met fades via een OfflineAudioContext. */
export async function renderTrimmed(buffer: AudioBuffer, song: Pick<Song, 'trim' | 'fadeIn' | 'fadeOut'>): Promise<AudioBuffer> {
  const dur = trimDuur(song)
  const sr = buffer.sampleRate
  const ctx = new OfflineAudioContext(buffer.numberOfChannels, Math.max(1, Math.ceil(dur * sr)), sr)
  const src = ctx.createBufferSource(); src.buffer = buffer
  const g = ctx.createGain()
  g.gain.setValueAtTime(song.fadeIn > 0 ? 0 : 1, 0)
  if (song.fadeIn > 0) g.gain.linearRampToValueAtTime(1, song.fadeIn)
  if (song.fadeOut > 0) { g.gain.setValueAtTime(1, Math.max(song.fadeIn, dur - song.fadeOut)); g.gain.linearRampToValueAtTime(0, dur) }
  src.connect(g).connect(ctx.destination)
  src.start(0, song.trim.start, dur)
  return ctx.startRendering()
}

export const kanalen = (b: AudioBuffer) => Array.from({ length: b.numberOfChannels }, (_, i) => b.getChannelData(i))

export function download(blob: Blob, naam: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob); a.download = naam
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
