// Local user configuration (var/config.json). Holds optional API keys and preferences.
// Nothing here is required: ATLAS works fully without any key. Secrets never leave this machine
// except towards the service they belong to.
import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import path from 'node:path';

export const CONFIG_SCHEMA = {
  // optional extensions (all default to empty = disabled)
  'opensky.clientId': { secret: false, de: 'OpenSky Network Client-ID (optional, erhöht das Tageskontingent)' },
  'opensky.clientSecret': { secret: true, de: 'OpenSky Network Client-Secret' },
  'aisstream.key': { secret: true, de: 'aisstream.io API-Key (optional, globale Schiffspositionen)' },
  'firms.mapKey': { secret: true, de: 'NASA FIRMS MAP_KEY (optional, Feuerarchiv)' },
  'nasa.apiKey': { secret: true, de: 'api.nasa.gov Key (optional)' },
  'openaq.key': { secret: true, de: 'OpenAQ API-Key (optional, Messstationen)' },
  'companieshouse.key': { secret: true, de: 'UK Companies House API-Key (optional)' },
  'epo.key': { secret: true, de: 'EPO Open Patent Services Key (optional)' },
  'epo.secret': { secret: true, de: 'EPO Open Patent Services Secret' },
  'sec.contact': { secret: false, de: 'Kontakt-E-Mail für SEC EDGAR User-Agent (von der SEC gefordert, optional)' },
  'orion.provider': { secret: false, de: 'ORION KI-Anbieter: none | ollama | anthropic' },
  'orion.ollamaUrl': { secret: false, de: 'Ollama-URL (Standard http://127.0.0.1:11434)' },
  'orion.ollamaModel': { secret: false, de: 'Ollama-Modell (z. B. qwen3:8b)' },
  'orion.anthropicKey': { secret: true, de: 'Anthropic API-Key (optional, kostenpflichtig)' },
  'orion.anthropicModel': { secret: false, de: 'Anthropic-Modell' },
};

const DEFAULTS = {
  'orion.provider': 'none',
  'orion.ollamaUrl': 'http://127.0.0.1:11434',
  'orion.ollamaModel': '',
  'orion.anthropicModel': 'claude-sonnet-5-5',
};

/** Source adapters may declare additional optional keys: source.config = [{key, secret, de, default?}] */
export function declareConfig(specs) {
  for (const c of specs ?? []) {
    if (!c?.key || CONFIG_SCHEMA[c.key]) continue;
    CONFIG_SCHEMA[c.key] = { secret: !!c.secret, de: c.de ?? c.key };
    if (c.default !== undefined) DEFAULTS[c.key] = String(c.default);
  }
}

export function loadConfig(dataDir) {
  mkdirSync(dataDir, { recursive: true });
  const file = path.join(dataDir, 'config.json');
  let stored = {};
  if (existsSync(file)) { try { stored = JSON.parse(readFileSync(file, 'utf8')); } catch { stored = {}; } }
  const values = { ...stored };
  return {
    get: (k) => values[k] ?? DEFAULTS[k] ?? '',
    all: () => ({ ...DEFAULTS, ...values }),
    /** values safe to show in the UI: secrets are masked */
    masked() {
      const out = {};
      for (const [k, spec] of Object.entries(CONFIG_SCHEMA)) {
        const own = values[k] ?? '';
        const v = own || DEFAULTS[k] || '';
        out[k] = { value: spec.secret ? (v ? '••••••' + String(v).slice(-3) : '') : v, set: !!own, isDefault: !own && !!DEFAULTS[k], secret: spec.secret, label: spec.de };
      }
      return out;
    },
    set(patch) {
      for (const [k, v] of Object.entries(patch ?? {})) {
        if (!(k in CONFIG_SCHEMA)) continue;
        if (v === null || v === '') delete values[k]; else values[k] = String(v).slice(0, 500);
      }
      const tmp = file + '.tmp';
      writeFileSync(tmp, JSON.stringify(values, null, 2), { mode: 0o600 });
      renameSync(tmp, file);
    },
  };
}
