// Shared client-side types. Layer specs mirror server/core/layerspec.mjs.
export type Bi = { de: string; en: string };
export type Status = 'LIVE' | 'DELAYED' | 'PERIODIC' | 'HISTORICAL' | 'ESTIMATED' | 'FORECAST' | 'OFFLINE' | 'UNAVAILABLE';

export interface Meta {
  dataset: string; key: string; source: string; sourceName: string; sourceUrl: string; license: string; attribution: string;
  nominal: Status; status: Status; fetchedAt: number; dataTime: number | null; count: number | null; note: string | null;
  extra: any; ttlMs: number; stale: boolean; revalidating: boolean; error: string | null; unit: string | null;
}
export interface Envelope<T = any> { meta: Meta; data: T }

export type Expr<T> = T | { field: string; stops: [number, T][] } | { field: string; map: Record<string, T>; default?: T };

export interface LayerOption {
  key: string; de: string; en: string; type: 'select' | 'range' | 'toggle';
  param?: boolean; filter?: { field: string; op: '>=' | '<=' | '==' | '!=' | 'in' }; style?: string;
  choices?: { v: string | number; de: string; en: string }[]; min?: number; max?: number; step?: number; default: any;
}
export interface FieldSpec { key: string; de: string; en: string; unit?: string; fmt?: string }
export interface LegendSpec {
  type: 'ramp' | 'classes' | 'sizes'; title?: Bi; unit?: string; even?: boolean; fmt?: string;
  stops?: [number, string][]; items?: { color?: string; size?: number; de: string; en: string }[];
}
export type LayerKind = 'points' | 'lines' | 'polygons' | 'raster' | 'grid' | 'tracks' | 'heat' | 'arcs' | 'custom';
/** what a layer shows relative to the time line (Time Machine, spec §7): measured, reconstructed, estimated and forecast
 *  data are kept apart; COMPUTED = derived for the chosen instant (sun, orbits); CURRENT = ignores the time line */
export type TimeKind = 'MEASURED' | 'RECONSTRUCTED' | 'ESTIMATED' | 'FORECAST' | 'COMPUTED' | 'CURRENT' | 'USER';
export interface TimeSpan { a: number; b: number; k?: TimeKind }
export interface TimeRef {
  /** time: shows data of the chosen instant/period · computed: calculated for it · no: always the last fetched state */
  follows: 'time' | 'computed' | 'no';
  kind?: TimeKind;
  /** time of the data actually shown (image date, year, newest event up to the cursor) */
  at?: number | null;
  /** when the shown data mix several times (e.g. the latest year per country): the earliest of them */
  from?: number | null;
  /** how precise `at` is meant */
  unit?: 'year' | 'month' | 'day' | 'minute';
  /** where along the time axis this layer has data, by kind */
  spans?: TimeSpan[];
}

export interface LayerSpec {
  id: string; cat: string; title: Bi; desc: Bi; kind: LayerKind; custom?: string;
  dataset?: string; params?: Record<string, any>; refreshMs?: number | null; options?: LayerOption[];
  style: any; legend?: LegendSpec | LegendSpec[]; fields?: FieldSpec[]; titleField?: string; linkField?: string; timeField?: string;
  defaultOn?: boolean; z?: number; minZoomKm?: number; maxZoomKm?: number; follow?: 'camera' | 'tiles';
  /** near-range follow layers: re-query after the view centre moved this many metres (see ADAPTER_GUIDE) */
  followStep?: number;
  source?: string; nominal?: Status | null; datasetStatus?: string | null; lastOk?: number | null;
  /** overrides the time kind derived from the status (e.g. RECONSTRUCTED for a reanalysis) */
  timeKind?: TimeKind;
  /** camera layer: pictures come from /api/cams/<layer>/<id> (server/api/cams.mjs); video streams play directly from the declared hosts */
  camera?: CameraSpec;
  /** client-only flags */
  builtin?: boolean; computed?: boolean;
  /** a file the user loaded into this browser (see layers/userfiles.ts) */
  file?: UserFileMeta;
}
export interface CameraSpec { hosts: string[]; refreshMs: number; time: 'list' | 'header'; video?: { hosts: string[] } }
/** a camera on the camera wall (features/Cams.tsx) */
export interface CamPin { layer: string; id: string; v?: string; label?: string | null; title: string; lon: number; lat: number; hls?: string | null }
export type UserFormat = 'GeoJSON' | 'JSON' | 'CSV' | 'KML' | 'KMZ' | 'GPX';
export interface UserFileMeta {
  name: string; format: UserFormat; size: number; modified: number; loaded: number;
  /** coordinate reference system named in the file (null = WGS84 degrees) */
  crs: string | null;
  /** kept in this browser's IndexedDB (false: this session only) */
  persisted: boolean;
  bbox: [number, number, number, number] | null;
  counts: { points: number; lines: number; polygons: number };
}
export interface Category { id: string; letter: string; de: string; en: string }
export interface SourceInfo { name: string; homepage: string; license: string; attribution: string }

export interface LayerUser { on: boolean; opacity: number; opts: Record<string, any> }
export interface LayerRuntime {
  state: 'idle' | 'loading' | 'ok' | 'error';
  status?: Status | 'COMPUTED' | 'USER'; meta?: Meta; count?: number | null; shown?: number; error?: string; updated?: number; dataTime?: number | null; note?: string | null; legend?: LegendSpec | LegendSpec[];
  /** relation to the time line, reported by renderers that follow it (absent = ignores the time line) */
  time?: TimeRef;
}

export interface Hover { x: number; y: number; layerId: string; title: string; feature: Feature }
export interface Feature { id?: string | number; lon?: number; lat?: number; t?: number; title?: string; url?: string; [k: string]: any }

export type Selection =
  | { kind: 'feature'; layerId: string; feature: Feature; meta?: Meta }
  | { kind: 'country'; iso3: string }
  | { kind: 'place'; name: string; lon: number; lat: number; data?: any }
  | { kind: 'point'; lon: number; lat: number }
  | { kind: 'entity'; id: string };

export interface CountryProps {
  iso3: string; adm0: string; iso2: string | null; name: string; nameDe: string; nameLong: string; formal: string | null; type: string;
  sovereign: string; continent: string; subregion: string; regionWb: string; pop: number; popYear: number; income: string; economy: string;
  lx: number; ly: number; minLabel: number; maxLabel: number; rank: number; wikidata: string | null;
}
