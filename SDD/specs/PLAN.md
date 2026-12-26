# PLAN

> One task in flight. `[-]` is what an agent picks up. Move finished tasks to `history/`.

## Phase 1 — Foundation

- [x] **P1-T1 · Repository, rules and CI** — SvelteKit 5 base, SDD rules installed, CI
  (lint → typecheck → unit → build → e2e → migrations), local Postgres with
  Supabase-compatible roles, design tokens, first screen (Hoje).
- [x] **P1-T2 · Shared shell and navigation** — rail, mobile tab bar, theme toggle, focus
  management, `+error.svelte`, skip link. *(navigation-narrow · local-viewport specs)*
- [x] **P1-T3 · Story engine** — 72 stations across 13 eras, data module + validation, era
  navigation, position indicator. *(stations.test: 72, numbered 1..72)*
- [x] **P1-T4 · Journeys** — 26 routes, stops, map and keyboard-navigable list.
  *(routes.test: 26; jornadas keyboard spec)*
- [x] **P1-T5 · Voices and conversation** — voice profiles, conversation modes with citation
  gate. *(profiles.test · reply.test · vozes spec)*
- [x] **P1-T6 · Bible library** — 66 books, chapter index, search by reference, word, theme.
  *(search.test: 66 books, 1189 chapters)*
- [x] **P1-T7 · Prayers by emotional state** — 18 states, each with reference, prayer, and
  "when to look for a real person". *(states.test · orar spec)*
- [x] **P1-T8 · Memorisation** — collections, four stages, local spaced repetition.
  *(stages.test · memorizar spec)*
- [x] **P1-T9 · Lectio and sleep mode** — timers, four steps, continuous reading.
  *(session.test · lectio spec)*
- [x] **P1-T10 · Faith path** — stations, levels, silence, check-in without streak reset.
  *(path.test · caminho spec)*
- [x] **P1-T11 · Honest questions** — 60 questions, three traditions with equal weight.
  *(questions.test · perguntas spec)*
- [x] **P1-T12 · Crisis flow** — routing to CVV 188, SAMU 192, Disque 100 before content.
  *(services.test · crise spec · `/ajuda`)*
- [x] **P1-T13 · Accounts and persistence** — auth, progress in Postgres, export and delete.
  *(conta unit suite · conta e2e against Postgres · `/conta/dados`)*

> Phase 1 closed on 2026-12-22 by the verification pass in
> `docs/evidence/verify-2026-12-22-vozes.md`: every item above is backed by a unit test and a
> route serving `200` in production.

## Phase 2 — Voice (out of scope this round)

- [ ] **P2-T1 · Voice engine contract** — `{fala, citacoes[], contexto, recusas[]}` and
  validator.

## Phase 3 — Temtakion voices (Satan + demons of each sin) — PLANNED, NOT STARTED

> Refinement: `docs/planning/2026-12-19-vozes-das-trevas.md`. None of these is `[-]`: do not start
> one until the owner moves it to `[-]` and approves the copy.

- [ ] **P3-T1 · Slice and contract** — shared contract move, `features/trevas/domain/contract.ts`,
  hard-exclusion and banned-term lists.
- [ ] **P3-T2 · Seven capitals catalog** — soberba, avareza, luxúria, inveja, gula, ira, preguiça.
- [ ] **P3-T3 · Thirteen others catalog** — mentira … desânimo (see refinement).
- [ ] **P3-T4 · Satanás page data** — fragments, quoted pericopes, not-unanimous and
  three-traditions blocks.
- [ ] **P3-T5 · Route `/trevas` and card** — hub + per-voice page; way out in the same viewport.
- [ ] **P3-T6 · Tests** — invariants I1–I8, e2e, chat route rejects trevas ids.
- [ ] **P3-T7 · Reference review record** — `docs/content/trevas-review.md`.
- [ ] **P3-T8 · Voice profiles (text direction only)** — no audio UI.
- [ ] **P3-T9 · Parked: audio and any LLM mode** — separate refinement.
