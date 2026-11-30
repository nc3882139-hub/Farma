alter table public.consultation_requests
  add constraint consultation_requests_expert_fk
  foreign key (expert_id) references public.expert_profiles(id) on delete set null;

alter table public.chat_messages
  add constraint chat_messages_content_length check (char_length(content) between 1 and 10000);

alter table public.farm_transactions
  add constraint farm_transactions_amount_limit check (amount <= 100000000);

alter table public.profiles
  add constraint profiles_full_name_length check (full_name is null or char_length(full_name) <= 120),
  add constraint profiles_phone_length check (phone is null or char_length(phone) <= 20);

create index if not exists farms_user_id_idx on public.farms(user_id);
create index if not exists crops_user_farm_idx on public.crops(user_id, farm_id);
create index if not exists crop_reports_user_id_idx on public.crop_reports(user_id);
create index if not exists farm_transactions_user_date_idx on public.farm_transactions(user_id, date desc);
create index if not exists chat_messages_user_created_idx on public.chat_messages(user_id, created_at desc);
