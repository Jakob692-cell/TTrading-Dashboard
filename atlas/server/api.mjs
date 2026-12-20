// HTTP API surface of the local ATLAS server.
import { sendJson, sendEnvelope, readJson, HttpError } from './lib/http.mjs';
import { netStats } from './lib/fetcher.mjs';
import { INDICATORS, INDICATOR_CATEGORIES } from './core/indicators.mjs';
import { CANDIDATE_SOURCES } from './core/registry.mjs';
import { CATEGORIES, collectLayers } from './core/layerspec.mjs';
import path from 'node:path';
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

export async function registerApi(app) {
  const { router, hub, db, log, config, sse } = app;
  app.onStart = []; app.onStop = [];

  router.get('/api/health', ({ res }) => sendJson(res, 200, {
    app: 'atlas', version: app.VERSION, uptimeS: Math.round((Date.now() - app.startedAt) / 1000), node: process.versions.node,
    sources: hub.sources.size, datasets: hub.datasets.size,
  }));

  // ---- datasets -------------------------------------------------------------------------------
  router.get('/api/data/:id', async ({ res, params, query }) => {
    const { entry, meta } = await hub.get(params.id, query);
    if (entry.binary) {
      res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Cache-Control': 'no-store', 'X-Atlas-Meta': encodeURIComponent(JSON.stringify(meta)), 'Content-Length': entry.buf.length });
      res.end(entry.buf);
    } else sendEnvelope(res, meta, entry.buf);
  });

  router.get('/api/datasets', ({ res }) => sendJson(res, 200, { datasets: hub.describe() }));

  // ---- layer catalogue (declared by the source adapters) -------------------------------------------
  app.layers = collectLayers(app.sourceModules ?? [], hub, log);
  router.get('/api/layers', ({ res }) => {
    const status = new Map(hub.describe().map((d) => [d.id, d]));
    const sources = Object.fromEntries([...hub.sources.values()].map((s) => [s.id, { name: s.name, homepage: s.homepage, license: s.license, attribution: s.attribution ?? s.name }]));
    sendJson(res, 200, {
      categories: CATEGORIES,
      sources,
      layers: app.layers.map((l) => ({ ...l, datasetStatus: l.dataset ? (status.get(l.dataset)?.status ?? null) : null, lastOk: l.dataset ? (status.get(l.dataset)?.lastOk ?? null) : null })),
    });
  });

  // ---- registry -------------------------------------------------------------------------------
  router.get('/api/sources', ({ res }) => {
    const ds = hub.describe();
    const bySource = new Map();
    for (const d of ds) { if (!bySource.has(d.source)) bySource.set(d.source, []); bySource.get(d.source).push(d); }
    const sources = [...hub.sources.values()].map((s) => {
      const list = bySource.get(s.id) ?? [];
      const lastOk = Math.max(0, ...list.map((d) => d.lastOk ?? 0));
      const lastFail = Math.max(0, ...list.map((d) => d.lastFail ?? 0));
      const anyOk = list.some((d) => d.lastOk);
      const failing = list.filter((d) => d.lastFail && (d.lastFail > (d.lastOk ?? 0)));
      return {
        ...s,
        datasets: list,
        lastSuccess: lastOk || null,
        lastFailure: lastFail || null,
        integration: !anyOk && !failing.length ? 'INTEGRATED_UNTESTED' : failing.length && !anyOk ? 'FAILING' : failing.length ? 'PARTIAL' : 'VERIFIED',
      };
    });
    const hosts = [...netStats.byHost.entries()].map(([host, h]) => ({ host, ...h }));
    sendJson(res, 200, { sources, candidates: CANDIDATE_SOURCES.filter((c) => !hub.sources.has(c.id) && !(app.osint?.connectors ?? []).some((k) => k.id === c.id)), net: { requests: netStats.requests, failures: netStats.failures, bytes: netStats.bytes, hosts } });
  });

  router.get('/api/indicators', ({ res }) => sendJson(res, 200, { indicators: INDICATORS, categories: INDICATOR_CATEGORIES }));

  // ---- live channel / diagnostics -----------------------------------------------------------------
  router.get('/api/stream', ({ req, res }) => sse.attach(req, res));
  router.get('/api/logs', ({ res }) => sendJson(res, 200, { logs: log.recent(300) }));

  // ---- settings -----------------------------------------------------------------------------------
  router.get('/api/settings', ({ res }) => sendJson(res, 200, { settings: config.masked() }));
  router.post('/api/settings', async ({ req, res }) => {
    const body = await readJson(req, 64 * 1024);
    if (typeof body !== 'object' || !body) throw new HttpError(400, 'object expected');
    config.set(body);
    sendJson(res, 200, { ok: true, settings: config.masked() });
  });

  // feature modules register their own routes: every server/api/*.mjs exporting register(app)
  const apiDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'api');
  const files = existsSync(apiDir) ? readdirSync(apiDir).filter((f) => f.endsWith('.mjs') && !f.startsWith('_')).sort() : [];
  for (const f of files) {
    try {
      const mod = await import(pathToFileURL(path.join(apiDir, f)).href);
      if (typeof mod.register === 'function') await mod.register(app);
    } catch (e) {
      log.error(`API-Modul ${f} konnte nicht geladen werden: ${e?.stack ?? e}`);
    }
  }
}
