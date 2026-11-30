# Supabase staging security tests

These tests must only target a disposable staging Supabase project. Do not use production users or production data.

## Staging setup

1. Verify the selected project is staging in the Supabase Dashboard. Confirm it contains no production data.
2. Apply migrations `001_initial.sql` through `005_lock_storage_during_account_deletion.sql` in order. Migration 005 adds a profile deletion marker and splits Storage read/write policies; reads do not take a row lock, while writes take a profile row lock to coordinate with deletion.
3. Configure Auth to auto-confirm sign-ups in this staging project only. The integration suite creates two unique, temporary users.
4. Deploy `supabase/functions/delete-account`. Configure `SUPABASE_SERVICE_ROLE_KEY` only as an Edge Function secret in Supabase; it must not be copied into Vite variables, test environment variables, or source files.
5. Seed one dedicated row in each of `mandi_prices`, `weather_records`, `government_schemes`, `expert_profiles`, and `learning_resources` with `source = 'farma-staging-security-test'` and `is_demo = true`. The tests only select these marked rows for update/delete checks; they never choose an arbitrary public row.

Run this seed SQL only in the verified staging SQL editor:

```sql
insert into public.mandi_prices (source, data_date, status, is_demo, crop)
select 'farma-staging-security-test', current_date, 'demo', true, 'staging fixture'
where not exists (select 1 from public.mandi_prices where source = 'farma-staging-security-test' and is_demo = true);
insert into public.weather_records (source, data_date, status, is_demo, payload)
select 'farma-staging-security-test', current_date, 'demo', true, '{"fixture":true}'::jsonb
where not exists (select 1 from public.weather_records where source = 'farma-staging-security-test' and is_demo = true);
insert into public.government_schemes (source, data_date, status, is_demo, name)
select 'farma-staging-security-test', current_date, 'demo', true, 'FARMA staging fixture'
where not exists (select 1 from public.government_schemes where source = 'farma-staging-security-test' and is_demo = true);
insert into public.expert_profiles (source, data_date, status, is_demo, name)
select 'farma-staging-security-test', current_date, 'demo', true, 'FARMA staging fixture'
where not exists (select 1 from public.expert_profiles where source = 'farma-staging-security-test' and is_demo = true);
insert into public.learning_resources (source, data_date, status, is_demo, title)
select 'farma-staging-security-test', current_date, 'demo', true, 'FARMA staging fixture'
where not exists (select 1 from public.learning_resources where source = 'farma-staging-security-test' and is_demo = true);
```

Save IDs and original values. After all runs, verify the Dashboard still shows this disposable staging project, inspect matching rows, then remove only tagged fixtures:

```sql
delete from public.mandi_prices where source = 'farma-staging-security-test' and is_demo = true;
delete from public.weather_records where source = 'farma-staging-security-test' and is_demo = true;
delete from public.government_schemes where source = 'farma-staging-security-test' and is_demo = true;
delete from public.expert_profiles where source = 'farma-staging-security-test' and is_demo = true;
delete from public.learning_resources where source = 'farma-staging-security-test' and is_demo = true;
```

6. Set these variables for the integration test process. The independently maintained `FARMA_STAGING_PROJECT_REF_ALLOWLIST` must match the staging ref after you have checked the Dashboard:

```powershell
$Env:SUPABASE_TEST_ENVIRONMENT = 'staging'
$Env:SUPABASE_STAGING_PROJECT_REF = '<staging-project-ref>'
$Env:SUPABASE_STAGING_URL = 'https://<staging-project-ref>.supabase.co'
$Env:SUPABASE_STAGING_ANON_KEY = '<staging-anon-key>'
$Env:FARMA_STAGING_PROJECT_REF_ALLOWLIST = '<staging-project-ref>'
npm run test:supabase
```

The project-ref/host and explicit allowlist checks are defense-in-depth against accidental target mismatch, not proof that a project is non-production. Keep the approved ref separate from copied credentials and verify the Dashboard environment before running. The test client never reads a service-role key.

## Supabase-backed Playwright test

The staging Playwright config runs the actual app against Supabase Auth and CRUD. Create a dedicated test user in the same disposable staging project, then set the variables below in the test process or CI secret store:

```powershell
$Env:FARMA_E2E_ENVIRONMENT = 'staging'
$Env:FARMA_E2E_STAGING_PROJECT_REF = '<staging-project-ref>'
$Env:FARMA_E2E_STAGING_URL = 'https://<staging-project-ref>.supabase.co'
$Env:FARMA_E2E_STAGING_ANON_KEY = '<staging-anon-key>'
$Env:FARMA_E2E_STAGING_EMAIL = '<dedicated-e2e-user-email>'
$Env:FARMA_E2E_STAGING_PASSWORD = '<dedicated-e2e-user-password>'
$Env:FARMA_STAGING_PROJECT_REF_ALLOWLIST = '<staging-project-ref>'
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
- Storage owner update/remove, plus a bounded race of concurrent uploads against account deletion.
- Public reference-table reads and denial of authenticated inserts, updates, and deletes.
- Deletion through the authenticated `delete-account` Edge Function, including private storage removal, Auth deletion, stale-token PostgREST reads/inserts, and stale-token Storage writes. Database rows for a deleted user must be absent via stale-token reads; `ON DELETE CASCADE` definitions are also present in migration 001.
- Local unit tests in `supabase/functions/delete-account/deleteAccountWorkflow.test.ts` cover storage-lock ordering, partial storage cleanup/retry, Auth deletion failure/retry, and refusing to clean storage when the access lock fails. These use mock adapters and do not verify deployed Supabase behavior.
- The staging Playwright suite tests those Auth and farm workflows through the actual UI. The regular `npm run test:e2e` suite is deliberately demo-only and is not evidence of Supabase Auth behavior.

The suite's test users, passwords, and object names are generated at runtime. Successful cleanup depends on the Edge Function being deployed and correctly configured. The public-reference write-denial tests require dedicated marker rows; if a policy unexpectedly permits a mutation, the suite fails and those rows may need to be restored from their recorded original values. Review staging Auth users, Storage, and marker rows after an interrupted or failed test.

## Account-deletion behavior and limits

The Edge Function authenticates the bearer token with Supabase Auth, derives the target user ID from that verified user (never from request JSON), removes and verifies objects below that user's `crop-reports/<user-id>/` folder, then deletes the Auth user as its final operation. It does not verify database cascades after Auth deletion; database cleanup relies on the migration foreign keys and remains unverified until tested in staging. The service-role key is used only server-side.

The existing app privacy page still exports/deletes **device-local** data only and does not invoke remote account deletion. The new function is a backend endpoint for controlled use and staging verification; no account-deletion UI has been added in this test phase.

The function requires a recently authenticated access token (`auth_time` no older than five minutes), but does not implement a password/MFA challenge or a signed confirmation nonce. Migration 005 marks the profile before cleanup; Storage writes are denied after the marker is set, and row locks coordinate in-flight writes with deletion. It removes and verifies private storage first, then deletes the Auth user as its final operation; a storage or Auth error returns the failing phase so the active account can retry after reauthentication. It performs no fallible verification after successful Auth deletion. Storage and Auth are still separate systems, so this is retryable staged cleanup, not an atomic transaction or a durable deletion job. Treat it as unverified until deployed and tested in staging.

## Execution status

No staging URLs, anonymous keys, project refs, allowlist refs, or dedicated staging Playwright credentials are configured in the current workspace. Neither staging suite has been run against Supabase. The new migration has not been applied to any Supabase project; review and apply it only in a verified disposable staging project. RLS, Storage locking, cascades, and deployed Edge Function behavior remain unverified.

## Safe setup, execution, and cleanup

1. In Supabase, create or select a disposable staging project, confirm its project ref in the Dashboard, and verify it contains no production data. Do not copy a production ref or credentials.
2. Apply migrations 001–005 in order in that staging project's SQL editor or using the project's approved migration workflow. Deploy `supabase/functions/delete-account` to that same project and set the service-role key only in its Edge Function secrets.
3. Configure Auth auto-confirm only for this disposable project. Create one separate, disposable user for Playwright. Confirm bucket `crop-reports` is private.
4. Seed only the dedicated public-reference marker rows described above. Keep a copy of their original values so they can be restored.
5. In a fresh PowerShell process, set the integration variables shown above and run `npm run test:supabase`. Then set the `FARMA_E2E_*` variables and run `npm run test:e2e:staging`. Set the project-ref allowlist again in that process. The integration suite creates and deletes temporary users; the Playwright suite deletes only its test-created farm, crop, and transaction rows and leaves its dedicated user intact.
6. Expected result: all RLS cross-user operations are denied; owner operations succeed; signed-out/private and cross-user Storage access is denied; owner Storage update/removal works; post-deletion stale JWT reads return no private rows (or 401), stale inserts and Storage writes are rejected, and the delete-account response reports success. Browser Auth and farm/finance workflows persist against this staging project; clearing local data must not remove remote records.
7. If a suite fails or is interrupted, stop rerunning it until you inspect staging Auth users, the test user's farms/crops/transactions, `crop-reports` objects, and marker rows. Find interrupted integration accounts by the generated `farma-staging-a-...` / `farma-staging-b-...` email prefixes or the exact user ID printed in a cleanup error. For each confirmed test user, inspect and remove only objects under that user's exact `crop-reports/<user-id>/` folder, then remove only database rows with that exact `user_id` (Auth deletion cascades the remaining foreign-key rows). For Playwright, inspect only the dedicated E2E user's farm named `FARMA Playwright <timestamp>` and its dependent crop/transaction rows. Restore marker rows from the saved originals, then remove only rows tagged `source = 'farma-staging-security-test'` and `is_demo = true`. Do not use a service-role key in the test process or run cleanup SQL against production.
8. After both suites finish, disable staging-only auto-confirm if no longer needed, remove test credentials from the shell/CI secret store, and retain the test output with the staging project ref and migration version. Do not claim staging verification from local unit tests or configuration-guard checks.

For local checks that require no Supabase credentials, run `npm run test`, `npm run typecheck`, `npm run typecheck:e2e`, and `node --check tests/supabase/tenant-isolation.integration.mjs`. Configuration-guard smoke tests should use deliberately mismatched dummy refs and must stop before any network request.
