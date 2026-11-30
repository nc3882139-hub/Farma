import { defineConfig } from '@playwright/test'
import { env } from 'node:process'

function requiredEnv(name: string) {
  const value = env[name]
  if (!value) throw new Error(`Staging Playwright tests require ${name}. No test cases were run.`)
  return value
}

const environment = requiredEnv('FARMA_E2E_ENVIRONMENT')
const stagingUrlValue = requiredEnv('FARMA_E2E_STAGING_URL')
const projectRef = requiredEnv('FARMA_E2E_STAGING_PROJECT_REF')
const anonKey = requiredEnv('FARMA_E2E_STAGING_ANON_KEY')
requiredEnv('FARMA_E2E_STAGING_EMAIL')
requiredEnv('FARMA_E2E_STAGING_PASSWORD')

if (environment !== 'staging') {
  throw new Error('FARMA_E2E_ENVIRONMENT must be set to staging.')
}

const stagingUrl = new URL(stagingUrlValue)
if (stagingUrl.protocol !== 'https:' || stagingUrl.hostname !== `${projectRef}.supabase.co`) {
  throw new Error('FARMA_E2E_STAGING_URL host must match FARMA_E2E_STAGING_PROJECT_REF.')
}

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/staging.pw.ts',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4174',
    browserName: 'chromium',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4174 --strictPort',
    url: 'http://127.0.0.1:4174',
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      VITE_SUPABASE_URL: stagingUrlValue,
      VITE_SUPABASE_ANON_KEY: anonKey,
    },
  },
})
