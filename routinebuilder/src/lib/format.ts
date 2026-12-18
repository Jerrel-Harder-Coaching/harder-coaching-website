/** m:ss (met optioneel tienden) */
export function fmt(sec: number, tienden = false): string {
  if (!isFinite(sec)) return '0:00'
  const neg = sec < 0
  const s = Math.abs(sec)
  const m = Math.floor(s / 60)
  const r = s - m * 60
  const str = tienden ? r.toFixed(1).padStart(4, '0') : String(Math.floor(r)).padStart(2, '0')
  return `${neg ? '-' : ''}${m}:${str}`
}

/** Leest "1:30", "90" of "1:30.5" in seconden; null als ongeldig. */
export function parseTime(s: string): number | null {
  const t = s.trim().replace(',', '.')
  if (!t) return null
  const parts = t.split(':')
  if (parts.length > 2) return null
  const nums = parts.map(Number)
  if (nums.some((n) => !isFinite(n) || n < 0)) return null
  return parts.length === 2 ? nums[0] * 60 + nums[1] : nums[0]
}
