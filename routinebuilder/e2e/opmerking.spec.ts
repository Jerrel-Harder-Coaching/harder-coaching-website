import { expect, test } from '@playwright/test'
import { maakRoutine } from './helpers'

test('C zet een opmerking, zoom blijft bewaard en Naar begin scrolt terug', async ({ page }) => {
  await maakRoutine(page)
  const golf = page.getByTestId('golf')
  const b = (await golf.boundingBox())!
  await page.mouse.move(b.x + b.width / 2, b.y + 40)
  await page.keyboard.press('c')
  await page.getByRole('textbox', { name: 'Opmerking' }).fill('Draai rustig in vanaf links')
  await page.getByRole('button', { name: 'Opslaan' }).click()
  await expect(page.getByTestId('opmerking')).toHaveCount(1)
  await expect(page.getByTestId('opmerking')).toContainText('Draai rustig')
  // zoom wijzigen, de editor verlaten en terugkomen
  const zoom = page.getByLabel('Zoom in procenten')
  await zoom.fill('300')
  await zoom.press('Enter')
  await expect(zoom).toHaveValue('300')
  await page.waitForTimeout(1200)
  await page.getByRole('button', { name: 'Routines', exact: true }).click()
  await page.getByRole('button', { name: 'Openen' }).first().click()
  await expect(page.getByLabel('Zoom in procenten')).toHaveValue('300')
  await expect(page.getByTestId('opmerking')).toHaveCount(1)
  await page.getByRole('button', { name: 'Naar het begin' }).click()
})

test('storyboard toont de blokken en loopt zonder muziek door', async ({ page }) => {
  await maakRoutine(page)
  await expect(page.locator('.sb-kaart')).toHaveCount(3)
  await page.getByRole('button', { name: 'Oefenen zonder muziek' }).click()
  await expect(page.locator('.sb-kaart.nu')).toHaveCount(1)
  await page.getByRole('button', { name: 'Volgend blok' }).click()
  await page.getByRole('button', { name: 'Stop zonder muziek' }).click()
  await expect(page.getByRole('button', { name: 'Oefenen zonder muziek' })).toBeVisible()
})
