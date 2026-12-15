# Stage 7 — Ship

## What Codex did

- Completed a runnable production build: Express serves the compiled React PWA and API from one local process, including app-route fallback.
- Added root `pnpm start` to build both workspaces and run the release server.
- Documented the runnable release path and defaults in README. This is the challenge’s runnable release; no public hosting provider or deployment credentials were available/configured.

## Capabilities and model

- Capabilities: release wiring, production build, local HTTP smoke check, setup documentation.
- Model: GPT-6 (Codex session model).
- Stage prompt: Stage 7 had not been specified separately; this work fulfills the original requirement for “a live URL or runnable release with clear setup instructions.”

## Verification

- `pnpm build` — passed.
- Started production server on port 3117; `GET /api/health` returned `{"status":"ok"}`, `/app/demo-khata` served the SPA shell, and `/manifest.webmanifest` returned HTTP 200.
- The runnable release command is `pnpm start`; see README. No screenshot captured.

## Mistakes and fixes

- The first smoke launch was attempted against the API without built web assets. Added production static serving and browser-route fallback, then verified the complete app shell and manifest from the same server.
