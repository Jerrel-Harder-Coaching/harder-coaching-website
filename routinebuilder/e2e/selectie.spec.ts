import { expect, test } from '@playwright/test'
import { maakRoutine } from './helpers'

test('meerdere blokken selecteren, samen verplaatsen en ongedaan maken', async ({ page }) => {
  await maakRoutine(page)
  const blokken = page.getByTestId('blok')
  await expect(blokken).toHaveCount(3)

  // Shift + klik voegt toe
  await blokken.nth(0).click()
  await blokken.nth(1).click({ modifiers: ['Shift'] })
  await expect(page.getByText('2 blokken geselecteerd')).toBeVisible()
  await blokken.nth(1).click({ modifiers: ['Shift'] })
  await expect(page.getByText('2 blokken geselecteerd')).toBeHidden()

  // Kader slepen over de lege plek rechts van de blokken selecteert alles wat erdoor loopt
  const b0 = (await blokken.nth(0).boundingBox())!
  const b2 = (await blokken.nth(2).boundingBox())!
  await page.mouse.move(b2.x + b2.width + 120, b0.y + b0.height - 4)
  await page.mouse.down(); await page.mouse.move(b0.x + 4, b0.y + b0.height - 4, { steps: 8 }); await page.mouse.up()
  await expect(page.getByText('3 blokken geselecteerd')).toBeVisible()

  // Samen verplaatsen: blok 2 en 3 schuiven naar rechts, blok 1 blijft staan
  await page.keyboard.press('Escape')
  await blokken.nth(1).click(); await blokken.nth(2).click({ modifiers: ['Shift'] })
  const v0 = (await blokken.nth(0).boundingBox())!.x, v1 = (await blokken.nth(1).boundingBox())!.x, v2 = (await blokken.nth(2).boundingBox())!.x
  const g = (await blokken.nth(1).boundingBox())!
  await page.mouse.move(g.x + 40, g.y + 30); await page.mouse.down(); await page.mouse.move(g.x + 40 + 90, g.y + 30, { steps: 6 }); await page.mouse.up()
  const n0 = (await blokken.nth(0).boundingBox())!.x, n1 = (await blokken.nth(1).boundingBox())!.x, n2 = (await blokken.nth(2).boundingBox())!.x
  expect(n0).toBeCloseTo(v0, 0)
  expect(n1).toBeGreaterThan(v1 + 40)
  expect(n2 - n1).toBeCloseTo(v2 - v1, 0) // onderlinge afstand blijft gelijk

  // Alles selecteren, verwijderen, ongedaan maken, opnieuw doen
  await page.mouse.click(5, 5)
  await page.keyboard.press('Control+a')
  await expect(page.getByText('3 blokken geselecteerd')).toBeVisible()
  await page.keyboard.press('Delete')
  await expect(blokken).toHaveCount(0)
  await page.keyboard.press('Control+z')
  await expect(blokken).toHaveCount(3)
  await page.keyboard.press('Control+Shift+z')
  await expect(blokken).toHaveCount(0)
  await page.getByRole('button', { name: 'Ongedaan maken' }).click()
  await expect(blokken).toHaveCount(3)
})
