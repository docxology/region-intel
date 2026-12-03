# Maintain generated documentation inventories

Edit the source declarations or [OpenAPI description](../../openapi.yaml), then
run `bun run docs:generate` from the repository root. The
[generator entry point](../../scripts/generate-docs.ts) also maintains the
[GitHub landing page](../../.github/README.md) from the [root README](../../README.md).
Run `bun run docs:check` to verify the generated files against those sources.

Keep explanatory guidance in the [inventory index](README.md) and the
[contributor guide](../CONTRIBUTING.md).
