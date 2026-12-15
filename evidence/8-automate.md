# Stage 8 — Automate

## What Codex did

- Added a pull request CI workflow for frozen install, lint/typecheck, tests, and production build.
- Added a workflow that posts `@codex review` when a PR opens, reopens, or becomes ready for review; existing open PRs were also manually given the review request.
- Added a weekly production dependency audit with a manual workflow dispatch option.
- Added the reusable `skills/add-template/SKILL.md` implementation checklist and documented all automation in README, AGENTS.md, and `docs/automation.md`.

## Capabilities and model

- Capabilities: GitHub Actions authoring, repository automation, reusable skill authoring, local CI command execution, documentation.
- Model: GPT-6 (Codex session model).
- Key prompt: “Add GitHub Actions (lint, test, build on every PR), enable @codex review on pull requests, and add a scheduled task or workflow (for example a weekly dependency check or nightly test run). Add a reusable skill or script for ‘add a new template’. Document all of it.”

## Verification

- `pnpm lint` — passed.
- `pnpm test` — passed: API 4 files/8 tests; web package exits cleanly with no UI tests yet.
- `pnpm build` — passed.
- Workflow review: CI runs for all PR base branches; Codex mention workflow uses a fixed comment body and no checkout; scheduled audit runs Monday 03:00 UTC.
- First hosted CI run found a timezone-dependent date calculation that passed in the local India timezone but failed on Ubuntu. `sundayKeyInIndia` now uses UTC calendar arithmetic after extracting the India date; the corrected [hosted CI run #2 passed](https://github.com/sonughorale-prog/dukaandev-codex/actions/runs/49579277669).
- The scheduled audit was not manually dispatched in this run. GitHub Actions results will appear after the workflow is merged/enabled on the default branch.
- Codex review requests were posted for open PRs #7–#13. The Codex GitHub app must be connected and review processing enabled in Codex settings for mentions to produce reviews.

## Mistakes and fixes

- CI was initially limited to PRs targeting `main`; that would skip stacked feature PRs. Removed the branch filter so all pull requests receive checks.
- Codex review availability is partly account-level. Added an automated mention and documented the required Codex settings; repository workflow code cannot turn on a personal Codex preference.
