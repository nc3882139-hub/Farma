# Supabase staging security tests

These tests must only target a disposable staging Supabase project. Do not use production users or production data.

## Staging setup

1. Verify the selected project is staging in the Supabase Dashboard. Confirm it contains no production data.
2. Apply migrations `001_initial.sql` through `004_storage_requires_active_profile.sql`.
3. Configure Auth to auto-confirm sign-ups in this staging project only. The integration suite creates two unique, temporary users.
4. Deploy `supabase/functions/delete-account`. Configure `SUPABASE_SERVICE_ROLE_KEY` only as an Edge Function secret in Supabase; it must not be copied into Vite variables, test environment variables, or source files.
5. Seed at least one staging-only row in each of `mandi_prices`, `weather_records`, `government_schemes`, `expert_profiles`, and `learning_resources`. The suite checks that public reads work and writes are denied; update/delete checks need an existing row.
6. Set only these variables for the test process:

```powershell
$Env:SUPABASE_TEST_ENVIRONMENT = 'staging'
$Env:SUPABASE_STAGING_PROJECT_REF = '<staging-project-ref>'
$Env:SUPABASE_STAGING_URL = 'https://<staging-project-ref>.supabase.co'
$Env:SUPABASE_STAGING_ANON_KEY = '<staging-anon-key>'
npm run test:supabase
```

The project-ref/host check is a guard against accidental target mismatch, not proof that a project is non-production. Verify the Dashboard environment before running. The test client never reads a service-role key.

## Supabase-backed Playwright test

The staging Playwright config runs the actual app against Supabase Auth and CRUD. Create a dedicated test user in the same disposable staging project, then set the variables below in the test process or CI secret store:

```powershell
$Env:FARMA_E2E_ENVIRONMENT = 'staging'
$Env:FARMA_E2E_STAGING_PROJECT_REF = '<staging-project-ref>'
$Env:FARMA_E2E_STAGING_URL = 'https://<staging-project-ref>.supabase.co'
$Env:FARMA_E2E_STAGING_ANON_KEY = '<staging-anon-key>'
$Env:FARMA_E2E_STAGING_EMAIL = '<dedicated-e2e-user-email>'
$Env:FARMA_E2E_STAGING_PASSWORD = '<dedicated-e2e-user-password>'
npm run test:e2e:staging
```

The config checks the explicit staging marker and matching URL/project ref before starting Vite. It passes only the public anon key to the frontend. The browser test exercises real login/logout, farm/crop/finance persistence, and device-local export/deletion; it verifies that clearing local data does not delete the remote farm record. Its `afterAll` hook removes only the farm, crops, and transactions created by the test through the signed-in user's RLS-scoped client. It does not delete the staging account. Never use production credentials or data.

## Coverage

`tests/supabase/tenant-isolation.integration.mjs` creates two random Auth users and records through the anon client. It tests:

- Cross-user SELECT, INSERT, UPDATE, and DELETE for profiles, farms, crops, activities, reminders, crop reports, transactions, chat messages, and consultation requests, in both directions.
- Child-row inserts that point to another user's farm or crop.
- Signed-out reads of private rows.
- Owner access and signed-out/cross-user denial for private crop-report objects, including download, upload, update, and removal attempts.
- Storage upload denial with a former user's access token after account deletion.
- Public reference-table reads and denial of authenticated inserts, updates, and deletes.
- Deletion through the authenticated `delete-account` Edge Function, including private storage removal, Auth deletion, and denial of stale access. Database cleanup relies on the migration's `ON DELETE CASCADE` foreign keys; the anon-key test client cannot independently inspect deleted rows after the user is removed.
- The staging Playwright suite tests those Auth and farm workflows through the actual UI. The regular `npm run test:e2e` suite is deliberately demo-only and is not evidence of Supabase Auth behavior.

The suite's test users, passwords, and object names are generated at runtime. Successful cleanup depends on the Edge Function being deployed and correctly configured. Review staging Auth users and Storage after an interrupted test.

## Account-deletion behavior and limits

The Edge Function authenticates the bearer token with Supabase Auth, derives the target user ID from that verified user (never from request JSON), removes only objects below that user's `crop-reports/<user-id>/` folder, deletes the Auth user, and checks the database cascade results. The service-role key is used only server-side.

The existing app privacy page still exports/deletes **device-local** data only and does not invoke remote account deletion. The new function is a backend endpoint for controlled use and staging verification; no account-deletion UI has been added in this test phase.

The function requires a recently authenticated access token (`auth_time` no older than five minutes), but does not implement a password/MFA challenge or a signed confirmation nonce. It removes and verifies private storage first, then deletes the Auth user as its final operation; a storage or Auth error returns the failing phase so the active account can retry after reauthentication. It performs no fallible verification after successful Auth deletion. Storage and Auth are still separate systems, so this is retryable staged cleanup, not an atomic transaction or a durable deletion job. Treat it as a staging implementation until failure/retry cases and user-facing remote-deletion confirmation are tested.

## Execution status

Staging credentials are unavailable in the current workspace. The integration suite is prepared but has not been run against Supabase. RLS, Storage, database cascades, and the Edge Function remain unverified until the staging test passes.
