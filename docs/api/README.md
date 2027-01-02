# API reference — region-intel

This directory documents the shared API surfaces:

- [index.md](index.md) — generated REST endpoint index derived from root `openapi.yaml` (OpenAPI 3.0.3, v3.3.1), the HTTP route authority.
- [api-reference.md](../api-reference.md) — selected TypeScript module exports.
- [modules/](../modules/README.md) — per-module guides.

Run `bun run docs:generate` to regenerate the index and the other documentation
inventories. Use `bun run docs:check` to report drift without writing files.
The repository-standard adapter `scripts/build_api_docs.py --check` runs the
same Bun check and requires `python3.15` and `bun` on `PATH`.
