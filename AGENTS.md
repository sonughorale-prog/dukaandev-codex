# AGENTS.md — DukaanDev

## Project purpose

DukaanDev is a hackathon demo that converts a short Hindi, Marathi, or English request into a configured app from bounded Khata, Appointments, and Inventory templates. Read [`docs/PRD.md`](docs/PRD.md), [`docs/problem.md`](docs/problem.md), and [`docs/architecture.md`](docs/architecture.md) before making product changes.

## Repository layout

- `apps/web/` — React + Vite + Tailwind PWA and mobile UI.
- `apps/api/` — Express API, SQLite repositories, migrations, and API tests.
- `packages/shared/` — versioned request/config contracts and validation shared by client and server.
- `docs/` — problem research, PRD, architecture/data model, milestones, and setup/release guidance.
- `evidence/` — stage-by-stage Codex evidence notes, including prompts, actions, outputs, test results, and corrections.
- `.github/workflows/` — CI workflows.
- `skills/add-template/` — reusable checklist for adding a bounded app template.
- `work/` — local scratch/intermediate files only; do not treat it as application source.

## Coding standards

- Use TypeScript for new client, API, and shared code. Keep modules focused and prefer explicit types at API and persistence boundaries.
- Validate all request bodies and persisted app configuration at runtime. Return actionable errors; never trust client-supplied app/customer relationships.
- Store currency as integer paise and format INR at the UI boundary. Derive balances from ledger entries.
- Use SQL parameters and migrations. Enable SQLite foreign keys. Scope every customer/ledger read and write by app ID.
- Keep template selection deterministic and explainable. Never evaluate user text as code, SQL, shell commands, HTML, or a template expression.
- Keep all user-facing copy in locale dictionaries for Hindi, Marathi, and English. Provide a visible fallback and allow correction.
- Build mobile-first with semantic controls, labels, keyboard access, large touch targets, and explicit loading/saved/error states.
- Keep dependencies and the initial PWA payload small. Optional browser APIs must have a text/keyboard fallback.
- Use fake demo records only. Do not add real customer names, phone numbers, ledger data, credentials, API keys, or confidential code.
- Never commit secrets. Put required variable names and safe placeholders in `.env.example`; keep actual `.env` files ignored.

## Product and safety rules

- Templates are bounded configurations, not arbitrary code generation.
- A follow-up edit must patch the existing app configuration minimally and preserve existing customer/ledger rows.
- Configuration validation/self-repair must stop after at most three repair retries. No unbounded loops or autonomous edits to source code.
- The WhatsApp sender in this demo is a mock adapter: it logs synthetic messages locally and never calls an external service. Do not add provider credentials or a real sender unless the product scope is explicitly revised.
- Share routes are not authentication. Use only synthetic data; do not imply tenant isolation or production security.
- Voice is optional progressive enhancement. Ask for microphone access only after user action; text entry must always work.
- Do not claim offline writes, multi-device synchronization, GST compliance, payment processing, or external reminder delivery unless implemented, tested, and documented.

## Running and testing

Use Node.js 22.18+ and pnpm workspaces from the repository root. Expected commands are:

```bash
pnpm install --frozen-lockfile
pnpm dev
pnpm lint
pnpm typecheck
pnpm test
pnpm --filter @dukaandev/api test:coverage
pnpm build
pnpm --filter @dukaandev/api seed
```

The API test command reports V8 coverage. Web tests may be empty while UI tests are being added. The seed script inserts stable, synthetic demo customers and entries into the local database and is safe to rerun. The SQLite adapter and bundler require build scripts; approve only packages listed in `pnpm-workspace.yaml`. Tests must use isolated temporary SQLite databases and synthetic records. Do not point tests at a developer's live database.

- Pull requests must pass the `CI` workflow. A weekly scheduled workflow checks production dependencies.
- The pull request target workflow posts `@codex review` on new pull requests. Codex review processing requires the GitHub app and automatic review preference to be enabled in Codex settings.

## Rules when editing this repository

1. Follow the user's eight-stage workflow. Work only on the current stage; save its evidence under `evidence/<stage-number>-<stage-name>.md`, commit with a stage-specific message, and stop for “next”.
2. Before editing, inspect the relevant docs and current Git status. Preserve unrelated user changes.
3. Keep the planned architecture and schema documented. If implementation requires a meaningful change, update the docs and explain the decision in stage evidence.
4. Do not create network calls, external integrations, public deployments, or GitHub issues unless the user asks for that action. Never send messages to users/customers.
5. Do not add test scripts or execute tests outside the stage/test plan. During the Test stage, run the committed suite and record exact commands/results in evidence.
6. Before committing, inspect the staged diff and ensure no secrets, personal data, generated databases, build output, or scratch files are included.
7. Keep commits focused and descriptive. Do not rewrite shared history or force-push.
8. When unable to complete an action, document the precise blocker and continue independent in-scope work.

