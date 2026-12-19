// Source adapters are discovered automatically: every *.mjs file in this directory (except this one and
// files starting with "_") that exports `source` and `datasets` is registered. Order = alphabetical.
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const files = readdirSync(dir).filter((f) => f.endsWith('.mjs') && f !== 'index.mjs' && !f.startsWith('_')).sort();

export const SOURCE_MODULES = [];
export const SOURCE_LOAD_ERRORS = [];
for (const f of files) {
  try {
    const mod = await import(pathToFileURL(path.join(dir, f)).href);
    if (mod.source?.id && Array.isArray(mod.datasets)) SOURCE_MODULES.push(mod);
    else if (mod.sources) for (const m of mod.sources) SOURCE_MODULES.push(m); // one file may bundle several sources
  } catch (e) {
    SOURCE_LOAD_ERRORS.push({ file: f, error: String(e?.stack ?? e) });
  }
}
