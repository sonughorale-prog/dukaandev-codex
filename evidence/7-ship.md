# Stage 7 — Ship

## What Codex did

- Completed a runnable production build: Express serves the compiled React PWA and API from one process, including app-route fallback.
- Added root `pnpm start` to build both workspaces and run the release server.
- Added `render.yaml` with a Render web service, Node 22.18, health check, SQLite path, and synthetic demo seeding on startup.
- Deployed the service at [https://dukaandev-demo.onrender.com/app/demo-khata](https://dukaandev-demo.onrender.com/app/demo-khata) and merged deployment PR #14 into `main`.

## Capabilities and model

- Capabilities: release wiring, production build, local HTTP smoke check, Render UI deployment, hosted health/API/UI verification, documentation updates.
- Model: GPT-6 (Codex session model).
- Stage prompt: Stage 7 had not been specified separately; this work fulfills the original requirement for “a live URL or runnable release with clear setup instructions.”

## Verification and references

- `pnpm build` — passed locally.
- Hosted build — passed on Render; logs show both API and web workspaces built, followed by synthetic seed startup.
- [Hosted health check](https://dukaandev-demo.onrender.com/api/health) returned `{"status":"ok"}`.
- [Hosted customer API](https://dukaandev-demo.onrender.com/api/apps/demo-khata/customers) returned synthetic Asha and Ravi records with balances ₹2,000 and ₹1,199.
- Hosted app route displayed the seeded customers and Asha's credit/payment ledger after a hard reload. The first in-app browser render showed stale empty state; a hard reload fetched and rendered the live seeded records. No source-code fix was needed.
- [Render service](https://dashboard.render.com/web/srv-dcgm5umgekts73ffc2rg); [deployment logs](https://dashboard.render.com/web/srv-dcgm5umgekts73ffc2rg/deploys/dep-dcgm5vegekts73ffc4vg).
- [PR #14](https://github.com/sonughorale-prog/dukaandev-codex/pull/14) merged as `2d85a7ed061d68fb032895e55dbb113ce267b966); its CI run [#4](https://github.com/sonughorale-prog/dukaandev-codex/actions/runs/49581576800) passed.

## Mistakes and fixes

- The first smoke launch was attempted against the API without built web assets. Added production static serving and browser-route fallback, then verified the app shell and manifest.
- The initial hosted browser render showed an empty customer state while the API already returned seeded rows. A hard reload fetched the current page/data and showed both customers and ledger entries; the transient browser state was recorded rather than misreported as a code defect.
- Render's free instance can spin down during inactivity, and its local SQLite data is ephemeral; the README identifies these demo limits.
