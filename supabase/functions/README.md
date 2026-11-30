# Edge Functions

The frontend does not call Supabase directly. Deploy these function names from the Supabase CLI when providers are configured:

- `ai-chat`: accepts authenticated messages and explicit farm context, injects the server-side AI key.
- `crop-analysis`: validates private image metadata and calls the configured image model.
- `mandi-prices`: reads data.gov.in server-side and caches normalized records.
- `delete-account`: verifies the caller's Auth JWT, removes objects under that caller's `crop-reports/<user-id>/` folder, deletes the Auth user, and verifies that the foreign-key cascades removed private rows.

The account deletion function requires `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in the Edge Function environment. The service-role key must only be configured as a Supabase server-side secret; never add it to `VITE_*` variables, tests, or source files. Deploy with the Supabase CLI after reviewing and testing against a disposable staging project.

Set other provider secrets only with `supabase secrets set`; never add them to frontend variables or source files.
