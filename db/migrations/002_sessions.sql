-- Accounts and persistence.
--
-- `profiles` already existed as the row a person is; a password is what makes it an
-- account, so the hash lands on the same row. `sessions` is separate because a person
-- may be signed in on several devices, and signing out of one must not touch the others.

alter table profiles add column if not exists password_hash text;

create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  -- Only the hash is stored: a leaked table must not be a leaked set of sessions.
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists sessions_token_hash_idx on sessions (token_hash);
create index if not exists sessions_user_id_idx on sessions (user_id);
create index if not exists sessions_expires_at_idx on sessions (expires_at);

alter table sessions enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where policyname = 'own sessions' and tablename = 'sessions') then
    create policy "own sessions" on sessions for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
  end if;
end
$$;
