/**
 * Non-Crescent deployment relevance policies for roads, USCG broadcasts and
 * the NWS prose fallback. Each monitor must use the configured profile/policy
 * instead of hardcoded Del Norte / North Coast strings.
 */
import { describe, expect, test } from "bun:test";
import { buildRoadClosureReport, parseRouteConditionText } from "../src/alerts/caltrans_roads.ts";
import { buildWildfireReport } from "../src/alerts/calfire_wildfire.ts";
import { buildFuelReport } from "../src/alerts/fuel.ts";
import { buildUscgBroadcastReport, isNorthCoastBroadcast } from "../src/alerts/uscg_broadcasts.ts";
import { isCrescentCityRelevant } from "../src/alerts/nws_weather.ts";
import { defaultCivicProfile, validateCivicProfile, withCivicProfile, type CivicProfile } from "../src/civic_profile.ts";
import { DEFAULT_REGION_CONFIG, validateRegionConfig, withRegionConfig, type RegionConfig } from "../src/region_config.ts";

function yoloProfile(): CivicProfile {
  return validateCivicProfile({
    ...structuredClone(defaultCivicProfile),
    id: "yolo-civic",
    name: "Yolo City",
    municipality: "Yolo City, CA",
    county: "Yolo County",
    state: "California",
    anchor: { latitude: 38.7, longitude: -121.8, bounds: { west: -122.2, south: 38.4, east: -121.4, north: 39.0 } },
    code: null,
    corpusSlug: "yolo-city-code",
    vectorNamespace: "yolo-city-code",
    calendar: { uidDomain: "yolo-city.test", productId: "-//Yolo City//Calendar//EN" },
    publication: { title: "Yolo Civic", description: "Synthetic offline relevance test", siteUrl: "https://yolo.example.test", repositoryUrl: "https://github.com/example/yolo" },
    capabilities: ["news", "events", "analytics", "geo"],
  });
}

function yoloRegion(): RegionConfig {
  const config = structuredClone(DEFAULT_REGION_CONFIG);
  config.id = "yolo-region";
  config.profileId = "yolo-civic";
  config.alerts.roads = { routes: ["113"], textUrl: "https://roads.example.invalid/?roadnumber=", county: "Yolo" };
  config.alerts.weather = { nwsZone: "CAZ113", latitude: 38.7, longitude: -121.8 };
  config.alerts.uscg = {
    district: 1,
    windowDays: 35,
    listUrl: "https://www.navcen.uscg.gov/broadcast-notice-to-mariners-search-results?district=1&sector=0&date-range={START}--{END}&items_per_page=50",
    messageUrl: "https://www.navcen.uscg.gov/broadcast-notice-to-mariners-message?guid={GUID}",
  };
  return validateRegionConfig(config);
}

function inYolo<T>(task: () => T): T {
  return withCivicProfile(yoloProfile(), () => withRegionConfig(yoloRegion(), task));
}

describe("configured regional alert relevance", () => {
  test("Caltrans keeps configured-county incidents and rejects other counties", () => {
    const parse = (sentence: string) => parseRouteConditionText(
      "113",
      `[AREA] ${sentence}`,
    );
    const yolo = inYolo(() => parse("Yolo County route 113 is closed due to flooding and standing water."));
    expect(yolo).toHaveLength(1);
    expect(yolo[0]?.county).toBe("Yolo");
    const other = inYolo(() => parse("Del Norte County route 101 is closed due to flooding and standing water."));
    expect(other).toHaveLength(0);
  });

  test("USCG relevance follows the configured profile and district, not North Coast keywords", () => {
    const base = { originator: "D11", location: "Pacific ocean", descriptor: "SPACE OPERATIONS", msgId: "CGD-SW BNM 9105-26" };
    inYolo(() => {
      expect(isNorthCoastBroadcast({ ...base, originator: "D1", location: "Yolo County", descriptor: "ATON" })).toBe(true);
      expect(isNorthCoastBroadcast({ ...base, originator: "D1", location: "Pacific ocean", descriptor: "ATON" })).toBe(true);
      expect(isNorthCoastBroadcast({ ...base, originator: "D11", location: "Crescent City", descriptor: "ATON" })).toBe(false);
    });
  });

  test("USCG honours an explicit relevanceKeywords policy", () => {
    const config = structuredClone(yoloRegion());
    config.alerts.uscg = { ...config.alerts.uscg, relevanceKeywords: ["hudson"] };
    withCivicProfile(yoloProfile(), () => withRegionConfig(validateRegionConfig(config), () => {
      expect(isNorthCoastBroadcast({ originator: "D1", location: "Hudson River", descriptor: "ATON", msgId: "BNM 1" })).toBe(true);
      expect(isNorthCoastBroadcast({ originator: "D1", location: "Yolo County", descriptor: "ATON", msgId: "BNM 2" })).toBe(false);
    }));
  });

  test("USCG report retains relevant non-Crescent broadcasts", () => {
    const rows = [{
      guid: "1",
      msgId: "SEC YOLO BNM 0011-26",
      originator: "D11",
      criticality: "SAFETY",
      location: "Yolo County",
      descriptor: "ATON",
      publishedAt: "2026-06-15T21:13:53.000Z",
      url: "https://www.navcen.uscg.gov/broadcast-notice-to-mariners-message?guid=1",
      synopsis: null,
    }];
    const report = inYolo(() => buildUscgBroadcastReport(rows, "2026-09-08T12:00:00.000Z"));
    expect(report.relevantCount).toBe(1);
    expect(report.items.map(item => item.guid)).toEqual(["1"]);
  });

  test("NWS prose fallback matches the configured profile place names", () => {
    inYolo(() => {
      expect(isCrescentCityRelevant({ areaDesc: "Yolo County", description: "" })).toBe(true);
      expect(isCrescentCityRelevant({ areaDesc: "Yolo City", description: "" })).toBe(true);
      expect(isCrescentCityRelevant({ areaDesc: "Crescent City", description: "" })).toBe(false);
    });
  });
});

describe("configured profile labels in alert receipts", () => {
  test("wildfire empty summary uses the selected civic profile", () => {
    const report = inYolo(() => buildWildfireReport([], "2026-12-24T00:00:00.000Z"));
    expect(report.summary).toBe("No active wildfires in Yolo City region");
    expect(report.summary).not.toContain("Del Norte");
  });

  test("roads report exposes configured-route incidents and county summary", () => {
    const report = inYolo(() => {
      const incidents = parseRouteConditionText(
        "113",
        "[AREA] Yolo County route 113 is closed due to flooding and standing water.",
      );
      return buildRoadClosureReport(incidents, "2026-12-24T00:00:00.000Z");
    });
    expect(report.totalIncidents).toBe(1);
    expect(report.configuredRouteIncidents).toHaveLength(1);
    expect(report.incidents[0]?.isConfiguredRoute).toBe(true);
    expect(report).not.toHaveProperty("delNorteIncidents");
    expect(report.summary).toContain("Yolo");
    expect(report.summary).not.toContain("Del Norte");
  });

  test("fuel scope note names the selected civic profile", () => {
    const report = inYolo(() => buildFuelReport([
      { weekOf: "2026-12-07", pricePerGallon: 4.0 },
      { weekOf: "2026-12-14", pricePerGallon: 4.1 },
      { weekOf: "2026-12-21", pricePerGallon: 4.2 },
    ], "2026-12-24T00:00:00.000Z"));
    expect(report.scopeNote).toContain("not a station-level Yolo City reading");
    expect(report.scopeNote).not.toContain("Crescent City");
  });

  test("reference profile keeps its Crescent City / Del Norte labels", () => {
    expect(buildWildfireReport([], "2026-12-24T00:00:00.000Z").summary).toBe("No active wildfires in Del Norte region");
    const fuel = buildFuelReport([
      { weekOf: "2026-12-07", pricePerGallon: 4.0 },
      { weekOf: "2026-12-14", pricePerGallon: 4.1 },
      { weekOf: "2026-12-21", pricePerGallon: 4.2 },
    ], "2026-12-24T00:00:00.000Z");
    expect(fuel.scopeNote).toContain("not a station-level Crescent City reading");
  });
});
