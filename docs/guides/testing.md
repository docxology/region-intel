# Testing

The application suite uses Bun 1.4.2. Start at the repository root with Node
and the Poppler command-line tools installed. On Ubuntu the package is
`poppler-utils`. The browser tests also need Playwright's Chromium build.

```bash
bun install --frozen-lockfile
bunx playwright install chromium
bun run test
```

On a fresh Linux runner, use `bunx playwright install --with-deps chromium`
to install the browser and its system libraries. The dependency and browser
installation steps need network access unless the downloads are cached.
The compliance workflow runs the same suite. Running `npm test` invokes
the same Bun command and requires the same setup.

Keep the application tests under `tests/` deterministic and offline. Use
real files or temporary fixtures. Optional live service tests are separate.
The Python repository checks cover documentation and manuscript inventory.
See [verification](../verification.md) for the command.
