/** Tekent de geluidsgolf van `viewStart..viewEnd` (seconden van het volledige liedje) op een canvas. */
export function drawPeaks(canvas: HTMLCanvasElement, peaks: number[] | undefined, duur: number, viewStart: number, viewEnd: number, kleur = '#780000', fx?: { start: number; eind: number; gain: (t: number) => number; spook: string }) {
  const dpr = window.devicePixelRatio || 1
  const w = canvas.clientWidth, h = canvas.clientHeight
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr) }
  const g = canvas.getContext('2d')!
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.clearRect(0, 0, w, h)
  if (!peaks?.length || duur <= 0) return
  const mid = h / 2
  for (let x = 0; x < w; x++) {
    const t = viewStart + ((x + 0.5) / w) * (viewEnd - viewStart)
    if (t < 0 || t > duur) continue
    const i = Math.min(peaks.length - 1, Math.floor((t / duur) * peaks.length))
    const vol = peaks[i] * (h / 2 - 2)
    if (fx && (t < fx.start || t > fx.eind)) { g.fillStyle = fx.spook; const a = Math.max(1, vol); g.fillRect(x, mid - a, 1, a * 2); continue }
    if (fx) { g.fillStyle = fx.spook; const a0 = Math.max(1, vol); g.fillRect(x, mid - a0, 1, a0 * 2) }
    g.fillStyle = kleur
    const a = Math.max(fx ? 0 : 1, vol * (fx ? fx.gain(t) : 1))
    g.fillRect(x, mid - a, 1, a * 2)
  }
}
