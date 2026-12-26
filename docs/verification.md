# Verification — compliance-region-intel

Run these checks from a clean checkout:

```bash
npm test
```

| Surface | Verified by |
| --- | --- |
| Tests | `npm test` |
| Manuscript sources | files listed in `docs/manuscript/config.yaml` exist, are non-empty, and contain no unresolved placeholders |
| Documentation | `docs/` pages and local links resolve |
| Versioning | version `3.3.1` is consistent across metadata files |

## Expected results

Tests pass and the repository satisfies the required checks of
`docs/repository-standard.md`. Record exact command output when changing
results, figures, or manuscript claims.
