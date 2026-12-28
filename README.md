# formue

A visual design-taste workbench for real web applications. Dial component architecture, strict 4px/8px spacing density, typography, dual-mode color tokens, and explicit Anti-Taste guardrails in a live app sandbox—then compile them into deterministic specs for coding agents.

## What `formue` Compiles

- **`SKILL.md` (`≤ 100` lines, zero raw hex):** Lean Agent Skills specification using semantic Tailwind v4 utilities, strict 4/8px spacing density, and explicit Anti-Taste bans.
- **`DESIGN.md`:** Human visual specification containing full Light & Dark hex token tables, exact WCAG 2.1 AA contrast ratios, font loading snippet, and a shareable `#/workbench?t=` permalink.
- **`formue-tokens.css` (`schema: formue/v1`):** Additive Tailwind v4 `@theme inline` tokens (`--fm-*` namespaced CSS variables + `@custom-variant dark`) that import cleanly after `@import "tailwindcss";` without overwriting your `globals.css`.
- **Multi-agent install targets:** Ready-to-drop rules for Claude Code / Antigravity (`SKILL.md`), Cursor (`.cursor/rules/formue-taste.mdc`), and Codex (`AGENTS.md`), plus an offline `.zip` bundle.

## Starter Kits

Twelve WCAG 2.1 AA-verified starter kits ship in `registry/kits/*.json`:

- `pumice-desk` (Light · Comfortable · 1px Border)
- `vernier-ops` (Dark · Compact · Flat Tint)
- `laid-sheet` (Light · Spacious · Hairline)
- `turned-ash` (Light · Spacious · 1px Border)
- `lampblack-room` (Dark · Spacious · Hairline)
- `corbel-hall` (Light · Comfortable · Hard-Edge)
- `shale-ledger` (Dark · Comfortable · Soft Elevated)
- `slipcase-index` (Light · Spacious · 1px Border)
- `pawl-console` (Dark · Compact · 1px Border)
- `baryta-dark` (Dark · Spacious · Hairline)
- `flax-ledger` (Light · Comfortable · Soft Elevated)
- `fiducial-ops` (Dark · Compact · Hard-Edge)

## Local Development

```bash
npm install
npm run dev
```

## Verification

```bash
npm run verify:release   # Vitest + kit schema/Tailwind v4 compile + craft-lint + build + verify-dist
npm run qa:visual        # Headless Chromium visual & responsive QA across 1440px, 1280px, and 375px
```
