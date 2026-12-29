# Verification — region-intel

Follow the [test setup](guides/testing.md) for Bun 1.4.2, the frozen
dependencies, Poppler and Playwright Chromium. Run the application suite
from a clean checkout. Use Python with pytest for the separate repository
inventory checks.

```bash
bun run test
python -m pytest tests/test_repository_standard.py -q
```

| Surface | Verified by |
| --- | --- |
| Application tests | `bun run test` |
| Repository inventory | `python -m pytest tests/test_repository_standard.py -q` |
| Manuscript sources | files listed in `docs/manuscript/config.yaml` exist, are non-empty, and contain no unresolved placeholders |
| Documentation | `docs/` pages and local links resolve |
| Versioning | version `3.3.1` is consistent across metadata files |

## Expected results

Tests pass and the repository satisfies the required checks of
`docs/repository-standard.md`. Record exact command output when changing
results, figures, or manuscript claims.
