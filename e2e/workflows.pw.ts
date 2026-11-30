import { expect, test, type Page } from '@playwright/test'

async function signInAsDemo(page: Page, expectedRoute = '/dashboard') {
  await page.goto('/login')
  await page.locator('#language').selectOption('en')
  await expect(page.getByText('Demo mode: data is saved only on this device')).toBeVisible()
  await page.getByLabel('Email', { exact: true }).fill(`farma-${Date.now()}@example.test`)
  await page.getByLabel('Password', { exact: true }).fill('demo-only-password')
  await page.getByRole('button', { name: 'Login', exact: true }).click()
  await expect(page).toHaveURL(new RegExp(`${expectedRoute.replace('/', '\\/')}$`))
}

test('demo authentication protects farm routes and logout clears the session', async ({ page }) => {
  await page.goto('/farm')
  await expect(page).toHaveURL(/\/login$/)
  await signInAsDemo(page, '/farm')
  await expect(page.getByRole('button', { name: 'Log out', exact: true })).toBeVisible()

  await page.getByRole('button', { name: 'Log out', exact: true }).click()
  await expect(page).toHaveURL('/')
  await page.goto('/farm')
  await expect(page).toHaveURL(/\/login$/)
})

test('farm, crop and finance records persist through the core workflow', async ({ page }) => {
  await signInAsDemo(page)
  const farmName = `QA Farm ${Date.now()}`

  await page.goto('/farm')
  for (const [field, value] of [
    ['name', farmName],
    ['farmerName', 'QA Farmer'],
    ['state', 'West Bengal'],
    ['district', 'Nadia'],
    ['village', 'Test village'],
    ['area', '2'],
    ['soilType', 'Loam'],
    ['irrigationType', 'Canal'],
  ]) {
    await page.locator(`input[name="${field}"]`).fill(value)
  }
  await page.getByRole('button', { name: 'Save farm' }).click()
  await expect(page.getByRole('heading', { name: farmName })).toBeVisible()

  await page.goto('/crop-journey')
  await page.getByRole('button', { name: 'Add crop' }).click()
  await expect(page.getByRole('heading', { name: 'Paddy — Aman' })).toBeVisible()

  await page.goto('/finance')
  await page.locator('select[name="farmId"]').selectOption({ label: farmName })
  await page.locator('input[name="amount"]').fill('125')
  await page.getByRole('button', { name: 'Save transaction' }).click()
  await expect(page.getByRole('row').filter({ hasText: 'seeds' })).toContainText('₹125')

  await page.reload()
  await expect(page.getByRole('row').filter({ hasText: 'seeds' })).toContainText('₹125')
})

test('privacy controls export and delete only this demo profile data', async ({ page }) => {
  await signInAsDemo(page)
  await page.goto('/privacy-controls')
  await expect(page.getByText(/do not export or erase records from a configured Supabase project/)).toBeVisible()

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export device data' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('farma-device-data-export.json')

  page.once('dialog', dialog => dialog.accept())
  await page.getByRole('button', { name: 'Delete device data' }).click()
  await expect(page).toHaveURL('/')
  await page.goto('/farm')
  await expect(page).toHaveURL(/\/login$/)
})
