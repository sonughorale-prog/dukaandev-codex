# Stage 5 — Review

## What Codex did

- Reviewed all open Stage 3 and Stage 4 PRs (#7, #8, #9) for correctness, injection, secrets, validation, accessibility, and low-end performance.
- Submitted GitHub `COMMENT` reviews on each PR with findings and scope notes.
- Hardened configuration validation and repair, synced reminder/GST flags to their actual configuration, and added malformed-input regression tests.

## Capabilities and model

- Capabilities: GitHub PR/diff review, security and accessibility review, code fixes, regression tests, production build, API coverage run.
- Model: GPT-6 (Codex session model).
- Key prompt: “Review every open PR for bugs, security issues (injection, secrets, input validation), accessibility, and performance on low-end phones. Leave review comments, apply fixes, and record before/after in the evidence file.”

## PR review notes and before/after

| PR | Review findings | Before → after |
|---|---|---|
| #7 Khata template | Bound SQL parameters, amount/name bounds, mock-only sender, mobile layout reviewed. Reminder preview used the UTC date while sends use India Sunday. | Preview could show a reminder as unsent on Sunday morning IST → Stage 4 patch uses `sundayKeyInIndia()` and tests the IST boundary. |
| #8 Builder and generator | Voice is opt-in, text remains available, GST edit is allowlisted, and rendering is escaped by React. Malformed nested config (`fields: [null]`) could throw during validation; feature/reminder state could disagree. | A malformed body could return 500 and inconsistent flags could survive validation → validator now safely rejects malformed entries; bounded repair synchronizes feature and reminder/GST fields. Regression tests added. |
| #9 Tests | Isolated SQLite, fake records, and API flow are covered. Browser voice and PWA behavior are outside this API coverage. | Coverage could be mistaken for whole-product coverage → review records the API-only scope explicitly. |

## Verification

- `pnpm -r build` — passed.
- `pnpm --filter @dukaandev/api test:coverage` — 4 files, 8 tests passed; 86.36% line coverage, 72.64% statements, 69.03% branches, 69.23% functions.
- GitHub reviews: [PR #7](https://github.com/sonughorale-prog/dukaandev-codex/pull/7), [PR #8](https://github.com/sonughorale-prog/dukaandev-codex/pull/8), [PR #9](https://github.com/sonughorale-prog/dukaandev-codex/pull/9).
- Build/test logs are in the Codex execution log; no screenshots captured.

## Mistakes and fixes

- Initial security scan focused on route-level validation and missed malformed nested arrays in the configuration guard. Added malformed nested values to generator tests and made the validator defensive.
- Early coverage included generated `dist` tests, temporarily inflating test count. Test discovery is now restricted to source tests, and the current result is 8 tests across 4 files.
