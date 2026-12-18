/** Tekent de geluidsgolf van `viewStart..viewEnd` (seconden van het volledige liedje) op een canvas. */
export function drawPeaks(canvas: HTMLCanvasElement, peaks: number[] | undefined, duur: number, viewStart: number, viewEnd: number, kleur = '#780000') {
  const dpr = window.devicePixelRatio || 1
  const w = canvas.clientWidth, h = canvas.clientHeight
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr) }
  const g = canvas.getContext('2d')!
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.clearRect(0, 0, w, h)
  if (!peaks?.length || duur <= 0) return
  g.fillStyle = kleur
  const mid = h / 2
  for (let x = 0; x < w; x++) {
    const t = viewStart + ((x + 0.5) / w) * (viewEnd - viewStart)
    if (t < 0 || t > duur) continue
    const i = Math.min(peaks.length - 1, Math.floor((t / duur) * peaks.length))
    const a = Math.max(1, peaks[i] * (h / 2 - 2))
    g.fillRect(x, mid - a, 1, a * 2)
  }
}
