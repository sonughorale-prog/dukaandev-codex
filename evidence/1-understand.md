# Stage 1 — Understand

## Goal

DukaanDev helps small Indian shopkeepers describe a business app in Hindi, Marathi, or English, by voice or text, and receive a tested, shareable web app that works as a mobile-first PWA.

## Prompt / input used

The user supplied the hackathon brief for **DukaanDev**, including the challenge rules, product behavior, UI expectations, suggested technology stack, required deliverables, and the eight-stage workflow. Example request: “Mujhe ek app chahiye jisme udhaar likh sakun aur har Sunday customer ko reminder jaye.” Example follow-up: “GST bhi add karo”.

## What Codex did

- Inspected the project folder and Git status before making changes.
- Confirmed the folder was empty except for the standard `work/` and `outputs/` directories and was not yet a Git repository.
- Captured the product understanding and stage-level decisions here. No application code was written.

## Product understanding

### Primary user and job

A small shopkeeper who may prefer a local language and a simple phone interface needs a usable business app without having to specify or build software themselves.

### Core flow

1. The shopkeeper enters or speaks a request in Hindi, Marathi, or English.
2. The system selects the closest starter template: Khata, Appointments, or Inventory.
3. It adapts labels, fields, language, and features to the request.
4. It runs tests and attempts self-repair for at most three loops.
5. It provides a working app with a shareable link.
6. A follow-up instruction such as adding GST edits the existing app with minimal changes and triggers another test run.

### Product constraints

- Mobile-first, large controls, and usable on a low-end Android phone.
- PWA, with React, Vite, and Tailwind as the suggested frontend; Node/Express or FastAPI, SQLite, and Vitest/Jest or Pytest are suggested backend and test choices.
- GitHub Actions CI.
- Fake demo data only; no customer data, confidential code, or credentials. Use `.env.example` and never commit secrets.
- Final challenge deliverables include public GitHub source, meaningful commits, `AGENTS.md`, tests, a Codex evidence pack, and either a live URL or runnable release with setup instructions.

## Decisions for this stage

- Treat the supplied brief as the source of truth; defer implementation choices until Stage 2 (Plan).
- Keep the three templates and the two example utterances as initial acceptance scenarios.
- Treat automated reminder delivery as a product behavior to clarify in planning: the brief says reminders go every Sunday, but no delivery channel or integration has been selected.
- Stage workflow is gated: finish and commit only the current stage, then stop for the user's “next”.

## Open questions for Stage 2

- Should Sunday reminders be scheduled notifications inside the app, or sent through an external channel such as WhatsApp/SMS? Which can be safely demonstrated without credentials?
- What is the intended sharing model for the generated app: one public demo link, or separately scoped links per shop?
- What is the minimum acceptable voice-input implementation and supported browser behavior?
- Which first template should anchor the demo? Khata is the closest match to the supplied example request.
- Which language should be used for default onboarding and for any mixed-language request?

## Outputs / results

- Product scope and core flow captured for later stages.
- No app, deployment, third-party integration, or customer data created.
- Tests: not run; no application code exists at this stage.

## Mistakes and fixes

- Initial Git inspection reported that the directory was not a repository. This is the expected starting state for a new project; initialize a local repository and create the first stage commit.
- Git then rejected repository commands because the sandbox user does not own the folder. A per-command `safe.directory` override addressed that Git ownership check. Git staging and commit still could not write `.git/index.lock` (permission denied), even after requesting repository-local `.git` write access; this environment restriction remains unresolved.

## Stage status

Stage 1 (Understand) is documented. The requested commit could not be created because Git cannot write the repository index in this environment. Await the user's “next” before beginning Stage 2 (Plan).

## Later resolution

The repository was subsequently committed through the task-local Git directory workaround. Stage 1 research and artifacts were committed as `619a9a6` and published with the project planning files to the public repository. The early permission blocker above was resolved; it is retained as part of the chronological evidence.

## Model and capability record

- Model: GPT-6 (Codex session model).
- Capabilities: brief interpretation, product framing, repository inspection, desk research, source synthesis, Markdown documentation.
- Screenshot/log reference: no screenshots were captured. Research queries, cited sources, and output notes are in [`1-understand-research.md`](1-understand-research.md) and [`../docs/problem.md`](../docs/problem.md); early filesystem/Git diagnostics are represented in the chronological notes above.

