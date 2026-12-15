# DukaanDev — Milestones and GitHub issue drafts

Milestones are ordered implementation increments for the solo hackathon. Each issue should be created with the title and body below, then linked to the matching GitHub milestone if milestones are configured.

## M1 — Foundation and local developer workflow

**Issue title:** `M1: Scaffold web, API, shared contracts, and SQLite`

**GitHub issue:** [#1](https://github.com/sonughorale-prog/dukaandev-codex/issues/1)

**Issue body:**

### Goal
Create a runnable monorepo foundation for the DukaanDev demo.

### Tasks
- Set up pnpm workspaces with `apps/web`, `apps/api`, and `packages/shared`.
- Create a React + Vite + TypeScript + Tailwind client and Express + TypeScript API.
- Add shared request/config schemas and API error shape.
- Add SQLite initialization and migration runner with foreign keys enabled.
- Add root scripts for `dev`, `build`, `lint`, and `test`; include `.env.example` only if settings require it.
- Add a health endpoint and a short local setup section in README.

### Acceptance criteria
- A clean checkout installs and starts client and API with documented commands.
- `/api/health` responds successfully; web app can reach the API.
- No secret or real customer data is present.
- CI-ready test command exists (tests are implemented in the later test milestone).

## M2 — Request intake, language, and template proposals

**Issue title:** `M2: Interpret requests into localized template proposals`

**GitHub issue:** [#6](https://github.com/sonughorale-prog/dukaandev-codex/issues/6)

**Issue body:**

### Goal
Turn supported Hindi, Marathi, and English text requests into a reviewable app configuration proposal.

### Tasks
- Add deterministic matching for Khata, Appointments, and Inventory.
- Add language detection/hints and Hindi, Marathi, and English dictionaries.
- Add proposal UI with editable template, locale, labels, and feature choices.
- Add optional browser speech recognition behind a user action and retain editable text fallback.
- Add config schema version and validation errors suitable for UI display.

### Acceptance criteria
- The supplied Hindi request proposes Khata, Hindi, and Sunday reminder preview.
- Representative English and Marathi requests can be corrected and mapped to all three templates.
- Text request flow works when the browser lacks speech recognition.

## M3 — App creation, share route, and Khata ledger

**Issue title:** `M3: Persist configured apps and implement the Khata ledger`

**GitHub issue:** [#2](https://github.com/sonughorale-prog/dukaandev-codex/issues/2)

**Issue body:**

### Goal
Create shareable configured apps backed by SQLite and make the Khata example usable.

### Tasks
- Implement app create/read API and stable `/app/:appId` route.
- Add fake seed configuration/data for demo; keep it obviously synthetic.
- Add customer create/list and credit/repayment entry actions.
- Derive balance from append-only entries and show dated history.
- Add friendly empty, saving, saved, network-error, and retry states.

### Acceptance criteria
- Refreshing the share route reloads the same app and ledger state.
- Balance is correct after credit and partial/full repayment entries.
- App/customer ownership is checked on every ledger operation.
- No payment is processed and no real customer data is used.

## M4 — Sunday reminder preview and minimal follow-up edits

**Issue title:** `M4: Preview Sunday reminders and patch existing app configuration`

**GitHub issue:** [#3](https://github.com/sonughorale-prog/dukaandev-codex/issues/3)

**Issue body:**

### Goal
Demonstrate useful customization while preserving the existing app and its records.

### Tasks
- Add reminder preference, Sunday schedule, and mock WhatsApp adapter (no network send).
- Add follow-up interpretation for the initial GST field/feature patch.
- Apply allowlisted minimal config patches to the existing app ID.
- Revalidate patched config with a maximum of three repair retries.
- Keep customer and ledger rows unchanged when configuration updates.

### Acceptance criteria
- Sunday scheduling calls the mock WhatsApp adapter, logs the synthetic send, and makes no external request.
- “GST bhi add karo” enables the supported GST field/flag on the same app ID.
- Existing customer/ledger records remain byte-for-byte unchanged by the config patch.
- Invalid config stops after no more than three retries and reports a useful error.

## M5 — Mobile-first PWA and low-bandwidth behavior

**Issue title:** `M5: Make the app installable and usable on low-end Android`

**GitHub issue:** [#4](https://github.com/sonughorale-prog/dukaandev-codex/issues/4)

**Issue body:**

### Goal
Make the core flow comfortable on a small phone and installable as a PWA.

### Tasks
- Add manifest, icons, and service-worker/PWA setup.
- Tune mobile layout, typography, touch targets, color contrast, and initial bundle size.
- Keep optional speech and nonessential assets out of the critical path.
- Show explicit connectivity and save state; define/document offline limitations.
- Add keyboard/accessibility labels and permission-denial behavior.

### Acceptance criteria
- Core flows fit a 360px viewport without horizontal scrolling.
- Text entry and existing online app route work when speech is unavailable.
- PWA can be installed in a supported browser and shows a useful offline shell.
- No claim of offline ledger writes/sync is made unless implemented and verified.

## M6 — Verification, security review, CI, and release docs

**Issue title:** `M6: Verify the end-to-end flow and prepare the demo release`

**GitHub issue:** [#5](https://github.com/sonughorale-prog/dukaandev-codex/issues/5)

**Issue body:**

### Goal
Make the demo repeatable, testable, and safe to review.

### Tasks
- Add unit tests for parser, localization, config patches, balance math, and retry ceiling.
- Add API persistence tests and end-to-end request-to-Khata-to-GST flow.
- Add GitHub Actions for install, lint/type check, build, and tests.
- Review for secrets, real/personal data, unsafe HTML/code evaluation, and app-scope leakage.
- Complete README setup, architecture references, `AGENTS.md`, and evidence pack.
- Prepare local runnable release or deploy demo using fake data only.

### Acceptance criteria
- CI passes on a clean checkout.
- Reviewer can follow setup instructions and complete the primary demo journey.
- No secrets or real customer data are tracked.
- Share-link privacy and reminder limitations are stated clearly.

## Dependencies and order

M1 → M2 → M3 → M4; M5 can proceed after the shell exists; M6 closes after functional milestones are integrated. Keep each issue small enough for one solo build iteration and update the issue when scope changes.

