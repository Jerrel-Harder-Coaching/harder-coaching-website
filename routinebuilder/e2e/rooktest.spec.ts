import { expect, test } from '@playwright/test'
import { wav } from './helpers'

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
  await expect(page.getByRole('dialog', { name: 'Nieuwe routine' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.getByRole('button', { name: 'Nieuwe routine' }).first().click()
  await page.getByLabel('Naam', { exact: true }).fill('Rooktest')
  await page.getByRole('button', { name: 'Aanmaken' }).click()
  await expect(page.getByLabel('Naam routine')).toHaveValue('Rooktest')

  // Poses op de tijdlijn
  await page.getByRole('button', { name: 'Front Double Biceps toevoegen op afspeelpositie' }).click()
  await page.getByRole('button', { name: 'Front Relaxed → Quarter Turn toevoegen op afspeelpositie' }).click()
  await page.getByRole('button', { name: 'Side Chest toevoegen op afspeelpositie' }).click()
  await expect(page.getByTestId('blok')).toHaveCount(3)
  await expect(page.getByText('totaal')).toBeVisible()

  // Uitvoeren en stoppen
  await page.getByRole('button', { name: 'Oefenen', exact: true }).click()
  await expect(page.getByText('Start over')).toBeVisible()
  await page.getByRole('button', { name: 'Stoppen (Esc)' }).click()
  await expect(page.getByRole('dialog', { name: 'Oefenlog' })).toBeVisible()
  await page.getByRole('radio', { name: 'Zit het' }).click()
  await page.getByLabel('Notitie').fill('Rooktest-run')
  await page.getByRole('button', { name: 'Opslaan' }).click()

  // Oefenlog
  await page.getByRole('button', { name: 'Oefenlog', exact: true }).click()
  await expect(page.getByText('Rooktest-run')).toBeVisible()

  expect(extern).toEqual([])
})
