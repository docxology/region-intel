# Region Intel documentation

Shared methods and the retained Crescent compatibility preset are documented
here. Each consumer maintains its regional configuration, public evidence, and
delivery guides. [Crescent City](https://github.com/docxology/crescent-city-intel/tree/main/docs) ·
[Davis](https://github.com/docxology/davis-ca-intel/tree/main/docs) ·
[Reno](https://github.com/docxology/reno-nv-intel/tree/main/docs)

Documentation for the pipeline covers scraping, verification,
export, web viewer, RAG chat, streaming, monitoring, alerting, structured
queries, legal analysis, and civic intelligence domains.

The [Crescent compatibility guide](reference-application.md) documents the retained reference application. The [root README](../README.md) supplies the generated [GitHub landing page](../.github/README.md). Run `bun run docs:generate` after editing the root README or inventory inputs, and `bun run docs:check` for generated-document drift.

## Contents

| Document | Description |
| :--- | :--- |
| [Deployment contract](deployments.md) | Installed-package ownership, command routing, regional configuration and upgrades |
| [Operations](operations.md) | Fresh-clone checks, candidate promotion, delivery and troubleshooting |
| [Regional methods manuscript](manuscript/README.md) | Shared architecture without inherited empirical findings |
| [Setup Guide](setup.md) | Step-by-step installation and first-run instructions |
| [Architecture](architecture.md) | System design, data flow diagrams, full module dependency graph |
| [Module guides](modules/README.md) | Shared methods, their inputs, and their output surfaces |
| [Configuration](configuration.md) | All env vars, constants, and tuning parameters |
| [API Reference](api-reference.md) | Selected module exports; OpenAPI is the HTTP route authority |
| [Generated Configuration](generated/configuration.md) | Environment reads derived from TypeScript source, including explicit dynamic-read limits |
| [Generated Exports](generated/exports.md) | Qualified source export names and declaration hashes |
| [Generated HTTP Inventory](generated/http.md) | Structurally parsed route methods, authentication, parameters and response media |
| [Region-Intel](region-intel.md) | Completed repository split and shared versus consumer ownership |
| [Project Review](project-review.md) | Current-state findings, cleanup decisions, and verification receipts |
| [Roadmap](roadmap.md) | Future priorities, dependencies, and delivery sequence |
| [Open Backlog](TODO.md) | Minor, medium, and major improvement scopes with acceptance criteria |
| [Manuscript rendering and verification](manuscript.md) | Shared offline example, regional review packets, and the retained reference hydration path |
| [Offline example](examples/README.md) | Run the synthetic profile and locate its CSV, JSON, and figure inputs |
| [Crescent reference study](archive/crescent-manuscript/README.md) | Historical source edition with its original claim ledger |
| [Contributing](CONTRIBUTING.md) | Development practices for the shared package |

## Quick Links

- **Source**: [`src/`](../src/) — TypeScript modules; inspect the tree for the current set
- **Scripts**: [`scripts/`](../scripts/) — thin TypeScript orchestrators
- **Tests**: [`tests/`](../tests/) — run `bun run validate` for the authoritative gate
- **Output**: `output/` (gitignored)
- **OpenAPI**: `openapi.yaml` — OpenAPI 3.0.3 spec (v3.3.1)

## Updating Docs

When modifying source code:

1. Update `docs/modules/<module>.md` for the relevant module.
2. Update `docs/api-reference.md` if adding new exports.
3. Update `docs/configuration.md` if adding new env vars or constants.
4. Update `docs/architecture.md` if changing module relationships or data flow.

- [Civic profiles and reusable methods](civic-profiles.md) — public configuration,
  isolation, explicit regional policy and synthetic second-profile acceptance.
- [Region-intel: generic core and configured orchestration](region-intel.md) —
  the completed extraction and shared versus consumer ownership.

- [Regional methods manuscript](manuscript/README.md) — shared architecture without inherited empirical findings.
- [Deployment contract](deployments.md) — thin consumers and installed-package ownership.

- [Scholarship and claim use](scholarship.md) — primary-source reading scope and bibliographic decisions.
- [Template-backed manuscripts](manuscript.md) — native template dependency, figures and complete offline packets.

Publication closure: [committed/staged preflight](publication-preflight.md).
