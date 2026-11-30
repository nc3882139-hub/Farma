import { createClient } from '@supabase/supabase-js'
import { env } from 'node:process'
import { expect, test, type Page } from '@playwright/test'

const supabaseUrl = env.FARMA_E2E_STAGING_URL!
const anonKey = env.FARMA_E2E_STAGING_ANON_KEY!
const email = env.FARMA_E2E_STAGING_EMAIL!
const password = env.FARMA_E2E_STAGING_PASSWORD!
let farmName = ''

async function signIn(page: Page) {
  await page.goto('/login')
  await page.locator('#language').selectOption('en')
  await page.getByLabel('Email', { exact: true }).fill(email)
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Login', exact: true }).click()
  await expect(page).toHaveURL(/\/dashboard$/)
}

test.afterAll(async () => {
  const cleanupErrors: Error[] = []
  const cleanupClient = createClient(supabaseUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  try {
    const { error: signInError } = await cleanupClient.auth.signInWithPassword({ email, password })
    if (signInError) throw new Error('Could not authenticate the staging account to clean up E2E records.')
    const { data: { user }, error: userError } = await cleanupClient.auth.getUser()
    if (userError || !user) throw new Error('Could not verify the staging account to clean up E2E records.')

    if (farmName) {
      const { data: farms, error: farmError } = await cleanupClient.from('farms')
        .select('id')
        .eq('user_id', user.id)
        .eq('name', farmName)
      if (farmError) throw new Error('Could not locate the staging farm created by the E2E test.')

      for (const farm of farms ?? []) {
        const cleanup = async (label: string, operation: () => PromiseLike<{ error: { message: string } | null }>) => {
          try {
            const { error } = await operation()
            if (error) throw error
          } catch (cause) {
            cleanupErrors.push(new Error(`Could not clean up staging E2E ${label}.`, { cause }))
          }
        }

        await cleanup('transactions', () => cleanupClient.from('farm_transactions')
          .delete()
          .eq('user_id', user.id)
          .eq('farm_id', farm.id))
        await cleanup('crops', () => cleanupClient.from('crops')
          .delete()
          .eq('user_id', user.id)
          .eq('farm_id', farm.id))
        await cleanup('farm', () => cleanupClient.from('farms')
          .delete()
          .eq('user_id', user.id)
          .eq('id', farm.id))
      }
    }
  } catch (cause) {
    cleanupErrors.push(new Error('Could not complete staging E2E cleanup.', { cause }))
  } finally {
    try {
      const { error } = await cleanupClient.auth.signOut()
      if (error) throw error
    } catch (cause) {
      cleanupErrors.push(new Error('Could not sign out the staging cleanup client.', { cause }))
    }
  }

  if (cleanupErrors.length) {
    throw new AggregateError(cleanupErrors, 'Staging E2E cleanup was incomplete; inspect only the test-created records.')
  }
})

test('real Supabase login/logout, privacy controls, and farm workflows', async ({ page }) => {
  await signIn(page)
  await expect(page.getByRole('button', { name: 'Log out', exact: true })).toBeVisible()

  farmName = `FARMA Playwright ${Date.now()}`
  await page.goto('/farm')
  for (const [field, value] of [
    ['name', farmName],
    ['farmerName', 'Staging E2E Farmer'],
    ['state', 'West Bengal'],
    ['district', 'Nadia'],
    ['village', 'Disposable E2E'],
    ['area', '1'],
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

  await page.goto('/privacy-controls')
  await expect(page.getByText(/do not export or erase records from a configured Supabase project/)).toBeVisible()
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export device data' }).click()
  expect((await downloadPromise).suggestedFilename()).toBe('farma-device-data-export.json')

  const deleteButton = page.getByRole('button', { name: 'Delete device data' })
  await expect(deleteButton).toBeDisabled()
  await page.getByRole('checkbox').check()
  await expect(deleteButton).toBeEnabled()
  await page.getByRole('button', { name: 'Delete device data' }).click()
  await expect(page).toHaveURL('/')

  await signIn(page)
  await page.goto('/farm')
  await expect(page.getByRole('heading', { name: farmName })).toBeVisible()
  await page.getByRole('button', { name: 'Log out', exact: true }).click()
  await expect(page).toHaveURL('/')
  await page.goto('/farm')
  await expect(page).toHaveURL(/\/login$/)
})
