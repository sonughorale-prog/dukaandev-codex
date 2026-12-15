# Stage 2 — Plan

## Stage goal

Turn the accepted DukaanDev brief into a bounded, testable implementation plan for a solo hackathon build. No product code is included in this stage.

## Planning input

- User's DukaanDev product and challenge brief.
- Stage 1 findings in [`1-understand.md`](1-understand.md).

## Product slice

Build a local-first demo that turns a short request into a configured app using a deterministic template selector and configurable starter templates. The primary walkthrough is the supplied Khata request; Appointments and Inventory remain supported selection outcomes so the template choice is visible and testable.

### Demo journey

1. Enter a request in Hindi, Marathi, or English, or use browser speech input when the browser exposes speech recognition.
2. Review the suggested template, language, labels, and requested features; allow manual correction before creating the app.
3. Create the configured app and open its shareable route.
4. In the Khata app, add a fake customer and credit entry, see the outstanding balance, and inspect a Sunday reminder preview.
5. Enter “GST bhi add karo” as a follow-up; update the existing configuration and verify that existing demo records remain.

## Scope decisions

- **Stack:** React + Vite + Tailwind PWA frontend; Node.js + Express API; SQLite persistence; Vitest for frontend and backend tests; GitHub Actions CI.
- **Language handling:** Keep Hindi, Marathi, and English UI labels in local dictionaries. Use deterministic keyword/rule matching for the demo and expose the detected language and selected template for correction. No external AI service or credentials.
- **Voice:** Progressive enhancement through browser speech recognition where available, with text entry always usable. Show a clear unsupported-browser state; do not block app creation.
- **Templates:** Implement a small shared configurable app shell and three template configurations (Khata, Appointments, Inventory). Focus domain actions and seeded fake data on Khata.
- **Reminders:** Represent Sunday reminders as an in-app due queue/preview. Do not send WhatsApp, SMS, email, or push messages in the demo; those would need provider credentials and delivery setup not included in the challenge brief.
- **Sharing:** Give each generated configuration a stable app ID and route such as `/app/:id`, backed by SQLite. This is shareable on the same running deployment; it is not a per-shop authentication or isolation system.
- **Follow-up edits:** Parse the small supported edit vocabulary (initially GST) as a minimal configuration patch to the existing app ID; preserve current data and rerun tests.
- **Testing / repair:** Tests cover selector/configuration logic, API persistence, and the main Khata flow. A bounded repair wrapper may retry a failed generated-config validation up to three times; record attempts and failures. Never allow an unbounded repair loop.
- **Privacy:** Use synthetic demo records only, keep credentials out of source, and provide `.env.example` only if configuration variables are needed.

## Architecture plan

```text
Mobile browser / installable PWA
  ├─ request composer (text + optional speech)
  ├─ template/config review and correction
  └─ configured app route (/app/:id)
          │ JSON API
          ▼
Express service
  ├─ deterministic request parser and template selector
  ├─ bounded config validation/repair (max 3 retries)
  └─ SQLite repositories: apps, customers, ledger entries
```

The browser owns responsive rendering and localized labels. The API owns durable configurations and demo Khata records. Template definitions and language strings are versioned with the source. The share route loads a saved configuration rather than emitting arbitrary generated source code.

## Build sequence (Stage 3)

1. Create the Vite/React/Tailwind client, Express server, SQLite schema, and local developer scripts.
2. Add shared template definitions, language dictionaries, deterministic parsing, and validation.
3. Add app creation, lookup/share routes, and minimal follow-up patch endpoint.
4. Build the mobile-first request/review flow and configured app view; add Khata customer/credit actions and fake data.
5. Add in-app Sunday reminder preview and optional speech input with text fallback.
6. Add PWA manifest/service-worker basics and responsive offline-friendly shell.
7. Add `AGENTS.md`, `.env.example` if required, fake-data notice, and GitHub Actions workflow.

## Acceptance criteria

- The sample Hindi request selects Khata and configures Sunday reminders.
- English and Marathi requests can select their respective UI language; all three templates can be selected from representative requests.
- A user can create and reopen an app using its stable share route.
- Khata supports adding fake customers and credit entries and shows the correct outstanding balance.
- The Sunday reminder is represented as an in-app preview without an external message being sent.
- “GST bhi add karo” updates the existing app configuration while preserving its records.
- Invalid configurations stop after at most three repair attempts and report a useful error.
- Core screens work at narrow mobile widths with large touch targets; text creation works even if speech recognition is unavailable.
- Automated tests cover parser/template selection, configuration patching, persistence, and key Khata behavior; CI runs them.
- Setup instructions let a reviewer run the app locally with fake data and no secrets.

## Risks and tradeoffs

- Deterministic rules will not interpret arbitrary requests. Keep the demo transparent and let the user correct template/language/features.
- Browser speech recognition support varies. Text entry is the reliable path.
- In-app reminder previews demonstrate intent without proving actual delivery. External delivery is deferred until a provider and consent model are specified.
- Share routes are public to anyone with the URL in a deployed demo; authentication and tenant isolation are out of scope. Use fake data only.
- SQLite is adequate for one demo instance; multiple server instances or production traffic would need a different persistence plan.

## Test plan (to execute in Stage 4)

- Unit tests: request parsing in Hindi/Marathi/English; template ranking; localization fallback; GST patch idempotence; max retry boundary.
- API tests: create/read configured app; persist/reopen fake Khata records; calculate balance; preserve records after a config patch.
- UI flow tests: request to app route, text fallback without speech API, customer/credit entry, reminder preview, GST follow-up.
- CI check: install dependencies, run lint/type checks if configured, and run the complete test suite.

## Evidence and stage status

- Codex converted the user brief into the product slice, architecture, implementation sequence, acceptance criteria, and risk/test plan above.
- No implementation or tests were run in this stage.
- Stage 2 planning is complete. Wait for the user's “next” before Stage 3 (Build).

