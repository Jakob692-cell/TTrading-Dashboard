// HTTP API surface of the local ATLAS server.
import { sendJson, sendEnvelope, readJson, HttpError } from './lib/http.mjs';
import { netStats } from './lib/fetcher.mjs';
import { INDICATORS, INDICATOR_CATEGORIES } from './core/indicators.mjs';
import { CANDIDATE_SOURCES } from './core/registry.mjs';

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
    sendJson(res, 200, { sources, candidates: CANDIDATE_SOURCES, net: { requests: netStats.requests, failures: netStats.failures, bytes: netStats.bytes, hosts } });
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

  // feature modules register their own routes
  for (const name of ['events', 'geo', 'entities', 'docs', 'workspace', 'orion', 'briefing']) {
    let mod;
    try { mod = await import(`./api/${name}.mjs`); }
    catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND' || !String(e.message).includes(`api/${name}.mjs`)) throw e; continue; }
    await mod.register(app);
  }
}
