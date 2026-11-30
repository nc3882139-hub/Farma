# FARMA architecture and security audit

## Phase 1 — prioritized findings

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

## Working
- Public pages and routing
- Demo local farm, crop, finance and chat CRUD
- Open-Meteo weather fetch
- Demo mandi search
- Scheme cards with visible sample/verification labels
- PWA shell and offline fallback
- Supabase schema draft and RLS checklist

## Simulations or not configured
- Demo authentication
- Demo assistant
- Demo mandi prices
- Crop Doctor
- Supabase-backed data
- Live provider keys
- Edge Functions
