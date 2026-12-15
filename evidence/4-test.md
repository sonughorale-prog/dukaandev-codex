# Stage 4 — Test

## What Codex did

- Added unit tests for integer paise balance arithmetic and amount validation.
- Added reminder scheduling tests for the India local Sunday key and once-per-week deduplication.
- Added an HTTP integration/E2E flow covering request interpretation, app creation, customer GSTIN, credit/payment entries, GST follow-up edit, balance recalculation, and reminder preview.
- Added API validation/injection safety checks and a V8 coverage command (`pnpm --filter @dukaandev/api test:coverage`).
- Fixed three issues found during review/testing; details below.

## Capabilities and model

- Capabilities: code edits, API integration testing, unit testing, coverage measurement, bug fixing, production build.
- Model: GPT-6 (Codex session model).
- Key prompt: “Add unit tests (balance calculation, reminder scheduling, edit flow), API tests, and one end-to-end test of the full flow. Report coverage. Deliberately find 3 bugs, fix them, and record each in the evidence file.”

## Verification results

- `pnpm -r build` — passed (API TypeScript and web TypeScript/Vite production build).
- `pnpm --filter @dukaandev/api test:coverage` — 3 test files, 6 tests passed.
- Coverage: statements 69.94%, branches 58.68%, functions 68.57%, lines 82.06%. Coverage includes `server.ts` at 0% because executable server startup is excluded from the integration fixture; overall line coverage is 82.06%.
- Build and test output were captured in the Codex execution log; no screenshots were captured.

## Bugs found and fixed

1. **Reminder preview used a UTC date as the Sunday dedupe key.** Around Sunday morning in India, the UTC date can still be Saturday, so preview could disagree with reminders already sent for the India Sunday. The preview now calls `sundayKeyInIndia`; boundary tests cover Saturday night IST and Monday after the Sunday.
2. **Turning off the weekly reminder changed only the feature flag.** The saved configuration could still have `reminder.enabled=true`, so the scheduler would keep sending mock reminders. The builder toggle now updates both fields.
3. **Seed configuration used `gstNumber` while the generator and edit flow use `gstin`.** The disabled field did not match the GST field that follow-up edits enable. The seed key now consistently uses `gstin`.

## Mistakes and fixes during testing

- The first reminder boundary expectation accidentally chose a UTC instant that was already Sunday in India; corrected the fixture to Saturday 23:30 IST.
- The first test setup closed shared in-memory SQLite instances between cases and one SQL injection assertion used a missing app, which only tested a 404 path. Switched to a fresh database per case and tested SQL-like input on a real app, plus invalid amount validation.
- The test-only balance input initially required full ledger record fields despite the reducer using only entry type and amount. Narrowed the helper signature to the fields it actually reads.
- Vitest initially picked up compiled tests in `dist` as well; constrained test discovery to `src/**/*.test.ts`.
