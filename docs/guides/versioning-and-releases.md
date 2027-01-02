# Versioning and releases

The planned development version is `2027.01.02`. We assign one calendar version
per UTC date. Cite the exact Git commit to distinguish work on the same day.

| Files | Format | Example |
| --- | --- | --- |
| `pyproject.toml`, `CITATION.cff`, `codemeta.json`, manuscript configuration and changelog | `YYYY.MM.DD` | `2027.01.02` |
| `package.json` and OpenAPI `info.version` | The same date in three integers without leading zeros | `2027.1.2` |

The npm version must have exactly three components. Keep `(planned)` on the
[first version heading](../../CHANGELOG.md) until publication. Keep the
manuscript unreleased and omit `date-released` from the development citation.

Before release, regenerate the derived docs, run the [verification checks](../verification.md)
and add release notes under `docs/releases/`. Record the actual release date
in the changelog and citation at release. Preserve the [3.3.1 notes](../releases/v3.3.1.md)
and prior acceptance records. Tag only with maintainer authorization.
Never move or delete tags or minted DOIs.
