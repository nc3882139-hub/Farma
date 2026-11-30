# Testing

Run:

```sh
npm run build
npm run lint
npm run typecheck
npm test
npm run typecheck:e2e
npx playwright install chromium
npm run test:e2e
```

The Playwright suite runs only against the local demo app. Its Vite server is explicitly started with empty Supabase frontend variables, and the tests assert the demo-mode notice. It covers login/logout and route protection, local privacy export/deletion, and farm/crop/finance persistence.

The actual Supabase-backed browser suite is `npm run test:e2e:staging`; it requires a dedicated account in a disposable staging project and the variables documented in [SECURITY_TESTING.md](../supabase/SECURITY_TESTING.md). Cleanup removes only farm/crop/transaction fixtures created by the test through the signed-in user's RLS-scoped client; it does not delete the staging account.

The staging-only two-user RLS and Storage suite is separate:

```sh
npm run test:supabase
```

See [SECURITY_TESTING.md](../supabase/SECURITY_TESTING.md) for staging setup. It requires a disposable Supabase project, the project's anon key, test-environment confirmation, migrations `001`–`004`, seeded public reference rows, and a deployed `delete-account` Edge Function. It creates unique temporary users and deletes them through that function. It never uses a service-role key in the test runner.

The local demo privacy controls export and delete browser-local data only. Remote Supabase data and accounts are not deleted from the privacy page.

## Current run status

- In the current local run, `npm run build`, `npm run lint`, `npm run typecheck`, `npm test` (5 tests), `npm run typecheck:e2e`, and `npm run test:e2e` (4 tests) passed. The end-to-end suite includes corrupt Crop Doctor local-data preservation.
- A production dependency audit (`npm audit --omit=dev`) reported zero vulnerabilities.
- A manual browser check of the privacy controls at 360, 768, and 1440 px found no horizontal overflow. This is not a full-route accessibility or responsive audit.
- The staging environment is **not configured** in this workspace. The Supabase integration tests have **not** been run against a staging project. Do not describe the migrations, RLS, Storage, or account-deletion behavior as verified until that staging run succeeds.
- `npm run test:supabase` and `npm run test:e2e:staging` were attempted and refused to run because required staging variables are absent; zero staging test cases ran. Demo-mode E2E results do not verify Supabase Auth or RLS.
