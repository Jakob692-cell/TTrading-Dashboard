#!/usr/bin/env node
// ATLAS — Global Intelligence System · local server
// Zero npm dependencies at runtime: Node.js >= 22.13 (built-in fetch + node:sqlite).
//   node server/index.mjs [--port 8484] [--host 127.0.0.1] [--open] [--data-dir <dir>]

// node:sqlite is still flagged "experimental" on Node 22/24 — silence only that one notice.
const _emit = process.emit;
process.emit = function (name, data, ...rest) {
  if (name === 'warning' && data && (data.name === 'ExperimentalWarning' || data.code === 'UNDICI-EHPA') && /SQLite|EnvHttpProxyAgent/i.test(String(data.message))) return false;
  return _emit.call(this, name, data, ...rest);
};

import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const arg = (name, def) => { const i = argv.indexOf('--' + name); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : def; };
const flag = (name) => argv.includes('--' + name);

const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 13)) {
  console.error(`ATLAS benötigt Node.js 22.13 oder neuer (gefunden: ${process.versions.node}). Bitte die Startdatei verwenden – sie lädt eine passende Laufzeit.`);
  process.exit(1);
}

const { log } = await import('./lib/log.mjs');
const { openDb } = await import('./lib/db.mjs');
const { Router, sendJson, sendEnvelope, serveStatic, SseHub, HttpError } = await import('./lib/http.mjs');
const { DataHub, HubError } = await import('./core/hub.mjs');
const { SOURCE_MODULES, SOURCE_LOAD_ERRORS } = await import('./sources/index.mjs');
const { loadConfig } = await import('./core/config.mjs');
const { registerApi } = await import('./api.mjs');

const VERSION = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;
const DATA_DIR = path.resolve(arg('data-dir', process.env.ATLAS_DATA_DIR ?? path.join(ROOT, 'var')));
const DIST = path.join(ROOT, 'dist');
const HOST = arg('host', process.env.ATLAS_HOST ?? '127.0.0.1');
let PORT = Number(arg('port', process.env.ATLAS_PORT ?? 8484));

const db = openDb(DATA_DIR);
const config = loadConfig(DATA_DIR);
const hub = new DataHub({ db, log, config });
for (const mod of SOURCE_MODULES) {
  try { hub.registerSource(mod); } catch (e) { log.error(`Quelle ${mod.source?.id ?? '?'} konnte nicht registriert werden: ${e.message}`); }
}
for (const e of SOURCE_LOAD_ERRORS) log.error(`Quellenmodul ${e.file} fehlerhaft: ${e.error.split('\n')[0]}`);

const sse = new SseHub();
hub.onEvent((ev) => sse.send(ev.type, ev));

const router = new Router();
const app = { ROOT, DATA_DIR, DIST, VERSION, db, hub, log, config, sse, router, startedAt: Date.now(), sourceModules: SOURCE_MODULES };
await registerApi(app);

const ALLOWED_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', HOST]);

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    // DNS-rebinding guard: only answer requests addressed to this machine.
    const hostHeader = String(req.headers.host ?? '').replace(/:\d+$/, '');
    if (HOST === '127.0.0.1' && !ALLOWED_HOSTS.has(hostHeader) && !hostHeader.endsWith('.localhost')) {
      res.writeHead(421, { 'Content-Type': 'text/plain' }).end('misdirected request');
      return;
    }
    if (url.pathname.startsWith('/api/')) {
      // CSRF guard for state-changing calls: same-origin only.
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        const origin = req.headers.origin;
        if (origin) {
          let oh = ''; try { oh = new URL(origin).hostname; } catch {}
          if (!ALLOWED_HOSTS.has(oh) && !ALLOWED_HOSTS.has(`[${oh}]`) && !oh.endsWith('.localhost')) { sendJson(res, 403, { error: 'cross-origin request refused' }); return; }
        }
      }
      const m = router.match(req.method, url.pathname);
      if (!m) { sendJson(res, 404, { error: `no route ${req.method} ${url.pathname}` }); return; }
      await m.handler({ req, res, url, params: m.params, query: Object.fromEntries(url.searchParams) });
      return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405).end(); return; }
    await serveStatic(req, res, DIST, url.pathname);
  } catch (err) {
    if (res.headersSent) { try { res.end(); } catch {} return; }
    if (err instanceof HubError) sendJson(res, err.status, { error: err.message, ...err.extra });
    else if (err instanceof HttpError) sendJson(res, err.status, { error: err.message, ...(err.extra ?? {}) });
    else { log.error(`${req.method} ${req.url} → ${err?.stack ?? err}`); sendJson(res, 500, { error: 'internal error', detail: String(err?.message ?? err) }); }
  }
});
server.keepAliveTimeout = 65_000;

async function alreadyRunning(port) {
  try {
    const r = await fetch(`http://127.0.0.1:${port}/api/health`, { signal: AbortSignal.timeout(1500) });
    const j = await r.json();
    return j?.app === 'atlas';
  } catch { return false; }
}

function openBrowser(url) {
  const tryApp = !flag('no-app');
  const spawnDetached = (cmd, args) => { try { const c = spawn(cmd, args, { detached: true, stdio: 'ignore', windowsHide: false }); c.on('error', () => {}); c.unref(); return true; } catch { return false; } };
  if (process.platform === 'win32') {
    if (tryApp) {
      const pf = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles, process.env.LOCALAPPDATA].filter(Boolean);
      const cands = [];
      for (const b of pf) cands.push(path.join(b, 'Microsoft', 'Edge', 'Application', 'msedge.exe'), path.join(b, 'Google', 'Chrome', 'Application', 'chrome.exe'));
      const exe = cands.find((c) => existsSync(c));
      if (exe && spawnDetached(exe, [`--app=${url}`, '--start-maximized'])) return;
    }
    spawnDetached('cmd', ['/c', 'start', '', url]);
  } else if (process.platform === 'darwin') {
    if (tryApp) {
      const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
      const edge = '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge';
      const exe = [chrome, edge].find((c) => existsSync(c));
      if (exe && spawnDetached(exe, [`--app=${url}`, '--start-maximized'])) return;
    }
    spawnDetached('open', [url]);
  } else {
    if (tryApp) {
      for (const exe of ['google-chrome', 'chromium', 'chromium-browser', 'microsoft-edge']) {
        const found = (process.env.PATH ?? '').split(':').some((d) => existsSync(path.join(d, exe)));
        if (found && spawnDetached(exe, [`--app=${url}`, '--start-maximized'])) return;
      }
    }
    spawnDetached('xdg-open', [url]);
  }
}

async function listen() {
  for (let attempt = 0; attempt < 20; attempt++) {
    try {
      await new Promise((resolve, reject) => { server.once('error', reject); server.listen(PORT, HOST, () => { server.off('error', reject); resolve(); }); });
      return true;
    } catch (e) {
      if (e.code !== 'EADDRINUSE') throw e;
      if (await alreadyRunning(PORT)) return false;
      PORT++;
    }
  }
  throw new Error('no free port found');
}

const started = await listen();
const url = `http://${HOST === '0.0.0.0' ? 'localhost' : HOST === '127.0.0.1' ? 'localhost' : HOST}:${PORT}/`;
if (!started) {
  console.log(`ATLAS läuft bereits auf ${url}`);
  if (flag('open')) openBrowser(url);
  process.exit(0);
}
app.url = url;
hub.startScheduler();
for (const fn of app.onStart ?? []) { try { fn(); } catch (e) { log.warn('start hook: ' + e.message); } }

console.log('');
console.log('  ATLAS — GLOBAL INTELLIGENCE SYSTEM');
console.log(`  Version ${VERSION} · Node ${process.versions.node}`);
console.log(`  Oberfläche:  ${url}`);
console.log(`  Daten:       ${DATA_DIR}`);
console.log(`  Quellen:     ${hub.sources.size} · Datensätze: ${hub.datasets.size}`);
if (!existsSync(path.join(DIST, 'index.html'))) console.log('  HINWEIS: dist/ fehlt – bitte "npm run build" ausführen.');
console.log('  Beenden mit Strg+C');
console.log('');
if (flag('open')) openBrowser(url);

let closing = false;
function shutdown() {
  if (closing) return; closing = true;
  hub.stop();
  for (const fn of app.onStop ?? []) { try { fn(); } catch {} }
  server.close(() => { try { db.close(); } catch {} process.exit(0); });
  setTimeout(() => process.exit(0), 1500).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
process.on('unhandledRejection', (e) => log.error('unhandledRejection: ' + (e?.stack ?? e)));
process.on('uncaughtException', (e) => log.error('uncaughtException: ' + (e?.stack ?? e)));
