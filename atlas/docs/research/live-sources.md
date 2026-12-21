# Live-Datenquellen: geprüfte Endpunkte

> Recherchebericht eines Unteragenten (Stand 19.12.2026, live per curl geprüft). Arbeitsunterlage – Angaben vor Nutzung erneut prüfen.

**1. OpenSky `/states/all` — KEYLESS-OK per docs; live access UNVERIFIED**
- Example: `https://opensky-network.org/api/states/all?lamin=45.84&lomin=5.99&lamax=47.82&lomax=10.52` — 5 attempts from this cloud session ended in TLS connection resets (cause unknown); test locally.
- Format (docs): JSON `{time, states:[[icao24, callsign, origin_country, time_position, last_contact, longitude, latitude, baro_altitude, on_ground, velocity, true_track, vertical_rate, …]]}`.
- Limits: anonymous = per IP, latest states only (`time` ignored), 10 s resolution, 400 credits/day. Cost by bbox area (lat span × lon span, sq°): ≤25 → 1, ≤100 → 2, ≤400 → 3, larger/global → 4 (≈100 global calls/day). Registered 4,000/day, active feeders 8,000/day; auth is OAuth2 client credentials only (basic auth removed). 429 carries `X-Rate-Limit-Retry-After-Seconds`. Data licence unverified.
- Evidence: https://openskynetwork.github.io/opensky-api/rest.html — confidence high (docs), low (live).

**2. ADS-B aggregators**
- adsb.fi — KEYLESS-OK. `https://opendata.adsb.fi/api/v3/lat/52.5/lon/13.4/dist/250` (max 250 NM; 300 → HTTP 400); also `/api/v2/mil`, `/v2/hex/{hex}`, `/v2/callsign/{cs}`. JSON `{ac:[{hex, flight, r, t, alt_baro, gs, track, lat, lon, …}], now, total}`. 1 request/s; personal non-commercial use only; must cite adsb.fi with a link. Global `/v2/snapshot` is feeder-only (403). Evidence: https://github.com/adsbfi/opendata — high.
- adsb.lol — KEYLESS-OK, CHANGED: 500 requests/day per IP without key (`x-ratelimit-limit: 500;w=86400`, then 429 + Retry-After); `x-api-key` optional. `https://api.adsb.lol/v2/point/52.5/13.4/250` (≤250 NM; answered 429 here, the shared IP's quota was used up), `/v2/mil` (200, same `{ac, now, total}` shape), `/v2/hex/{icao}`. ODbL 1.0. Evidence: `https://api.adsb.lol/api/openapi.json` — high.
- airplanes.live — CHANGED → KEY-REQUIRED: `https://api.airplanes.live/v2/point/52.5/13.4/25` → 403 "Missing or invalid API key" (`X-API-Key`). Official docs unreadable (Cloudflare); community reports date the change to about Aug 2026 (unverified) — high (status).
- Keyless global snapshot: none of the three; only OpenSky's global call.

**3. NASA FIRMS global files — KEYLESS-OK (no MAP_KEY)**
- Base `https://firms.modaps.eosdis.nasa.gov/data/active_fire/` plus:
  - `modis-c6.1/csv/MODIS_C6_1_Global_{24h|48h|7d}.csv` (0.8 / 1.4 / 4.1 MB)
  - `noaa-20-viirs-c2/csv/J1_VIIRS_C2_Global_{24h|48h|7d}.csv` (8 / 13 / 36 MB)
  - `noaa-21-viirs-c2/csv/J2_VIIRS_C2_Global_{24h|48h|7d}.csv` (8 / 13 / 35 MB)
  - `suomi-npp-viirs-c2/csv/SUOMI_VIIRS_C2_Global_{…}.csv` → 200 but header-only since 12 Nov 2026 (S-NPP ended). MODIS files now hold Aqua only (Terra ended about 1 Dec 2026 per search; rows confirm).
- Regional variants exist (`…_Europe_24h.csv`).
- Format: CSV. VIIRS: `latitude,longitude,bright_ti4,scan,track,acq_date,acq_time,satellite,confidence,version,bright_ti5,frp,daynight` (confidence low/nominal/high; `acq_time` = zero-padded HHMM UTC). MODIS: same with `brightness`, `bright_t31`, confidence 0–100.
- Terms: citation wording and limits unverified. The area API does need a key (400 "Invalid MAP_KEY").
- Evidence: the file URLs — high.

**4. RainViewer — CHANGED (reduced), KEYLESS-OK**
- `https://api.rainviewer.com/public/weather-maps.json` → `{host, radar:{past:[{time, path}], nowcast:[]}, satellite:{infrared:[]}}`: 13 past frames (2 h, 10-minute steps); nowcast and satellite are now empty.
- Tiles: `{host}{path}/{256|512}/{z}/{x}/{y}/2/1_1.png`; max zoom 7; only colour scheme 2 ("Universal Blue") documented.
- Terms: free for personal/educational use, attribution "Weather data by RainViewer" with link mandatory, no published hard limits.
- Evidence: https://www.rainviewer.com/api/weather-maps-api.html — high.

**5. IMF PortWatch — KEYLESS-OK (ArcGIS)**
- Base `https://services9.arcgis.com/weJ1QsnbMYJlCHdG/arcgis/rest/services/`
  - a) `Daily_Chokepoints_Data/FeatureServer/0` (table, ≤10,000 rows/query): `date, year, month, day, portid, portname, n_{container|dry_bulk|general_cargo|roro|tanker|cargo}, n_total, capacity_{same six}, capacity`
  - b) `Daily_Ports_Data/FeatureServer/0` (table, ≤1,000 rows/query, 6.0 M rows): `date, …, portid, portname, country, ISO3, portcalls_{same six}, portcalls, import_{…}, import, export_{…}, export`
  - c) `PortWatch_ports_database/FeatureServer/0` (2,071 points): `portid, portname, country, ISO3, lat, lon, vessel_count_total, vessel_count_{container|dry_bulk|general_cargo|RoRo|tanker}, industry_top1..3, share_country_maritime_{import|export}, LOCODE`
  - d) `PortWatch_chokepoints_database/FeatureServer/0` (28 points; `portid` chokepoint1 Suez, 2 Panama, 3 Bosporus, 4 Bab el-Mandeb, 5 Malacca, 6 Hormuz, 7 Cape of Good Hope, 8 Gibraltar … 28 Kerch)
- Example: `…/Daily_Chokepoints_Data/FeatureServer/0/query?where=portid%3D%27chokepoint1%27&outFields=date,portname,n_total,n_tanker,capacity&orderByFields=date%20DESC&resultRecordCount=3&f=json` → latest row 2026-12-13 (about 6 days' lag).
- Format: Esri JSON, `f=geojson` or PBF.
- Licence: the items point to IMF terms (`https://www.imf.org/external/terms.htm`); that page blocked my client, so reuse terms and rate limits are unverified.
- Evidence: `…/Daily_Chokepoints_Data/FeatureServer/0?f=json` — high (URLs, fields), low (licence).

**6. AIS**
- Digitraffic (Finland/Baltic) — KEYLESS-OK. `https://meri.digitraffic.fi/api/ais/v1/locations` (GeoJSON: `mmsi, sog, cog, heading, navStat`; `?mmsi=` filter) and `/api/ais/v1/vessels` (`name, callSign, imo, destination, shipType`). `Accept-Encoding: gzip` is mandatory (else 406); `Digitraffic-User: <app name>` recommended (without it 60 requests/min per IP). MQTT `wss://meri.digitraffic.fi:443/mqtt`. CC BY 4.0, attribution "Source: Fintraffic / digitraffic.fi, license CC 4.0 BY". Evidence: https://www.digitraffic.fi/en/marine-traffic/ — high.
- Norway: Kystverket's open raw AIS (NLOD, no registration) exists only as a TCP NMEA stream, `153.44.253.27:5631` (not connection-tested); BarentsWatch's HTTP API needs registration (401). Evidence: https://www.kystverket.no/en/sea-transport-and-ports/ais/access-to-ais-data/ — medium.
- Denmark: only historical files are free (`http://aisdata.ais.dk/`) — medium.

**7. GDELT**
- DOC 2.0 — KEYLESS-OK. `https://api.gdeltproject.org/api/v2/doc/doc?query=earthquake&mode=artlist&maxrecords=3&format=json&timespan=24h` → `{articles:[{url, url_mobile, title, seendate, socialimage, domain, language, sourcecountry}]}`; an empty result is `{}`. Limit: one request per 5 s per IP (429, plain text); responses cacheable for 15 min.
- GEO 2.0 — DISCONTINUED: `https://api.gdeltproject.org/api/v2/geo/geo?…` → 404 (3 attempts). GEO v1 `https://api.gdeltproject.org/api/v1/gkg_geojson?QUERY=flood&TIMESPAN=60` still answers (empty GeoJSON in my test).
- 15-minute files over HTTPS — OK: `https://storage.googleapis.com/data.gdeltproject.org/gdeltv2/lastupdate.txt` → 3 lines `size md5 url` (export, mentions, gkg). The URLs inside are `http://data.gdeltproject.org/…`; rewrite them to `https://storage.googleapis.com/data.gdeltproject.org/gdeltv2/<YYYYMMDDHHMMSS>.export.CSV.zip` (verified 200). The certificate of `https://data.gdeltproject.org` is unverified (my proxy re-terminates TLS).
- Licence unverified. Confidence high.

**8. IODA — KEYLESS-OK**
- Base `https://api.ioda.inetintel.cc.gatech.edu/v2/`. Example: `/outages/events?entityType=country&from=<unix>&until=<unix>&limit=50` → JSON `data:[{location:"country/BW", location_name, start, duration, datasource, score}]`; also `/outages/alerts`, `/outages/summary`, `/signals/raw/country/DE?from=&until=&datasource=bgp`.
- Terms: every response says "Copyright … Georgia Tech Research Corporation. All Rights Reserved"; no open licence found; limits unverified — high (API), low (licence).

**9. UCDP GED — API CHANGED → KEY-REQUIRED; bulk KEYLESS-OK**
- `https://ucdpapi.pcr.uu.se/api/gedevents/25.1?pagesize=1` → 401 (needs header `x-ucdp-access-token`).
- Bulk: `https://ucdp.uu.se/downloads/ged/ged261-csv.zip` (GED 26.1, 39 MB); monthly candidate events `https://ucdp.uu.se/downloads/candidateged/GEDEvent_v26_0_10.csv`. CC BY 4.0.
- Evidence: https://ucdp.uu.se/downloads/ — high.

**10. UNHCR — KEYLESS-OK**
- `https://api.unhcr.org/population/v1/population/?limit=3&year=2024&coo=SYR&coa_all=true&cf_type=ISO` → `{page, maxPages, items:[{year, coo_iso, coa_iso, coo_name, coa_name, refugees, asylum_seekers, idps, stateless, …}]}`; all pairs: `yearFrom=2024&yearTo=2024&coo_all=true&coa_all=true`. Quirk: zeros arrive as "0" strings, missing as "-". Licence unverified (terms page blocked).
- Evidence: https://api.unhcr.org/docs/refugee-statistics.html — high.

**11. WITS — KEYLESS-OK**
- `https://wits.worldbank.org/API/V1/SDMX/V21/datasource/tradestats-trade/reporter/usa/year/2022/partner/chn/product/Total/indicator/XPRT-TRD-VL?format=JSON` → SDMX-JSON (XML by default), US$ thousand. `partner/all` returns every partner in one call. Latest year for DEU: 2023 (2024 → 404). Terms and limits unverified — high.

**12. BIS — KEYLESS-OK**
- Pattern `https://stats.bis.org/api/v2/data/dataflow/BIS/{flow}/1.0/{key}?lastNObservations=N&format=csv`
  - Policy rates: `…/WS_CBPOL/1.0/D.US?lastNObservations=3&format=csv`; all areas: `…/WS_CBPOL/1.0/D.?lastNObservations=1&format=csv` (49 rows; drop ended series and NaN).
  - Selected property prices: `…/WS_SPP/1.0/Q.DE.N.628?lastNObservations=3&format=csv` — key FREQ.REF_AREA.VALUE.UNIT_MEASURE; N nominal, R real; 628 = index 2010=100, 771 = year-on-year %; multi-select `Q.DE+US.R.628+771`.
  - Detailed: `…/WS_DPP/1.0/Q.DE?lastNObservations=1&format=csv`.
- Format: CSV (… `TIME_PERIOD, OBS_VALUE`) or `format=sdmx-json` (`format=json` → 406).
- Bulk: `https://data.bis.org/static/bulk/WS_CBPOL_csv_flat.zip` (also `WS_SPP`, `WS_DPP`).
- No rate-limit headers seen; terms unverified. Evidence: the example URLs — high.

**13. OECD house prices — KEYLESS-OK**
- `https://sdmx.oecd.org/public/rest/data/OECD.ECO.MPD,DSD_AN_HOUSE_PRICES@DF_HOUSE_PRICES,1.0/DEU.Q.RHP+HPI_YDH+HPI_RPI.?startPeriod=2026-Q1&format=csvfilewithlabels` — key REF_AREA.FREQ.MEASURE.UNIT_MEASURE; HPI nominal, RHP real, RPI rents, HPI_RPI price-to-rent, HPI_YDH price-to-income; index 2015=100. CSV or `format=jsondata`.
- Rate limit unverified (search results conflict: 60 vs 20 downloads/hour); terms unverified — high (URL), low (limits).

**14. Energy-Charts — KEYLESS-OK**
- Base `https://api.energy-charts.info`; spec `/openapi.json` (API 2.0 since 20 Jul 2026: `/v2/…` twins added, v1 paths unchanged).
  - `/public_power?country=de&start=2026-12-18&end=2026-12-18` → `{unix_seconds[], production_types:[{name, data[]}], deprecated}` (MW, 15-minute)
  - `/price?bzn=DE-LU&start=…&end=…` → `{license_info, unix_seconds[], price[], unit, deprecated}` (EUR/MWh)
  - `/cbpf?country=de&start=…&end=…` → `{unix_seconds[], countries:[{name, data[]}]}` (GW, positive = import)
  - `/installed_power?country=de&time_step=yearly&installation_decommission=false` → `{time[], production_types[], last_update}` (GW)
  - Others: `/total_power`, `/public_power_forecast`, `/cbet`, `/signal`, `/ren_share_forecast`, `/frequency`.
- Country codes (39): ch, eu, all, at, ba, be, bg, cy, cz, de, dk, ee, es, fi, fr, ge, gr, hr, hu, ie, it, lt, lu, lv, md, me, mk, nl, no, pl, pt, ro, rs, se, si, sk, ua, uk, xk.
- Limits: per IP and endpoint, token bucket, default 2 requests/min (burst 4); `/price` 2/min (burst 2); `/signal` 20/min; 429 + Retry-After — cache aggressively.
- Licence: CC BY 4.0 (attribute Energy-Charts.info). Prices are CC BY 4.0 (Bundesnetzagentur | SMARD.de) only for AT, BE, CH, CZ, DE-LU, DE-AT-LU, DK1, DK2, FR, HU, IT-North, NL, NO2, PL, SE4, SI; other zones "private and internal use only".
- CORS allows only its own origin — fetch server-side.
- Evidence: `https://api.energy-charts.info/openapi.json` — high.
- **Integrated 21.12.2026** (`server/sources/energycharts.mjs`): `/v2/public_power?country=<cc>&start=<ISO>&end=<ISO>`
  → envelope `{…, timezone, interval_minutes, unit, generated_at, available_until, series:[{id,name,unit?}],
  data:[{timestamp (local, interval start), values:{id: number|null}}], license}`; data end at `available_until`
  (21.12.2026 18:30 CET: until 16:30 CET, i.e. ~2 h delay). `cross_border_electricity_trading` positive = net import
  (DE +11 419 MW, FR −12 611 MW at the same time; DE generation + import ≈ load). Series ids seen: the German set plus
  `nuclear`, `battery`, `battery_consumption`, `other_renewables`. "uk": only six series in 30-minute steps with
  generation far below the British system (gas ≤ 287 MW, onshore wind ≤ 702 MW in 24 h) → not shown. `/v2/signal`
  covers the whole day including future intervals without marking them as forecast → not used as a measurement.

**15. Submarine cables — endpoints keyless, data NOT openly licensed**
- TeleGeography: `https://www.submarinecablemap.com/api/v3/cable/cable-geo.json` (735 MultiLineStrings: `id, name, color`), `/api/v3/landing-point/landing-point-geo.json` (1,930 points), `/api/v3/cable/{id}.json` (details). Terms: CC BY-SA 4.0 covers only references to and screenshots of the map; the data itself is offered separately under licence ("you may license our map data"). The GitHub mirror is gone (404).
- Open alternative: EMODnet WFS `https://ows.emodnet-humanactivities.eu/wfs` (European layers such as `emodnet:sigcables`, `emodnet:bshcontiscables`; not global). OpenStreetMap coverage unverified.
- Evidence: https://www2.telegeography.com/cite-telegeography-map — high (URLs), medium (licence reading).

**16. PeeringDB — KEYLESS-OK**
- `https://www.peeringdb.com/api/fac?country=DE&limit=1` → `{data:[{id, name, city, country, latitude, longitude, …}]}`. `ix` records have no coordinates; join `https://www.peeringdb.com/api/ixfac?ix_id=31` to `fac`.
- Limits (anonymous): 20 queries/min per IP; an identical query at most 2/min (responses over 100 kB: 1/hour); identifying User-Agent expected. Licence unverified.
- Evidence: https://docs.peeringdb.com/howto/work_within_peeringdbs_query_limits/ — high.

**17. Launch Library 2 — KEYLESS-OK**
- Current version 2.3.0: `https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=1&mode=list` → `{count, next, results:[{id, name, status, net, window_start, …}]}`; `mode=normal` adds `pad{latitude, longitude, country}`.
- 15 requests/hour per IP without key (`/2.3.0/api-throttle/` reports usage). Development mirror: `https://lldev.thespacedevs.com/2.3.0/…`. Licence unverified — high.

**18. NASA DONKI — CHANGED host, KEYLESS-OK**
- `kauai.ccmc.gsfc.nasa.gov` was retired on 30 Sep 2026; use `ccmc.gsfc.nasa.gov`. Example: `https://ccmc.gsfc.nasa.gov/DONKI/WS/get/FLR?startDate=2026-12-15&endDate=2026-12-19` → JSON array (`flrID, beginTime, peakTime, classType, sourceLocation, activeRegionNum, link`). Also verified: `/DONKI-API/get/GST`, `/DONKI-API/get/notifications?startDate=…&endDate=…&type=all`. CME untested; limits unverified. The api.nasa.gov `DEMO_KEY` route is partly broken (FLR → 404).
- Evidence: https://ccmc.gsfc.nasa.gov/tools/DONKI/ — high.

**19. Smithsonian GVP — KEYLESS-OK**
- WFS: `https://webservices.volcano.si.edu/geoserver/GVP-VOTW/ows?service=WFS&version=2.0.0&request=GetFeature&typeName=GVP-VOTW:Smithsonian_VOTW_Holocene_Volcanoes&outputFormat=application/json` (1,209 points: `Volcano_Number, Volcano_Name, Primary_Volcano_Type, Last_Eruption_Year, Country`).
- Other typeNames: `GVP-VOTW:Smithsonian_VOTW_Holocene_Eruptions`, `GVP-VOTW:E3WebApp_Eruptions1960` (add `&CQL_FILTER=ContinuingEruption%3D%27True%27` → 37 ongoing; coordinates in `LatitudeDecimal`, `LongitudeDecimal`).
- Weekly report: RSS `https://volcano.si.edu/news/WeeklyVolcanoRSS.xml` (with `georss:point`), CAP `https://volcano.si.edu/news/WeeklyVolcanoCAP.xml`.
- Licence unverified — high.

**20. Tropical cyclones**
- NHC — KEYLESS-OK: `https://www.nhc.noaa.gov/CurrentStorms.json` → `{activeStorms:[]}` (empty now; Atlantic and East Pacific only).
- Global, GDACS — KEYLESS-OK: `https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH?eventlist=TC&alertlevel=Green;Orange;Red&fromDate=2026-12-01&toDate=2026-12-19` → GeoJSON (`eventid, episodeid, eventname, alertlevel, iscurrent, source`); track and cone: `https://www.gdacs.org/gdacsapi/api/polygons/getgeometry?eventtype=TC&eventid=<id>&episodeid=<n>`. Its RSS states "public domain"; formal terms unverified — high.

**21. Weather warnings**
- MeteoAlarm — KEYLESS-OK: `https://feeds.meteoalarm.org/api/v1/warnings/feeds-germany` (JSON `warnings[].alert.info[]`; areas only as EMMA_ID codes, no geometry) or Atom `https://feeds.meteoalarm.org/feeds/meteoalarm-legacy-atom-germany`; one slug per country (39). "Terms equivalent to CC BY 4.0" plus redistribution conditions — high.
- DWD — KEYLESS-OK: `https://maps.dwd.de/geoserver/dwd/ows?service=WFS&version=2.0.0&request=GetFeature&typeName=dwd:Warnungen_Gemeinden_vereinigt&outputFormat=application/json` (GeoJSON polygons; also `dwd:Warnungen_Landkreise`). Licence text unverified — high.

**22. Pegelonline — KEYLESS-OK**
- `https://www.pegelonline.wsv.de/webservices/rest-api/v2/stations.json?includeTimeseries=true&includeCurrentMeasurement=true` → JSON array (`uuid, shortname, latitude, longitude, water, timeseries[].currentMeasurement{timestamp, value}`). 31 days of history. Licence DL-DE→Zero-2.0 — high.

**23. ReliefWeb — CHANGED → approved appname required**
- `https://api.reliefweb.int/v2/disasters?appname=<approved>`; unapproved → 403, missing → 400, v1 → 410. Request one via the form at https://apidoc.reliefweb.int/#appname. Keyless fallback: `https://reliefweb.int/disasters/rss.xml` — high.

**24. Air quality**
- OpenAQ v3 — KEY-REQUIRED: `https://api.openaq.org/v3/locations` → 401 (`X-API-Key`) — high.
- UBA — KEYLESS-OK, CHANGED host: `https://luftdaten.umweltbundesamt.de/api/air-data/v3/measures/json?date_from=2026-12-19&time_from=1&date_to=2026-12-19&time_to=24&component=9&scope=2` (component 9 PM2.5, 1 PM10, 5 NO2, 3 O3); `/stations/json?lang=en` has coordinates. JSON whose array layout is described in `indices`. The old `www.umweltbundesamt.de/api/air_data/v3` redirects (301). Licence unverified — high.
- Sensor.Community — KEYLESS-OK: `https://data.sensor.community/static/v2/data.dust.min.json` → JSON array (`location{latitude, longitude}`, `sensordatavalues` with P1 = PM10, P2 = PM2.5). Licence unverified — high.

**25. NOAA GFS on AWS — KEYLESS-OK**
- Pattern `https://noaa-gfs-bdp-pds.s3.amazonaws.com/gfs.YYYYMMDD/HH/atmos/gfs.tHHz.pgrb2.{0p25|0p50|1p00}.fFFF` (+ `.idx`), HH = 00/06/12/18. Example: `https://noaa-gfs-bdp-pds.s3.amazonaws.com/gfs.20261219/12/atmos/gfs.t12z.pgrb2.1p00.f003.idx`. Listing: `…/?list-type=2&prefix=gfs.20261219/12/atmos/&delimiter=/`.
- Sizes (f000): 0p25 ≈ 499 MB, 0p50 ≈ 148 MB, 1p00 ≈ 42 MB — read the `.idx` (`n:byteOffset:d=YYYYMMDDHH:VAR:level:forecast:`) and fetch single fields with HTTP Range.
- Packing, parsed directly from the bytes: the full 1p00 f003 file has 743 messages; 741 use Data Representation Template 5.3 (complex packing with second-order spatial differencing; 21 with missing-value management), 2 use 5.0 (simple); 34 fields carry a bitmap (e.g. SOILW, SNOD). 20 sampled fields each in 0p25 and 0p50 (UGRD/VGRD 10 m, TMP 2 m, PRMSL, APCP, TCDC, …) are all 5.3. Grid template 3.0 (lat/lon), scan mode 0 (rows north to south, points eastward). A decoder must handle 5.3 and bitmaps.
- npm (READMEs only, nothing executed): `grib2class` 2.0.3 (MIT, pure JS, no dependencies, published 17 Dec 2026, one maintainer; claims 5.0/5.2/5.3/5.40/5.41, browser bundle) is the first candidate; `@azohra/meteo.grib` 0.2.1 (MIT, TypeScript, claims 5.3). `@metweave/grid` throws on bitmaps; `vgrib2` lacks complex packing.
- Licence: NOAA open data, attribution requested. Evidence: https://registry.opendata.aws/noaa-gfs-bdp-pds/ — high (files, packing), medium (decoder claims).

**26. Ookla open data — KEYLESS-OK**
- `https://ookla-open-data.s3.amazonaws.com/parquet/performance/type=fixed/year=2026/quarter=3/2026-07-01_performance_fixed_tiles.parquet` (365 MB; `type=mobile` 190 MB; latest quarter 2026 Q3).
- Columns `quadkey, tile` (WKT), `avg_d_kbps, avg_u_kbps, avg_lat_ms, tests, devices`; zoom-16 tiles. CC BY-NC-SA 4.0.
- Evidence: https://github.com/teamookla/ookla-open-data — high.

**27. Historical borders — KEYLESS-OK**
- historical-basemaps: `https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_1914.geojson`; `…/master/index.json` lists all 54 snapshots, from 123000 BC (`world_bc123000.geojson`) to 2010 (e.g. 1492, 1815, 1914, 1938, 1945, 1994). Properties `NAME, SUBJECTO, PARTOF, BORDERPRECISION` (1–3). GPL-3.0; the author calls it a work in progress.
- CShapes 2.0: `https://icr.ethz.ch/data/cshapes/CShapes-2.0.geojson` (26 MB, 1886–2019). CC BY-NC-SA 4.0 — high.

**28. Terrain**
- Terrarium — KEYLESS-OK: `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png` (z 0–15, Web Mercator; metres = R·256 + G + B/256 − 32768). Attribution list required: https://github.com/tilezen/joerd/blob/master/docs/attribution.md — high.
- Keyless global quantized-mesh: none found (Cesium World Terrain and MapTiler need tokens). For CesiumJS: decode Terrarium client-side in `CustomHeightmapTerrainProvider`, or use Esri `https://elevation3d.arcgis.com/arcgis/rest/services/WorldElevation3D/Terrain3D/ImageServer` via `ArcGISTiledElevationTerrainProvider` (answers without a token; Esri terms unverified) — medium (not run in Cesium).

**29. EOX Sentinel-2 cloudless — KEYLESS-OK**
- `https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2025_3857/default/g/{z}/{y}/{x}.jpg` (Web Mercator; y before x). EPSG:4326: `…/s2cloudless-2025/default/WGS84/{z}/{y}/{x}.jpg`. Layers `s2cloudless` (2016), `s2cloudless-2017` … `s2cloudless-2025`, each with a `_3857` twin.
- Licence: 2016 and 2017 → CC BY 4.0; 2018–2025 → CC BY-NC-SA 4.0. Attribution "Sentinel-2 cloudless – https://s2maps.eu by EOX IT Services GmbH (Contains modified Copernicus Sentinel data <year>)".
- Evidence: https://tiles.maps.eox.at/wmts/1.0.0/WMTSCapabilities.xml — high.

**30. Wikipedia — KEYLESS-OK with an identifying User-Agent**
- `https://en.wikipedia.org/api/rest_v1/page/summary/Suez_Canal` → JSON (`title, description, extract, thumbnail, coordinates{lat, lon}, content_urls`); `https://en.wikipedia.org/api/rest_v1/feed/onthisday/events/12/19` → `{events:[{text, year, pages[]}]}` (also `all`, `births`, `deaths`, `holidays`).
- Policy: no User-Agent → 403; format `<client>/<version> (<contact>) <library>/<version>`; browser JavaScript should send `Api-User-Agent` (the API's CORS allows it). Limits (2026): unidentified 10 requests/min, compliant User-Agent 200/min, at most 3 concurrent, honour Retry-After.
- Evidence: https://foundation.wikimedia.org/wiki/Policy:Wikimedia_Foundation_User-Agent_Policy and https://www.mediawiki.org/wiki/Wikimedia_APIs/Rate_limits — high.

**Cross-cutting notes**
- No CORS header (fetch through the local backend): FIRMS, adsb.fi, adsb.lol, WITS, NHC, UCDP, TeleGeography, GVP, MeteoAlarm, UBA; Energy-Charts allows only its own origin. Every other source I could test sent `*` or echoed the origin (OpenSky untested).
- Not verifiable from this cloud session: OpenSky live access; airplanes.live docs (a probe with a browser-like User-Agent was refused by the session's permission system and not repeated); licence pages of IMF, UNHCR, OECD and NASA Earthdata (403).
- Checks ran on 19 Dec 2026 via curl from a shared cloud IP. No project files were written or modified; nothing was installed. Nothing came from memory (no notes existed).
- Worth remembering (all learned from the live checks): the items marked CHANGED or DISCONTINUED above (2, 3, 4, 7, 9, 18, 23, 24) and the Energy-Charts limit of 2 requests/min.
