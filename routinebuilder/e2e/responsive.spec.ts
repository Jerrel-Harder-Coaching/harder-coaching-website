import { expect, test } from '@playwright/test'
import { maakRoutine } from './helpers'

const formaten = { mobiel: { width: 390, height: 844 }, tablet: { width: 820, height: 1180 }, desktop: { width: 1440, height: 900 } }

for (const [naam, vp] of Object.entries(formaten)) {
  test(`geen horizontale overflow op ${naam}`, async ({ page }) => {
    await page.setViewportSize(vp)
    await maakRoutine(page)
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    await page.getByTestId('blok').first().click()
    expect(await overflow(), 'editor').toBeLessThanOrEqual(0)
    for (const tab of ['Routines', 'Poses', 'Liedjes', 'Oefenlog', 'Instellingen']) {
      await page.getByRole('button', { name: tab, exact: true }).click()
      await page.waitForTimeout(150)
      expect(await overflow(), tab).toBeLessThanOrEqual(0)
    }
  })
}
