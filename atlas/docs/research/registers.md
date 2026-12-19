# Register- und OSINT-Quellen (Deutschland, EU, international): geprüfte Zugänge

> Recherchebericht eines Unteragenten (Stand 19.12.2026, live per curl geprüft). Arbeitsunterlage – Angaben vor Nutzung erneut prüfen.

Live checks ran on 19 Dec 2026, about 23:00–23:50 UTC, with curl; "live" means the quoted request returned HTTP 200.

## 1. Lobbyregister Bundestag — PUBLIC-KEY (a keyless JSON route also works)
- **Key:** `E5iRlV3ra5KhrOpWpSx59YaOKJ749Wxz`. The official page says "Der aktuell gültige API-Key lautet: …" and states no expiry date. It has been rotated before (the older `5bHB2zrU…` key now returns 401 `INVALID_API_KEY`), so keep it configurable. Permanent personal key: lobbyregister@bundestag.de.
- **Base:** `https://api.lobbyregister.bundestag.de/rest/v2` (V1 is switched off). Auth: `?apikey=` or `Authorization: ApiKey <key>`.
- **Example (live):** `https://api.lobbyregister.bundestag.de/rest/v2/registerentries?q=Siemens&format=json&apikey=E5iRlV3ra5KhrOpWpSx59YaOKJ749Wxz`. Also `/registerentries/{R######}`, `/registerentries/{nr}/{version}`, `/statistics/registerentries`; optional `pointInTime` (ISO 8601, up to 18 months back).
- **Format/paging:** JSON, 50 per page, `totalResultCount`, `cursor`, `nextUrl`; follow `nextUrl` until the cursor stops changing.
- **Keyless (live):** `https://www.lobbyregister.bundestag.de/sucheJson?q=Siemens&sort=REGISTRATION_DESC`; full profiles via `…/sucheDetailJson?q=…` (5 MB for this query).
- **Terms/limits:** none stated (unverified).
- **Evidence:** https://www.lobbyregister.bundestag.de/informationen-und-hilfe/open-data-1049716 ; spec `https://api.lobbyregister.bundestag.de/rest/v2/current-de.yaml` (follow the redirect). **Confidence: high.**

## 2. Bundestag DIP — PUBLIC-KEY
- **Key:** `R2BZaee.DjdCyihKZMf8AOjtScubP2EVydegzjmBIQ`, stated as valid "bis Ende Mai 2027". The key is live-tested; the validity sentence sits on a JavaScript-rendered help page that I could read only through the search index, so the date is medium-high. Personal 10-year key: parlamentsdokumentation@bundestag.de. The site's own config embeds a different internal key; I did not use it.
- **Base:** `https://search.dip.bundestag.de/api/v1`; `?apikey=` or `Authorization: ApiKey <key>`.
- **Example (live):** `https://search.dip.bundestag.de/api/v1/vorgang?f.titel=Lobbyregister&f.wahlperiode=21&format=json&apikey=R2BZaee.DjdCyihKZMf8AOjtScubP2EVydegzjmBIQ`
- **Resources:** `vorgang`, `vorgangsposition`, `drucksache`, `drucksache-text`, `plenarprotokoll`, `plenarprotokoll-text`, `aktivitaet`, `person` (each with `/{id}`). Filters include `f.titel`, `f.wahlperiode`, `f.datum.start|end`, `f.aktualisiert.start|end`, `f.person`, `f.person_id`, `f.urheber`, `f.vorgangstyp`, `f.deskriptor`, `f.sachgebiet`, `f.drucksachetyp`, `f.dokumentnummer`, `f.id`.
- **Format/paging:** JSON or XML, `{numFound, cursor, documents[]}`; 100 per request (10 for full-text types); repeat with `cursor` until it no longer changes.
- **Limits:** at most 25 concurrent requests (official info sheet, March 2023). Terms: https://dip.bundestag.de/über-dip/nutzungsbedingungen
- **Evidence:** https://dip.bundestag.de/über-dip/hilfe/api ; https://search.dip.bundestag.de/api/v1/openapi.yaml ; https://dip.bundestag.de/documents/informationsblatt_zur_dip_api.pdf . **Confidence: high.**

## 3. Abgeordnetenwatch v2 — KEYLESS-OK
- **Base:** `https://api.abgeordnetenwatch.de/api/v2` (the old `www.abgeordnetenwatch.de/api/v2` now 307-redirects there). Live: `https://api.abgeordnetenwatch.de/api/v2/politicians?last_name=Scholz&range_end=2`
- **Entities:** `politicians`, `parties`, `parliaments`, `parliament-periods`, `candidacies-mandates`, `committees`, `committee-memberships`, `sidejobs`, `sidejob-organizations`, `polls`, `votes`, `fractions`, `topics`.
- **Format/paging:** JSON `{meta.result{count,total}, data[]}`; filters `field[op]=value` (`eq, gt, gte, lt, lte, ne, sw, cn, ew, in, notin`); `range_start`/`range_end` (default 100, max 1000) or `page`+`pager_limit`.
- **Licence/limits:** CC0 1.0; 30 requests per minute per IP, at most 1 per second, bulk runs only 22:00–06:00; on 429 wait about 60 s.
- **Evidence:** https://www.abgeordnetenwatch.de/api . **Confidence: high.**

## 4. Hamburg
**(a) Transparenzportal CKAN — KEYLESS-OK by design, live unverified.** `https://suche.transparenz.hamburg.de/api/3/action/package_search?q=Bodenrichtwerte&rows=5` — the whole host answered 503 on every attempt over 50 minutes. Fallback: GovData (item 17). Confidence: medium.

**(b) WFS 2.0 — KEYLESS-OK.** Pattern `https://geodienste.hamburg.de/<Service>?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=…&COUNT=…&BBOX=…`. Licence in each capabilities document: dl-de/by-2-0, "Freie und Hansestadt Hamburg, Landesbetrieb Geoinformation und Vermessung". EPSG:25832; GML by default, also `application/geo+json` and `text/csv`; `COUNT` limits results (`STARTINDEX` untested).
- Bodenrichtwerte: `HH_WFS_Bodenrichtwerte` — `app:lgv_brw_zoniert_alle`, `app:lgv_brw_zonen_2015` … `_2026`, `app:lgv_brw_lagetypisch_alle`. **Its GeoJSON output is invalid JSON; use CSV or GML.** Live: `https://geodienste.hamburg.de/HH_WFS_Bodenrichtwerte?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=app:lgv_brw_zoniert_alle&COUNT=1&OUTPUTFORMAT=text/csv&BBOX=565900,5933800,566000,5933900,urn:ogc:def:crs:EPSG::25832`. WMS: `HH_WMS_Bodenrichtwerte`.
- Denkmal: `HH_WFS_Denkmalschutz` — `de.hh.up:gebaeude`, `…:ensembles`, `…:flaechen_gartendenkmale` (GeoJSON fine). WMS: `HH_WMS_Denkmalschutz`.
- ALKIS buildings: **`WFS_HH_ALKIS_vereinfacht`** (`HH_WFS_ALKIS_vereinfacht` does not exist) — `ave:GebaeudeBauwerk`, `ave:Flurstueck`, `ave:Nutzung`. I found no separate Hausumringe service.
- Bebauungspläne: `HH_WFS_Bebauungsplaene` — `app:hh_hh_festgestellt`, `app:prosin_imverfahren`; WMS `HH_WMS_Bebauungsplaene`. XPlanung: `HH_WFS_xplan_dls` (192 `xplan:*` types, GML only).
- Confidence: high.

**(c) OGC API Features — KEYLESS-OK, unstable.** Live: `https://api.hamburg.de/datasets/v1/alkis_vereinfacht/collections/GebaeudeBauwerk/items?f=json&limit=100&bbox=9.99,53.55,9.995,53.552`. GeoJSON in WGS84 (`bbox-crs=http://www.opengis.net/def/crs/EPSG/0/25832` is accepted), `numberMatched`, `links[rel=next]`, limit capped at 10,000.
- Dataset → collections: `alkis_vereinfacht` → `GebaeudeBauwerk`, `Flurstueck`, `Nutzung`, `NutzungFlurstueck`, `VerwaltungsEinheit`, `KatasterBezirk`; `denkmalschutz` → `gebaeude`, `ensembles`, `flaechen_gartendenkmale`; `bplaene` → `hh_hh_festgestellt`, `prosin_imverfahren`; `uek_normierte_bodenrichtwerte` → `lgv_brw_uek_efh|mfh|gh|bh|pl|baubloecke`; `lod2_hamburg` → `building` (`f=cityjson` only; timed out).
- Zonal Bodenrichtwerte are not in this API, only in the WFS.
- An hour before the successful test every `/items` call returned 500 or timed out, so build in the WFS fallback. Catalogue: `https://api.hamburg.de/datasets/v1?f=json` (416 datasets). Confidence: high.

**(d) 3D Tiles — KEYLESS-OK.** `https://www.daten-hamburg.de/gdi3d/datasource-data/LoD2/tileset.json`, `…/LoD1/tileset.json`, `…/LoD3_tex20cm/tileset.json` — all live, CORS `*`, 3D Tiles 1.0 (b3dm), loadable directly in CesiumJS. Data licence dl-de/by-2-0 (LGV); no separate service terms found. Confidence: high.

## 5. Schleswig-Holstein
- **CKAN — KEYLESS-OK.** Live: `https://opendata.schleswig-holstein.de/api/3/action/package_search?q=title:Denkmalliste&sort=metadata_created%20desc&rows=20`.
- **Denkmalliste — KEYLESS-OK.** One dataset per Kreis or kreisfreie Stadt, re-issued weekly with a date suffix (e.g. `denkmalliste-stadt-neumunster-2026-12-14`); PDF, JSON, CSV; fields Objektnummer, Bezeichnung, Adresse-Lage, Beschreibung, Kulturdenkmaltyp, Schutzumfang, Gemeinde, Kreis — **no coordinates**. CC BY 4.0, "Landesamt für Denkmalpflege Schleswig-Holstein".
- **Buildings — KEYLESS-OK**, CC BY 4.0 "© GeoBasis-DE/LVermGeo SH/CC BY 4.0", GML 3.2 only, EPSG:25832.
  - Live in 2 s: `https://service.gdi-sh.de/SH_INSPIREDOWNLOAD_AIII_BU?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=bu-core2d:Building&COUNT=100&BBOX=574000,6020000,574100,6020100,urn:ogc:def:crs:EPSG::25832`
  - `https://dienste.gdi-sh.de/WFS_SH_ALKIS_vereinf_OpenGBD` accepts **stored queries only** (ad-hoc `TYPENAMES` returns 400). Live in 9 s, 2.5 MB: `…?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&STOREDQUERY_ID=http://repository.gdi-de.org/query/adv/produkt/alkis-vereinfacht/2.0/ave-by-bbox&CRS=urn:ogc:def:crs:EPSG::25832&x1=574000&y1=6020000&x2=574030&y2=6020030`. Per municipality: `STOREDQUERY_ID=GetGebByGemeinde&gemeindeschluessel=01002000` (not run).
  - Bulk (Hausumringe, Hauskoordinaten, LoD1, LoD2): `https://geodaten.schleswig-holstein.de/gaialight-sh/_apps/dladownload/`.
- **3D — CityGML only**; I found no public 3D Tiles. Tile index (GeoJSON, 1 km tiles with `data_link`): `https://geodaten.schleswig-holstein.de/gaialight-sh/_apps/dladownload/single.php?file=LOD2_SH_Massendownload.geojson&id=4`.
- **BORIS-SH — LINK-ONLY.** Viewer: `https://danord.gdi-sh.de/viewer/resources/apps/VBORIS/index.html?lang=de`. The provider permits reuse "nur mit schriftlicher Einwilligung des zuständigen Gutachterausschusses". The WMS `https://dienste.gdi-sh.de/Bodenrichtwerte_Grundsteuer` responds but carries copyright restrictions; do not ingest it.
- **Evidence:** each service's `GetCapabilities`. Confidence: high (BORIS-SH medium-high).

## 6. BORIS-D — LINK-ONLY
`https://www.bodenrichtwerte-boris.de/boris-d/` is a viewer; the map service behind it returns 403 to direct calls, and I found no documented API or reuse terms. Use the per-state services. Confidence: medium-high.

## 7. TED API v3 — KEYLESS-OK
- **Request (live, 119 hits):** `POST https://api.ted.europa.eu/v3/notices/search`, `Content-Type: application/json`, body
  `{"query":"buyer-name ~ \"Hamburg Port Authority\" AND publication-date >= 20260101 SORT BY publication-date DESC","fields":["publication-number","notice-title","buyer-name","winner-name","publication-date","classification-cpv","total-value","total-value-cur","notice-type","links"],"page":1,"limit":2,"scope":"ALL","paginationMode":"PAGE_NUMBER"}`
- Winner search, also live: `winner-name ~ "Siemens Mobility" AND buyer-country = DEU`.
- **Format/paging:** JSON `{notices[], totalNoticeCount, iterationNextToken}`; multilingual fields are `{lang:[…]}`; `links` holds XML, PDF and HTML URLs; notice page `https://ted.europa.eu/de/notice/-/detail/{publication-number}`. `limit` is at most 250; page mode stops at 15,000 results, beyond that use `"paginationMode":"ITERATION"` with `iterationNextToken`. An unknown field name returns 400 with the list of valid fields.
- **Terms/limits:** the docs say "The Search API does not require a key"; rate limits are undocumented (unverified); Commission reuse policy.
- **Evidence:** https://docs.ted.europa.eu/api/latest/search.html . **Confidence: high.**

## 8. EU Transparency Register — KEYLESS-OK (bulk only)
XML `https://transparency-register.europa.eu/odplastorganisationxml_en` (redirects, about 120 MB, no Range support); XLS `…/odplastorganisationxls_en`; accredited persons `…/odplastaccreditedxml_en`. Half-yearly snapshots are on data.europa.eu, dataset `transparency-register`. Reuse under Commission Decision 2011/833/EU. Confidence: high.

## 9. EU Financial Transparency System — KEYLESS-OK (bulk only)
`https://ec.europa.eu/budget/financial-transparency-system/download/{YEAR}_FTS_dataset_en.xlsx` (2023–2025 live, 16–21 MB each). Licence not separately checked (unverified). Evidence: https://ec.europa.eu/budget/financial-transparency-system/download.html . Confidence: high.

## 10. GLEIF — KEYLESS-OK
- **Base:** `https://api.gleif.org/api/v1`. Live: `https://api.gleif.org/api/v1/lei-records?filter[entity.legalName]=Siemens%20Aktiengesellschaft&page[size]=2`; `/fuzzycompletions?field=entity.legalName&q=Siemens`; `/lei-records/W38RGI023J3WT1HWRP32`; `/lei-records/{LEI}/direct-parent`, `/ultimate-parent`, `/direct-children`, `/ultimate-children`, `/isins`.
- **Format/paging:** JSON:API; `page[size]`, `page[number]`, `meta.pagination`, `links.next`. `/direct-parent` returns 404 when there is none (then try `/direct-parent-reporting-exception`). `attributes.entity.registeredAs` holds the register number ("HRB 6684").
- **Licence/limits:** CC0; 60 requests per minute per user.
- **Evidence:** https://documenter.getpostman.com/view/7679680/SVYrrxuU ; https://www.gleif.org/en/meta/lei-data-terms-of-use/ . **Confidence: high.**

## 11. Handelsregister, Unternehmensregister, Bundesanzeiger — LINK-ONLY
- **handelsregister.de:** a session-based form application, so there is no stable deep link for a name search; link to `https://www.handelsregister.de/rp_web/welcome.xhtml`. § 9 Abs. 1 HGB permits inspection "durch einzelne Abrufe". The Nutzungsordnung reportedly forbids more than 60 retrievals per hour and systematic retrieval; I confirmed that only through secondary sources (bundesAPI README, IHK Köln), not the original text.
- **unternehmensregister.de:** `robots.txt` disallows `/de/suche`, `/de/search`, `/registerPortal`, `/publication` and `/registerinformationen` for all agents. Its terms (https://www.bundesanzeiger.de/pub/D088.pdf, read) have no explicit crawler clause but allow logging retrievals to detect and stop "missbräuchliche Zugriffe".
- **bundesanzeiger.de:** `robots.txt` disallows only `/nlp`; a clause on automated access to the free search is unverified.
- **Open-data alternative:** I found no official German bulk download or API for register data (a negative result, unverified). GLEIF covers LEI holders.
- Confidence: medium.

## 12. Patents
- **DPMAregister — LINK-ONLY.** `https://register.dpma.de/robots.txt` is `Disallow: /` apart from overview pages. The deep-link pattern `https://register.dpma.de/DPMAregister/pat/register?AKZ={Aktenzeichen}` is unverified. The official interface, DPMAconnectPlus (REST), needs a signed standard contract and a one-off €200 connection fee; retrieval is then free. Evidence: https://www.dpma.de/recherchieren/datenabgabe/dpmaconnectplus . Confidence: high.
- **EPO OPS — REGISTRATION-NEEDED.** `https://ops.epo.org/3.2/rest-services/published-data/search?q=pa%3Dsiemens` returns 403 "blocked for anonymous access". Free registration with OAuth; free up to 4 GB per week, above that EUR 2,800 per year. Evidence: https://www.epo.org/en/searching-for-patents/data/web-services/ops . Confidence: high.
- **Keyless: EPO Publication Server REST** (EP documents by date or number, no applicant search). Live: `https://data.epo.org/publication-server/rest/v1.2/publication-dates` (HTML link list) and `https://data.epo.org/publication-server/rest/v1.2/patents/EP1000000NWB1/document.xml`. Terms not checked. Confidence: medium.

## 13. OpenCorporates, UK Companies House — REGISTRATION-NEEDED
- **OpenCorporates:** `https://api.opencorporates.com/v0.4/companies/search?q=siemens` returns 401 "Invalid Api Token", as do single-company lookups. Token conditions unverified. Confidence: high.
- **Companies House:** `https://api.company-information.service.gov.uk/search/companies?q=siemens` returns 401 without a key. The key is free and goes in as the HTTP Basic username with an empty password; 600 requests per 5 minutes, then 429. Evidence: https://developer-specs.company-information.service.gov.uk/guides/authorisation and `/guides/rateLimiting`. Confidence: high.

## 14. SEC EDGAR — KEYLESS-OK (declared User-Agent required)
- **Live:** `https://data.sec.gov/submissions/CIK0000320193.json`; `https://data.sec.gov/api/xbrl/companyfacts/CIK0000320193.json`; full text `https://efts.sec.gov/LATEST/search-index?q=%22Hapag-Lloyd%22&dateRange=custom&startdt=2024-01-01&enddt=2026-12-19&from=0` (add `&forms=20-F` to filter).
- **Format/paging:** JSON; the search returns `hits.total.value` and `hits.hits[]` (`_id` is accession:filename; `_source.ciks`, `display_names`, `form`, `file_date`, `adsh`), 100 per call, then `from=100`, `200`, ….
- **Terms/limits:** an empty User-Agent gets 403. SEC asks for `User-Agent: <name> <contact email>` and `Accept-Encoding: gzip, deflate`; at most 10 requests per second, otherwise a temporary IP block. `https://www.sec.gov/files/company_tickers.json` returned 403 with my agent string that carried no email, so the user's own contact address has to go into the app config (I sent none).
- **Evidence:** https://www.sec.gov/os/accessing-edgar-data ; https://www.sec.gov/developer . **Confidence: high.**

## 15. OpenAlex, ROR, Crossref
- **OpenAlex — KEYLESS-OK for light use; free key needed for paging.** Live: `https://api.openalex.org/institutions?search=hamburg&per-page=200`. Usage is metered in dollars: the documented keyless budget is $0.10 per day per network at 10 requests per second; a free key gives $1 per day at 30 per second. Single-entity lookups cost nothing, filtered lists $0.10 per 1,000 calls, searches $1 per 1,000. Keyless `cursor` paging beyond the first page returned 401 in my test. Key via `?api_key=`. The headers `x-ratelimit-remaining-usd` and `x-ratelimit-cost-usd` report the budget; the limit shown from this cloud address was far above the documented one, so rely on the docs. CC0. Evidence: https://help.openalex.org/api/authentication/ ; https://help.openalex.org/access/pricing/ . Confidence: high.
- **ROR v2 — KEYLESS-OK.** Live: `https://api.ror.org/v2/organizations?query=Universit%C3%A4t%20Hamburg`; also `?affiliation=…`, `?query.advanced=names.value:…&filter=country.country_code:DE`, `/v2/organizations/{id}`. v1 returns 410. `{number_of_results, items[]}`, 20 per page, `page=n`, at most 10,000 results. 2,000 requests per 5 minutes per IP; CC0. Evidence: https://ror.readme.io/docs/rest-api . Confidence: high.
- **Crossref — KEYLESS-OK.** Live: `https://api.crossref.org/works?query.affiliation=Universit%C3%A4t%20Hamburg&rows=1` (an earlier call from the shared cloud address got 429). Public pool: 5 requests per second for single DOIs, 1 per second for list queries, concurrency 1; with `mailto=` 10 and 3 per second, concurrency 3. Evidence: https://www.crossref.org/documentation/retrieve-metadata/rest-api/access-and-authentication/ . Confidence: high.

## 16. USAspending — KEYLESS-OK
`POST https://api.usaspending.gov/api/v2/search/spending_by_award/` with body `{"filters":{"recipient_search_text":["Siemens"],"award_type_codes":["A","B","C","D"],"time_period":[{"start_date":"2025-10-01","end_date":"2026-09-30"}]},"fields":["Award ID","Recipient Name","Award Amount","Awarding Agency","Start Date","End Date","Description"],"page":1,"limit":2,"sort":"Award Amount","order":"desc","subawards":false}` (live). Response `{results[], page_metadata{page, hasNext}}`. Evidence is the live call only; I did not read the docs at https://api.usaspending.gov/, so rate limits and licence are unverified. Confidence: high for the endpoint.

## 17. GovData, data.europa.eu — KEYLESS-OK
- **GovData CKAN (live):** `https://www.govdata.de/ckan/api/3/action/package_search?q=bodenrichtwerte%20hamburg&rows=10&start=0` (`https://www.govdata.de/api/3/…` is 404).
- **data.europa.eu (live):** `https://data.europa.eu/api/hub/search/search?q=bodenrichtwerte&filter=dataset&limit=10&page=0` returns `result.count` and `result.results[]`; CKAN-style `https://data.europa.eu/api/hub/search/ckan/package_search?q=…&rows=10`; spec `https://data.europa.eu/api/hub/search/openapi.yaml`.
- Licences are per dataset; rate limits are undocumented (unverified). Confidence: high.

## 18. Deutsche Digitale Bibliothek, Geoportal.de
- **DDB — REGISTRATION-NEEDED (free key).** Base `https://api.deutsche-digitale-bibliothek.de`; `/search?query=…` and `/items/{id}` return 403 without a key. The key comes from "Meine DDB" and is sent as `?oauth_consumer_key=` or `Authorization: OAuth oauth_consumer_key="…"`. Metadata is CC0. `…/2/search/index/search/select?q=Hamburg&rows=1` answered 200 without a key, but that is undocumented. Evidence: https://api.deutsche-digitale-bibliothek.de/OpenAPI . Confidence: high.
- **Geoportal.de — LINK-ONLY for the portal; use the GDI-DE catalogue CSW instead (KEYLESS-OK).** Live, 1,910 matches: `https://gdk.gdi-de.org/gdi-de/srv/ger/csw?SERVICE=CSW&VERSION=2.0.2&REQUEST=GetRecords&resultType=results&typeNames=csw:Record&elementSetName=brief&outputSchema=http://www.opengis.net/cat/csw/2.0.2&constraintLanguage=CQL_TEXT&constraint_language_version=1.1.0&maxRecords=10&startPosition=1&constraint=AnyText%20like%20%27%25Bodenrichtwerte%25%27`. XML; page with `startPosition`. The portal's own search endpoint (`https://www.geoportal.de/es/metadata_all/_search?q=…`) responds keyless but is undocumented. Terms not found (unverified). Confidence: medium.

## Notes
- I touched no project files. My own commands created two throwaway files in the session scratchpad and deleted them again. No memory notes existed for this repository.
- Two things to know about my test traffic: the SEC requests carried the User-Agent `ATLAS-research-app/0.1 (personal non-commercial research)`, which contains the app's working name but no name or email; and one probe hit a DPMAregister path before I had read its `robots.txt` (none after).
- Worth remembering: the Lobbyregister key rotates; Abgeordnetenwatch moved hosts; Hamburg's Bodenrichtwerte GeoJSON is broken and its OGC API is flaky; in this environment `WebFetch` fails for most hosts while `curl` works.
