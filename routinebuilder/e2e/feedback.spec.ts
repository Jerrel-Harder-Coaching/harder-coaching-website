import { expect, test } from '@playwright/test'
import { maakRoutine } from './helpers'

test('feedback noteren met F, ook tijdens het oefenen, en terugvinden', async ({ page }) => {
  await maakRoutine(page)

  // In de editor met de toets F
  await page.locator('body').click({ position: { x: 5, y: 5 } })
  await page.keyboard.press('f')
  await expect(page.getByRole('dialog', { name: 'Feedback' })).toBeVisible()
  await page.getByRole('button', { name: 'Kapot' }).click()
  await page.getByLabel('Wat valt je op?').fill('Knop X doet niets')
  await page.keyboard.press('Control+Enter')
  await expect(page.getByRole('dialog', { name: 'Feedback' })).toBeHidden()

  // Tijdens het oefenen via de knop; de muziek stopt niet
  await page.getByRole('button', { name: 'Oefenen', exact: true }).click()
  await page.getByRole('button', { name: 'Nu starten' }).click()
  await page.getByRole('button', { name: 'Feedback', exact: true }).click()
  await page.getByLabel('Wat valt je op?').fill('Loop-knop te klein')
  await page.getByRole('button', { name: 'Opslaan' }).click()
  await expect(page.getByRole('button', { name: 'Pauze' })).toBeVisible()
  await page.getByRole('button', { name: 'Stoppen (Esc)' }).click()
  await expect(page.getByRole('dialog', { name: 'Oefenlog' })).toBeVisible()
  await page.getByRole('radio', { name: 'Zit het' }).click()
  await page.getByRole('button', { name: 'Opslaan' }).click()

  // Beide notities staan in het bestand, met de context erbij
  await page.getByRole('button', { name: 'Feedback', exact: true }).first().click()
  await expect(page.getByText('Eerdere notities (2)')).toBeVisible()
  await page.getByText('Eerdere notities (2)').click()
  const bestand = page.locator('.feedback-eerder pre')
  await expect(bestand).toContainText('Knop X doet niets')
  await expect(bestand).toContainText('Kapot')
  await expect(bestand).toContainText('Loop-knop te klein')
  await expect(bestand).toContainText('Routine: Rooktest')
  await expect(bestand).toContainText('Scherm: Oefenen')
})
