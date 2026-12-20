import { expect, test } from '@playwright/test'

test('shows the sample case in 3D', async ({ page }) => {
  const errors: Array<string> = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  // The scene asks for the images of the case only once WebGL works.
  const images = ['front', 'spine', 'back'].map((side) =>
    page.waitForResponse((response) => response.url().endsWith(`/${side}.jpg`)),
  )

  await page.goto('/')

  for (const image of await Promise.all(images)) expect(image.ok()).toBe(true)
  await expect(page.locator('canvas')).toBeVisible()
  await expect(page.getByRole('searchbox')).toBeVisible()
  expect(errors).toEqual([])
})

test('says so when the search fails', async ({ page }) => {
  await page.route('**/_serverFn/**', (route) => route.abort())
  await page.goto('/')
  // The box ignores what is typed before React takes over the page.
  await expect(page.locator('canvas')).toBeVisible()

  await page.getByRole('searchbox').fill('bloodborne')

  // Drawing the scene without a graphics card slows the whole page on GitHub.
  await expect(page.getByText('The search failed')).toBeVisible({
    timeout: 15_000,
  })
})
