# CHANGELOG

All notable changes to **vozes** — talking with the voices of the Bible, text first.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). No release pipeline:
the header badge derives `v0.<minor>.<commit count>` from git at build time.

---

## [0.1.0] — 2026-12-22

First complete phase (P1-T1 … P1-T13). Production at
`https://vozes.marcelinosandroni.com`, built from `e7aff45`.

### Added

- **Shared shell** — rail navigation, disclosure menu under 860px, theme with no flash,
  skip link, `+error.svelte`, page cross-fade, version/build badge that announces a new
  build and reloads itself.
- **Hoje (`/`)** — the first screen, composed rather than stacked.
- **Story (`/historia`)** — 72 stations across 13 eras, filters, position indicator.
- **Journeys (`/jornadas`, `/jornada`)** — 26 routes with stops, honesty note, keyboard
  navigation, three.js scenes for the journey.
- **Voices (`/vozes`)** — nine recorded voices, per-voice text, citation gate: a message
  the text cannot answer is refused, not invented.
- **Bible library (`/biblioteca`)** — 66 books, 1189 chapters, search by reference, word
  and theme.
- **Prayer (`/orar`)** — 18 emotional states, each with a reference, a prayer and when to
  look for a real person.
- **Memorisation (`/memorizar`)** — collections, four stages, local spaced repetition.
- **Lectio (`/lectio`)** — four-step timer-driven reading, pause and progressive dimming.
- **Faith path (`/caminho`)** — stations, levels, silence, check-in that never resets a
  streak.
- **Honest questions (`/perguntas`)** — 60 questions by theme, three traditions with equal
  weight.
- **Crisis flow (`/ajuda`)** — CVV 188, SAMU 192, Disque 100, 190 — before content.
- **Accounts (`/entrar`, `/conta`)** — sign-up, sign-in, sessions, progress in Postgres,
  JSON export (`/conta/dados`), account deletion; scrypt hashes, hashed session tokens,
  `httpOnly` `SameSite=Lax` cookie.
- **Database** — `db/migrations/001_initial.sql` (profiles, settings, progress, RLS),
  `002_sessions.sql`; local Postgres with Supabase-compatible roles; managed schema `vozes`
  in the Supabase project `plataforma`.
- **CI** — `quality` (lint · typecheck · unit · build), `e2e` (Playwright, desktop + phone),
  `database` (migrations applied twice to prove idempotence). Local Postgres port is
  `55432`, so a Supabase CLI project on its default `54322` cannot be targeted by mistake.

### Changed

- `PLAN.md` Phase 1 closed (P1-T1 … P1-T13).
- `develop` branch created; CI now also runs on pull requests and pushes targeting it.

### Verified

- Routes `/`, `/vozes`, `/historia`, `/caminho`, `/orar`, `/memorizar`, `/biblioteca`,
  `/jornadas`, `/perguntas`, `/entrar`, `/lectio`, `/ajuda`, `/ajustes`, `/jornada`,
  `/espirito` → `200`; `/conta` → `303` to `/entrar` when signed out (expected).
- Production database reachable from the deployed runtime: `vozes` schema with
  `profiles`, `progress`, `sessions`, `user_settings`, `schema_migrations`; both
  migrations applied; wrong-password sign-in answers `400` with the generic message
  (read path proven without writing).
- Local gates: lint, `svelte-check` 0 errors, 318 unit tests, production build.

---

## [0.0.x] — history before this file

The repository had no changelog until 2026-12-22. Earlier work is in `git log` and in the
merged pull requests #1–#26 (shell, Hoje, story, journeys, library, voices, prayer,
questions, accounts, design pass, sound, video bed).
