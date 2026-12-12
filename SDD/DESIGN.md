# DESIGN — VOZES

> Router: tokens in §1, type in §2, components in §3, motion in §4, accessibility in §5.

## 1. Tokens

Parchment and ink. One accent, gold `#8f6329`, used as signal — never decoration.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--color-parchment` | `#efe6d5` | `#131110` | page background |
| `--color-parchment-deep` | `#e6d9c0` | `#191613` | rail, raised bands |
| `--color-card` | `#fffdf7` | `#1c1813` | card surface |
| `--color-ink` | `#171310` | `#f2e8d5` | primary text |
| `--color-ink-soft` | `#3c332b` | `#dccfb6` | secondary text |
| `--color-muted` | `#786857` | `#c3b39a` | labels, captions |
| `--color-gold` | `#8f6329` | `#d9ac64` | focus, accent, mark |
| `--color-line` | `#dccdb4` | `#3a3228` | 1px borders |
| `--color-ox` | `#7c2f2f` | `#d99a8a` | warnings, crisis, destructive |

Never pure black, never pure white. Dark mode flips the tokens on `.dark`; there is no second
stylesheet.

## 2. Typography

| Role | Font | Size |
| --- | --- | --- |
| Scripture | serif stack (`Georgia`) | 1.375rem / 1.62 |
| Interface | system sans | 0.9–1.02rem |
| Labels | system sans, uppercase | 0.6875rem, tracking 0.16em |

**Serif only where Scripture is quoted.** Interface text is never serif — the distinction is
the whole point: the reader must see instantly what is text and what is the app talking.

## 3. Components

| Component | Rule |
| --- | --- |
| Card | `--color-card` surface, 1px `--color-line`, radius 14px, padding 22–38px |
| Action tile | min-height 88px, label serif 1.1rem, detail muted 0.8rem |
| Rail | sticky, 248px, parchment gradient, current item gold 14% tint |
| Button | min-height 44px, 1px border, gold border on hover |
| Crisis block | `--color-ox` border, real phone numbers as `tel:` links, before any verse |

## 4. Motion

Transitions ≤ 200ms, ease-out. `prefers-reduced-motion: reduce` sets every duration to
0.01ms. Nothing animates that carries meaning.

## 5. Accessibility

WCAG 2.2 AA minimum. Contract: 44px targets, 320px with zero horizontal scroll, 400% zoom
without loss, visible 3px gold focus ring, semantic landmarks, one `h1` per screen, real
`<button>`/`<a>` (never a clickable div), `aria-current` on navigation, and every state
reachable by keyboard alone.
