# FARMA status and roadmap

## Working and verified in this environment
- Vite/React/TypeScript production build
- Strict TypeScript check
- Route smoke tests
- Local demo farm, crop, finance, assistant and crop analysis workflows
- Open-Meteo browser request (network availability and API behavior are runtime-dependent)
- Local privacy export/delete controls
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
- RLS execution tests
- AI and crop-analysis Edge Functions
- AGMARKNET/data.gov.in integration
- Private Storage object access tests
- Browser notification permission

## Remaining roadmap
- Add IndexedDB-backed repository writes and timestamp-based conflict resolution
- Move all third-party provider calls behind server Edge Functions
- Add real authentication UI error states and return-to-route handling
- Replace hardcoded remaining English UI strings with Bengali/English/Hindi catalogs
- Add unit, integration and Playwright accessibility tests
- Add real mandi/advisory providers only after credentials and source verification
