# FARMCONNECT AI

Smart farming MVP for West Bengal and India. Bengali is the default language.

## Run

```sh
npm install
npm run dev
```

Demo mode works without environment variables. Data is stored in localStorage. Supabase mode activates only when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set.

## Environment

Copy `.env.example` to `.env`. Server-only provider secrets belong in Supabase Edge Function secrets, not this Vite frontend.

## Deployment

- Vercel/Netlify: set the build command `npm run build` and publish `dist`.
- Supabase: run migrations in `supabase/migrations`, configure Auth, Storage and Edge Functions as described in `supabase/functions/README.md`.

## Status

- Live in demo: farm, crop, finance and assistant demo flows, Mandi demo search, Open-Meteo weather.
- Not configured: Supabase Auth/data, AI key, AGMARKNET key, crop image model.
- Simulated: Crop Doctor and expert profiles.

## Architecture

See `docs/ARCHITECTURE_AUDIT.md` and `docs/STATUS_AND_ROADMAP.md`.
