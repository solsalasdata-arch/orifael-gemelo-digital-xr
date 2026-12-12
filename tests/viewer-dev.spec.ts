import { expect, test } from '@playwright/test'

test('walks with the keyboard after capturing the mouse in Vite dev', async ({ page }) => {
  test.setTimeout(300_000)
  await page.setViewportSize({ width: 640, height: 400 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('http://127.0.0.1:4174/?view=3d&lite&tour=acceso')
  const look = page.getByRole('button', { name: /Mirar con mouse/ })
  await expect(look).toBeVisible({ timeout: 100_000 })
  await look.press('Enter')
  await expect.poll(() => page.evaluate(() => document.pointerLockElement?.tagName), { timeout: 45_000 }).toBe('CANVAS')
  await expect(page.getByText('ESC para liberar el mouse')).toBeVisible({ timeout: 30_000 })

  const playerZ = () => page.evaluate(() => {
    const { orifaelStore } = window as unknown as { orifaelStore: typeof import('../src/store').useStore }
    return orifaelStore.getState().player.z
  })
  await expect.poll(playerZ, { timeout: 45_000 }).toBeCloseTo(23.2, 1)
  await page.keyboard.down('w')
  try {
    await expect.poll(playerZ, { timeout: 45_000 }).toBeLessThan(23.1)
  } finally {
    await page.keyboard.up('w')
  }

  await page.evaluate(() => document.exitPointerLock())
  await expect(look).toBeVisible({ timeout: 30_000 })
})
