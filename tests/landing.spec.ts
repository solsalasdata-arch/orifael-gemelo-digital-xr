import { expect, test } from '@playwright/test'

for (const width of [375, 768, 1440]) {
  test(`keeps landing layout shifts below 0.1 at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 })
    let releaseFonts!: () => void
    const fontGate = new Promise<void>((resolve) => { releaseFonts = resolve })
    await page.route('https://fonts.gstatic.com/**', async (route) => {
      await fontGate
      await route.continue()
    })
    await page.addInitScript(() => {
      const result = { score: 0 }
      Object.assign(window, { landingLayoutShift: result })
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
          if (!entry.hadRecentInput) result.score += entry.value
        }
      }).observe({ type: 'layout-shift', buffered: true })
    })
    try {
      await page.goto('/', { waitUntil: 'domcontentloaded' })
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
    } finally {
      releaseFonts()
    }
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 0)))))
    const cls = await page.evaluate(() => (window as Window & { landingLayoutShift?: { score: number } }).landingLayoutShift?.score)
    expect(cls).toBeLessThan(0.1)
  })
}
