alter table public.profiles
  add column if not exists deletion_requested_at timestamptz;

create or replace function public.profile_storage_access_allowed(target_user_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  profile_active boolean;
begin
  if target_user_id is distinct from auth.uid() then
    return false;
  end if;

  select p.deletion_requested_at is null
    into profile_active
    from public.profiles p
    where p.id = target_user_id
    for share;

  return coalesce(profile_active, false);
end;
$$;

create or replace function public.profile_storage_is_active(target_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select target_user_id = auth.uid()
    and exists (
      select 1
      from public.profiles p
      where p.id = target_user_id
        and p.deletion_requested_at is null
    );
$$;

revoke all on function public.profile_storage_access_allowed(uuid) from public, anon;
revoke all on function public.profile_storage_is_active(uuid) from public, anon;
grant execute on function public.profile_storage_access_allowed(uuid) to authenticated;
grant execute on function public.profile_storage_is_active(uuid) to authenticated;

create or replace function public.prevent_client_profile_deletion_marker()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    if tg_op = 'INSERT' and new.deletion_requested_at is not null then
      raise exception 'deletion_requested_at is managed by the server';
    end if;

    if tg_op = 'UPDATE' and new.deletion_requested_at is distinct from old.deletion_requested_at then
      raise exception 'deletion_requested_at is managed by the server';
    end if;
  end if;

  return new;
end;
$$;

create trigger prevent_client_profile_deletion_marker
  before insert or update on public.profiles
  for each row execute function public.prevent_client_profile_deletion_marker();

drop policy if exists "crop report owner folder" on storage.objects;
create policy "crop report owner read" on storage.objects
  for select using (
    bucket_id = 'crop-reports'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.profile_storage_is_active(auth.uid())
  );
create policy "crop report owner upload" on storage.objects
  for insert with check (
    bucket_id = 'crop-reports'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.profile_storage_access_allowed(auth.uid())
  );
create policy "crop report owner update" on storage.objects
  for update
  using (
    bucket_id = 'crop-reports'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.profile_storage_is_active(auth.uid())
  )
  with check (
    bucket_id = 'crop-reports'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.profile_storage_access_allowed(auth.uid())
  );
create policy "crop report owner delete" on storage.objects
  for delete using (
    bucket_id = 'crop-reports'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.profile_storage_access_allowed(auth.uid())
  );
