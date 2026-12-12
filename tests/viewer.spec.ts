import { expect, test } from '@playwright/test'

test('exposes the presentation as one main landmark', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 850 })
  await page.goto('/')
  await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByRole('button', { name: /Abrir Gemelo 3D/ })).toBeInViewport({ ratio: 1 })
})

test('follows the client tour, inspection controls and WebXR fallback', async ({ page }) => {
  test.setTimeout(480_000)
  await page.setViewportSize({ width: 640, height: 400 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'xr', {
      value: Object.assign(new EventTarget(), { isSessionSupported: async () => false }),
      configurable: true,
    })
  })
  await page.goto('/?lite')
  const enter = page.getByRole('button', { name: 'Hacer visita guiada' })
  await enter.press('Enter')
  const tour = page.getByRole('complementary', { name: 'Visita guiada' })
  await expect(tour.getByRole('heading', { name: 'Acceso logístico' })).toBeVisible({ timeout: 120_000 })
  await tour.getByRole('button', { name: 'Siguiente' }).press('Enter')
  await expect(tour.getByRole('heading', { name: 'Pasillo de stock' })).toBeVisible()
  const photo = tour.getByRole('button', { name: 'Foto del lugar' })
  await photo.focus()
  await page.keyboard.press('Space')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(photo).toBeFocused()
  await page.getByRole('button', { name: /Panel de control/ }).press('Enter')
  const cad = page.getByRole('button', { name: /^Etiquetas CAD\b/ })
  await expect(cad).toHaveAttribute('aria-pressed', 'false')
  await cad.press('Enter')
  await expect(cad).toHaveAttribute('aria-pressed', 'true')
  await cad.press('Enter')
  await expect(cad).toHaveAttribute('aria-pressed', 'false')
  const orbit = page.getByRole('button', { name: /Vista Orbital.*Maqueta aérea/ })
  const walk = page.getByRole('button', { name: /Recorrido Peatonal/ })
  await expect(walk).toHaveAttribute('aria-pressed', 'true')
  await orbit.press('Enter')
  await expect(orbit).toHaveAttribute('aria-pressed', 'true', { timeout: 30_000 })
  const xray = page.getByRole('button', { name: /Vista Estructural \/ Rayos X/ })
  await xray.press('Enter')
  await expect(xray).toHaveAttribute('aria-pressed', 'true', { timeout: 30_000 })
  const vr = page.getByRole('button', { name: /Enter VR.*Usar en Meta Quest Browser/ })
  const notices = await page.evaluateHandle(() => {
    const notices: string[] = []
    new MutationObserver((records) => {
      for (const record of records) {
        if (!(record.target instanceof Element) || !record.target.closest('[role="status"]')) continue
        for (const node of record.addedNodes) notices.push(node.textContent ?? '')
      }
    }).observe(document.body, { childList: true, subtree: true })
    return notices
  })
  await vr.press('Enter')
  await expect.poll(() => notices.jsonValue(), { timeout: 30_000 }).toContain(
    'WebXR no disponible en este navegador. Abrí este link en Meta Quest Browser.',
  )
  await page.getByRole('button', { name: /Volver.*Presentación/i }).press('Enter')
  await expect(enter).toBeFocused()
  await expect(page).not.toHaveURL(/view=3d|tour=/)
})

test('opens the deep link and returns to the presentation', async ({ page }) => {
  test.setTimeout(90_000)
  await page.setViewportSize({ width: 960, height: 540 })
  await page.goto('/?view=3d&lite')
  await expect(page.getByRole('button', { name: 'Iniciar recorrido' })).toBeVisible({ timeout: 75_000 })
  const metrics = await page.evaluate(() => ({
    firstFrameMs: Math.round(performance.getEntriesByName('orifael:viewer-to-scene', 'measure')[0].duration),
    sameOriginResourceBytes: performance.getEntriesByType('resource').reduce((sum, entry) => {
      const resource = entry as PerformanceResourceTiming
      return sum + (resource.name.startsWith(location.origin + '/') ? resource.transferSize : 0)
    }, 0),
  }))
  console.log('Viewer baseline:', metrics)
  await expect(page.getByText(`Primer cuadro 3D · ${metrics.firstFrameMs} ms`)).toBeAttached()
  await page.getByRole('button', { name: /Volver.*Presentación/i }).press('Enter')
  await expect(page.getByRole('heading', { name: /Del Espacio Físico/ })).toBeVisible()
  await expect(page).not.toHaveURL(/view=3d/)
})

test('falls back to survey media without WebGL and restores focus on close', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type: string, ...args: unknown[]) {
      return type.startsWith('webgl') ? null : Reflect.apply(getContext, this, [type, ...args])
    } as typeof getContext
  })
  await page.setViewportSize({ width: 320, height: 650 })
  await page.goto('/?view=3d')
  await expect(page.getByRole('alert')).toHaveText('No se pudo iniciar el visor 3D en modo liviano.')
  const open = page.getByRole('button', { name: 'Ver fotos y video sin 3D' })
  await open.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Cerrar visor' })).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(dialog.getByRole('button', { name: 'Calle Gdor. Tello' })).toHaveAttribute('aria-current', 'true')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(open).toBeFocused()
  await page.getByRole('button', { name: 'Volver a presentación' }).click()
  await expect(page.getByRole('heading', { name: /Del Espacio Físico/ })).toBeVisible()
})

test('compares images by keyboard with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const slider = page.getByRole('slider')
  await slider.focus()
  await slider.press('End')
  await expect(slider).toHaveAttribute('aria-valuetext', '100 % de la foto real visible')
  await expect(page.getByText('Foto real: 100 %')).toBeVisible()
  await slider.press('Home')
  await expect(slider).toHaveAttribute('aria-valuenow', '0')
  await expect(page.getByRole('heading', { name: /Del Espacio Físico/ })).toHaveCSS('transform', 'none')
})

test('keeps both depth measurements inside their KPI at 1280 px', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const kpi = page.getByText('profundidades aproximadas según el modelo').locator('..')
  const value = kpi.locator('div').first()
  await expect(value).toHaveText('23,9 m + 6,1 m')
  await page.evaluate(() => document.fonts.ready)
  expect(await value.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
})

test('walks with the keyboard after capturing the mouse', async ({ page }) => {
  test.setTimeout(300_000)
  await page.setViewportSize({ width: 640, height: 400 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?view=3d&lite&tour=acceso')
  const look = page.getByRole('button', { name: /Mirar con mouse/ })
  await expect(look).toBeVisible({ timeout: 100_000 })
  await look.press('Enter')
  await expect(page.getByText('ESC para liberar el mouse')).toBeVisible()
  const forward = () => page.evaluate(() => {
    const { orifaelStore } = window as unknown as { orifaelStore: typeof import('../src/store').useStore }
    return orifaelStore.getState().player.z
  })
  await expect.poll(forward, { timeout: 45_000 }).toBeCloseTo(23.2, 1)
  await page.keyboard.down('w')
  try {
    await expect.poll(forward, { timeout: 45_000 }).toBeLessThan(23.1)
  } finally {
    await page.keyboard.up('w')
  }
  const start = await forward()
  await page.keyboard.down('ArrowDown')
  try {
    await expect.poll(forward, { timeout: 45_000 }).toBeGreaterThan(start + 0.1)
  } finally {
    await page.keyboard.up('ArrowDown')
  }
  const photo = page.getByRole('button', { name: 'Foto del lugar' })
  await photo.focus()
  await expect(page.getByText('ESC para liberar el mouse')).toBeVisible()
  await page.keyboard.press('Space')
  await expect(page.getByRole('dialog')).toBeVisible()
})

test('opens a shared tour stop and provides quick navigation on narrow screens', async ({ page }) => {
  test.setTimeout(480_000)
  await page.setViewportSize({ width: 390, height: 700 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?view=3d&lite&tour=stock')
  const tour = page.getByRole('complementary', { name: 'Visita guiada' })
  await expect(tour.getByRole('heading', { name: 'Pasillo de stock' })).toBeVisible({ timeout: 75_000 })
  await tour.getByRole('button', { name: 'Siguiente' }).press('Enter')
  await expect(tour.getByRole('heading', { name: 'Estructura de cubierta' })).toBeVisible()
  await tour.getByRole('button', { name: 'Compartir parada' }).press('Enter')
  await expect(tour.getByRole('textbox', { name: 'Enlace a esta parada' })).toHaveValue(/view=3d.*tour=cubierta/)
  for (const [width, height] of [[390, 844], [844, 390], [667, 375], [568, 320]]) {
    await page.setViewportSize({ width, height })
    const blocked = await page.evaluate((showMap) => {
      const buttons = [...document.querySelectorAll('button')]
      const hits = (element: Element | null | undefined, x: number, y: number) => {
        if (!element) return false
        const rect = element.getBoundingClientRect()
        return element.contains(document.elementFromPoint(rect.x + rect.width * x, rect.y + rect.height * y))
      }
      const map = document.querySelector('svg[aria-label="Planta interactiva de la nave"]')
      const card = document.querySelector('aside[aria-label="Visita guiada"]')
      return [
        ...['▲', 'SUBIR'].filter((name) => !hits(buttons.find((button) => button.textContent === name), 0.5, 0.5)),
        ...(showMap ? (!hits(map, 0.25, 0.75) ? ['Planta interactiva de la nave'] : []) : (map?.getClientRects().length ? ['unexpected visible floor plan'] : [])),
        ...((card?.clientHeight ?? 0) < 100 ? ['tour card clipped'] : []),
      ]
    }, width !== 568)
    expect(blocked, `controls blocked at ${width}×${height}`).toEqual([])
  }
  await page.setViewportSize({ width: 844, height: 200 })
  expect(await tour.evaluate((card) => card.getBoundingClientRect().top)).toBeGreaterThanOrEqual(0)
  expect(await tour.evaluate((card) => card.scrollHeight)).toBeGreaterThan(await tour.evaluate((card) => card.clientHeight))
  await tour.evaluate((card) => { card.scrollTop = card.scrollHeight })
  expect(await tour.evaluate((card) => card.scrollTop)).toBeGreaterThan(0)
  await tour.evaluate((card) => { card.scrollTop = 0 })
  await page.setViewportSize({ width: 390, height: 700 })
  await tour.getByRole('button', { name: 'Foto del lugar' }).press('Enter')
  const gallery = page.getByRole('dialog')
  await expect(gallery.getByRole('button', { name: 'Losa y columnas', exact: true })).toHaveAttribute('aria-current', 'true')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: /Volver/i }).press('Enter')
  await expect(page).not.toHaveURL(/tour=/)
  await page.getByRole('button', { name: 'Iniciar Recorrido Virtual 3D' }).press('Enter')
  const views = page.getByRole('combobox', { name: 'Cambiar vista 3D' })
  await expect(views).toBeVisible({ timeout: 90_000 })
  await expect(views.getByRole('option', { name: 'Vista orbital' })).toBeAttached()
})
