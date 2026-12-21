import { expect, test } from '@playwright/test'
import { maakRoutine } from './helpers'

test('bediening tijdens de aftelling en het oefenen', async ({ page }) => {
  await maakRoutine(page)
  await page.getByRole('button', { name: 'Oefenen', exact: true }).click()
  await expect(page.getByText('Start over')).toBeVisible()

  // pauzeren en weer doorgaan
  await page.getByRole('button', { name: 'Aftelling pauzeren' }).click()
  await expect(page.getByText('Aftelling gepauzeerd')).toBeVisible()
  await page.getByRole('button', { name: 'Doorgaan' }).click()

  // een ander blok kiezen om bij te beginnen
  await page.getByRole('button', { name: 'Start bij het volgende blok' }).click()
  await expect(page.getByText(/Start bij 0:04/)).toBeVisible()

  // meteen starten
  await page.getByRole('button', { name: 'Nu starten' }).click()
  await expect(page.getByText('Start over')).toBeHidden()
  await expect(page.getByRole('button', { name: 'Pauze' })).toBeVisible()
  await expect(page.locator('.u-pose')).toContainText(/Front Relaxed/i)

  // blok herhalen en opnieuw beginnen
  const loop = page.getByRole('button', { name: 'Loop dit blok' })
  await loop.click()
  await expect(page.getByRole('button', { name: /Loop aan/ })).toBeVisible()
  await page.getByRole('button', { name: 'Opnieuw' }).click()
  await expect(page.getByText('Start over')).toBeVisible()
  await page.getByRole('button', { name: 'Stoppen', exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'Oefenlog' })).toBeVisible()
})
