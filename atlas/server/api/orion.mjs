// ORION's optional local language model. ORION answers questions with fixed rules in the browser (web/src/orion/).
// When no rule recognises a question, a language model running on this machine (Ollama) may name the matching rule
// and restate the question in keywords. It never writes an answer: every number still comes from a dataset with its
// source. No cloud service, no key, nothing leaves this machine; the Ollama address must be a loopback address.
//   GET  /api/orion/status   ?probe=1 → { provider, model, ollama: { url, reachable, models, error } | null }
//   POST /api/orion/route    { q, lang, intents: [{ id, desc }] } → { intent | null, query | null, model, ms }
import { sendJson, readJson, HttpError } from '../lib/http.mjs';

const LOOPBACK = new Set(['127.0.0.1', 'localhost', '::1', '[::1]']);

/** configured Ollama origin; only loopback addresses are accepted (the server must not become a relay) */
function ollamaBase(config) {
  const raw = String(config.get('orion.ollamaUrl') || 'http://127.0.0.1:11434').trim();
  let u;
  try { u = new URL(raw); } catch { throw new HttpError(400, `orion.ollamaUrl ist keine gültige Adresse: ${raw}`); }
  if (!/^https?:$/.test(u.protocol) || !LOOPBACK.has(u.hostname)) throw new HttpError(400, 'orion.ollamaUrl muss auf diesen Rechner zeigen (127.0.0.1, localhost oder ::1)');
  return u.origin;
}
const why = (e) => String(e?.cause?.code ?? e?.name ?? e?.message ?? e);

function prompt(lang, intents) {
  return [
    'You map a question to one question type of a data application. You never answer the question yourself.',
    'Reply with JSON {"intent": <type id or "none">, "query": <the question restated as a short keyword phrase>}.',
    `Write "query" in ${lang === 'en' ? 'English' : 'German'}. Keep every place, country, river, company, time span, number and magnitude of the question; add nothing that is not in the question.`,
    'Use "none" when no type fits.',
    'Question types:',
    ...intents.map((i) => `- ${i.id}: ${i.desc}`),
  ].join('\n');
}

export function register(app) {
  const { router, config, log } = app;
  const provider = () => (config.get('orion.provider') === 'ollama' ? 'ollama' : 'none');

  router.get('/api/orion/status', async ({ res, query }) => {
    const out = { provider: provider(), model: config.get('orion.ollamaModel') || null, ollama: null };
    if (out.provider === 'ollama' || query.probe === '1') {
      let base = null;
      try { base = ollamaBase(config); } catch (e) { out.ollama = { url: String(config.get('orion.ollamaUrl')), reachable: false, models: [], error: e.message }; }
      if (base) {
        try {
          const r = await fetch(`${base}/api/tags`, { signal: AbortSignal.timeout(2500) });
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          const j = await r.json();
          const models = (Array.isArray(j?.models) ? j.models : []).map((m) => String(m?.name ?? m?.model ?? '')).filter(Boolean).slice(0, 200);
          out.ollama = { url: base, reachable: true, models, error: null };
        } catch (e) { out.ollama = { url: base, reachable: false, models: [], error: why(e) }; }
      }
    }
    sendJson(res, 200, out);
  });

  router.post('/api/orion/route', async ({ req, res }) => {
    if (provider() !== 'ollama') throw new HttpError(409, 'Kein lokales Sprachmodell eingerichtet (orion.provider = none)');
    const model = String(config.get('orion.ollamaModel') || '');
    if (!model) throw new HttpError(409, 'Kein Ollama-Modell gewählt (orion.ollamaModel)');
    const body = await readJson(req, 32 * 1024);
    const q = String(body?.q ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 300);
    const lang = body?.lang === 'en' ? 'en' : 'de';
    const intents = (Array.isArray(body?.intents) ? body.intents : [])
      .filter((i) => i && typeof i.id === 'string' && /^[a-z]{2,20}$/.test(i.id))
      .slice(0, 40).map((i) => ({ id: i.id, desc: String(i.desc ?? '').replace(/[\u0000-\u001f]/g, ' ').slice(0, 160) }));
    if (!q || !intents.length) throw new HttpError(400, 'q und intents erforderlich');
    const base = ollamaBase(config), ids = intents.map((i) => i.id), t0 = Date.now();
    let r;
    try {
      r = await fetch(`${base}/api/chat`, {
        method: 'POST', headers: { 'content-type': 'application/json' }, signal: AbortSignal.timeout(60_000),
        body: JSON.stringify({
          model, stream: false, options: { temperature: 0 },
          format: { type: 'object', properties: { intent: { type: 'string', enum: [...ids, 'none'] }, query: { type: 'string' } }, required: ['intent', 'query'] },
          messages: [{ role: 'system', content: prompt(lang, intents) }, { role: 'user', content: q }],
        }),
      });
    } catch (e) { throw new HttpError(502, `Ollama nicht erreichbar (${why(e)})`); }
    if (!r.ok) throw new HttpError(502, `Ollama antwortet mit HTTP ${r.status}${r.status === 404 ? ` – Modell „${model}“ installiert?` : ''}`);
    const j = await r.json().catch(() => null);
    let out = null;
    try { out = JSON.parse(String(j?.message?.content ?? '')); } catch { out = null; }
    const intent = out && ids.includes(out.intent) ? out.intent : null;
    const query = intent && typeof out.query === 'string' ? out.query.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 300) || null : null;
    log.info?.(`ORION: lokales Modell ${model} ordnete eine Frage „${intent ?? 'none'}“ zu (${Date.now() - t0} ms)`);
    sendJson(res, 200, { intent, query, model, ms: Date.now() - t0 });
  });
}
