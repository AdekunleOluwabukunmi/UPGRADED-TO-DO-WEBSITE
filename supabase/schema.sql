-- ============================================================================
-- Facdi Database Schema & Row Level Security (Supabase / PostgreSQL)
-- Run this entire script in the Supabase SQL Editor.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Profiles Table (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  first_name text not null default '',
  last_name text not null default '',
  username text,
  auth_provider text not null default 'email' check (auth_provider in ('email', 'google')),
  theme_preference text not null default 'light' check (theme_preference in ('light', 'dark')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists profiles_username_lower_unique
  on public.profiles (lower(username))
  where username is not null;

-- 2. Todo Lists Table
create table if not exists public.todo_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 100),
  icon text not null default 'list',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists todo_lists_user_created_idx
  on public.todo_lists (user_id, created_at desc);

-- 3. Todo Items Table
create table if not exists public.todo_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.todo_lists(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  text text not null check (char_length(trim(text)) between 1 and 500),
  is_done boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists todo_items_list_idx
  on public.todo_items (list_id, is_done, created_at desc);

create index if not exists todo_items_user_idx
  on public.todo_items (user_id);

-- 4. Automatic updated_at Trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists todo_lists_set_updated_at on public.todo_lists;
create trigger todo_lists_set_updated_at
  before update on public.todo_lists
  for each row execute function public.set_updated_at();

drop trigger if exists todo_items_set_updated_at on public.todo_items;
create trigger todo_items_set_updated_at
  before update on public.todo_items
  for each row execute function public.set_updated_at();

-- 5. Auto-Create Profile on Auth Signup (supports Email & Google OAuth)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_provider text;
  v_full_name text;
  v_first_name text;
  v_last_name text;
  v_username text;
begin
  v_provider := coalesce(new.raw_app_meta_data->>'provider', 'email');
  if v_provider not in ('email', 'google') then
    v_provider := 'email';
  end if;

  v_full_name := trim(coalesce(
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'name',
    ''
  ));

  v_first_name := trim(coalesce(
    new.raw_user_meta_data->>'first_name',
    new.raw_user_meta_data->>'given_name',
    split_part(v_full_name, ' ', 1),
    ''
  ));

  v_last_name := trim(coalesce(
    new.raw_user_meta_data->>'last_name',
    new.raw_user_meta_data->>'family_name',
    case
      when position(' ' in v_full_name) > 0
        then trim(substring(v_full_name from position(' ' in v_full_name) + 1))
      else ''
    end,
    ''
  ));

  v_username := nullif(trim(coalesce(new.raw_user_meta_data->>'username', '')), '');

  insert into public.profiles (
    id,
    email,
    first_name,
    last_name,
    username,
    auth_provider
  )
  values (
    new.id,
    coalesce(new.email, ''),
    v_first_name,
    v_last_name,
    v_username,
    v_provider
  )
  on conflict (id) do update set
    email = excluded.email,
    first_name = case when public.profiles.first_name = '' then excluded.first_name else public.profiles.first_name end,
    last_name = case when public.profiles.last_name = '' then excluded.last_name else public.profiles.last_name end;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 6. Strict Row Level Security (IDOR protection at DB layer)
alter table public.profiles enable row level security;
alter table public.todo_lists enable row level security;
alter table public.todo_items enable row level security;

-- Profiles policies
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Todo Lists policies
drop policy if exists "Users can view own lists" on public.todo_lists;
create policy "Users can view own lists"
  on public.todo_lists for select
  using (auth.uid() = user_id);

drop policy if exists "Users can create own lists" on public.todo_lists;
create policy "Users can create own lists"
  on public.todo_lists for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own lists" on public.todo_lists;
create policy "Users can update own lists"
  on public.todo_lists for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own lists" on public.todo_lists;
create policy "Users can delete own lists"
  on public.todo_lists for delete
  using (auth.uid() = user_id);

-- Todo Items policies
drop policy if exists "Users can view own items" on public.todo_items;
create policy "Users can view own items"
  on public.todo_items for select
  using (auth.uid() = user_id);

drop policy if exists "Users can create own items in own lists" on public.todo_items;
create policy "Users can create own items in own lists"
  on public.todo_items for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.todo_lists l
      where l.id = list_id and l.user_id = auth.uid()
    )
  );

drop policy if exists "Users can update own items" on public.todo_items;
create policy "Users can update own items"
  on public.todo_items for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own items" on public.todo_items;
create policy "Users can delete own items"
  on public.todo_items for delete
  using (auth.uid() = user_id);
