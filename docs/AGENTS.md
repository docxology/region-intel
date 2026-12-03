# Agents Guide — `docs/`

## Overview

Comprehensive project documentation covering architecture, all src/ modules, API reference, and configuration.

## Structure

| File | Content |
| :--- | :--- |
| `README.md` | Documentation index with links to all sections |
| `deployments.md` | Installed-package ownership, deployment contract and command routing |
| `operations.md` | Consumer acceptance, safe corpus promotion, publication and troubleshooting |
| `manuscript/` | Generic architectural methods without regional empirical claims |
| [Examples](examples/README.md) | Synthetic inputs and offline reproduction commands |
| `architecture.md` | System architecture, data flow diagram, module dependency graph |
| `region-intel.md` | Completed extraction and shared versus consumer ownership |
| `api-reference.md` | Selected module exports; OpenAPI is the HTTP route authority |
| `configuration.md` | All environment variables, constants, and tuning parameters |
| [Generated inventories](generated/AGENTS.md) | Source authorities and regeneration checks |
| [Crescent reference archive](archive/AGENTS.md) | Historical source and evidence custody |
| [Documentation assets](assets/AGENTS.md) | Editorial provenance and manuscript diagram checks |
| [Module index](modules/README.md) | Detailed guides and their [source map](modules/AGENTS.md) |

## Updating Docs

When modifying source code:

1. Update `docs/modules/<module>.md` for the affected component.
2. Update `docs/api-reference.md` if adding new exports.
3. Update `docs/configuration.md` if adding new env vars or constants.
4. Update `docs/architecture.md` if module relationships change.
5. Edit root `README.md` for the project entry point and run `bun run docs:generate`.
   GitHub displays the generated `.github/README.md` projection;
   the release gate checks exact drift alongside the generated inventories.
