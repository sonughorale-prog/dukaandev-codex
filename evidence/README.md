# DukaanDev Codex evidence pack

## Eight-stage summary

| Stage | Codex work and capabilities | Evidence | Durable references |
|---|---|---|---|
| 1. Understand | Product framing, India shopkeeper research, source synthesis | [Stage 1](1-understand.md), [research addendum](1-understand-research.md) | [`docs/problem.md`](../docs/problem.md), commits `619a9a6` |
| 2. Plan | PRD, architecture/data model, milestones, AGENTS.md, GitHub issues | [Stage 2](2-plan.md), [artifact addendum](2-plan-artifacts.md) | Public repo issues #1–#6, [`docs/`](../docs/) |
| 3. Build | Khata UI/API, generator, voice builder, PWA, build checks, feature PRs | [Stage 3](3-build.md) | [PR #7](https://github.com/sonughorale-prog/dukaandev-codex/pull/7), [PR #8](https://github.com/sonughorale-prog/dukaandev-codex/pull/8) |
| 4. Test | Unit/API/E2E tests, 3 bug fixes, coverage reporting | [Stage 4](4-test.md) | [PR #9](https://github.com/sonughorale-prog/dukaandev-codex/pull/9), 82.06% line coverage at Stage 4 |
| 5. Review | Review of open PRs, security/accessibility/performance checks, validation fixes | [Stage 5](5-review.md) | Reviews on #7–#9; [fix PR #10](https://github.com/sonughorale-prog/dukaandev-codex/pull/10) |
| 6. Document | README, setup/env, contributing, fake seed data | [Stage 6](6-document.md) | [PR #11](https://github.com/sonughorale-prog/dukaandev-codex/pull/11) |
| 7. Ship | Runnable and hosted production release; Render health/API/UI verified | [Stage 7](7-ship.md) | [PR #12](https://github.com/sonughorale-prog/dukaandev-codex/pull/12), [deployment PR #14](https://github.com/sonughorale-prog/dukaandev-codex/pull/14), [live demo](https://dukaandev-demo.onrender.com/app/demo-khata) |
| 8. Automate | PR CI, Codex review request, weekly audit, add-template skill | [Stage 8](8-automate.md) | [PR #13](https://github.com/sonughorale-prog/dukaandev-codex/pull/13), `.github/workflows/` |

## Model, prompts, and artifacts

- Model used across these stages: **GPT-6**, as reported by the Codex session. Stage files record the stage prompt and capabilities used.
- The key prompts are preserved in each per-stage evidence file. Stages 1 and 2 have follow-up addenda because their initial artifacts were expanded after the first stage commits.
- Screenshots were not captured. Durable evidence is the public repository, linked PRs/issues, build/test output recorded in the per-stage files, and the local Codex execution log for the command outputs.
- No customer data or credentials were used. Demo records are synthetic; the WhatsApp adapter is local-only.

## Stage evidence index

- [1 — Understand](1-understand.md) and [research addendum](1-understand-research.md)
- [2 — Plan](2-plan.md) and [planning artifact addendum](2-plan-artifacts.md)
- [3 — Build](3-build.md)
- [4 — Test](4-test.md)
- [5 — Review](5-review.md)
- [6 — Document](6-document.md)
- [7 — Ship](7-ship.md)
- [8 — Automate](8-automate.md)

## Evidence limitations

- Stage 4 coverage is API/source coverage, not browser UI coverage. The web workspace currently has no UI tests.
- Hosted CI run #4 passed on deployment PR #14; run #3 passed on PR #13 after a timezone-specific test failure was fixed. The weekly dependency audit is scheduled on the default branch.
- Live Render demo: [dukaandev-demo.onrender.com](https://dukaandev-demo.onrender.com/app/demo-khata). Render's free instance can spin down after inactivity and its SQLite data is ephemeral; startup re-seeds synthetic records.
