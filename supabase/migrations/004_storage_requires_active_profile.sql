drop policy if exists "crop report owner folder" on storage.objects;

create policy "crop report owner folder" on storage.objects
  for all
  using (
    bucket_id='crop-reports'
    and (storage.foldername(name))[1]=auth.uid()::text
    and exists(select 1 from public.profiles p where p.id=auth.uid())
  )
  with check (
    bucket_id='crop-reports'
    and (storage.foldername(name))[1]=auth.uid()::text
    and exists(select 1 from public.profiles p where p.id=auth.uid())
  );
