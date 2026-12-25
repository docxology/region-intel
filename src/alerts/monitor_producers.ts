/**
 * Canonical producer-scope name -> monitor key mapping for all 20 alert
 * monitors. `MONITOR_KEYS` in composite.ts is the monitor roster; this map
 * pairs each key with the producer scope its module declares through
 * `withProducerScope(...)`. Deployment admission and the alert batch both
 * resolve producer names through this single map so the two cannot drift.
 */
export const ALERT_MONITOR_PRODUCERS: Readonly<Record<string, string>> = Object.freeze({
  "alert-noaa-tsunami": "tsunami",
  "alert-usgs-earthquake": "earthquake",
  "alert-nws-weather": "weather",
  "alert-epa-airnow": "airquality",
  "alert-calfire-wildfire": "wildfire",
  "alert-ndbc-marine": "marine",
  "alert-nws-marine": "marinezone",
  "alert-noaa-tides": "tides",
  "alert-cdfw-fishing": "fishing",
  "alert-usdm-drought": "drought",
  "alert-pge-psps": "psps",
  "alert-hrrr-smoke": "smoke",
  "alert-caltrans-roads": "roads",
  "alert-dusd-schools": "schools",
  "alert-uscg-broadcasts": "uscg",
  "alert-permits": "permits",
  "alert-dredging": "dredging",
  "alert-fuel": "fuel",
  "alert-pacfin": "pacfin",
  "alert-ais": "ais",
});
