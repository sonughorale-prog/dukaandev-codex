# Stage 6 — Document

## What Codex did

- Replaced the starter README with product scope, a demo GIF placeholder, under-five-minute setup, demo steps, architecture diagram, environment variables, commands, and limitations.
- Added `CONTRIBUTING.md`, `.env.example` with placeholders only, and a visual SVG placeholder for the future demo recording.
- Expanded `AGENTS.md` with the coverage and fake-data seed commands and the local database safety rules.
- Added an idempotent seed script with synthetic customer names and ledger entries; defaulted it to a stable local SQLite path.

## Capabilities and model

- Capabilities: documentation editing, repository guidance updates, fake-data script implementation, production build, seed smoke run.
- Model: GPT-6 (Codex session model).
- Key prompt: “Write README (what it is, demo GIF placeholder, setup in under 5 minutes, env vars, architecture), update AGENTS.md, and write a CONTRIBUTING.md. Add a seed script with fake demo data.”

## Verification

- `pnpm -r build` — passed.
- `pnpm --filter @dukaandev/api seed` — passed; inserted synthetic demo customers and ledger entries. The script uses stable IDs and `INSERT OR IGNORE`, so rerunning is safe.
- No credentials or real customer information added. No screenshots captured.

## Mistakes and fixes

- The first seed command used `tsx` and failed in this host with `uv_os_get_passwd returned ENOMEM`. Changed the API dev and seed commands to compile TypeScript and run the built JavaScript with Node’s `.env` file support; the seed command then passed.
- README initially implied all three proposed templates were fully interactive. Corrected the scope statement: only Khata currently has the full ledger flow; Appointments and Inventory proposals are configured/shareable shells.
