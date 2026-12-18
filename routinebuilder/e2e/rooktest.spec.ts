import { expect, test } from '@playwright/test'

/** 20 seconden stilte-achtige sinus als wav, zodat er geen muziek met auteursrecht in de repo hoeft. */
function wav(seconden = 20, sr = 22050) {
  const n = seconden * sr, buf = Buffer.alloc(44 + n * 2)
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16)
  buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34)
  buf.write('data', 36); buf.writeUInt32LE(n * 2, 40)
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(8000 * Math.sin((2 * Math.PI * 220 * i) / sr)), 44 + i * 2)
  return buf
}

test('liedje, routine, poses, oefenen en oefenlog', async ({ page }) => {
  const extern: string[] = []
  page.on('request', (r) => { const u = new URL(r.url()); if (!['localhost', ''].includes(u.hostname) && u.protocol.startsWith('http')) extern.push(r.url()) })
  page.on('pageerror', (e) => { throw e })

  await page.goto('/?memory=1')
  await expect(page.getByRole('heading', { name: 'Routines' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Eerst een liedje' })).toBeVisible()

  // Liedje toevoegen
  await page.getByRole('button', { name: 'Liedjes', exact: true }).click()
  await page.getByTestId('song-upload').setInputFiles({ name: 'testlied.wav', mimeType: 'audio/wav', buffer: wav() })
  await expect(page.getByLabel('Naam', { exact: true })).toHaveValue('testlied')
  await page.getByLabel('Begin (m:ss)').fill('0:02'); await page.getByLabel('Begin (m:ss)').blur()
  await page.getByLabel('Fade-in (s)').fill('1')

  // Routine maken
  await page.getByRole('button', { name: 'Routines', exact: true }).click()
  await page.getByRole('button', { name: 'Nieuwe routine' }).first().click()
  await page.getByLabel('Naam', { exact: true }).fill('Rooktest')
  await page.getByRole('button', { name: 'Aanmaken' }).click()
  await expect(page.getByLabel('Naam routine')).toHaveValue('Rooktest')

  // Poses op de tijdlijn
  await page.getByRole('button', { name: 'Front Double Biceps toevoegen op afspeelpositie' }).click()
  await page.getByRole('button', { name: 'Kwartslag draai toevoegen op afspeelpositie' }).click()
  await page.getByRole('button', { name: 'Side Chest toevoegen op afspeelpositie' }).click()
  await expect(page.getByTestId('blok')).toHaveCount(3)
  await expect(page.getByText('totaal')).toBeVisible()

  // Uitvoeren en stoppen
  await page.getByRole('button', { name: 'Oefenen' }).click()
  await expect(page.getByText('Start over')).toBeVisible()
  await page.getByRole('button', { name: /Stoppen/ }).click()
  await expect(page.getByRole('dialog', { name: 'Oefenlog' })).toBeVisible()
  await page.getByRole('radio', { name: 'Zit het' }).click()
  await page.getByLabel('Notitie').fill('Rooktest-run')
  await page.getByRole('button', { name: 'Opslaan' }).click()

  // Oefenlog
  await page.getByRole('button', { name: 'Oefenlog', exact: true }).click()
  await expect(page.getByText('Rooktest-run')).toBeVisible()

  expect(extern).toEqual([])
})
