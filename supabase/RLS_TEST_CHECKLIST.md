# Supabase staging security test checklist

The automated integration suite is `tests/supabase/tenant-isolation.integration.mjs` and is run with `npm run test:supabase`. It uses only the project's anon key and temporary authenticated users; it does not read or require the service-role key.

Before running:

- Confirm in the Supabase Dashboard that the target is a disposable **staging** project with no production data.
- Apply migrations `001_initial.sql`, `002_privacy_hardening.sql`, and `003_tenant_relation_policies.sql`.
- Apply `004_storage_requires_active_profile.sql`; it blocks stale deleted-user JWTs from creating files under their former storage folder.
- Configure Auth so sign-ups in this staging project are immediately confirmed. Do not change production Auth settings.
- Deploy `supabase/functions/delete-account` and configure its service-role key only in the Edge Function's server-side secrets.
- Seed at least one row in each public reference table: `mandi_prices`, `weather_records`, `government_schemes`, `expert_profiles`, and `learning_resources`. Use clearly marked test data; update/delete assertions require an existing row.
- Set `SUPABASE_TEST_ENVIRONMENT=staging`, `SUPABASE_STAGING_PROJECT_REF`, `SUPABASE_STAGING_URL`, and `SUPABASE_STAGING_ANON_KEY` in the test process or CI secret store. The suite rejects a URL whose hostname does not match the project ref.
- Run `npm run test:supabase`. The test generates unique users and uses the deployed function to remove their data. If a run is interrupted, review Auth users and the `crop-reports` bucket in staging before retrying.

The suite attempts SELECT, INSERT, UPDATE, and DELETE cross-user operations for profiles and all private tables; it also checks child-row ownership, signed-out access, private bucket owner/cross-user behavior, read-only public reference tables, and account deletion plus its database/storage cleanup response.

## Results for this workspace

No Supabase staging URL, anon key, project ref, or environment marker is configured. The Supabase CLI, psql, and Docker are also unavailable. No live RLS, Storage, or account-deletion test has been executed; there are no pass results to report.
