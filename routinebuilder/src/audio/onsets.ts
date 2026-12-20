import type { Muziekpunt, Song } from '../model/types'

export const STANDAARD_GEVOELIGHEID = 60

/**
 * Zoekt momenten waarop het geluid plotseling harder of scherper wordt (een klap, een nieuwe maat, een drop).
 * Dat zijn goede momenten om een pose of transitie te laten beginnen.
 * Werkt op de verschilsterkte van het signaal (benadrukt aanslagen) en vergelijkt elk moment met het geluid net ervoor.
 */
export function detectOnsets(channels: Float32Array[], sampleRate: number, minAfstand = 0.4): Muziekpunt[] {
  const len = channels[0]?.length ?? 0
  const hop = Math.max(64, Math.round(sampleRate * 0.01)) // ~10 ms
  const n = Math.floor(len / hop)
  if (n < 8) return []
  const rms = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    let som = 0
    for (const ch of channels) for (let j = i * hop + 1; j < (i + 1) * hop; j++) { const d = ch[j] - ch[j - 1]; som += d * d }
    rms[i] = Math.sqrt(som / (hop * channels.length))
  }
  const log = Array.from(rms, (v) => Math.log10(v + 1e-5))
  const vorige = 20 // 200 ms terugkijken
  const flux = new Float64Array(n)
  for (let i = 1; i < n; i++) {
    const a = Math.max(0, i - vorige)
    let m = 0
    for (let j = a; j < i; j++) m += log[j]
    m /= i - a
    flux[i] = Math.max(0, log[i] - m)
  }
  // Lichte afvlakking over 3 frames, daarna de 99e percentiel als schaal.
  const glad = new Float64Array(n)
  for (let i = 0; i < n; i++) glad[i] = Math.max(flux[i], flux[i + 1] ?? 0, flux[i - 1] ?? 0)
  const gesorteerd = Array.from(glad).sort((x, y) => x - y)
  const schaal = gesorteerd[Math.floor(n * 0.99)] || gesorteerd[n - 1]
  if (!schaal || schaal < 0.05) return []
  const venster = 15 // ±150 ms: lokaal maximum
  const kandidaten: Muziekpunt[] = []
  for (let i = 1; i < n - 1; i++) {
    const s = Math.min(1, flux[i] / schaal)
    if (s < 0.12) continue
    let max = true
    for (let j = Math.max(0, i - venster); j <= Math.min(n - 1, i + venster); j++) if (flux[j] > flux[i]) { max = false; break }
    if (max) kandidaten.push({ t: Math.round(((i * hop) / sampleRate) * 100) / 100, s: Math.round(s * 100) / 100 })
  }
  // Sterkste eerst; houd minimaal `minAfstand` seconden tussen punten.
  const gekozen: Muziekpunt[] = []
  for (const k of [...kandidaten].sort((x, y) => y.s - x.s)) if (gekozen.every((g) => Math.abs(g.t - k.t) >= minAfstand)) gekozen.push(k)
  return gekozen.sort((x, y) => x.t - y.t)
}

/** Gevoeligheid (0..100) naar sterktedrempel: hoger = meer punten. */
export const drempelVoor = (gevoeligheid: number) => 0.9 - 0.8 * (Math.max(0, Math.min(100, gevoeligheid)) / 100)

/** Punten die bij de huidige gevoeligheid zichtbaar zijn, binnen het getrimde stuk, in tijd vanaf het getrimde begin. */
export function zichtbarePunten(song: Pick<Song, 'punten' | 'puntenGevoeligheid' | 'trim'>): number[] {
  return zichtbareIndices(song).map((i) => song.punten![i].t - song.trim.start)
}

/** Posities in `song.punten` van de punten die nu zichtbaar zijn (zelfde volgorde als zichtbarePunten). */
export function zichtbareIndices(song: Pick<Song, 'punten' | 'puntenGevoeligheid' | 'trim'>): number[] {
  const d = drempelVoor(song.puntenGevoeligheid ?? STANDAARD_GEVOELIGHEID)
  const uit: number[] = []
  ;(song.punten ?? []).forEach((p, i) => { if (p.s >= d && p.t > song.trim.start + 0.05 && p.t < song.trim.eind - 0.05) uit.push(i) })
  return uit
}
