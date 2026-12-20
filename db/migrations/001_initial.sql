create extension if not exists pgcrypto;

-- `auth.uid()` exists in Supabase. Locally we provide the same shape so the
-- policies below are portable without edits. It must exist before any policy
-- references it. Both are guarded: on a managed database where `auth` already
-- belongs to another role (Supabase), the migration must not try to create it.
do $guard$
begin
  if not exists (select 1 from pg_namespace where nspname = 'auth') then
    create schema auth;
  end if;
end
$guard$;

do $guard$
begin
  if to_regprocedure('auth.uid()') is null then
    execute $fn$create function auth.uid() returns uuid
      language sql stable
      as 'select nullif(current_setting(''request.jwt.claim.sub'', true), '''')::uuid'$fn$;
  end if;
end
$guard$;

create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  email text unique,
  display_name text,
  locale text not null default 'pt-BR',
  created_at timestamptz not null default now()
);

create table if not exists user_settings (
  user_id uuid primary key references profiles (id) on delete cascade,
  theme text not null default 'system' check (theme in ('light', 'dark', 'system')),
  font_scale numeric not null default 1.0 check (font_scale between 0.8 and 2.0),
  reminder_window text not null default 'morning' check (reminder_window in ('morning', 'noon', 'evening', 'off')),
  updated_at timestamptz not null default now()
);

create table if not exists progress (
  id bigserial primary key,
  user_id uuid not null references profiles (id) on delete cascade,
  kind text not null check (kind in ('station', 'journey', 'verse', 'prayer', 'lectio', 'path')),
  ref text not null,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  unique (user_id, kind, ref)
);

create index if not exists progress_user_kind_idx on progress (user_id, kind, updated_at desc);

alter table profiles enable row level security;
alter table user_settings enable row level security;
alter table progress enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where policyname = 'own profile' and tablename = 'profiles') then
    create policy "own profile" on profiles for all to authenticated using (id = auth.uid()) with check (id = auth.uid());
  end if;
  if not exists (select 1 from pg_policies where policyname = 'own settings' and tablename = 'user_settings') then
    create policy "own settings" on user_settings for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
  end if;
  if not exists (select 1 from pg_policies where policyname = 'own progress' and tablename = 'progress') then
    create policy "own progress" on progress for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
  end if;
end
$$;
