import type { Page } from '@playwright/test'

/** Sinus als wav, zodat er geen muziek met auteursrecht in de repo hoeft. */
export function wav(seconden = 20, sr = 22050) {
  const n = seconden * sr, buf = Buffer.alloc(44 + n * 2)
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16)
  buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34)
  buf.write('data', 36); buf.writeUInt32LE(n * 2, 40)
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(8000 * Math.sin((2 * Math.PI * 220 * i) / sr)), 44 + i * 2)
  return buf
}

/** Voegt een liedje toe en maakt een routine met drie blokken; eindigt in de editor. */
export async function maakRoutine(page: Page) {
  await page.goto('/?memory=1')
  await page.getByRole('button', { name: 'Liedjes', exact: true }).click()
  await page.getByTestId('song-upload').setInputFiles({ name: 'testlied.wav', mimeType: 'audio/wav', buffer: wav() })
  await page.getByLabel('Naam', { exact: true }).waitFor()
  await page.getByRole('button', { name: 'Routines', exact: true }).click()
  await page.getByRole('button', { name: 'Nieuwe routine' }).first().click()
  await page.getByLabel('Naam', { exact: true }).fill('Rooktest')
  await page.getByRole('button', { name: 'Aanmaken' }).click()
  for (const p of ['Front Double Biceps', 'Front Relaxed → Quarter Turn', 'Side Chest']) await page.getByRole('button', { name: `${p} toevoegen op afspeelpositie` }).click()
}
