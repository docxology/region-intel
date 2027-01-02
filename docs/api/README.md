# API reference — region-intel

Run `python scripts/build_api_docs.py` at the repository root to regenerate
the endpoint index from `openapi.yaml`. Use `--check` to detect missing or
changed output without writing files. Both commands require Python 3.11+
and PyYAML. The [verification guide](../verification.md) covers the separate
Bun documentation inventory and application checks.

- [index.md](index.md) — generated REST endpoint index derived from root `openapi.yaml` (OpenAPI 3.0.3, v2027.1.2), the HTTP route authority.
- [api-reference.md](../api-reference.md) — selected TypeScript module exports.
- [modules/](../modules/README.md) — per-module guides.
