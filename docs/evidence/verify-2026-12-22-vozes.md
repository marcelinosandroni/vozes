# Verification — vozes (2026-12-22)

Audit of `/home/ec2-user/vozes` at `main` = `1eeb3b0`, production
`https://vozes.marcelinosandroni.com`. Two-way work in `develop`; **production was not
modified**.

## 1. Routes in production

`curl -sS -o /dev/null -w '%{http_code}' https://vozes.marcelinosandroni.com<path>` —
2026-12-22 12:11 -03.

| Route         | Code                                               |
| ------------- | -------------------------------------------------- |
| `/`           | 200                                                |
| `/vozes`      | 200                                                |
| `/historia`   | 200                                                |
| `/caminho`    | 200                                                |
| `/orar`       | 200                                                |
| `/memorizar`  | 200                                                |
| `/biblioteca` | 200                                                |
| `/jornadas`   | 200                                                |
| `/perguntas`  | 200                                                |
| `/entrar`     | 200                                                |
| `/conta`      | 303 → `/entrar?de=%2Fconta` (expected, signed out) |
| `/lectio`     | 200                                                |
| `/ajuda`      | 200                                                |
| `/ajustes`    | 200                                                |
| `/jornada`    | 200                                                |
| `/espirito`   | 200                                                |

## 2. CI (GitHub Actions)

`gh run view 50685275951` — `main` @ `1eeb3b0`, conclusion `success`, all three jobs green:

- `lint · typecheck · unit · build` — success
- `e2e · playwright` — success
- `migrations · postgres` — success

Same for `50494115874` @ `e7aff45`.

Local gates on this branch (exit codes from real runs):

| Command                                                                          | Exit | Result                                        |
| -------------------------------------------------------------------------------- | ---- | --------------------------------------------- |
| `pnpm run lint`                                                                  | 0    | All matched files use Prettier code style     |
| `pnpm run check`                                                                 | 0    | svelte-check found 0 errors and 0 warnings    |
| `pnpm exec vitest run --coverage`                                                | 0    | 29 files, 318 tests passed                    |
| `pnpm run build`                                                                 | 0    | adapter-vercel done                           |
| `pnpm run db:migrate` (twice)                                                    | 0    | 2 applied, then `database already up to date` |
| `pnpm exec playwright test` (subset: `conta`, `routes`, `version-badge`, `home`) | 0    | 56 passed (2.3m)                              |

Full local e2e on the unchanged `main` tree: **240 passed, 10 failed (11.3m)**. All ten
failures were timing under CPU contention on this host (auto-update reload polling,
`:focus` tab walk, spirit animation, first-click tab hydration in `conta`): the failing
specs pass in isolation (`conta.spec.ts -g "create account"` → **2 passed**;
`auto-update.spec.ts --workers=1` → passed). CI on the same commit is green, so these are
local flakiness, not regressions — tracked as a P2 improvement below.

## 3. Branches `feat/*` — all stale, safe to delete

`git cherry origin/main origin/feat/<branch>` marks a commit `-` when its patch is already
in `main` (squash merge). `vozes-v2` was squash-merged as PR #26 and differs from `main`
only in the two commits that came after the merge.

| Branch            | Ahead/behind main | State                                                                                                                             |
| ----------------- | ----------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `feat/biblioteca` | 1 / 28            | `-` merged (PR history)                                                                                                           |
| `feat/crise`      | 1 / 28            | `-` merged                                                                                                                        |
| `feat/historia`   | 1 / 28            | `-` merged                                                                                                                        |
| `feat/lectio`     | 1 / 28            | `-` merged                                                                                                                        |
| `feat/som-ceu`    | 1 / 6             | `-` merged (PR #23)                                                                                                               |
| `feat/vozes-v2`   | 27 / 3            | squash-merged as PR #26; diff vs main = `docs/DEPLOY.md`, `db/migrations/001_initial.sql` only (those two are newer main commits) |

No unmerged work exists on any branch. Deleted on `origin` after this PR.

## 4. Production deployment and database

### Database: connected (previous "DB not ligado" is resolved)

- Vercel env `DATABASE_URL` exists on Production, Preview, Development (created 2d ago).
- Read-only query as `vozes_app` through the session pooler:
  `schema vozes exists: true`; tables `vozes.profiles`, `vozes.progress`,
  `vozes.sessions`, `vozes.user_settings`, `vozes.schema_migrations`;
  migrations `001_initial.sql`, `002_sessions.sql`; rows `profiles=0 sessions=0 progress=0`.
- Read path proven through the deployed app without writing: `POST /entrar?/signIn` with an
  unknown e-mail → `400`, page carries `E-mail ou senha não conferem.` (would be `500` if
  `DATABASE_URL` were missing).
- Local flow proven in `tests/e2e/conta.spec.ts`: create account → check-in on `/caminho` →
  reload keeps progress → export JSON → delete account; **2 passed** against Postgres.

### Deployment: auto-deploy is configured, but prod is 2 commits behind `main`

- `vercel api /v9/projects/<id>` → `gitProviderOptions: {createDeployments: "enabled",
disableRepositoryDispatchEvents: false}`; `link.productionBranch = main`; deploy hook
  `prod-main` present.
- Latest production deployment `dpl_2XDMUYh5aZTQr2vDgwkYLhRT6DQz` (2026-12-20 22:02 UTC) is a
  manual redeploy of `dpl_4sNfDERuGcXoW62BbCkmFZ9iYGvU`, both from `e7aff45`.
- Pushes of `241ef4f` (18:53 -03) and `1eeb3b0` (18:56 -03) on 2026-12-20 produced **no**
  deployment. Either they landed before `createDeployments` was switched back to enabled, or
  the hook is not firing; needs a probe push to a non-production branch (safe) or a Vercel
  dashboard check.
- `GET /version.json` on prod: `{"commits": 10, "sha": "e7aff45", "builtAt":
"2026-12-20T22:03:07.018Z"}` → the header badge reads `v0.1.10`, while `main` has 29
  commits (`v0.1.29` locally). Vercel clones shallow (depth 10), so `git rev-list --count`
  in `scripts/version.mjs` reports 10 on every production build. The badge is decorative
  there, not a version.

## 5. PLAN / CHANGELOG

- `SDD/specs/PLAN.md` had P1-T2 … P1-T13 open although every feature ships and is tested.
  Closed in this PR with the test that backs each item.
- No changelog existed for the app (`SDD/docs/CHANGELOG.md` is the SDD kit's own changelog,
  versions 0.1.x → 0.10.0 of `create-sdd-ai-stack`). Added root `CHANGELOG.md` for vozes.
- `package.json` version is `0.1.0`; the badge derives `v0.<minor>.<commits>` so the package
  version patch is never read.

## 6. Incident found during the audit (fixed in this PR)

The local Postgres port `54322` is the **Supabase CLI default** and was already bound by
another project's container on this host. `pnpm run db:migrate` with no `DATABASE_URL` fell
back to `127.0.0.1:54322` and created `profiles`, `progress`, `sessions`, `user_settings`,
`schema_migrations` (and added `profiles.password_hash`) in **that** database.

Containment (immediate): the five tables were dropped from that database
(`drop table ... cascade`, verified 0 rows left in `pg_tables` / `pg_policies`); the other
project's own tables (`accounts`, `bills`, …) were untouched.

Fix (this PR): local Postgres moves to `127.0.0.1:55432` in `docker-compose.yml`,
`.env.example`, `scripts/migrate.mjs`, `src/lib/features/conta/infrastructure/db.ts`,
`playwright.config.ts`, `tests/global-setup.ts`, `tests/e2e/conta.spec.ts`,
`.github/workflows/ci.yml`, `README.md`. Verified: `pnpm run db:up` → `Healthy`,
`pnpm run db:migrate` (no env) → `2 migration(s) applied`, rerun → `database already up to
date`; conta e2e green with the new default.

## 7. Prioritised improvements

### P0 — production correctness

1. **Deploy `main` (`241ef4f` + `1eeb3b0`) to production** — prod is missing the
   Supabase-safe migration and the deploy docs. Requires explicit approval; not done here.
2. **Confirm auto-deploy on push** — setting says `enabled`, but the last push produced no
   deployment. Probe with a `develop` push; if no preview appears, re-link the GitHub
   integration.

### P1 — this sprint

3. **Fix the version badge on Vercel** — shallow clone makes the patch always `10`
   (`v0.1.10` ≠ 29 commits). Options: `git fetch --unshallow` in `buildCommand` (needs
   credentials), or fall back to `package.json` version + sha when
   `git rev-parse --is-shallow-repository` is true.
4. **Stop tracking `src/lib/shared/version.generated.ts` and `static/version.json`** —
   every `build`/`dev` dirties the tree. Ignore them and run `node scripts/version.mjs`
   before `check` (add `precheck`), so CI stays green.
5. **Run `develop` through CI + Vercel preview** — done in this PR (CI triggers on
   `develop`); verify a preview deployment appears on the next push.
6. **`SDD/specs/PLAN.md` archiving** — close the phase: write
   `specs/history/phases/`, tag `v0.1.0` (repo has no tags at all).

### P2 — quality

7. **E2E determinism** — 10/250 fail under CPU load (animation timings, keyboard walk,
   tab click before hydration). Lower workers locally, add `waitForFunction` on hydration
   in `conta.spec.ts`, or gate animations behind `prefers-reduced-motion`.
8. **Three.js performance** — `spirit/art.ts` and journey scenes render software WebGL
   under headless; check frame cost on a real phone and lazy-load scenes below the fold.
9. **Accessibility audit** — axe pass on `/vozes`, `/biblioteca`, `/jornadas`; the suite
   already asserts 44px targets and 320px width, not contrast or landmarks.
10. **PWA / offline** — no manifest, no service worker; the app is static-first and would
    benefit (read offline; progress queue).
11. **Coverage floors** — `shared/spirit` and `youtube.ts` sit near 0% lines; add a floor
    like the sibling repos once the scene code stops moving.
12. **Repository hygiene** — enable "delete branch on merge" on GitHub; add
    `CONTRIBUTING`/branch model note (`develop` → `main` only with approval).

## 8. Quick wins shipped in this PR (to `develop`)

1. `develop` branch created from `main`; CI triggers on `develop` (PR + push).
2. `SDD/specs/PLAN.md` — P1-T2 … P1-T13 closed, each with the test that proves it.
3. Root `CHANGELOG.md` — 0.1.0 section, honest to what is deployed and verified.
4. Local Postgres port `54322` → `55432` (collision with Supabase CLI caused the incident
   above); verified with fresh `db:up` + `db:migrate` + conta e2e.
5. This evidence file.
