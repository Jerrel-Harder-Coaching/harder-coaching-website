import { expect, test } from '@playwright/test'
import { maakRoutine } from './helpers'

test('klikken op de tijdlijn springt alleen; speelt door als de muziek al liep; hoverlijn volgt de muis', async ({ page }) => {
  await maakRoutine(page)
  const golf = page.getByTestId('golf')

  // Gepauzeerd: klik zet de afspeelpositie, maar start niet.
  await golf.click({ position: { x: 300, y: 40 } })
  await expect(page.getByRole('button', { name: 'Afspelen' }).first()).toBeVisible()
  await expect(page.getByRole('button', { name: 'Pauze' })).toHaveCount(0)

  // Hoverlijn
  await golf.hover({ position: { x: 200, y: 40 } })
  await expect(page.locator('.tl-hover')).toBeVisible()
  await page.mouse.move(5, 5)
  await expect(page.locator('.tl-hover')).toBeHidden()

  // Spelend: klik laat de muziek doorlopen vanaf de nieuwe plek.
  await page.getByRole('button', { name: 'Afspelen' }).first().click()
  await expect(page.getByRole('button', { name: 'Pauze' })).toBeVisible()
  await golf.click({ position: { x: 500, y: 40 } })
  await expect(page.getByRole('button', { name: 'Pauze' })).toBeVisible()
})

test('M zet en wist een marker op de plek van de muis', async ({ page }) => {
  await maakRoutine(page)
  const golf = page.getByTestId('golf')
  await golf.hover({ position: { x: 300, y: 40 } })
  await page.keyboard.press('m')
  await expect(page.getByTestId('marker')).toHaveCount(1)
  await golf.hover({ position: { x: 600, y: 40 } })
  await page.keyboard.press('m')
  await expect(page.getByTestId('marker')).toHaveCount(2)
  await page.screenshot({ path: 'test-results/markers.png' })
  await golf.hover({ position: { x: 302, y: 40 } })
  await page.keyboard.press('m')
  await expect(page.getByTestId('marker')).toHaveCount(1)
  // Zonder muis op de tijdlijn gebeurt er niets
  await page.mouse.move(5, 5)
  await page.keyboard.press('m')
  await expect(page.getByTestId('marker')).toHaveCount(1)
})
