/**
 * Tests for NOAA tides monitor: URL construction, data types, season logic.
 * Tests pure functions only — no live HTTP calls (external-service-dependent tests
 * are guarded with an INTEGRATION env var).
 */
import { describe, test, expect } from "bun:test";
import {
  estimateCrabSeasonStatus,
} from "../src/alerts/cdfw_fishing.ts";
import {
  CRESCENT_CITY_STATION_ID,
} from "../src/alerts/noaa_tides.ts";

// Re-export the internal URL builder via a helper test
// We test the pure logic of the NOAA tides module without live HTTP

describe("NOAA tides — constants", () => {
  test("Crescent City station ID is the correct NOAA CO-OPS ID", () => {
    expect(CRESCENT_CITY_STATION_ID).toBe("9419750");
  });
});

describe("CDFW fishing — crab season estimation", () => {
  test("estimateCrabSeasonStatus returns a valid object", () => {
    const status = estimateCrabSeasonStatus();
    expect(status).toBeDefined();
    expect(typeof status.commercialOpen).toBe("boolean");
    expect(typeof status.recreationalOpen).toBe("boolean");
    expect(typeof status.statusNote).toBe("string");
    expect(status.statusNote.length).toBeGreaterThan(10);
    expect(status.sourceUrl).toContain("wildlife.ca.gov");
    expect(status.fetchedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  test("commercial season starts on the first local Tuesday on or after November 15", () => {
    // A Tuesday on the 15th, a six-day wait, and weekend cutoffs.
    for (const [year, opener] of [[2022, 15], [2023, 21], [2025, 18], [2026, 17]]) {
      for (let day = 4; day < opener; day++) {
        const before = estimateCrabSeasonStatus(new Date(year, 10, day, 23, 59, 59));
        expect(before.commercialOpen).toBe(false);
        expect(before.recreationalOpen).toBe(true);
        expect(before.statusNote).toContain("Pre-season");
      }
      const midnight = new Date(year, 10, opener);
      const opened = estimateCrabSeasonStatus(midnight);
      expect(opened.commercialOpen).toBe(true);
      expect(opened.recreationalOpen).toBe(true);
      expect(opened.statusNote).toContain("estimated OPEN");
      expect(opened.fetchedAt).toBe(midnight.toISOString());
    }
  });

  test("recreation starts November 4 and both seasons end after June 30", () => {
    for (const date of [new Date(2026, 10, 3), new Date(2027, 6, 1)]) {
      expect(estimateCrabSeasonStatus(date)).toMatchObject({ commercialOpen: false, recreationalOpen: false });
    }
    for (const date of [new Date(2026, 11, 1), new Date(2027, 0, 1), new Date(2027, 5, 30)]) {
      expect(estimateCrabSeasonStatus(date)).toMatchObject({ commercialOpen: true, recreationalOpen: true });
    }
  });

  test("statusNote is a non-empty string with actionable content", () => {
    const status = estimateCrabSeasonStatus();
    expect(status.statusNote.toLowerCase()).toMatch(/crab|season|dungeness|open|closed/);
  });
});

describe("alerts — module imports are valid", () => {
  test("noaa_tides module exports fetchTidePredictions and monitorTides", async () => {
    const mod = await import("../src/alerts/noaa_tides.ts");
    expect(typeof mod.fetchTidePredictions).toBe("function");
    expect(typeof mod.monitorTides).toBe("function");
    expect(typeof mod.fetchCurrentWaterLevel).toBe("function");
    expect(mod.CRESCENT_CITY_STATION_ID).toBe("9419750");
  });

  test("cdfw_fishing module exports monitorFishing and estimateCrabSeasonStatus", async () => {
    const mod = await import("../src/alerts/cdfw_fishing.ts");
    expect(typeof mod.monitorFishing).toBe("function");
    expect(typeof mod.estimateCrabSeasonStatus).toBe("function");
    expect(typeof mod.fetchCdfwBulletins).toBe("function");
  });

  test("noaa_tsunami module is importable and exports functions", async () => {
    const mod = await import("../src/alerts/noaa_tsunami.ts");
    const exports = Object.values(mod);
    const hasFunctions = exports.some(v => typeof v === "function");
    expect(hasFunctions).toBe(true);
  });

  test("usgs_earthquake module is importable and exports functions", async () => {
    const mod = await import("../src/alerts/usgs_earthquake.ts");
    const exports = Object.values(mod);
    const hasFunctions = exports.some(v => typeof v === "function");
    expect(hasFunctions).toBe(true);
  });

  test("nws_weather module is importable and exports functions", async () => {
    const mod = await import("../src/alerts/nws_weather.ts");
    const exports = Object.values(mod);
    const hasFunctions = exports.some(v => typeof v === "function");
    expect(hasFunctions).toBe(true);
  });
});
