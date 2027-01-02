# Verification — region-intel

Follow the [test setup](guides/testing.md) for Bun 1.4.2, the frozen
dependencies, Poppler and Playwright Chromium. Run the application suite
from a clean checkout. For the API index and inventory checks, use Python
3.11+ with PyYAML and pytest as listed in the `docs` extra of `pyproject.toml`.

```bash
bun run docs:check
bun run manuscript:check
python scripts/build_api_docs.py --check
python -m pytest tests/test_repository_standard.py tests/test_api_docs.py -q
bun run validate
bun run test
bun run pages:export
bun run pages:validate -- .pages
```

| Surface | Verified by |
| --- | --- |
| Application tests | `bun run test` |
| Repository inventory and API index | `python -m pytest tests/test_repository_standard.py tests/test_api_docs.py -q` |
| Manuscript sources | files listed in `docs/manuscript/config.yaml` exist, are non-empty, and contain no unresolved placeholders |
| Documentation | `docs/` pages and local links resolve |
| Versioning | The [calendar date](guides/versioning-and-releases.md) matches the three unpadded npm and OpenAPI components |

After changing OpenAPI, run `bun run docs:generate` and
`python scripts/build_api_docs.py` before the checks above. Review the
generated diffs. Check installed deployments separately when changing their
runtime pins, as described in [operations](operations.md#check-and-publish-changes).

## Expected results

Tests pass and the repository satisfies the required checks of
`docs/repository-standard.md`. Record exact command output when changing
results, figures, or manuscript claims.
