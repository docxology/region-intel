# Contributing to Region Intel

Thank you for your interest in contributing! This project is licensed under **CC BY-SA 4.0** (Creative Commons Attribution-ShareAlike 4.0 International). All contributions must be compatible with this license.

Generic adapters, algorithms, APIs, interfaces, contracts, tests and method
documentation belong in this repository. Regional identity, policy, evidence,
source rights and delivery workflows belong in the corresponding thin consumer.
Read the [deployment contract](deployments.md) before changing that seam.
Regional consumers install reviewed immutable package commits. An upgrade is
made and checked in each consumer's own checkout.

## Getting Started

Clone the shared repository and follow its Bun and Chromium setup.
[Setup guide](setup.md#step-1-install-dependencies)

## Development Workflow

```bash
bun install --frozen-lockfile
bun run typecheck
bun run test:typecheck
bun run test
bun run docs:check
```

Run the full shared gate with `bun run validate` after installing Chromium.
For a documentation edit, `bun run docs:check` verifies documented command
names and the generated inventories. Regional checks use the selected
consumer's own fixture, configuration, and Pages export. [Operations](operations.md)

## What to Contribute

- **Bug fixes** — issues with scraping, verification, export, or GUI
- **New export formats** — additional output formats beyond JSON/Markdown/TXT/CSV
- **GUI improvements** — UI/UX enhancements, accessibility, responsive design
- **Analytics features** — new visualizations, clustering methods, statistics
- **Documentation** — corrections, clarifications, additional guides
- **Test coverage** — new unit tests for untested pure-logic functions

## Code Conventions

- **TypeScript** on Bun runtime — no build step, all scripts run directly
- **No external frameworks** — the GUI uses an HTML shell, a stylesheet, and ordered JavaScript modules in `src/gui/static/assets/`
- **Types** — all shared interfaces go in `src/types.ts`
- **Constants** — project-wide values go in `src/constants.ts`
- **Paths** — use `src/shared/paths.ts` for all file I/O paths (never hardcode)
- **Data loading** — use `src/shared/data.ts` to read scraped output
- **No mocks** — all tests use real methods, no mock/fake/stub implementations
- **Logging** — use `createLogger()` from `src/logger.ts` (never write to `console` directly)

## Adding Tests

1. Create `tests/<module>.test.ts`
2. Import functions directly from the source module
3. Use `describe` / `test` / `expect` from `bun:test`
4. Cover pure logic and integration boundaries with real temporary files, local
   HTTP servers, and browser tests. Keep the deterministic suite offline; run
   optional external services and live-source acceptance separately.

## Updating Documentation

When modifying source code:

1. Update the relevant `docs/modules/<module>.md` file
2. If adding new exports, update `docs/api-reference.md`
3. If adding new config parameters, update `docs/configuration.md`
4. If changing module relationships, update `docs/architecture.md`
5. Run `bun run docs:generate` when changing root `README.md`, OpenAPI or
   source inventory inputs. Commit the affected generated files with their
   sources and run `bun run docs:check`.
6. Check the affected installed consumers and freshly exported Pages artifacts;
   see [operations](operations.md) for the separate acceptance scopes

## Pull Request Guidelines

1. Run `bun run validate` — the authoritative gate must pass
2. Include tests for new pure-logic functions
3. Update documentation for any API or behavior changes
4. Keep commits focused — one logical change per commit
5. Write descriptive commit messages

## License

By contributing, you agree that your contributions will be licensed under the [CC BY-SA 4.0](../LICENSE) license. You must give appropriate attribution and share derivative works under the same terms.
