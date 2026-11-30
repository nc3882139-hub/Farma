drop policy if exists "crops own" on public.crops;
create policy "crops own" on public.crops
  for all
  using (
    user_id=auth.uid()
    and exists(select 1 from public.farms f where f.id=crops.farm_id and f.user_id=auth.uid())
  )
  with check (
    user_id=auth.uid()
    and exists(select 1 from public.farms f where f.id=crops.farm_id and f.user_id=auth.uid())
  );

drop policy if exists "crop_activities own" on public.crop_activities;
create policy "crop_activities own" on public.crop_activities
  for all
  using (
    user_id=auth.uid()
    and exists(select 1 from public.crops c where c.id=crop_activities.crop_id and c.user_id=auth.uid())
  )
  with check (
    user_id=auth.uid()
    and exists(select 1 from public.crops c where c.id=crop_activities.crop_id and c.user_id=auth.uid())
  );

drop policy if exists "reminders own" on public.reminders;
create policy "reminders own" on public.reminders
  for all
  using (
    user_id=auth.uid()
    and (crop_id is null or exists(select 1 from public.crops c where c.id=reminders.crop_id and c.user_id=auth.uid()))
  )
  with check (
    user_id=auth.uid()
    and (crop_id is null or exists(select 1 from public.crops c where c.id=reminders.crop_id and c.user_id=auth.uid()))
  );

drop policy if exists "crop_reports own" on public.crop_reports;
create policy "crop_reports own" on public.crop_reports
  for all
  using (
    user_id=auth.uid()
    and (crop_id is null or exists(select 1 from public.crops c where c.id=crop_reports.crop_id and c.user_id=auth.uid()))
  )
  with check (
    user_id=auth.uid()
    and (crop_id is null or exists(select 1 from public.crops c where c.id=crop_reports.crop_id and c.user_id=auth.uid()))
  );

drop policy if exists "farm_transactions own" on public.farm_transactions;
create policy "farm_transactions own" on public.farm_transactions
  for all
  using (
    user_id=auth.uid()
    and (farm_id is null or exists(select 1 from public.farms f where f.id=farm_transactions.farm_id and f.user_id=auth.uid()))
    and (crop_id is null or exists(select 1 from public.crops c where c.id=farm_transactions.crop_id and c.user_id=auth.uid()))
  )
  with check (
    user_id=auth.uid()
    and (farm_id is null or exists(select 1 from public.farms f where f.id=farm_transactions.farm_id and f.user_id=auth.uid()))
    and (crop_id is null or exists(select 1 from public.crops c where c.id=farm_transactions.crop_id and c.user_id=auth.uid()))
  );
