# Automation

## Pull request CI

`.github/workflows/ci.yml` runs on every pull request targeting `main`: frozen pnpm install, lint/typecheck, tests, then production build. It uses Node 22.18 and pnpm 11.25, matching the documented local setup.

## Codex review requests

`.github/workflows/codex-review.yml` posts `@codex review` when a pull request opens, reopens, or becomes ready for review. It uses a minimal `pull_request_target` workflow with no checkout and a fixed comment body. The Codex GitHub app must be connected and automatic reviews enabled in Codex personal settings for Codex to process the mention. The repository workflow can request the review; it cannot change the account-level Codex preference. Existing PRs can be requested manually by commenting `@codex review`.

## Scheduled dependency check

`.github/workflows/weekly-dependency-check.yml` runs `pnpm audit --prod` each Monday at 03:00 UTC and can be run manually from Actions.

## Reusable template skill

[`skills/add-template/SKILL.md`](../skills/add-template/SKILL.md) gives the implementation, localization, schema, test, documentation, and review checklist for adding a bounded template.
