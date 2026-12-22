# VOZES

Conversar com as vozes da Bíblia — não com uma religião. Texto primeiro: sem citação, a resposta é "não sei".

Static-first SvelteKit app. Free, no ads, no paywall, no tracking, no denominational doctrine.

## Stack

| Layer     | Choice                                        |
| --------- | --------------------------------------------- |
| Framework | SvelteKit 2 + Svelte 5 (runes), SSR           |
| Styling   | Tailwind v4 (CSS-first tokens) + scoped CSS   |
| Database  | Postgres 16 locally, Supabase in production   |
| Tests     | Vitest (unit, integration) + Playwright (E2E) |
| Rules     | SDD — see [`AGENTS.md`](./AGENTS.md)          |

## Run

```bash
pnpm install
pnpm run db:up        # postgres on 127.0.0.1:55432, supabase-compatible roles
pnpm run db:migrate
pnpm run dev
```

```bash
pnpm run check             # svelte-check
pnpm exec vitest run       # unit
pnpm exec playwright test  # e2e (builds and previews)
```

## Where things live

```text
src/lib/features/<domain>/   vertical slice: domain · application · infrastructure · ui
src/lib/shared/              tokens, utilities, generic components
src/routes/                  routes render; +page.server.ts loads and mutates
SDD/                         the rules — start at SDD/AGENTS.md
```

Design language: parchment and ink, gold `#8f6329`, serif only where Scripture is quoted.
Reference screens from the Stitch exploration live in `design/reference/`.
