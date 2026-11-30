# FARMCONNECT AI

Smart farming MVP for West Bengal and India. Bengali is the default language.

## Run

```sh
npm install
npm run dev
```

Demo mode works without environment variables. Its local simulated sign-in does not validate passwords; never enter a real password in demo mode. Local farm/crop/finance/chat/analysis records are namespaced by the active browser profile and stored in localStorage.

Supabase mode activates only when both `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set. A partial configuration fails closed and is shown as a configuration error. The Supabase client is loaded on demand, and private adapter methods derive the current user from Supabase Auth. This client-side check supplements, but does not replace, database RLS.

## Environment

Copy `.env.example` to `.env`. Server-only provider secrets belong in Supabase Edge Function secrets, not this Vite frontend.

## Deployment

- Vercel/Netlify: set the build command `npm run build` and publish `dist`.
- Supabase: run migrations in `supabase/migrations`, configure Auth, Storage and Edge Functions as described in `supabase/functions/README.md`. The remote `delete-account` function is not connected to the device-local privacy page.
- Deploy migrations `001`–`004`, then complete the two-user and Storage checks in `supabase/RLS_TEST_CHECKLIST.md`. RLS has not been live-tested in this repository.

## Privacy and offline limits

- Privacy controls export/delete device-local app records only; they do not delete a Supabase account or server-side records. Demo records persist in browser local storage until deleted or site data is cleared, and may be accessible to someone with access to that browser profile.
- `src/lib/offlineStore.ts` provides a pending-change IndexedDB utility, but repositories do not yet queue or synchronize changes through it. There is no conflict-resolution implementation.
- The service worker is registered only in production and caches the application shell and same-origin static resources. It does not cache API or Supabase responses.

## Verification commands

```sh
npm run build
npm run lint
npm run typecheck
npm test
npm run typecheck:e2e
npx playwright install chromium
npm run test:e2e
npm run test:e2e:staging
npm audit
```

The Supabase-backed E2E suite and two-user RLS/Storage integration suite are staging-only: see [Supabase security testing](supabase/SECURITY_TESTING.md). Do not point them at production. The staging browser suite cleans its test farm/crop/transaction fixtures; it does not delete its staging account.

## Status

- Live in demo: farm, crop, finance and assistant demo flows, Mandi demo search, Open-Meteo weather.
- Not configured: Supabase Auth/data, AI key, AGMARKNET key, crop image model.
- Simulated: Crop Doctor and expert profiles.

## Architecture

See `docs/ARCHITECTURE_AUDIT.md` and `docs/STATUS_AND_ROADMAP.md`.
