import { expect, test, type Page } from '@playwright/test'

async function signInAsDemo(page: Page, expectedRoute = '/dashboard', email = `farma-${Date.now()}@example.test`) {
  await page.goto('/login')
  await page.locator('#language').selectOption('en')
  await expect(page.getByText('Demo mode: data is saved only on this device')).toBeVisible()
  await page.getByLabel('Email', { exact: true }).fill(email)
  await page.getByLabel('Password', { exact: true }).fill('demo-only-password')
  await page.getByRole('button', { name: 'Login', exact: true }).click()
  await expect(page).toHaveURL(new RegExp(`${expectedRoute.replace('/', '\\/')}$`))
  return email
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

test('corrupt local crop analyses are reported and not overwritten', async ({ page }) => {
  await signInAsDemo(page)
  const profile = JSON.parse(await page.evaluate(() => localStorage.getItem('fc-profile') || 'null')) as { id: string }
  const key = `fc-crop-analyses:${profile.id}`
  await page.evaluate(storageKey => localStorage.setItem(storageKey, 'not-json'), key)
  await page.goto('/crop-doctor')
  await expect(page.getByRole('alert')).toContainText('Saved crop analyses could not be read.')
  await page.locator('#crop-photo').setInputFiles({
    name: 'leaf.png',
    mimeType: 'image/png',
    buffer: Buffer.from('not-a-real-image'),
  })
  await page.getByRole('button', { name: 'Analyze sample' }).click()
  await expect(page.getByRole('alert')).toContainText('Saved crop analyses could not be read.')
  await expect.poll(() => page.evaluate(storageKey => localStorage.getItem(storageKey), key)).toBe('not-json')
})

test('privacy controls export and delete only this demo profile data', async ({ page }) => {
  const email = await signInAsDemo(page)
  const farmName = `Local privacy ${Date.now()}`
  await page.goto('/farm')
  for (const [field, value] of [
    ['name', farmName],
    ['farmerName', 'Privacy QA'],
    ['state', 'West Bengal'],
    ['district', 'Nadia'],
    ['village', 'Local test'],
    ['area', '1'],
    ['soilType', 'Loam'],
    ['irrigationType', 'Canal'],
  ]) {
    await page.locator(`input[name="${field}"]`).fill(value)
  }
  await page.getByRole('button', { name: 'Save farm' }).click()
  await expect(page.getByRole('heading', { name: farmName })).toBeVisible()

  await page.goto('/privacy-controls')
  await expect(page.getByText(/does not delete your Supabase account or any server-side records/)).toBeVisible()

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export device data' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('farma-device-data-export.json')

  const deleteButton = page.getByRole('button', { name: 'Delete device data' })
  await expect(deleteButton).toBeDisabled()
  await page.getByRole('checkbox').check()
  await expect(deleteButton).toBeEnabled()
  await page.getByRole('button', { name: 'Delete device data' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('status')).toContainText('Device-local data deleted.')
  await signInAsDemo(page, '/dashboard', email)
  await page.goto('/farm')
  await expect(page.getByRole('heading', { name: farmName })).toHaveCount(0)
  await expect(page.getByText('No farms yet. Add your first farm above.')).toBeVisible()
})
