## Submission Type
- [ ] Starter Kit (`registry/kits/<slug>.json`, `schema: "formue/v1"`)
- [ ] Domain Add-on (`registry/addons/<slug>.json`, `schema: "formue-addon/v1"`)

## Summary
- **Slug:** `<!-- e.g. slate-analytics -->`
- **Archetype / Use Case:** `<!-- e.g. Dark B2B observability dashboard -->`

## Pre-Flight Checklist
- [ ] Touches **only** `registry/kits/<slug>.json` or `registry/addons/<slug>.json` (no `src/`, `scripts/`, or `.github/` edits)
- [ ] `author` matches my exact GitHub username
- [ ] `license` is `"CC0-1.0"`
- [ ] Passes `npm run validate:kits` locally (dual-mode WCAG 2.1 AA, OKLab ΔE uniqueness, `SKILL.md ≤ 100` lines, Tailwind v4 compile)
- [ ] If submitting a Domain Add-on: `≤ 6` single-line rules (`≤ 100` chars each), zero raw hex literals, zero security-weakening directives
