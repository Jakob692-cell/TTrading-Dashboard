// HTTP interface of the event engine (statistical anomalies in integrated data, see server/events/).
//   GET  /api/events              ?days=14&limit=300&active=1  → { events, detectors, now }
//   GET  /api/events/:id          → one event
//   POST /api/events/run          { detector? } → run one or all detectors now, returns detector states
import { sendJson, readJson, HttpError } from '../lib/http.mjs';
import { EventEngine } from '../events/engine.mjs';

export function register(app) {
  const { router } = app;
  const engine = new EventEngine(app);
  app.events = engine;
  if (!process.env.ATLAS_NO_EVENTS) app.onStart.push(() => engine.start());
  app.onStop.push(() => engine.stop());

  router.get('/api/events', ({ res, query }) => {
    const days = Math.min(Math.max(+(query.days ?? 14) || 14, 1), 120);
    const limit = Math.min(Math.max(+(query.limit ?? 300) || 300, 1), 1000);
    sendJson(res, 200, { events: engine.list({ days, limit, active: query.active === '1' }), detectors: engine.describe(), now: Date.now() });
  });
  router.post('/api/events/run', async ({ req, res }) => {
    const body = await readJson(req).catch(() => ({}));
    const id = body?.detector;
    if (id && !engine.detectors.some((d) => d.id === id)) throw new HttpError(404, `unknown detector ${id}`);
    if (id) await engine.run(id); else await engine.runAll();
    sendJson(res, 200, { detectors: engine.describe(), now: Date.now() });
  });
  router.get('/api/events/:id', ({ res, params }) => {
    const e = engine.get(params.id);
    if (!e) throw new HttpError(404, 'event not found');
    sendJson(res, 200, e);
  });
}
