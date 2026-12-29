import { expect, test, type Page } from '@playwright/test'

/**
 * Runs against real CMS content, so it checks structure and never specific texts.
 *
 * The status alone proves little: the homepage and news answer 200 with an error block
 * when the CMS is down. Call this after the content assertions, because the blocks
 * replace streamed content and only appear once it has settled.
 */
async function expectNoErrorBlock(page: Page) {
  await expect(page.locator('.error')).toHaveCount(0)
}

async function open(page: Page, path: string) {
  const response = await page.goto(path)
  expect(response?.status()).toBe(200)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
}

test('homepage shows the mission and news', async ({ page }) => {
  await open(page, '/')

  const main = page.getByRole('main')
  await expect(main.locator('[data-layout="mission"]').getByRole('heading')).toBeVisible()
  await expect(main.locator('article a[href^="/news/"]').first()).toBeVisible()
  await expectNoErrorBlock(page)
})

test('CMS page shows its content', async ({ page }) => {
  await open(page, '/orte/spielstaetten')

  await expect(page.getByRole('main').getByRole('article').first()).toContainText(/\S/)
  await expectNoErrorBlock(page)
})

test('news overview lists posts', async ({ page }) => {
  await open(page, '/news')

  const posts = page.getByRole('main').getByRole('article')
  await expect(posts.first()).toBeVisible()
  await expect(posts.first().getByRole('heading').getByRole('link')).toHaveAttribute(
    'href',
    /^\/news\/.+/,
  )
  await expectNoErrorBlock(page)
})

test('main navigation is visible and has links', async ({ page }) => {
  await open(page, '/')

  const navigation = page.getByRole('navigation', { name: 'Hauptnavigation' })
  await expect(navigation).toBeVisible()
  await expect(navigation.getByRole('link').first()).toBeVisible()
  await expect(navigation.locator('a[href="/news"]')).toBeVisible()
  await expectNoErrorBlock(page)
})
