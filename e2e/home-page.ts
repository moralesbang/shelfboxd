import { expect } from '@playwright/test'
import type { Page } from '@playwright/test'

export async function openHomeOnceReactRuns(page: Page) {
  await page.goto('/game')
  await expect(page.getByRole('img', { name: 'Sample case' })).toBeVisible()
}
