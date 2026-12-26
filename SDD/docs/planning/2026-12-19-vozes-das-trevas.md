# Refinement: Temtakion voices — Satan and the demons of each sin (vozes das trevas)

Status: **planned, not started.** Nothing here is implemented. The owner must move one task in
[`../../specs/PLAN.md`](../../specs/PLAN.md) to `[-]` before any agent touches code.

Date: 2026-12-19 · Owner request: "temos que entender que o mal está à porta, existe tentação
sempre, e seguir o caminho de Deus para não cair nela — colocar também as palavras e a história de
Satanás, e os demônios de cada pecado e de cada coisa ruim."

## 🧠 Problem

Today the app shows light voices only: apostles and a few witnesses, each speaking in the first
person anchored in a verse (`src/lib/features/vozes/domain/voices.ts`). An adult who wants to
recognise temptation has nowhere to read what the Scripture puts on the tempter's side, and so the
app can look like it only talks about comfort, never about the lie. The gap is not "more content":
without an explicit frame, giving evil a voice inside a prayer app is how an app harms people
(scrupulosity, "you are possessed", shaming, antisemitism, glamour).

Product rules that are **not negotiable** for this feature (APP.md § Product rules):

1. Bible, not religion — three traditions at equal weight.
2. Text first — every line carries a reference; no reference, no line.
3. Never speak as God — and by extension, never let the darkness claim God's authority.
4. Crisis leaves the app before any content.
5. Free and clean — no network, no AI, no tracking in this feature.
6. Accessible — AA, 44px, 320px, reduced motion.

## 🎯 Objective

A section called **Trevas** in which a reader can (a) read what Scripture *narrates and quotes* of
Satan and of the temptation of each sin, and (b) always, in the same card, read the way out with a
verse. Success = every temptation card opens with speech, lie, and the way out visible (measured
by e2e), zero invented references, zero shaming language, and the crisis gate still fires first
for any user text.

## 🗺️ Scope

- [ ] Includes: a new vertical slice `features/trevas`; catalog of **1 adversary (Satanás)** and
      **20 temptation voices** (7 capital sins + 13 other sins/hard things); route `/trevas` +
      per-voice page; a "three traditions" note on who the adversary is; the way-out pair on every
      card; tests; voice *profiles* (text direction) only if audio is later approved.
- [ ] Excludes (mandatory):
      - **Free chat with demons or with Satan**, in v1 and by default. No LLM endpoint for this
        feature. If the owner wants it later, it is a separate refinement with its own gates.
      - **Audio / recorded or synthesised voices** in v1 (app-wide rule: audio generation is a
        later round; voice clips need recordings and a separate budget).
      - **Possession, exorcism, diagnosing** anything — the app never says a person "has" a spirit.
      - **Demons of suicide, self-harm, illness/disability, and of any identity or group of
        people** (see invariants — a hard exclusion list).
      - **Infernal imagery** that is not in the text (Dante, Milton, horns, pitchfork).
      - Any change to `VOICES`, the existing `reply.ts` gates, or the `/vozes` flow.

## 🧩 Entities and invariants

### Entities (pure TS data, like `voices.ts`)

```ts
type TemptationId = string; // 'soberba' | 'avareza' | ...

type Temptation = {
  id: TemptationId;
  name: string;            // 'Soberba'
  kind: 'pecado' | 'coisa-ruim';
  whisper: string;         // 1–2 sentences: the temptation as narrated in the text
  lie: string;             // the promise it makes, in one clause
  references: string[];    // all shaped like REFERENCE_PATTERN
  wayOut: string;          // what the Scripture answers, one sentence
  wayOutReferences: string[];
  audioProfile?: string;   // key in voice-profiles.json — present only for text direction
};

type Adversary = {
  id: 'satanas';
  fragments: Fragment[];   // {text, reference} — what the text narrates
  quoted: Fragment[];      // ONLY what the text puts in his mouth, with reference
  notUnanimous: string[];  // refs some traditions read differently
};
```

### Invariants (each one becomes a unit test)

- **I1 — Catalog size and shape.** Exactly 20 temptations: 7 capitals (soberba, avareza, luxúria,
  inveja, gula, ira, preguiça) + 13 others (mentira, medo, dúvida, ansiedade, ódio, amargura,
  calúnia, vaidade, embriaguez, cobiça, ingratidão, discórdia, desânimo). Unique ids.
- **I2 — Every reference is real-shaped and present.** `REFERENCE_PATTERN` accepts it, and the
  reference exists in a checked-in list of books/chapters/verses (`bible-index.ts`) rather than a
  free string. Today's corpus is fragments only; this slice carries its own index.
- **I3 — The way out is never absent.** `wayOutReferences.length >= 1` for every temptation, and
  the UI cannot render `whisper` without the `wayOut` block in the same viewport.
- **I4 — Quoted, not authored.** `quoted` accepts only references from the satan-pericope list
  (Jó 1:6-12, Jó 2:4-5, Zc 3:1-2, Mt 4:1-11, Lc 4:1-13, Jo 8:44, 2Co 11:14, Ef 6:11-12, Tg 4:7,
  1Pe 5:8-9, Ap 12:7-12, Ap 20:1-3, Ap 20:7-10, 1Cr 21:1 with 2Sm 24:1 alongside). Any other ref
  fails the catalog test.
- **I5 — Hard exclusion list.** No id or name may match: suicídio, morte, auto-mutilação, doença,
  câncer, deficiência, qualquer nação, povo, religião, raça, género, orientação, corpo, idade.
  A test fails the build if one appears.
- **I6 — No shaming and no possession.** Banned terms in catalog text (case/diacritic
  insensitive): "possesso", "possessão", "endemoninhado", "condenado", "você peca", "você está",
  "Deus te odeia", "exorcismo". Asserted by test over every string.
- **I7 — Neutrality.** The adversary page carries the three-traditions block (Catholic, Orthodox,
  Protestant) with equal visual weight and a line saying they differ. Is 14:12-15 and Ez 28:11-19
  are shown only as `notUnanimous` (traditional reading, not unanimous in scholarship).
- **I8 — Scripture's own tension is shown, not hidden.** For 1Cr 21:1 the page also shows
  2Sm 24:1; no commentary picking a side.

## 🏗️ Architecture decisions

| Decision | Alternative | Why |
| --- | --- | --- |
| New slice `src/lib/features/trevas/` (domain/application/ui) | adding to `features/vozes` | Vozes is light voices + chat contract; mixing puts temptation inside the chat whitelist and breaks "one slice, one folder". No cross-feature import: the shared `Reply`/`REFERENCE_PATTERN` move to `src/lib/shared/vozes/contract.ts` (a promoted refactor task, no behaviour change). |
| Static TS catalog, no database | Postgres table | Same pattern as `voices.ts`; works offline; reviewable in `git diff`; no PII. |
| Text-only v1, no `/api` call | model-generated temptations | Product rule 5 (free and clean) and cost; generated evil voice is a safety risk for zero gain. Audio later via `voice-profiles.json` direction, not before. |
| Whisper is a *narration* in the third person, not "the demon speaking to you" | first-person "you are worthless" | Shaming risk and scrupulosity. The text narrates what temptation says; the reader is never addressed by the voice. |
| The way-out block is the contract of the card, not a button | "worried the card is long" | A card that shows only the lie is harm. I3 makes the pair structural and tested. |
| Route `/trevas`, linked from the rail under Vozes | `/demonios` | "Trevas" is what the app says; the content keeps the Scripture's own names. |

## ⚠️ Risks

| Risk | Mitigation |
| --- | --- |
| Reader with scrupulosity/religious OCD reads it as an accusation | narration not second person (decision above); no "possessed"; crisis gate untouched and tested; the card footer always repeats "não é uma acusação à pessoa". |
| A demon of "cada coisa ruim" slides into bigotry | I5 exclusion list, tested; catalog review is a checklist, not taste. |
| Invented or wrong verse | reference index + curator review file `docs/content/trevas-review.md` listing each ref and who checked it against a public-domain Almeida text; a test asserts the review file covers every ref (count, not prose). |
| Verse copyright | only references and short paraphrases as the existing voices do; no long verbatim translation text. |
| A later "chat with the demon" request reusing `/api/vozes/chat` | the chat route whitelists `VOICES` only; trevas ids are rejected by zod and a test covers 400. |
| Voice audio recordings don't exist for these 20 | audio explicitly out of v1; only `direction` strings, no UI that implies it plays. |
| Tone becomes horror attraction | copy rule: no adjective gore; every screen has one sentence of purpose; review by owner before merge. |

## 🪓 Task breakdown (each ≤ 1 h, none started)

1. **T-VT-1 · Contract and slice** — move `REFERENCE_PATTERN`/`Reply` to `shared/vozes/contract.ts`
   (no behaviour change), create `features/trevas/domain/contract.ts` with the types above and the
   hard-exclusion / banned-term lists as data.
2. **T-VT-2 · Seven capitals catalog** — soberba (Pv 16:18; 1Jo 2:16 → Fp 2:3-4; Tg 4:6), avareza
   (Mt 6:24; 1Tm 6:9-10 → Lc 12:15; 1Tm 6:6-8), luxúria (Mt 5:28; 1Co 6:18-20 → Sl 119:9;
   2Tm 2:22), inveja (Tg 3:14-16; Pv 14:30 → Tg 3:17-18), gula (Pv 23:20-21; Fp 3:19 → Pv 25:16),
   ira (Ef 4:26-27; Tg 1:19-20 → Ef 4:32; Rm 12:21), preguiça (Pv 6:6-11; 2Ts 3:10 → Pv 24:30-34;
   Cl 3:23).
3. **T-VT-3 · Thirteen others** — mentira (Jo 8:44; Cl 3:9-10 → Jo 8:32; Ef 4:25), medo (2Tm 1:7 →
   Sl 27:1; Js 1:9), dúvida (Tg 1:6-8 → Tg 1:5; Mc 9:24), ansiedade (Mt 6:25-34; Fp 4:6-7 → same
   passage), ódio (1Jo 3:15 → 1Jo 4:20-21; Mt 5:44), amargura (Ef 4:31; Hb 12:15 → Ef 4:32; Cl 3:13),
   calúnia (Tg 4:11 → Ef 4:29; Pv 11:13), vaidade (Ec 1:2 → Mt 6:1-4), embriaguez (Pv 23:29-35;
   Ef 5:18 → Ef 5:18b; Gl 5:19-21), cobiça (Cl 3:5; Ex 20:17 → Lc 12:15; Hb 13:5), ingratidão
   (2Tm 3:2; Lc 17:11-19 → 1Ts 5:18), discórdia (Pv 6:16-19 → Pv 15:1; Rm 12:18), desânimo
   (Sl 42:5; Pv 24:10 → Sl 40:1-3; Is 41:10). Every ref in the index (I2).
4. **T-VT-4 · Satanás page data** — fragments and `quoted` from the pericope list (I4); the
   `notUnanimous` block (Is 14; Ez 28; 1Sm 16 / 2Sm 24 pair); three-traditions text.
5. **T-VT-5 · Route `/trevas` and the card** — hub (adversary entry + 20 cards), per-voice page;
   card layout where the way out is inside the same viewport; rail link; `<h1>`; focus.
6. **T-VT-6 · Tests** — unit for I1–I8 and the review-file count; e2e: 20 cards, keyboard-only
   path, whisper never present without way out, 320px no overflow, contrast measured ≥ 4.5,
   reduced motion, screen-reader order; chat route rejects trevas ids (400).
7. **T-VT-7 · Review record** — `SDD/docs/content/trevas-review.md`: each ref, checker, date,
   translation compared (public-domain Almeida). Test asserts coverage.
8. **T-VT-8 · Voice profiles (text only)** — add `role: 'adversary' | 'temptation'` and `direction`
   entries to `voice-profiles.json`; no audio UI, no TTS call; schema test for existing entries
   unchanged.
9. **T-VT-9 · Later (not this phase)** — recording/synthesis pipeline for the new voices; a
   guided, non-free "tentação → caminho" audio mode; any LLM use gets its own refinement and gates.
   Parked.

## ✅ Definition of Done

- [ ] `/trevas` serves 1 adversary and 20 temptation voices; every card has whisper + way out visible
      at 320 px without scrolling through a modal (e2e asserts both in the viewport on desktop).
- [ ] I1–I8 unit tests green; catalog review file covers 100% of references.
- [ ] `pnpm run check`, `pnpm exec vitest run`, `pnpm exec playwright test`, `pnpm run lint` green.
- [ ] No network call in the feature; no AI model; no audio files.
- [ ] The chat route returns 400 for any trevas id; the existing crisis gate is unchanged and its
      tests still pass.
- [ ] Owner approves the copy (tone) before merge.

## Open questions for the owner (defaults chosen, say if you disagree)

1. Route `/trevas` (default) or `/tentacoes`? — **default `/trevas`.**
2. Do you want the 20 list exactly, or do we cut/rename some? — **default: the 20 above**, catalog
   is data, adding one later is a one-file change.
3. Audio in the same phase? — **default: no, text first (T-VT-9).**
4. Free chat with these voices? — **default: no.** It would contradict "free and clean" and needs
   gates of its own.
