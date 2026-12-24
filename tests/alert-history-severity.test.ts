/**
 * Regression coverage for audit issues #17–#20: monitor-persisted severity
 * fields must reach alert analytics and correlation, wildfire/marine rows
 * must be classified from their real shapes, and the composite severity
 * report must expose all 20 monitor keys.
 */
import { describe, test, expect, beforeAll, afterAll } from "bun:test";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { buildAlertAnalytics } from "../src/alert_analytics.ts";
import { buildAlertCorrelations } from "../src/alert_correlation.ts";
import { computeAlertSeverity, SEVERITY_MONITOR_KEYS } from "../src/alerts/severity.ts";

let root: string;
let previous: string | undefined;

beforeAll(async () => {
  root = await mkdtemp(join(tmpdir(), "cci-alert-severity-"));
  previous = process.env.CC_OUTPUT_DIR;
  process.env.CC_OUTPUT_DIR = root;
});

afterAll(async () => {
  if (previous === undefined) delete process.env.CC_OUTPUT_DIR;
  else process.env.CC_OUTPUT_DIR = previous;
  await rm(root, { recursive: true, force: true });
});

async function writeHistory(relativePath: string, records: unknown[]): Promise<void> {
  const file = join(root, relativePath);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, records.map((record) => JSON.stringify(record)).join("\n") + "\n");
}

describe("alert analytics severity mapping", () => {
  test("reads the field each monitor persists instead of collapsing to 'alert'", async () => {
    await writeHistory("alerts/drought/history.jsonl", [
      { id: "d1", severity: "D3", fetchedAt: "2026-12-01T00:00:00.000Z" },
    ]);
    await writeHistory("alerts/psps/history.jsonl", [
      { id: "p1", overallStatus: "ACTIVE", fetchedAt: "2026-12-01T00:00:00.000Z" },
    ]);
    await writeHistory("alerts/smoke/history.jsonl", [
      { id: "s1", peakLevel: "UNKNOWN", density: "heavy", fetchedAt: "2026-12-01T00:00:00.000Z" },
    ]);
    await writeHistory("alerts/roads/history.jsonl", [
      { id: "r1", severity: "CLOSURE", fetchedAt: "2026-12-01T00:00:00.000Z" },
    ]);
    await writeHistory("alerts/schools/history.jsonl", [
      { id: "sc1", status: "CLOSED", fetchedAt: "2026-12-01T00:00:00.000Z" },
    ]);
    await writeHistory("alerts/uscg/history.jsonl", [
      { id: "u1", level: "WARNING", fetchedAt: "2026-12-01T00:00:00.000Z" },
    ]);
    await writeHistory("alerts/permits/history.jsonl", [
      { id: "pm1", level: "ADVISORY", fetchedAt: "2026-12-01T00:00:00.000Z" },
    ]);

    const report = buildAlertAnalytics();
    const counts = (type: string) =>
      report.typeStats.find((stat) => stat.type === type)?.severityCounts ?? {};

    expect(counts("drought")).toEqual({ D3: 1 });
    expect(counts("psps")).toEqual({ ACTIVE: 1 });
    expect(counts("smoke")).toEqual({ UNKNOWN: 1 });
    expect(counts("roads")).toEqual({ CLOSURE: 1 });
    expect(counts("schools")).toEqual({ CLOSED: 1 });
    expect(counts("uscg")).toEqual({ WARNING: 1 });
    expect(counts("permits")).toEqual({ ADVISORY: 1 });
  });

  test("wildfire evacuation orders and hazardous marine rows are classified from monitor fields", async () => {
    await writeHistory("alerts/wildfire/history.jsonl", [
      {
        id: "wf-1",
        name: "Test Fire",
        acres: 5000,
        containmentPercent: 5,
        hasEvacuationOrders: true,
        hasEvacuationWarnings: true,
        distanceKm: 10,
        fetchedAt: "2026-12-01T00:00:00.000Z",
      },
    ]);
    await writeHistory("alerts/marine/history.jsonl", [
      {
        id: "46027-2026-12-01T00:00:00Z",
        stationId: "46027",
        stationName: "St Georges",
        waveHeightFt: 25,
        windSpeedKt: 45,
        fetchedAt: "2026-12-01T00:00:00.000Z",
      },
    ]);

    const report = buildAlertAnalytics();
    const counts = (type: string) =>
      report.typeStats.find((stat) => stat.type === type)?.severityCounts ?? {};

    expect(Object.keys(counts("wildfire"))).not.toContain("ADVISORY");
    expect(counts("wildfire")).toEqual({ EMERGENCY: 1 });
    expect(counts("marine")).toEqual({ WARNING: 1 });
  });
});

describe("alert correlation real monitor shapes", () => {
  test("weather-marine matches a persisted warning tier and hazardous buoy row", async () => {
    await writeHistory("alerts/weather/history.jsonl", [
      {
        id: "weather-1",
        event: "High Wind Warning",
        severity: "Severe",
        certainty: "Likely",
        urgency: "Expected",
        severityLevel: "warning",
        effective: "2026-12-01T00:00:00.000Z",
        expires: "2026-12-02T00:00:00.000Z",
        headline: "High Wind Warning for Del Norte",
        areaDesc: "Del Norte",
        fetchedAt: "2026-12-01T00:00:00.000Z",
      },
    ]);
    await writeHistory("alerts/marine/history.jsonl", [
      {
        id: "46027-2026-12-01T01:00:00Z",
        stationId: "46027",
        stationName: "St Georges",
        distanceNm: 12,
        timestamp: "2026-12-01T01:00:00.000Z",
        windSpeedKt: 40,
        windDirectionDeg: 290,
        windGustKt: 48,
        waveHeightFt: 20,
        wavePeriodSec: 12,
        waveDirectionDeg: 285,
        waterTempF: 52,
        airTempF: 50,
        pressure: 1004,
        fetchedAt: "2026-12-01T01:00:00.000Z",
      },
    ]);

    const report = buildAlertCorrelations();
    const pair = report.pairs.find((p) => p.id === "weather-marine")!;
    expect(pair.eventsA).toBe(1);
    expect(pair.eventsB).toBe(1);
    expect(pair.observedPairs).toBeGreaterThanOrEqual(1);
  });
});

describe("composite severity monitor roster", () => {
  test("runtime monitor keys match SEVERITY_MONITOR_KEYS and expose the expansion monitors", () => {
    const report = computeAlertSeverity(
      { warningCount: 0, watchCount: 0 },
      { events: [] },
      { severities: [], count: 0 },
      { waterLevelFt: null, available: false },
      { closureActive: false },
    );
    expect(Object.keys(report.monitors).sort()).toEqual([...SEVERITY_MONITOR_KEYS].sort());
    expect(report.monitors.permits).toBeDefined();
    expect(report.monitors.dredging).toBeDefined();
    expect(report.monitors.fuel).toBeDefined();
    expect(report.monitors.pacfin).toBeDefined();
    expect(report.monitors.ais).toBeDefined();
  });
});
