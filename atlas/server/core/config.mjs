// Local user configuration (var/config.json). Holds optional API keys and preferences.
// Nothing here is required: ATLAS works fully without any key. Secrets never leave this machine
// except towards the service they belong to.
import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import path from 'node:path';

// Only keys that some part of ATLAS actually reads are listed: a field in the settings window that changes nothing would
// be a non-functional control. Adapters and connectors add their own keys with `config: [...]` (see declareConfig).
export const CONFIG_SCHEMA = {
  'opensky.clientId': { secret: false, de: 'OpenSky Network – Client-ID (optional: weltweiter Flugverkehr alle 2 statt 15 Minuten)', en: 'OpenSky Network client ID (optional: worldwide air traffic every 2 instead of 15 minutes)', url: 'https://openskynetwork.github.io/opensky-api/rest.html' },
  'opensky.clientSecret': { secret: true, de: 'OpenSky Network – Client-Secret (gehört zur Client-ID)', en: 'OpenSky Network client secret (belongs to the client ID)' },
  // set in the ORION window (gear button), not in the general list
  'orion.provider': { secret: false, group: 'orion', de: 'ORION: none (nur Regeln, Standard) | ollama (lokales Sprachmodell ordnet Fragen zu)' },
  'orion.ollamaUrl': { secret: false, group: 'orion', de: 'Ollama-Adresse auf diesem Rechner (Standard http://127.0.0.1:11434)' },
  'orion.ollamaModel': { secret: false, group: 'orion', de: 'Ollama-Modell (z. B. llama3.2:3b)' },
};

const DEFAULTS = {
  'orion.provider': 'none',
  'orion.ollamaUrl': 'http://127.0.0.1:11434',
  'orion.ollamaModel': '',
};

/** Source adapters may declare additional optional keys: source.config = [{key, secret, de, default?}] */
export function declareConfig(specs) {
  for (const c of specs ?? []) {
    if (!c?.key || CONFIG_SCHEMA[c.key]) continue;
    CONFIG_SCHEMA[c.key] = { secret: !!c.secret, de: c.de ?? c.key, ...(c.en ? { en: c.en } : {}), ...(c.url ? { url: c.url } : {}), ...(c.group ? { group: c.group } : {}) };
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
        out[k] = { value: spec.secret ? (v ? '••••••' + String(v).slice(-3) : '') : v, set: !!own, isDefault: !own && !!DEFAULTS[k], secret: spec.secret, label: spec.de, labelEn: spec.en ?? null, url: spec.url ?? null, group: spec.group ?? null };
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
