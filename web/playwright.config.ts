import { defineConfig, devices } from '@playwright/test'

/** `smoke` runs against any running frontend; the default is `pnpm dev` or the `web` container. */
const smokeBaseUrl = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000'

/** `visual-*` always runs against the `web-test` container, which reads the CMS stub. */
const visualBaseUrl = 'http://localhost:3100'

export default defineConfig({
  testDir: './tests',
  // Playwright empties this folder and the report folder on each run, nothing else in
  // `.playwright-artifacts`. Screenshots in `.playwright-artifacts/manual` survive.
  outputDir: '.playwright-artifacts/results',
  snapshotPathTemplate: '{testDir}/__screenshots__/{arg}-{projectName}-{platform}{ext}',
  // One request at a time: all pages share the CMS limit of 60 API calls per minute.
  workers: 1,
  fullyParallel: false,
  retries: 0,
  // `next dev` compiles each route on its first request, which can take half a minute.
  timeout: 90_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { outputFolder: '.playwright-artifacts/report', open: 'never' }]],
  use: {
    locale: 'de-DE',
    timezoneId: 'Europe/Berlin',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'smoke',
      testDir: './tests/smoke',
      use: { ...devices['Desktop Chrome'], baseURL: smokeBaseUrl },
    },
    {
      name: 'visual-desktop',
      testDir: './tests/visual',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: visualBaseUrl,
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: 'visual-mobile',
      testDir: './tests/visual',
      use: {
        ...devices['Pixel 7'],
        baseURL: visualBaseUrl,
        viewport: { width: 390, height: 844 },
      },
    },
  ],
})
