/**
 * Artifact-root isolation for shared GUI API handlers: curated, readability
 * and domain-coverage artifacts must resolve through the CC_OUTPUT_DIR /
 * withOutputRoot seam rather than a hardcoded cwd-relative `output/` path.
 */
import { describe, expect, test, afterAll } from "bun:test";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import { handleApiRoute } from "../src/gui/routes.ts";
import { withOutputRoot } from "../src/shared/paths.ts";

const roots: string[] = [];
function tempRoot(): string {
  const root = mkdtempSync(join(tmpdir(), "cci-gui-output-root-"));
  roots.push(root);
  return root;
}
afterAll(() => {
  for (const root of roots) rmSync(root, { recursive: true, force: true });
});

const query = (path: string) => handleApiRoute(new URL(`http://localhost:3000${path}`));

describe("GUI API artifact-root seam", () => {
  test("GET /api/curated reads curated items from the configured output root", async () => {
    const root = tempRoot();
    mkdirSync(join(root, "curated"), { recursive: true });
    const items = [{ title: "Isolated curated item", url: "https://example.org/item" }];
    writeFileSync(join(root, "curated", "2026-12-01.json"), JSON.stringify(items));
    const response = await withOutputRoot(root, () => query("/api/curated"));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.count).toBe(1);
    expect(body.items).toEqual(items);
  });

  test("GET /api/readability serves a persisted artifact from the configured root", async () => {
    const root = tempRoot();
    const persisted = { computedAt: "2026-12-01T00:00:00.000Z", totalSections: 7, scored: 7, averageGradeLevel: 11.2 };
    writeFileSync(join(root, "readability.json"), JSON.stringify(persisted));
    const response = await withOutputRoot(root, () => query("/api/readability"));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(persisted);
  });

  test("GET /api/domains/coverage serves a persisted artifact from the configured root", async () => {
    const root = tempRoot();
    const persisted = { computedAt: "2026-12-01T00:00:00.000Z", totalSections: 7, coveredSections: 3, overallCoveragePct: 42.9, domains: [] };
    writeFileSync(join(root, "domain-coverage.json"), JSON.stringify(persisted));
    const response = await withOutputRoot(root, () => query("/api/domains/coverage"));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(persisted);
  });
});
