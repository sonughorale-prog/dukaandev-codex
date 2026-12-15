# Stage 3 — Build

## What Codex did

- Built the Khata template: customer list, credit and repayment entries, computed balances, ledger history, and Sunday reminder preview/mock sender.
- Added a request builder with English, Hindi, and Marathi locale choices, Web Speech API input (`en-IN`, `hi-IN`, `mr-IN`), template proposal, editable configuration, and app creation/share URL.
- Added a deterministic generator for Khata, appointments, and inventory configurations, with input validation and up to three repair attempts.
- Added a GST follow-up edit that updates configuration while preserving ledger data, optional validated GSTIN storage, and installable PWA metadata/service worker.
- Used fake/demo data only. The WhatsApp sender is a local mock and never contacts WhatsApp.

## Capabilities and model

- Capabilities: repository inspection, planning, code edits, build/type check, feature branch/commit, GitHub pull request.
- Model: GPT-6 (Codex session model).
- Key prompt: “Implement the Khata template end to end first (customers, udhaar entries, payments, running balance, Sunday reminder with a mock WhatsApp sender). Then the builder chat page with voice input (Web Speech API, hi-IN/mr-IN/en-IN) and the generator that customizes the template. Work in small commits on feature branches and open a pull request per feature.”

## Evidence and verification

- Khata feature PR: https://github.com/sonughorale-prog/dukaandev-codex/pull/7
- Builder feature PR: https://github.com/sonughorale-prog/dukaandev-codex/pull/8 (stacked on PR #7).
- `pnpm -r build` passed: API TypeScript compilation and web TypeScript/Vite production build. Bundle: 278.28 kB JavaScript (87.55 kB gzip).
- No screenshots captured; PR diff and build output are the available evidence.

## Mistakes and fixes

- The first builder build revealed that `generator.ts` was empty despite the API importing its exports. Implemented the generator, configuration validation/repair, and proposal functions.
- The same build revealed missing Vite `ImportMeta.env` types. Added `vite-env.d.ts`; the full workspace build then passed.
- Initial builder UI wiring omitted the enabled GSTIN field and follow-up control in the ledger page. Added both before PR creation.
