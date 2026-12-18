/** Maximale absolute amplitude per blok, over alle kanalen, genormaliseerd naar 0..1. */
export function computePeaksRange(channels: Float32Array[], n: number, from: number, to: number, out: number[]) {
  const len = channels[0].length
  const size = len / n
  for (let i = from; i < to; i++) {
    const a = Math.floor(i * size), b = Math.min(len, Math.floor((i + 1) * size))
    let max = 0
    for (const ch of channels) for (let j = a; j < b; j++) { const v = Math.abs(ch[j]); if (v > max) max = v }
    out[i] = max
  }
}

export function normalizePeaks(p: number[]): number[] {
  const m = Math.max(...p, 1e-9)
  return p.map((v) => Math.round((v / m) * 1000) / 1000)
}

/** Berekent peaks in blokken en geeft tussendoor de UI-thread vrij. */
export async function computePeaks(channels: Float32Array[], n = 1000): Promise<number[]> {
  const out: number[] = new Array(n).fill(0)
  const step = 40
  for (let i = 0; i < n; i += step) {
    computePeaksRange(channels, n, i, Math.min(n, i + step), out)
    await new Promise((r) => setTimeout(r, 0))
  }
  return normalizePeaks(out)
}
