# Contributing to formue

Thank you for helping grow `formue`'s starter kit and domain add-on registry.

## Submitting a Starter Kit (`registry/kits/<slug>.json`)

1. Open the **`formue` Workbench** (`#/workbench`) and dial your layout, cards, tables, density, corners, typography, dual-mode colors, and built-in Anti-Taste rules.
2. Confirm there are **zero WCAG 2.1 AA contrast warnings** in the canvas toolbar (both Light and Dark modes are audited).
3. Click **Export → Kit JSON** (or visit `#/submit` → **Download kit JSON**) and save the file to `registry/kits/<your-slug>.json`.
4. Set `"author"` to your exact GitHub username (`"formue"` is reserved for official kits) and keep `"license": "CC0-1.0"`.
5. Run the local validator before opening a PR:
   ```bash
   npm ci
   npm run validate:kits
   ```
6. Open a pull request touching **only** `registry/kits/<your-slug>.json`.

## Submitting a Domain Add-on (`registry/addons/<slug>.json`)

Domain add-ons provide composable natural-language agent rules (for example, data-table ergonomics or keyboard accessibility):

- Maximum **6 single-line rules** (`4–100` characters each)
- **Zero raw hex literals**, zero markdown code fences, zero HTML
- Every domain add-on PR requires explicit human security review before merge

## What to Expect in Pull Request CI

- **First-time contributors:** GitHub Actions pauses automated workflow runs for first-time external contributors until a maintainer clicks **Approve and run**. This is normal and protects the repository.
- **Automated checks:** `Registry Validate` checks file allowlists, author identity, dual-mode WCAG 2.1 AA contrast, OKLab ΔE near-duplicate rejection, `≤ 100`-line zero-hex `SKILL.md` compilation, and real Tailwind v4 CSS compilation.
- **Preview artifacts:** Once `Registry Validate` passes, `Registry Preview` renders Light & Dark previews and posts a direct link to the preview artifact on your PR.
