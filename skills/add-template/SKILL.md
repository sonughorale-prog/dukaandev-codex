# Add a bounded app template

Use this checklist when adding an app type such as Appointments or Inventory. Keep user text as input to a deterministic configuration proposal; never turn it into executable source code.

## Implementation steps

1. Add the template key and configuration fields to `packages/shared/src/index.ts`.
2. Add deterministic phrase matching and locale labels in `apps/api/src/generator.ts`. Keep schema validation explicit and repair bounded to three attempts.
3. Add the interactive page under `apps/web/src/features/<template>/` and route it in `apps/web/src/App.tsx`. Provide Hindi, Marathi, and English labels, keyboard access, large touch targets, and a text fallback for optional browser APIs.
4. Add only required SQLite tables or columns with parameterized queries and migrations. Scope all reads/writes to the app ID.
5. Keep external services behind local mock adapters unless the product scope and credentials are explicitly changed. Use synthetic demo records only.
6. Add generator unit tests, API validation tests, and a full flow test. Verify follow-up edits preserve existing app data.
7. Update `docs/PRD.md`, `docs/architecture.md`, README limitations, and the current stage evidence.

## Check before opening a PR

```bash
pnpm lint
pnpm test
pnpm --filter @dukaandev/api test:coverage
pnpm build
```

Include the selected phrases/locales, schema changes, test results, accessibility notes, and a mobile screenshot in the PR description.
