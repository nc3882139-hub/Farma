# FARMA status and roadmap

## Working and verified in this environment
- Vite/React/TypeScript production build
- Strict TypeScript check
- Route smoke tests
- Local demo farm, crop, finance, assistant and crop analysis workflows
- Open-Meteo browser request (network availability and API behavior are runtime-dependent)
- Local privacy export/delete controls
- Responsive route-level code splitting
- `npm run lint`, `npm test`, `npm run build`, and `npm run typecheck`
- 5 local repository tests covering per-profile isolation, crop listing/cascade, legacy migration and non-destructive corrupt-data errors
- Browser smoke check at 360, 768 and 1440 px across 14 routes; no horizontal overflow or page errors observed
- `npm audit`: zero reported vulnerabilities at verification time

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
- Browser notification permission

## Remaining roadmap
- Add IndexedDB-backed repository writes and timestamp-based conflict resolution
- Move all third-party provider calls behind server Edge Functions
- Add secure server-side account deletion and complete remote data export
- Replace hardcoded remaining English UI strings with Bengali/English/Hindi catalogs
- Add Supabase integration tests and persistent Playwright accessibility tests
- Add real mandi/advisory providers only after credentials and source verification
