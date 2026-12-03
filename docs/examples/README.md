# Offline corpus example

The shared methods manuscript uses a synthetic corpus with populated and empty
article records. Run the example from the package root with Bun.

```sh
bun run docs/manuscript/prepare-offline.ts
```

The command checks the fixture's section counts and writes `corpus-profile.json`
and `article-sections.csv` to `output/offline-corpus/`. It also stages the
architecture figure and its registry under `output/figures/` for Template.
[Synthetic fixture](synthetic-corpus.json) · [Manuscript render guide](../manuscript.md#rendering-the-shared-methods-manuscript)
