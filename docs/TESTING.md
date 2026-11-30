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

The actual Supabase-backed browser suite is `npm run test:e2e:staging`; it requires a dedicated disposable staging account and the variables documented in [SECURITY_TESTING.md](../supabase/SECURITY_TESTING.md). It deletes that dedicated user in `afterAll`.

The staging-only two-user RLS and Storage suite is separate:

```sh
npm run test:supabase
```

See [SECURITY_TESTING.md](../supabase/SECURITY_TESTING.md) for staging setup. It requires a disposable Supabase project, the project's anon key, test-environment confirmation, migrations `001`–`004`, seeded public reference rows, and a deployed `delete-account` Edge Function. It creates unique temporary users and deletes them through that function. It never uses a service-role key in the test runner.

## Current run status

- Production build, lint, app and E2E typechecks, five local repository unit tests, `npm audit` (zero advisories), and the three demo Playwright tests passed in this phase.
- The browser smoke check covered 14 routes at 360, 768, and 1440 px with no horizontal overflow; farm, crop, finance, and mobile-menu flows were exercised.
- The staging environment is **not configured** in this workspace. The Supabase integration tests have **not** been run against a staging project. Do not describe the migrations, RLS, Storage, or account-deletion behavior as verified until that staging run succeeds.
- `npm run test:supabase` and `npm run test:e2e:staging` were checked and refused to start because required staging variables are absent; zero staging test cases ran. Demo-mode E2E results do not verify Supabase Auth or RLS.
