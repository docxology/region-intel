import { describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { collectDocumentDrift, inPeriod, parseTargetMonth, readBatchItems } from "../src/monthly_report.ts";

describe("monthly report period contract", () => {
  test("uses an exact UTC half-open month interval", () => {
    const period = parseTargetMonth("2026-02");
    expect(period.start.toISOString()).toBe("2026-02-01T00:00:00.000Z");
    expect(period.end.toISOString()).toBe("2026-03-01T00:00:00.000Z");
    const filtered = inPeriod([
      { timestamp: "2026-01-31T23:59:59.999Z" },
      { timestamp: "2026-02-01T00:00:00.000Z" },
      { timestamp: "2026-02-28T23:59:59.999Z" },
      { timestamp: "2026-03-01T00:00:00.000Z" },
    ], period.start, period.end);
    expect(filtered.items).toHaveLength(2);
    expect(filtered.invalidTimestamps).toBe(0);
  });

  test("offset batches, array records, histories and drift agree at both UTC boundaries", () => {
    const dir = mkdtempSync(join(tmpdir(), "report-period-"));
    const rows = [
      { id: "before", fetchedAt: "2026-02-01T00:59:59.999+01:00" },
      { id: "start", fetchedAt: "2026-01-31T19:00:00-05:00" },
      { id: "last", fetchedAt: "2026-03-01T00:59:59.999+01:00" },
      { id: "end", fetchedAt: "2026-02-28T19:00:00-05:00" },
      { id: "invalid", fetchedAt: "not-a-date" },
    ];
    try {
      for (const { id, fetchedAt } of rows) {
        const items = [{ id, kind: "batch" }, { id, kind: "excluded" }];
        const documentDrift = [{ url: `https://example.test/${id}`, currentHash: id }];
        writeFileSync(join(dir, `${id}.json`), JSON.stringify({ fetchedAt, items, documentDrift }));
      }
      const array = rows.map(({ id, fetchedAt }) => ({ id, curatedAt: fetchedAt, kind: "array" }));
      writeFileSync(join(dir, "curated.json"), JSON.stringify(array));

      const period = parseTargetMonth("2026-02");
      const history = inPeriod(rows, period.start, period.end);
      expect(history.items.map(item => item.id)).toEqual(["start", "last"]);
      expect(history.invalidTimestamps).toBe(1);
      for (const kind of ["array", "batch"]) {
        const items = readBatchItems(dir, period, item => item.kind === kind);
        expect(items.map(item => item.id).sort()).toEqual(["last", "start"]);
      }
      const drift = collectDocumentDrift(dir, period.month, []);
      expect(drift.map(item => item.currentHash).sort()).toEqual(["last", "start"]);

      const supplemental = [{ url: "https://example.test/health", currentHash: "health" }];
      const fromHealth = (checkedAt: string) => collectDocumentDrift(
        dir, period.month, { checkedAt, documentDrift: supplemental },
      ).map(item => item.currentHash);
      expect(fromHealth("2026-03-01T00:30:00+01:00")).toContain("health");
      expect(fromHealth("2026-02-28T19:00:00-05:00")).not.toContain("health");
      expect(fromHealth("not-a-date")).not.toContain("health");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("rejects invalid periods and reports malformed timestamps", () => {
    expect(() => parseTargetMonth("2026-13")).toThrow("expected YYYY-MM");
    const period = parseTargetMonth("2026-07");
    const result = inPeriod([{ timestamp: "not-a-date" }, { timestamp: "2026-07-04T00:00:00Z" }], period.start, period.end);
    expect(result.items).toHaveLength(1);
    expect(result.invalidTimestamps).toBe(1);
  });
});
