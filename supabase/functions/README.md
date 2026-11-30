# Edge Functions

The frontend does not call Supabase directly. Deploy these function names from the Supabase CLI when providers are configured:

- `ai-chat`: accepts authenticated messages and explicit farm context, injects the server-side AI key.
- `crop-analysis`: validates private image metadata and calls the configured image model.
- `mandi-prices`: reads data.gov.in server-side and caches normalized records.

Set provider secrets only with `supabase secrets set`; never add them to `VITE_*` variables or source files.
