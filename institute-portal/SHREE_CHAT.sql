-- Supabase > SQL Editor me ek baar chalayein. Har user sirf apni chat dekh sakta hai.
create table if not exists public.shree_messages(
 id bigint generated always as identity primary key,
 user_id uuid not null references auth.users(id) on delete cascade,
 from_user boolean not null,
 body text not null check (char_length(body) <= 4000),
 created_at timestamptz not null default now());
alter table public.shree_messages enable row level security;
create policy shree_read on public.shree_messages for select to authenticated using (user_id = auth.uid());
create policy shree_write on public.shree_messages for insert to authenticated with check (user_id = auth.uid());
grant select, insert on public.shree_messages to authenticated;
