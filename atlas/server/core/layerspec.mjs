// Layer specifications: source adapters describe how their datasets appear on the globe.
// The web client builds its layer catalogue from GET /api/layers and renders every spec with generic renderers.
// See docs/dev/ADAPTER_GUIDE.md for the full contract.

export const CATEGORIES = [
  { id: 'base', letter: '·', de: 'Basis & Referenz', en: 'Base & reference' },
  { id: 'anomaly', letter: '!', de: 'Auffälligkeiten (Event Engine)', en: 'Anomalies (event engine)' },
  { id: 'space', letter: 'A', de: 'Weltraum', en: 'Space' },
  { id: 'aviation', letter: 'B', de: 'Zivile Luftfahrt', en: 'Civil aviation' },
  { id: 'maritime', letter: 'C', de: 'Schifffahrt & Handel', en: 'Shipping & trade' },
  { id: 'weather', letter: 'D', de: 'Wetter', en: 'Weather' },
  { id: 'natural', letter: 'E', de: 'Naturereignisse', en: 'Natural events' },
  { id: 'economy', letter: 'F', de: 'Wirtschaft', en: 'Economy' },
  { id: 'realestate', letter: 'G', de: 'Immobilien & Bauen', en: 'Real estate & construction' },
  { id: 'population', letter: 'H', de: 'Bevölkerung', en: 'Population' },
  { id: 'geopolitics', letter: 'I', de: 'Geopolitik', en: 'Geopolitics' },
  { id: 'energy', letter: 'J', de: 'Energie & Rohstoffe', en: 'Energy & resources' },
  { id: 'environment', letter: 'K', de: 'Umwelt', en: 'Environment' },
  { id: 'digital', letter: 'L', de: 'Internet & Digitales', en: 'Internet & digital' },
  { id: 'news', letter: 'M', de: 'Nachrichten', en: 'News' },
  { id: 'osint', letter: 'N', de: 'Organisationen & Register', en: 'Organisations & registers' },
  { id: 'cams', letter: 'O', de: 'Live-Kameras (Behörden)', en: 'Live cameras (authorities)' },
];
const CAT_IDS = new Set(CATEGORIES.map((c) => c.id));

export const KINDS = ['points', 'lines', 'polygons', 'raster', 'grid', 'tracks', 'heat', 'arcs', 'custom'];
export const SHAPES = ['circle', 'ring', 'square', 'diamond', 'triangle', 'cross', 'star', 'hex'];
export const COLORMAPS = ['turbo', 'viridis', 'inferno', 'magma', 'plasma', 'blues', 'greens', 'ylorrd', 'rdbu', 'cloud', 'aurora', 'rain', 'temp'];
// how the data relate to the time line when the status alone does not say it (Time Machine, spec §7)
const TIME_KINDS = ['MEASURED', 'RECONSTRUCTED', 'ESTIMATED', 'FORECAST', 'COMPUTED'];
const FMTS = ['int', '0.0', '0.00', '0.000', 'exact', 'si', 'pct', 'datetime', 'date', 'age', 'text', 'bool', 'url', 'deg', 'duration'];

const isBi = (v) => v && typeof v === 'object' && typeof v.de === 'string' && typeof v.en === 'string' && v.de && v.en;
const isColor = (v) => typeof v === 'string' && /^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(v);

function checkExpr(v, kind, path, errs) {
  const leaf = kind === 'color' ? isColor : (x) => typeof x === 'number' && Number.isFinite(x);
  if (leaf(v)) return;
  if (!v || typeof v !== 'object' || typeof v.field !== 'string') { errs.push(`${path}: expected ${kind} or {field, stops|map}`); return; }
  if (Array.isArray(v.stops)) {
    if (v.stops.length < 2) errs.push(`${path}.stops: at least two stops`);
    let prev = -Infinity;
    for (const s of v.stops) {
      if (!Array.isArray(s) || typeof s[0] !== 'number' || !leaf(s[1])) { errs.push(`${path}.stops: entries must be [number, ${kind}]`); break; }
      if (s[0] <= prev) { errs.push(`${path}.stops: values must increase`); break; }
      prev = s[0];
    }
  } else if (v.map && typeof v.map === 'object') {
    for (const x of Object.values(v.map)) if (!leaf(x)) { errs.push(`${path}.map: values must be ${kind}`); break; }
    if (v.default !== undefined && !leaf(v.default)) errs.push(`${path}.default must be ${kind}`);
  } else errs.push(`${path}: needs stops or map`);
}

/** @returns {string[]} list of problems (empty = valid) */
export function validateLayer(l, datasets) {
  const e = [];
  if (!l || typeof l !== 'object') return ['layer spec must be an object'];
  if (typeof l.id !== 'string' || !/^[a-z0-9][a-z0-9-]{1,48}$/.test(l.id)) e.push('id: kebab-case string required');
  if (!CAT_IDS.has(l.cat)) e.push(`cat: must be one of ${[...CAT_IDS].join(', ')}`);
  if (!isBi(l.title)) e.push('title: {de, en} required');
  if (!isBi(l.desc)) e.push('desc: {de, en} required');
  if (!KINDS.includes(l.kind)) e.push(`kind: must be one of ${KINDS.join(', ')}`);
  const st = l.style ?? {};
  if (l.kind !== 'raster' && !(l.kind === 'custom' && !l.dataset)) {
    if (typeof l.dataset !== 'string') e.push('dataset: dataset id required');
    else if (datasets && !datasets.has(l.dataset)) e.push(`dataset: unknown dataset "${l.dataset}"`);
    else if (datasets) {
      const ds = datasets.get(l.dataset);
      for (const [k, v] of Object.entries(l.params ?? {})) {
        const spec = ds.params?.[k];
        if (!spec) e.push(`params.${k}: dataset has no such parameter`);
        else if (spec.enum && !spec.enum.includes(String(v))) e.push(`params.${k}: "${v}" not allowed`);
      }
      for (const [k, spec] of Object.entries(ds.params ?? {})) if (spec.default === undefined && l.params?.[k] === undefined && !(l.options ?? []).some((o) => o.param && o.key === k)) e.push(`params.${k}: required by dataset, no default`);
    }
  }
  if (l.kind === 'points') {
    if (st.shape && !SHAPES.includes(st.shape)) e.push(`style.shape: one of ${SHAPES.join(', ')}`);
    if (st.color === undefined) e.push('style.color required'); else checkExpr(st.color, 'color', 'style.color', e);
    if (st.size === undefined) e.push('style.size required'); else checkExpr(st.size, 'number', 'style.size', e);
  }
  if (l.kind === 'lines' || l.kind === 'arcs') {
    if (st.color === undefined) e.push('style.color required'); else checkExpr(st.color, 'color', 'style.color', e);
    if (st.width !== undefined) checkExpr(st.width, 'number', 'style.width', e);
  }
  if (l.kind === 'polygons') {
    if (st.fill === undefined && st.stroke === undefined) e.push('style.fill or style.stroke required');
    if (st.fill !== undefined) checkExpr(st.fill, 'color', 'style.fill', e);
    if (st.stroke !== undefined && !isColor(st.stroke)) e.push('style.stroke: color');
  }
  if (l.kind === 'tracks') {
    if (!['plane', 'ship', 'arrow', 'dot'].includes(st.icon)) e.push('style.icon: plane | ship | arrow | dot');
    if (st.color !== undefined) checkExpr(st.color, 'color', 'style.color', e);
  }
  if (l.kind === 'grid' || l.kind === 'heat') {
    if (!COLORMAPS.includes(st.colormap)) e.push(`style.colormap: one of ${COLORMAPS.join(', ')}`);
    if (l.kind === 'grid' && (!Array.isArray(st.domain) || st.domain.length !== 2)) e.push('style.domain: [min, max] required');
  }
  if (l.kind === 'raster') {
    if (!['xyz', 'tms', 'wms', 'wmts-gibs'].includes(st.scheme)) e.push('style.scheme: xyz | tms | wms | wmts-gibs');
    if (st.frames !== undefined) { if (typeof st.frames !== 'string' || (datasets && !datasets.has(st.frames))) e.push('style.frames: id of a dataset returning {frames:[{t, url}]}'); }
    else if (typeof st.url !== 'string' || !/^https:\/\//.test(st.url)) e.push('style.url: https URL template required (or style.frames)');
    if (!['webmercator', 'geographic'].includes(st.tiling)) e.push('style.tiling: webmercator | geographic');
    if (typeof st.maxLevel !== 'number') e.push('style.maxLevel: number required');
    if (st.timeMode && !['none', 'day', 'month', 'year'].includes(st.timeMode)) e.push('style.timeMode: none | day | month | year');
    if (st.timeInfo && (typeof st.timeInfo.dataset !== 'string' || typeof st.timeInfo.key !== 'string' || (datasets && !datasets.has(st.timeInfo.dataset)))) e.push('style.timeInfo: {dataset, key} of a dataset returning {layers:{<key>:{start,end,period}}}');
    if (typeof st.credit !== 'string' || !st.credit) e.push('style.credit: attribution text required');
    if (!['LIVE', 'DELAYED', 'PERIODIC', 'HISTORICAL', 'ESTIMATED', 'FORECAST'].includes(l.nominal)) e.push('nominal: raster layers must state their nominal status');
    if (typeof l.source !== 'string') e.push('source: raster layers must name their source id');
  }
  if (l.kind === 'custom' && typeof l.custom !== 'string') e.push('custom: renderer name required');
  if (l.timeKind !== undefined && !TIME_KINDS.includes(l.timeKind)) e.push(`timeKind: one of ${TIME_KINDS.join(', ')}`);
  if (l.camera !== undefined) {
    // camera layers: the picture of a feature is fetched on demand through /api/cams (server/api/cams.mjs)
    const c = l.camera, host = (h) => typeof h === 'string' && /^[a-z0-9.-]+\.[a-z]{2,}$/.test(h);
    if (!c || typeof c !== 'object') e.push('camera: object required');
    else {
      if (l.kind !== 'points') e.push('camera: only for points layers');
      if (!Array.isArray(c.hosts) || !c.hosts.length || !c.hosts.every(host)) e.push('camera.hosts: list of picture host names required');
      if (typeof c.refreshMs !== 'number' || c.refreshMs < 20_000 || c.refreshMs > 3600e3) e.push('camera.refreshMs: 20000 … 3600000');
      if (!['list', 'header'].includes(c.time)) e.push("camera.time: 'list' (capture time from the camera list) | 'header' (Last-Modified of the picture)");
      if (c.video !== undefined && !(Array.isArray(c.video?.hosts) && c.video.hosts.length && c.video.hosts.every(host))) e.push('camera.video.hosts: list of stream host names');
    }
  }
  if (l.followStep !== undefined) {
    if (typeof l.followStep !== 'number' || !Number.isFinite(l.followStep) || l.followStep <= 0 || l.followStep > 50_000) e.push('followStep: distance in metres (0 < followStep ≤ 50000)');
    if (l.follow !== 'camera') e.push("followStep: only together with follow: 'camera'");
  }
  for (const [i, o] of (l.options ?? []).entries()) {
    if (typeof o.key !== 'string') e.push(`options[${i}].key required`);
    if (typeof o.de !== 'string' || typeof o.en !== 'string') e.push(`options[${i}]: de/en labels required`);
    if (!['select', 'range', 'toggle'].includes(o.type)) e.push(`options[${i}].type: select | range | toggle`);
    if (o.type === 'select' && (!Array.isArray(o.choices) || !o.choices.every((c) => c.v !== undefined && c.de && c.en))) e.push(`options[${i}].choices: [{v, de, en}]`);
    if (o.type === 'range' && ![o.min, o.max, o.step].every((x) => typeof x === 'number')) e.push(`options[${i}]: min/max/step numbers required`);
    if (!o.param && !o.filter && !o.style) e.push(`options[${i}]: needs param:true, filter:{field,op} or style:'<key>'`);
    if (o.filter && !['>=', '<=', '==', '!=', 'in'].includes(o.filter.op)) e.push(`options[${i}].filter.op invalid`);
    if (o.default === undefined) e.push(`options[${i}].default required`);
  }
  for (const [i, f] of (l.fields ?? []).entries()) {
    if (typeof f.key !== 'string' || typeof f.de !== 'string' || typeof f.en !== 'string') e.push(`fields[${i}]: {key, de, en} required`);
    if (f.fmt && !FMTS.includes(f.fmt)) e.push(`fields[${i}].fmt: one of ${FMTS.join(', ')}`);
  }
  for (const lg of l.legend ? (Array.isArray(l.legend) ? l.legend : [l.legend]) : []) {
    if (!['ramp', 'classes', 'sizes'].includes(lg?.type)) e.push('legend.type: ramp | classes | sizes');
    if (lg?.type === 'classes' && !(Array.isArray(lg.items) && lg.items.every((x) => isColor(x.color) && x.de && x.en))) e.push('legend.items: [{color, de, en}]');
    if (lg?.type === 'ramp' && !(Array.isArray(lg.stops) && lg.stops.length >= 2)) e.push('legend.stops: [[value, color], …]');
  }
  return e;
}

/** Collects and validates the layer specs of all registered source modules. */
export function collectLayers(modules, hub, log) {
  const out = [], seen = new Set();
  for (const mod of modules) {
    for (const l of mod.layers ?? []) {
      const errs = validateLayer(l, hub.datasets);
      if (seen.has(l?.id)) errs.push('duplicate layer id');
      if (errs.length) { log?.warn(`[layers] ${mod.source?.id}/${l?.id}: ${errs.join('; ')}`); continue; }
      seen.add(l.id);
      const ds = l.dataset ? hub.datasets.get(l.dataset) : null;
      out.push({ ...l, source: l.source ?? mod.source.id, nominal: l.nominal ?? ds?.nominal ?? null, refreshMs: l.refreshMs ?? ds?.refreshMs ?? ds?.ttlMs ?? null });
    }
  }
  return out;
}
