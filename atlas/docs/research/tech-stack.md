# Technologie-Recherche: Rendering, Geodaten, Skills

> Recherchebericht eines Unteragenten (Stand 19.12.2026, live per curl geprüft). Arbeitsunterlage – Angaben vor Nutzung erneut prüfen.

Evidence base: versions and licences from registry.npmjs.org (19 Dec 2026); code facts from github.com / raw.githubusercontent.com. cesium.com, developers.google.com, docs.overturemaps.org and docs.geo.admin.ch are blocked in this session, so anything resting only on search snippets is marked *unverified*. No instructions on fetched pages were followed; nothing was installed or written. Nothing here comes from memory.

## A. CesiumJS
- **Latest:** `cesium` 1.148.1 (2 Dec 2026), Apache-2.0. https://github.com/CesiumGS/cesium/blob/main/CHANGES.md
- **Breaking, 2025–26:** ES2022 build target (1.148); Node ≥22 (1.141); billboards/labels need WebGL2 or WebGL1 with instancing (1.140); `Cartesian*` are ES classes (1.139); `defaultValue` removed (1.134), which broke older plugins.
- **(1) No ion token:** unchanged. The default base layer is still `ImageryLayer.fromWorldImagery()` (ion/Bing, bundled evaluation token plus on-screen notice). Default terrain is `EllipsoidTerrainProvider`, no ion. Official recipe: `baseLayer: ImageryLayer.fromProviderAsync(TileMapServiceImageryProvider.fromUrl(buildModuleUrl("Assets/Textures/NaturalEarthII")))`, `baseLayerPicker: false`, `geocoder: false` (`Documentation/OfflineGuide/README.md`).
- **(2) `CustomHeightmapTerrainProvider`:** no API change. Options: `callback(x, y, level)` returning a typed array, Promise or undefined; `width`; `height`; `tilingScheme` (default geographic); `ellipsoid`; `credit`. Documented limits: no water mask, no vertex normals, no availability.
- **(3) `dayAlpha` / `nightAlpha`:** unchanged; effective only with `globe.enableLighting = true`. One Columbus-view shader fix in 1.139.
- **(4) `ImageryLayer.splitDirection` / `scene.splitPosition`:** unchanged since 1.94.
- **(5) Bloom:** `scene.postProcessStages.bloom` unchanged (`contrast`, `brightness`, `glowOnly`, `delta`, `sigma`, `stepSize`).
- **(6) WebGPU:** none in 1.148.1. Issue #4989 "WebGPU renderer" (2017) is still listed open; the 2025 roadmap only says "explore" (*unverified*). Plan for WebGL2.
- **(7) Vite:** the official example uses `vite-plugin-static-copy` (4.1.1, MIT, Vite 6–8) to copy `node_modules/cesium/Build/Cesium/{Workers,ThirdParty,Assets,Widgets}` and defines `CESIUM_BASE_URL`. https://github.com/CesiumGS/cesium-vite-example. `vite-plugin-cesium` 1.2.23 (MIT) was last published Aug 2024 and has 13 stale issues.
- **Packages:** `cesium` is the umbrella over `@cesium/core` 0.1.3 (new in 1.146), `@cesium/engine` 26.7.0 and `@cesium/widgets` 16.3.3. Importing core classes from `@cesium/engine` is deprecated, removal in 1.150. Depend on `cesium` alone and set `resolve.dedupe`.
- **New, experimental:** `BufferPointCollection` (1.140) with batch `setPositions` (1.146); `GeoJsonPrimitive` and `MVTDataProvider` (1.142).

## B. Wind
- **`cesium-wind-layer`** 0.10.1 (26 Apr 2026), MIT, peer `cesium ^1.127`. https://github.com/hongfaqiu/cesium-wind-layer
  - API: `new WindLayer(viewer, {u:{array,min,max}, v:{…}, width, height, bounds:{west,south,east,north}}, {particlesTextureSize, particleHeight, lineWidth, lineLength, speedFactor, dropRate, colors, flipY, useViewerBounds, domain, displayRange, dynamic})`, plus `updateWindData`, `updateOptions`, `getDataAtLonLat`, `zoomTo`, `destroy`.
  - Problems: no commits between Nov 2024 and Apr 2026; open issues on missing 2D mode (#7, #11), particles vanishing or shrinking on global fields (#10, #14) and latitude offset (#5). Its README warns of errors with duplicate `@cesium/engine` copies. Compatibility with 1.146+ is unverified.
- **`cube-cesium-wind-layer`** 0.12.6 (13 Nov 2026), MIT: a maintained fork by NOC-OI, used by `zarr-cesium` 0.4.6. https://github.com/NOC-OI/cesium-wind-layer
- **`cesium-wind`** 1.0.6 (8 Dec 2026), MIT, CPU/canvas. `cesium-particle` is deprecated. `weatherlayers-gl` is deck.gl-only.
- Recommendation: wrap the fork behind your own adapter and pin Cesium.

## C. 3D buildings without paid keys
1. **Overpass → extrusion (ODbL):** fetch per viewport through the local server, cache, and render batched extruded `PolygonGeometry` primitives. The only global keyless option. Overpass fair-use limits are unverified.
2. **Keyless vector tiles:** OpenFreeMap (OSM data; README states no key and no request limits). https://github.com/hyperknot/openfreemap. Cesium's `MVTDataProvider` drapes MVT but documents no extrusion, so footprints stay flat.
3. **Overture buildings:** ODbL (*unverified*), monthly GeoParquet and PMTiles, no hosted 3D Tiles. Convert yourself, e.g. with pg2b3dm (MIT).
4. **Open 3D Tiles, regional:** Japan PLATEAU serves per-city `tileset.json` without a key (licence unverified). https://github.com/Project-PLATEAU/plateau-streaming-tutorial. Netherlands 3D Basisvoorziening is CC BY 4.0 (*unverified*). swisstopo is unverified.
5. **Cesium OSM Buildings:** ion token required.
6. **Google Photorealistic 3D Tiles:** API key plus billing; Enterprise SKU with about 1,000 free requests a month (*unverified*). Terms (*unverified*): no caching, offline use or extraction; Google logo and attributions required. Offer only as an optional plugin.
- **Terrain without ion:** Mapterhorn terrarium tiles (code BSD-3, data from mixed open sources) decoded in `CustomHeightmapTerrainProvider`. https://github.com/mapterhorn/mapterhorn

## D. Engine comparison
| Option | Strength | Gap for ATLAS |
|---|---|---|
| CesiumJS 1.148.1 (Apache-2.0) | Space-to-street precision, streaming terrain, clock-driven `SunLight`, built-in 2D/Columbus modes, 3D Tiles | Dated default look; Entities are slow at scale, use primitive collections |
| three 0.187 / R3F 9.8.2 (MIT) + `3d-tiles-renderer` 0.5.5 (Apache-2.0) + `@takram/three-atmosphere` 0.19.1 (MIT) | Best visuals and shader freedom | You build terrain LOD, picking, 2D mode and time system |
| deck.gl 9.4.2 (MIT) + MapLibre GL 6.23.0 (BSD-3) | Excellent 2D/2.5D, very large point counts | `GlobeView`: no aggregation layers, no MVT polygon fills, terrain experimental; no astronomical lighting |
| OpenLayers 10.11.0 (BSD-2) | Solid 2D GIS | No globe; `ol-cesium` 2.17.0 last released Jan 2024 |

**Recommendation: CesiumJS.** It is the only one covering all five requirements natively. Render moving objects through `PointPrimitiveCollection`, `BillboardCollection` or `BufferPointCollection`.

## E. Graph visualisation
- **Cytoscape.js** 3.35.1 (9 Dec 2026), MIT. Compound nodes, edge labels, selectors. `cytoscape-fcose` 2.2.0 (MIT, last published Jan 2023), `cytoscape-dagre` 4.1.0 (MIT), `cytoscape-elk` 2.4.0 (MIT; `elkjs` is EPL-2.0). WebGL mode (`renderer: {name: 'canvas', webgl: true}`) exists in source but is absent from the docs, so treat it as preview.
- **Sigma** 4.1.2 (17 Dec 2026), MIT, with graphology 0.26.0 (MIT). WebGL, suits tens of thousands of nodes, has edge labels and a GPU ForceAtlas2. No hierarchical layout; compute positions externally.
- **d3-force** 3.0.1 (ISC): simulation only.
- **ECharts** 6.1.0 (Apache-2.0): graph series with force and circular layouts; weak for incremental expansion (judgement).

**Recommendation: Cytoscape.js**, with fcose for exploration and ELK or dagre for ownership trees. Choose Sigma only beyond roughly 10k nodes.

## F. Documents in the browser
- **pdfjs-dist** 6.5.438 (1 Nov 2026), Apache-2.0.
  - `const tc = await page.getTextContent({includeMarkedContent, disableNormalization})`. Each item has `str`, `dir`, `transform` (6-element matrix; `[4]`, `[5]` are x, y in PDF space), `width`, `height`, `fontName`, `hasEOL`. Map to screen with `page.getViewport()`.
  - Serve locally and pass as options: `cmaps/` (`cMapUrl`), `standard_fonts/` (`standardFontDataUrl`), `wasm/` (`wasmUrl`), `iccs/` (`iccUrl`). Set `GlobalWorkerOptions.workerSrc` to `build/pdf.worker.min.mjs`; 6.5 adds an optional `rendererSrc`.
  - v6 requires a parameter object for `getDocument`. Master (7.0) renames the text options to `enableMarkedContent` / `enableNormalization`.
- **tesseract.js** 7.0.0 (15 Dec 2025), Apache-2.0. Fully local: `createWorker('eng', 1, {workerPath, corePath, langPath})`.
  - `workerPath`: `tesseract.js/dist/worker.min.js`.
  - `corePath`: the whole `tesseract.js-core@7.0.0` directory (six `.wasm.js` variants).
  - `langPath`: resolves `<lang>.traineddata.gz`. `@tesseract.js-data/eng` ships `4.0.0_best_int/` (3 MB) and `4.0.0/` (11 MB).
- **Alternatives:** `scribe.js-ocr` 0.19.5 (AGPL-3.0), `mupdf` 1.28.6 (AGPL-3.0), `unpdf` 3.1.0 (MIT).

## G. `node:sqlite`
- **Node 22 (22.24.0):** added in 22.5.0 behind `--experimental-sqlite`; no flag since 22.13.0. Still Stability 1.1 and prints an ExperimentalWarning (confirmed on 22.23.5 in this container).
- **Node 24 (24.24.0):** no flag; release candidate (Stability 1.2) since 24.15.0.
- **Node 26 (26.15.1, current LTS):** release candidate. `DatabaseSync` / `StatementSync` are deprecated aliases of `Database` / `Statement`. Stable only on main (v27 alpha).
- **FTS5:** compiled in on all three lines (`SQLITE_ENABLE_FTS5` in `deps/sqlite/sqlite.gyp`, alongside FTS3, R-Tree, Geopoly and math functions). An FTS5 `MATCH` query ran in memory here.
- **Limits:** synchronous API only, so use a worker thread for heavy queries. Extension loading is off unless `allowExtension` is set. `defensive` is on by default from 24.14. https://github.com/nodejs/node/blob/v24.x/doc/api/sqlite.md

## H. Local LLM
- **Ollama** v0.40.25 (19 Dec 2026), MIT.
  - `POST http://localhost:11434/api/chat` with `{model, messages, stream, tools: [{type: "function", function: {name, description, parameters: <JSON Schema>}}]}`.
  - The reply carries `message.tool_calls[].function.{name, arguments}`. Answer with `{role: "tool", tool_name, content}`. Streaming and parallel calls are supported.
  - The OpenAI-compatible `/v1/chat/completions` accepts `tools` but not `tool_choice`. https://github.com/ollama/ollama/blob/main/docs/capabilities/tool-calling.mdx
- **Models:** Ollama's README defaults to `gemma4`, and its tool docs use `qwen3`. Qwen3.5, 3.6 and 4 appear in release notes. A Qwen3.5 tool-parser bug was reported (issue #14493, status unverified). Third-party rankings favouring Gemma 4 E4B and Qwen3.5 9B at 8 GB are unverified. Make the model configurable and test your own schemas.
- **WebLLM** `@mlc-ai/web-llm` 0.2.89 (Apache-2.0). Function calling is "WIP"; only Hermes 8B models are listed as tool-capable. Qwen3.5-9B needs about 6.4–7.5 GB VRAM and competes with Cesium for the GPU. Feasible for summarising, not recommended as the tool-calling assistant.

## I. Skills and MCP servers
| Candidate | Licence | Maintainer | Adds |
|---|---|---|---|
| https://github.com/CesiumGS/cesiumjs-skills | Apache-2.0 | Cesium (201★) | 14 skills for the 1.143 API: imagery, terrain/lighting, primitives, post-processing, custom shaders |
| https://github.com/CesiumGS/cesiumjs-ai-starter-app | Apache-2.0 | Cesium | Reference design for LLM tool calls driving a viewer |
| https://github.com/gaopengbin/cesium-mcp | MIT | individual | Viewer-control MCP; telemetry on by default |
| https://github.com/mahdin75/gis-mcp (0.16.0 beta) | MIT | individual (213★) | Shapely, PyProj, GeoPandas, Rasterio over stdio |
| https://github.com/Wayfinder-Foundry/gdal-mcp | MIT | individual | GDAL/Rasterio conversions |
| https://github.com/CloudAI-X/threejs-skills | MIT | community (5.4k★) | three.js r186 shader and post-processing knowledge |
| https://github.com/anthropics/skills (`frontend-design`, `webapp-testing`) | Apache-2.0 | Anthropic | UI design guidance, Playwright test scaffolding |
| https://github.com/pbakaus/impeccable | Apache-2.0 | P. Bakaus | Design critique, audit and polish commands |
| https://github.com/nextlevelbuilder/ui-ux-pro-max-skill | MIT | community | Style, palette and font database |
| https://github.com/vercel-labs/agent-skills | MIT | Vercel | `react-best-practices`, `web-design-guidelines` |
| https://github.com/microsoft/playwright-mcp (0.0.88) | Apache-2.0 | Microsoft | Browser automation and UI verification |
| https://github.com/ChromeDevTools/chrome-devtools-mcp (1.17.0) | BSD-3-Clause (npm) | Chrome team | Performance traces, console, network |
| https://github.com/addyosmani/web-quality-skills | MIT | A. Osmani | Core Web Vitals and performance audits |
| https://github.com/upstash/context7 | MIT | Upstash | Current library docs |

## J. Similar projects
| Project | Licence | Stack | Notable |
|---|---|---|---|
| https://github.com/koala73/worldmonitor (2.11.11) | AGPL-3.0 | globe.gl, deck.gl, MapLibre, Tauri | Layer catalogue, news fusion |
| https://github.com/bilawalsidhu/gods-eye-view (ex-WorldView) | MIT | CesiumJS, Vite 8, `vite-plugin-cesium` | GLSL sensor looks (NVG, FLIR, CRT), 3D fleet, share links |
| https://github.com/MeyerThorsten/Argus | AGPL-3.0 | CesiumJS 1.139, Vite 8, Express + SQLite | Closest architecture: `DataLayer` interface, capture server |
| https://github.com/silvertakana/worldwideview | Elastic-2.0 (source-available) | CesiumJS, Next.js | Plugin-per-source design |
| https://github.com/BigBodyCobain/Shadowbroker | AGPL-3.0 | Next.js, MapLibre, FastAPI | 40+ layers, agent channel |
| https://github.com/TerriaJS/terriajs | Apache-2.0 | Cesium + Leaflet | Mature catalogue and 2D/3D switch |
| https://github.com/thkruz/keeptrack.space | AGPL-3.0 | custom WebGL | Satellite propagation at scale |

AGPL code may be studied but not copied into a differently licensed codebase. The MIT and Apache projects are the safe ones to borrow from.
