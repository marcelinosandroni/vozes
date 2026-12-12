# APP STACK

| Piece | Version | Why |
| --- | --- | --- |
| Node | 22 | Verified in CI |
| Package manager | **pnpm 12** | One lockfile; `allowBuilds: esbuild` in `pnpm-workspace.yaml` |
| SvelteKit | 2.x | Routing, SSR, form actions, adapters |
| Svelte | 5.x (runes) | `$state`, `$derived`, `$props` |
| Tailwind | 4.x | CSS-first `@theme`, ports Stitch markup directly |
| Postgres | 16 | Supabase-compatible roles and RLS |
| Vitest | 3.x | unit + integration |
| Playwright | 1.x | E2E, both viewports |
| Deploy | Vercel | adapter-vercel, nodejs22.x |

Rules for this stack: [`stacks/svelte.md`](./stacks/svelte.md),
[`stacks/testing.md`](./stacks/testing.md), [`stacks/ci.md`](./stacks/ci.md),
[`stacks/database.md`](./stacks/database.md).
