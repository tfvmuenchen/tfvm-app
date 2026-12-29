import { expect, test } from '@playwright/test'

/** Runs against the `web-test` container, so the texts come from `tests/fixtures/cms-stub.mjs`. */
test('homepage', async ({ page, baseURL }) => {
  const { host } = new URL(baseURL!)
  await page.route(
    (url) => url.protocol.startsWith('http') && url.host !== host,
    (route) => route.abort(),
  )

  const response = await page.goto('/')
  expect(response?.status()).toBe(200)

  // A changed or unreachable stub should fail here, not as an unexplained image difference.
  await expect(page.getByRole('heading', { name: 'Dies ist ein Testverein.' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Erster Testbeitrag' })).toBeVisible()
  await expect(page.locator('.error')).toHaveCount(0)

  for (const image of await page.locator('img:visible').all()) {
    await image.scrollIntoViewIfNeeded()
    await expect(image).toHaveJSProperty('complete', true)
    await expect(image).not.toHaveJSProperty('naturalWidth', 0)
  }

  // The map's tiles come from another host, so only its place in the layout is compared.
  const map = page.locator('.maplibregl-map')
  await expect(map).toBeVisible()

  // The server prints the current year. Without this the baselines expire every January.
  await page
    .locator('footer p')
    .filter({ hasText: '©' })
    .evaluate((node) => {
      node.textContent = node.textContent!.replace(/\d{4}/, '2026')
    })

  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(page).toHaveScreenshot('home.png', { fullPage: true, mask: [map] })
})
