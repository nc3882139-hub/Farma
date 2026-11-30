# FARMA status and roadmap

## Working and verified in this environment
- Current local validation: `npm run build`, `npm run lint`, `npm run typecheck`, `npm test` (5 tests), `npm run typecheck:e2e`, and `npm run test:e2e` (4 tests) passed.
- `npm audit --omit=dev` reported zero vulnerabilities in production dependencies at verification time.
- Local Playwright E2E covers demo login/logout and route protection, farm/crop/finance persistence, local privacy export/deletion with consent, and preservation of corrupt Crop Doctor local data.
- Manual privacy-controls viewport check at 360, 768, and 1440 px found no horizontal overflow; this does not establish a full-site responsive or accessibility audit.
- Open-Meteo browser request (network availability and API behavior are runtime-dependent)
- Responsive route-level code splitting

## Simulated
- Authentication in demo mode
- Demo assistant keyword responses
- Demo mandi records
- Crop image analysis
- Expert profiles and verification badges

## Not configured / not claimed verified
- Supabase credentials
- Supabase Auth and live database behavior
- RLS execution and two-user isolation tests
- AI and crop-analysis Edge Functions
- AGMARKNET/data.gov.in integration
- Private Storage object access tests
- Staging browser and two-user Supabase tests (suite prepared; staging configuration absent)
- Browser notification permission
- Live RLS, Storage access, database cascade, and account-deletion behavior; staging checks were blocked by missing configuration and ran zero test cases

## Remaining roadmap
- Keep the unused IndexedDB queue disconnected until user scoping, idempotent replay, retry/backoff, and conflict semantics are designed and tested
- Move all third-party provider calls behind server Edge Functions
- Complete secure server-side account deletion with durable partial-failure recovery and recent-auth challenge; connect only after staging verification and user-facing confirmation
- Implement remote data export separately from device-local export
- Replace hardcoded remaining English UI strings with Bengali/English/Hindi catalogs
- Add Supabase integration tests and persistent Playwright accessibility tests
- Add real mandi/advisory providers only after credentials and source verification
