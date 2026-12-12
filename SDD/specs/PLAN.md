# PLAN

> One task in flight. `[-]` is what an agent picks up. Move finished tasks to `history/`.

## Phase 1 — Foundation

- [x] **P1-T1 · Repository, rules and CI** — SvelteKit 5 base, SDD rules installed, CI
  (lint → typecheck → unit → build → e2e → migrations), local Postgres with
  Supabase-compatible roles, design tokens, first screen (Hoje).
- [ ] **P1-T2 · Shared shell and navigation** — rail, mobile tab bar, theme toggle, focus
  management, `+error.svelte`, skip link.
- [ ] **P1-T3 · Story engine** — 72 stations across 13 eras, data module + validation, era
  navigation, position indicator.
- [ ] **P1-T4 · Journeys** — 26 routes, stops, map and keyboard-navigable list.
- [ ] **P1-T5 · Voices and conversation** — voice profiles, conversation modes with citation
  gate.
- [ ] **P1-T6 · Bible library** — 66 books, chapter index, search by reference, word, theme.
- [ ] **P1-T7 · Prayers by emotional state** — 18 states, each with reference, prayer, and
  "when to look for a real person".
- [ ] **P1-T8 · Memorisation** — collections, four stages, local spaced repetition.
- [ ] **P1-T9 · Lectio and sleep mode** — timers, four steps, continuous reading.
- [ ] **P1-T10 · Faith path** — stations, levels, silence, check-in without streak reset.
- [ ] **P1-T11 · Honest questions** — 60 questions, three traditions with equal weight.
- [ ] **P1-T12 · Crisis flow** — routing to CVV 188, SAMU 192, Disque 100 before content.
- [ ] **P1-T13 · Accounts and persistence** — auth, progress in Postgres, export and delete.

## Phase 2 — Voice (out of scope this round)

- [ ] **P2-T1 · Voice engine contract** — `{fala, citacoes[], contexto, recusas[]}` and
  validator.
