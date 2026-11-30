# FARMCONNECT AI — Progress

## M1 — Foundation + public site
- [x] Foundation and design system
- [x] Public routes and responsive navigation
- [x] Homepage and legal pages
- Status: done
- Notes: build and strict type-check pass. Public MVP routes load; remaining feature depth continues in M2–M6.

## M2 — Data layer, auth, onboarding, dashboard shell
- [x] Repository interfaces and demo adapter selection
- [x] Demo auth and onboarding route
- [x] Dashboard shell and data empty states
- Status: done
- Notes: Supabase adapter needs configuration; demo auth and profile persist locally.

## M3 — My Farm, Crop Journey, Finance
- [x] Digital farm CRUD and hectare conversion
- [ ] Crop journey and stage templates
- [x] Crop journey and stage templates
- [x] Finance transactions and totals
- Status: demo-only
- Known issues: CSV export and browser reminder notifications remain M6 polish.

## M4 — Mandi, Weather, Schemes
- [x] Mandi demo search and provenance
- [x] Open-Meteo live weather with fallback/error state
- [x] Conservatively seeded scheme cards and official links
- Status: done
- Notes: AGMARKNET/Mandi key and official scheme verification remain needs configuration.

## M5 — AI Assistant, Crop Doctor, Expert Connect, Learning
- [x] Persisted demo AI assistant
- [ ] Simulated crop doctor, expert and learning experiences
- Status: needs configuration
- Known issues: live AI/model/consultation storage require Edge Functions and keys.

## M6 — Supabase, PWA, polish
- [x] Supabase migration, RLS patterns and private storage policy
- [x] PWA manifest, offline fallback and service worker
- [ ] Full RLS execution tests and provider deployment
- Status: needs configuration
- Known issues: Supabase credentials and provider secrets were not provided.
