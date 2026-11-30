# RLS test checklist

- Sign in as User A and confirm User A cannot list or mutate farms/crops/transactions/chat/reports belonging to User B.
- Confirm User A cannot update or delete another user's profile.
- Confirm signed-out users cannot read private tables.
- Confirm public reference tables allow select and reject insert/update/delete for authenticated users.
- Confirm service role can seed reference tables.
- Confirm a crop report object is accessible only inside `auth.uid()` storage folder.
- Run tests with direct Supabase SQL or an integration test client, not from browser console.
