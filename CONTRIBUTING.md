# Contributing

Thanks for helping improve DukaanDev. Keep changes small and grounded in the solo hackathon scope.

## Before you edit

- Read [AGENTS.md](AGENTS.md), the [PRD](docs/PRD.md), and the relevant architecture or problem notes.
- Use fake demo data only. Never add credentials, real customer information, or third-party messaging keys.
- Keep template selection bounded and deterministic. Do not evaluate shopkeeper text as code or SQL.

## Change workflow

1. Create a focused feature branch and make a small, descriptive commit.
2. Keep customer money in integer paise and use parameterized SQL.
3. Add or update tests in the Test stage. Run `pnpm lint`, `pnpm typecheck`, `pnpm --filter @dukaandev/api test:coverage`, and `pnpm build` before proposing a release.
4. Update docs and the current `evidence/<stage>-<name>.md` file with commands, results, and known limits.
5. Open a pull request with the problem, implementation, verification output, and screenshots when UI changed.

## Local setup

Follow the [README setup](README.md#run-locally-in-under-5-minutes). The seed command creates only synthetic records. Never point automated tests at a real SQLite database.

## Review checklist

- Validate request data and app/customer relationships at the API boundary.
- Keep SQL values parameterized and preserve existing ledger rows during app edits.
- Check keyboard operation, labels, touch target size, and the text fallback for optional voice input.
- Avoid large dependencies and avoid claiming offline writes or real reminder delivery.
