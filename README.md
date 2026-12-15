# DukaanDev

DukaanDev turns a shopkeeper’s Hindi, Marathi, or English request into a configured small shop app. The demo implements a Khata ledger end to end, including customers, credit, payments, balances, and a local mock Sunday reminder. The builder also proposes Appointments and Inventory configurations; their interactive templates are future work.

> Demo GIF placeholder: replace [this placeholder](docs/demo-placeholder.svg) with a short mobile recording after the demo flow is captured.

## Run locally in under 5 minutes

Prerequisites: Node.js 22.18+ and pnpm 11.25+.

```bash
git clone https://github.com/sonughorale-prog/dukaandev-codex.git
cd dukaandev-codex
pnpm install --frozen-lockfile
```

Copy `.env.example` to `.env` if you want to change the defaults. Start the API and web app in a terminal:

```bash
pnpm dev
```

Open [http://localhost:5173](http://localhost:5173). To load synthetic demo ledger records, stop the app and run `pnpm --filter @dukaandev/api seed`, then start `pnpm dev` again. The API creates its SQLite database in `.data/` by default.

## Try the demo

1. Describe an app, for example: “Mujhe ek app chahiye jisme udhaar likh sakun aur har Sunday customer ko reminder jaye.”
2. Review the Khata proposal, language, GSTIN, and weekly reminder options.
3. Create the app, add a customer, record credit and a payment, and view the running balance.
4. Use the “mock reminders” action to record a local demo message. No WhatsApp message is sent.
5. Say “GST bhi add karo” in the app’s follow-up field to enable GSTIN while preserving the ledger.

Voice input uses the browser Web Speech API when available. Text entry always works. Speech recognition support and language quality depend on the browser/device.

## Architecture

```mermaid
flowchart LR
  Shopkeeper -->|Hindi / Marathi / English text or voice| Web[React + Vite PWA]
  Web -->|request and edits| API[Express API]
  API --> Generator[Bounded template generator]
  Generator --> Khata[Khata configuration]
  API --> SQLite[(SQLite ledger and app config)]
  Scheduler[Sunday job, Asia/Kolkata] --> API
  API --> Mock[Local mock WhatsApp sender]
```

The generator selects among bounded templates and validates the configuration. Repair is limited to three attempts. The Khata template is the only fully interactive template in this demo. SQLite stores integer paise. Reminder delivery is local-only. The PWA caches a small navigation shell; it does not support offline writes. See [the architecture and data model](docs/architecture.md) and [the product requirements](docs/PRD.md).

## Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3001` | Express API port |
| `DUKAANDEV_DB_PATH` | `.data/dukaandev.sqlite` | SQLite file path |

There are no API keys or third-party credentials in this demo. `.env` is ignored by Git; `.env.example` contains safe local defaults. Render injects `PORT`; the Blueprint sets `DUKAANDEV_DB_PATH` for its ephemeral demo database.

## Development commands

```bash
pnpm lint
pnpm typecheck
pnpm --filter @dukaandev/api test:coverage
pnpm build
pnpm --filter @dukaandev/api seed
```

## Run the production build

After installing dependencies, run `pnpm start`. This builds the React app and API, then serves the PWA and API together at [http://localhost:3001](http://localhost:3001). Set `PORT` or `DUKAANDEV_DB_PATH` in `.env` to change the defaults.

### Public demo deployment

Live judge demo: [dukaandev-demo.onrender.com](https://dukaandev-demo.onrender.com/app/demo-khata). The [health endpoint](https://dukaandev-demo.onrender.com/api/health) returns `{"status":"ok"}`. The hosted Khata page has synthetic Asha and Ravi records; select a customer to view the ledger. The repository includes a [Render Blueprint](render.yaml) and [Deploy to Render](https://render.com/deploy?repo=https://github.com/sonughorale-prog/dukaandev-codex) link for recreation. The Blueprint uses a free web instance; Render may spin it down after inactivity, so the first visit can take time to wake. SQLite storage is ephemeral and demo entries reset after a restart. Startup seeds fake data only. Avoid entering real customer data.

For project rules, repository layout, and editing guidance, see [AGENTS.md](AGENTS.md). Contribution steps are in [CONTRIBUTING.md](CONTRIBUTING.md). Research notes and stage evidence live in [`docs/`](docs/) and [`evidence/`](evidence/).

## Automation

Pull requests run lint, tests, and a production build. New PRs request Codex review, and a weekly workflow audits production dependencies. See [automation details](docs/automation.md).

## Demo and data limits

This is a hackathon prototype with synthetic records. Share links are unauthed identifiers and are not a production security boundary. Do not store real customer data. GSTIN storage is a demo field, not tax advice or GST compliance. Reminders are mock messages and never contact WhatsApp.
