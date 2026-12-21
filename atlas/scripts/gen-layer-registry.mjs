// Generates LAYER_REGISTRY.md and DATA_SOURCES.md from the registries of the running ATLAS server,
// so both documents show the *measured* state (last successful fetch, status) and never drift from the code.
//   node scripts/gen-layer-registry.mjs [--url http://localhost:8484]
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const base = (args[args.indexOf('--url') + 1] && args.includes('--url') ? args[args.indexOf('--url') + 1] : 'http://localhost:8484').replace(/\/$/, '');
const get = async (p) => { const r = await fetch(base + p, { signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error(`${p} → HTTP ${r.status}`); return r.json(); };

let layers, sources, osint;
try { [layers, sources, osint] = await Promise.all([get('/api/layers'), get('/api/sources'), get('/api/osint/connectors').catch(() => ({ connectors: [] }))]); }
catch (e) { console.error(`ATLAS-Server unter ${base} nicht erreichbar (${e.message}). Bitte zuerst starten: node server/index.mjs`); process.exit(1); }

const STATUS = { LIVE: 'LIVE', DELAYED: 'VERZÖGERT', PERIODIC: 'PERIODISCH AKTUALISIERT', HISTORICAL: 'HISTORISCH', ESTIMATED: 'GESCHÄTZT', FORECAST: 'PROGNOSE', OFFLINE: 'OFFLINE', UNAVAILABLE: 'NICHT VERFÜGBAR', UNTESTED: 'noch nicht abgerufen', COMPUTED: 'BERECHNET' };
const INTEG = { VERIFIED: 'eingebunden, zuletzt erfolgreich abgerufen', PARTIAL: 'eingebunden, einzelne Datensätze derzeit gestört', FAILING: 'eingebunden, derzeit nicht erreichbar', INTEGRATED_UNTESTED: 'eingebunden, in dieser Sitzung noch nicht abgerufen' };
const ACCESS = { planned: 'geprüft, noch nicht eingebunden', registration: 'Registrierung/Schlüssel nötig (optional)', 'link-only': 'nur Quellenverweis (automatisierte Nutzung nicht zulässig)', licence: 'Lizenz erlaubt die Nutzung nicht', paid: 'kostenpflichtig – nicht verwendet', blocked: 'beim Test technisch nicht nutzbar', covered: 'nicht nötig – dieselben Daten kommen aus einer eingebundenen Quelle', terms: 'Nutzungsbedingungen ungeklärt – nicht eingebunden' };
const when = (t) => (t ? new Date(t).toISOString().replace('T', ' ').slice(0, 16) + ' UTC' : '–');
const esc = (s) => String(s ?? '–').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const now = when(Date.now());
const catName = (c) => c?.title?.de ?? c?.de ?? c?.name?.de ?? c?.id ?? '–';
const cats = Object.fromEntries(layers.categories.map((c) => [c.id, c]));
const srcName = (id) => layers.sources?.[id]?.name ?? sources.sources.find((s) => s.id === id)?.name ?? id;

// ---- LAYER_REGISTRY.md --------------------------------------------------------------------------------
let L = `# LAYER_REGISTRY — Datenebenen\n\n> Automatisch erzeugt am ${now} aus dem laufenden ATLAS-Server (\`node scripts/gen-layer-registry.mjs\`).\n> Nicht von Hand bearbeiten – Ebenen werden in \`server/sources/*.mjs\` (\`export const layers\`) deklariert.\n\n`;
L += `**${layers.layers.length} Ebenen** aus ${new Set(layers.layers.map((l) => l.source)).size} Quellen (zusätzlich berechnete Ebenen im Client, z. B. Tag-Nacht-Grenze).\n\n`;
L += `Statusangaben: LIVE · VERZÖGERT · PERIODISCH AKTUALISIERT · HISTORISCH · GESCHÄTZT · PROGNOSE · OFFLINE · NICHT VERFÜGBAR. „Zuletzt erfolgreich" ist der tatsächlich letzte gelungene Abruf des Datensatzes auf dem Rechner, auf dem dieses Dokument erzeugt wurde.\n\n`;
const byCat = new Map();
for (const l of layers.layers) { if (!byCat.has(l.cat)) byCat.set(l.cat, []); byCat.get(l.cat).push(l); }
L += `| Kategorie | Ebenen |\n|---|---:|\n`;
for (const c of layers.categories) if (byCat.has(c.id)) L += `| ${c.letter ? c.letter + ' · ' : ''}${esc(catName(c))} | ${byCat.get(c.id).length} |\n`;
L += '\n';
for (const c of layers.categories) {
  const list = byCat.get(c.id); if (!list) continue;
  L += `## ${c.letter ? c.letter + ' · ' : ''}${catName(c)}\n\n| Ebene | Darstellung | Quelle | Nomineller Status | Aktueller Status | Zuletzt erfolgreich |\n|---|---|---|---|---|---|\n`;
  for (const l of list) L += `| ${esc(l.title?.de)}<br>\`${l.id}\` | ${l.kind}${l.custom ? ':' + l.custom : ''} | ${esc(srcName(l.source))} | ${STATUS[l.nominal] ?? esc(l.nominal)} | ${STATUS[l.datasetStatus] ?? esc(l.datasetStatus)} | ${when(l.lastOk)} |\n`;
  L += '\n';
}
writeFileSync(path.join(ROOT, 'LAYER_REGISTRY.md'), L);

// ---- DATA_SOURCES.md ----------------------------------------------------------------------------------
let D = `# DATA_SOURCES — DATA_SOURCE_REGISTRY\n\n> Automatisch erzeugt am ${now} aus dem laufenden ATLAS-Server (\`node scripts/gen-layer-registry.mjs\`).\n> Teil 1 stammt aus den Quellenadaptern (\`server/sources/*.mjs\`), Teil 2 aus den Recherche-Konnektoren (\`server/osint/connectors/*.mjs\`), Teil 3 aus \`server/core/registry.mjs\`.\n\n`;
D += `Dieselben Angaben stehen in der Anwendung unter **Datenquellen** – dort mit dem jeweils aktuellen Stand.\n\n`;
D += `## Teil 1 — Eingebundene Quellen (${sources.sources.length})\n\n`;
for (const s of [...sources.sources].sort((a, b) => a.name.localeCompare(b.name, 'de'))) {
  D += `### ${s.name}\n\n`;
  D += `| | |\n|---|---|\n`;
  D += `| Kennung | \`${s.id}\` |\n| URL | ${s.homepage ?? '–'} |\n| Lizenz / Nutzungsbedingungen | ${esc(s.license)} |\n| Kategorien | ${(s.categories ?? []).map((c) => (cats[c] ? catName(cats[c]) : c)).join(', ') || '–'} |\n`;
  D += `| Räumliche Auflösung | ${esc(s.spatial)} |\n| Zeitliche Auflösung | ${esc(s.temporal)} |\n| Aktualisierungsfrequenz | ${esc(s.update)} |\n| Historische Verfügbarkeit | ${esc(s.history)} |\n`;
  D += `| API-Beschränkungen | ${esc(s.limits)} |\n| Authentifizierung | ${s.auth === 'none' || !s.auth ? 'keine' : esc(s.auth)} |\n| Zuverlässigkeit | ${esc(s.reliability)} |\n`;
  D += `| Letzter erfolgreicher Abruf | ${when(s.lastSuccess)} |\n| Integrationsstatus | ${INTEG[s.integration] ?? s.integration} |\n\n`;
  if (s.datasets?.length) {
    D += `| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |\n|---|---|---|---|\n`;
    for (const d of s.datasets) D += `| ${esc(d.title)}<br>\`${d.id}\` | ${STATUS[d.status] ?? d.status} | ${when(d.lastOk)} | ${d.lastError && (d.lastFail ?? 0) > (d.lastOk ?? 0) ? esc(String(d.lastError).slice(0, 140)) : '–'} |\n`;
    D += '\n';
  }
}
// ---- research connectors (server/osint/connectors) ---------------------------------------------------------------
const kon = [...(osint.connectors ?? [])].sort((a, b) => a.name.localeCompare(b.name, 'de'));
const KACCESS = { api: 'eingebunden (Abruf über die dokumentierte Schnittstelle)', 'link-only': 'nur Quellenverweis (ATLAS ruft nichts ab)' };
D += `## Teil 2 — Recherche-Konnektoren (${kon.length})\n\n`;
D += `Quellen des Recherche-Moduls (Unternehmen, Organisationen, Funktionsträger, Aufträge, Publikationen) aus \`server/osint/connectors/\`. Sie liefern nur auf Anfrage (Suche, Öffnen eines Eintrags), nicht laufend; jede Angabe trägt Quelle und Abrufzeit. Personenbezug nur in öffentlicher beruflicher oder institutioneller Funktion.\n\n`;
D += `| Konnektor | Kennung | Zugang | Lizenz / Nutzungsbedingungen | Entitätstypen | Kennungsschemata | Personenbezug |\n|---|---|---|---|---|---|---|\n`;
for (const k of kon) D += `| ${k.homepage ? `[${esc(k.name)}](${k.homepage})` : esc(k.name)} | \`${k.id}\` | ${KACCESS[k.access] ?? esc(k.access)}${k.ready === false ? ` – ${esc(k.note ?? 'nicht bereit')}` : ''} | ${esc(k.license)} | ${(k.types ?? []).join(', ') || '–'} | ${(k.schemes ?? []).map((x) => `\`${x}\``).join(', ') || '–'} | ${k.personal ? 'ja (öffentliche Funktion)' : 'nein'} |\n`;
D += '\n';
D += `## Teil 3 — Geprüfte, nicht (oder noch nicht) eingebundene Quellen (${sources.candidates.length})\n\n`;
D += `Keine dieser Quellen liefert derzeit Daten in ATLAS. Die Spalte „Zugang" nennt den Grund.\n\n| Quelle | Kategorien | Zugang | Anmerkung |\n|---|---|---|---|\n`;
for (const c of sources.candidates) D += `| [${esc(c.name)}](${c.url}) | ${(c.categories ?? []).map((x) => (cats[x] ? catName(cats[x]) : x)).join(', ')} | ${ACCESS[c.access] ?? c.access} | ${esc(c.note)} |\n`;
D += '\n';
writeFileSync(path.join(ROOT, 'DATA_SOURCES.md'), D);
console.log(`LAYER_REGISTRY.md: ${layers.layers.length} Ebenen · DATA_SOURCES.md: ${sources.sources.length} eingebundene Quellen, ${kon.length} Recherche-Konnektoren, ${sources.candidates.length} geprüfte Quellen`);
