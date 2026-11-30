# FARMA architecture and security audit

## Initial review findings

### Critical
- Demo authentication stored profile data locally but is not cryptographic authentication.
- `isConfigured` detected Supabase environment variables, but repository methods always used `LocalDemoAdapter`.
- No protected-route guard existed for dashboard or private record routes.
- No user-facing export/delete controls existed for locally stored farmer data.

### High
- Supabase migration had private-table RLS, but should be tested against real authenticated users before it is described as verified.
- Storage policy needed a direct authenticated-folder test; image validation and object cleanup were not implemented in UI.
- Weather fetch called third-party APIs directly from the browser. Open-Meteo can remain keyless, but provider calls should move behind an Edge Function before production.
- Login/signup showed real-looking forms while only creating local demo state.

### Medium
- Crop Doctor was only a placeholder.
- Finance lacked CSV export and crop-wise reporting.
- Local data used localStorage rather than IndexedDB and had no conflict or sync model.
- Hardcoded English UI remained in many modules; Bengali is default but not complete.
- Route bundle was mostly eager despite one lazy dashboard.

## Verification follow-up

- Supabase client construction is lazy; credentials are not required to run demo mode.
- A partial Supabase configuration fails closed and is surfaced in the UI rather than switching to local demo storage.
- Supabase repository writes and reads derive the user ID from `auth.getUser()`; caller-supplied IDs are not trusted.
- Local demo records are namespaced per active local profile. Legacy unscoped records migrate to the first profile that accesses them.
- Persisted chat and crop-analysis routes require a local/Supabase session.
- The initial migration loop now declares its record variable; migration execution still needs a real Supabase project.
- Migrations 002/003 add input bounds and same-owner parent checks. RLS policies have not been tested against live users.
- Local privacy actions export/delete device-local records only. They do not delete remote Supabase account data.
- The standalone `src/lib/offlineStore.ts` IndexedDB queue is unused and has no owner scoping, retry semantics, or conflict handling; repositories do not enqueue or replay changes. It is not safe to treat as implemented offline sync.
- `supabase/functions/delete-account` is a staging-preparation endpoint, not a production-ready user workflow. It checks recent JWT `auth_time`, removes and verifies the caller's storage, then deletes Auth as its final operation; storage/Auth are not atomic and there is no durable deletion job. The app does not expose remote account deletion.
- The Supabase adapter is dynamically imported, deferring it from demo startup.
- The service worker only caches same-origin GET shell/static assets and no longer clears unrelated origin caches.

## Source-confirmed functionality
- Public pages and routing
- Demo local farm, crop, finance and chat CRUD
- Open-Meteo weather fetch
- Demo mandi search
- Scheme cards with visible sample/verification labels
- PWA shell and offline fallback
- Supabase schema draft and RLS checklist
- Supabase Auth and CRUD adapter implementation (configuration required; not remotely tested)
- Local per-profile storage isolation and controls

## Simulations or not configured
- Demo authentication (simulated; does not validate passwords)
- Demo assistant
- Demo mandi prices
- Crop Doctor
- Supabase-backed data
- Live provider keys
- Edge Functions

## Remaining security constraints

- Browser localStorage is not a security boundary against a device owner or XSS.
- The current privacy UI does not delete Supabase rows or Auth users.
- Database RLS and Storage policies require migration execution and two-user integration tests before production use.
- Crop Doctor image handling is simulated client-side; there is no remote upload or image model.
