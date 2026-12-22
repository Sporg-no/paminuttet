-- Minuttpauser (mikrotrening): hvilke av dagens tre pauser som er tatt. Kun egne rader (RLS).
create table if not exists public.minuttpauser (
  user_id uuid not null references auth.users(id) on delete cascade,
  week_abs int not null check (week_abs between 1 and 1000),
  day_idx int not null check (day_idx between 0 and 6),
  tatt int[] not null default '{}' check (tatt <@ array[0,1,2]),
  updated_at timestamptz not null default now(),
  primary key (user_id, week_abs, day_idx)
);
alter table public.minuttpauser enable row level security;
create policy "egne pauser lese" on public.minuttpauser for select to authenticated using ((select auth.uid()) = user_id);
create policy "egne pauser skrive" on public.minuttpauser for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "egne pauser endre" on public.minuttpauser for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
