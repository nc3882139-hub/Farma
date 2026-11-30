PERMANENT RULES (also save to .github/copilot-instructions.md)
Architecture
- All data access goes through repository interfaces (FarmRepository, CropRepository, TransactionRepository, etc.) with two adapters: SupabaseAdapter (used when VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY exist) and LocalDemoAdapter (localStorage, used otherwise). UI never imports Supabase directly. In local mode show a persistent but unobtrusive banner: "Demo mode: data is saved only on this device".
- External integrations (AI, weather, mandi, image analysis) each use a Provider interface with a DemoProvider fallback and a clear "Not configured" state.
- Secrets: only the Supabase anon key may appear in frontend code. AI, weather, and mandi keys are used only in Supabase Edge Functions. Never log or expose personal data. Include `.env.example` and keep `.env` in .gitignore.
- Folder structure: src/features/, src/components/, src/lib/, src/providers/, src/repositories/, src/i18n/.
Data provenance
- Every externally sourced or sample record carries { source, fetchedAt | dataDate, status: 'live' | 'cached' | 'demo' }. A reusable <DataBadge /> renders it on every price, weather, scheme, expert, and story card. Demo data is never styled or labelled as live.
i18n
- Bengali default; English and Hindi supported. No hardcoded UI strings. Language switch is instant, persisted, and stored on the profile. Use simple, conversational Bengali and Hindi, not formal or technical vocabulary. Keep a short glossary file (src/i18n/glossary.md) of preferred farmer-friendly terms.
Design system
- Tokens as CSS variables and Tailwind theme extensions: forest green #14532D (primary), leaf green #4ADE80/#22C55E (accent), warm off-white #FAF8F3, charcoal #1F2937, plus semantic success/warning/danger. WCAG AA.
- Premium SaaS dashboard look: rounded-2xl cards, soft shadows, generous spacing, minimal gradients, no cartoon art.
- Base font 16px+, Bengali/Hindi line-height 1.6+. Touch targets 48px+. Primary actions are icon + label.
- Original SVG logo (leaf + field rows + subtle circuit/node motif), wordmark and icon-only versions.
- Images from local /public/images only, optimized WebP/AVIF placeholders, one images.ts manifest, descriptive alt text. No hotlinking or unlicensed images.
- Accessibility: keyboard navigation, visible focus, ARIA labels, prefers-reduced-motion, accessible form errors.
- Every data view has a loading skeleton, an empty state with a helpful action, and an error state with retry.
UX
- Every button and link does something meaningful or is visibly disabled with "Coming soon" and a tooltip. No dead UI.
- All forms: react-hook-form + zod, inline translated errors, toasts, confirm dialogs before destructive actions. Collect minimal personal data.
Trust and safety (non-negotiable)
- Never present demo or simulated data as live or verified. Never claim an integration works until it is configured and tested.
- Never invent pesticide dosages, scheme rules, prices, or links.
- Agricultural advice always states uncertainty and recommends the local Krishi Vigyan Kendra (KVK), block agriculture office, or a verified expert for disease and crop-protection decisions. No chemical dosages, no guaranteed outcomes.
- Keep all secrets server-side.
