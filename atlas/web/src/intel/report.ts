// Printable research report of a project. Opens a separate page with a print layout ("Drucken → Als PDF speichern").
// The report contains only stored statements, each with its source and date.
import { getJson } from '../app/api';
import { useStore, tr } from '../app/store';
import { NOTICE, RELS, TYPES, PROPS, VERIF, XREF_LABEL } from './vocab';

const esc = (v: any) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const day = (ms?: number | null) => (ms ? new Date(ms).toISOString().slice(0, 10) : '');
const stamp = (ms: number) => new Date(ms).toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
const link = (url?: string | null, label?: string) => (url && /^https?:\/\//.test(url) ? `<a href="${esc(url)}">${esc(label ?? url)}</a>` : esc(label ?? ''));

const CSS = `
*{box-sizing:border-box} html{font:10.5pt/1.5 "IBM Plex Sans","Segoe UI",Helvetica,Arial,sans-serif;color:#14181d;background:#fff}
body{max-width:190mm;margin:14mm auto;padding:0 6mm} h1{font-size:20pt;line-height:1.2;margin:0 0 2mm} h2{font-size:13pt;margin:9mm 0 2mm;padding-bottom:1mm;border-bottom:1px solid #14181d}
h3{font-size:11pt;margin:6mm 0 1mm} .k{font:600 7.5pt/1.2 "IBM Plex Sans Condensed","Segoe UI",sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#5b6672}
.meta{color:#5b6672;font-size:9pt} table{width:100%;border-collapse:collapse;margin:1mm 0 3mm;font-size:9pt} th{text-align:left;font-weight:600;border-bottom:1px solid #8a94a0;padding:1mm 1.5mm;color:#39424c}
td{border-bottom:1px solid #dfe3e8;padding:1mm 1.5mm;vertical-align:top;word-break:break-word} a{color:#0b5f8a;text-decoration:none} .mono{font-family:"IBM Plex Mono",Consolas,monospace;font-size:8.5pt}
.note{border-left:2px solid #8a94a0;padding:1mm 3mm;margin:2mm 0;white-space:pre-wrap} .box{border:1px solid #8a94a0;padding:3mm;margin:4mm 0;font-size:9pt;color:#39424c}
.ent{break-inside:avoid-page} .tag{display:inline-block;border:1px solid #8a94a0;padding:0 1.5mm;font-size:7.5pt;letter-spacing:.08em;text-transform:uppercase;margin-right:2mm}
.bar{position:sticky;top:0;background:#14181d;color:#fff;padding:2mm 4mm;margin:-14mm -6mm 8mm;display:flex;gap:4mm;align-items:center;font-size:9pt} .bar button{font:inherit;padding:1mm 4mm;cursor:pointer}
@media print{.bar{display:none} body{margin:0 auto} @page{size:A4;margin:16mm 14mm}}
`;

export async function openReport(projectId: string) {
  const de = useStore.getState().lang === 'de', L = (p: [string, string] | undefined, raw: string) => (p ? (de ? p[0] : p[1]) : raw);
  const w = window.open('', '_blank');
  if (!w) throw new Error(tr('Das Browserfenster für den Bericht wurde blockiert. Bitte Pop-ups für diese Seite erlauben.', 'The browser blocked the report window. Please allow pop-ups for this page.'));
  w.document.write(`<p style="font:14px sans-serif;padding:24px">${tr('Bericht wird erstellt …', 'Building report …')}</p>`);
  let r: any;
  try { r = await getJson(`/api/osint/projects/${encodeURIComponent(projectId)}/report`); } catch (e) { w.close(); throw e; }
  const srcName = (id: string) => (id === 'user' ? tr('eigene Anmerkung', 'own note') : r.sources.find((s: any) => s.id === id)?.name ?? id);
  const srcShort = (id: string) => srcName(id).split(/ [–-] | \(/)[0];
  const rel = (type: string, dir: 'out' | 'in') => { const x = RELS[type]; return x ? (dir === 'out' ? (de ? x[0] : x[1]) : (de ? x[2] : x[3])) : type; };
  const used = new Set<string>();

  const entities = r.entities.map((d: any) => {
    const e = d.entity;
    const facts = d.facts.map((f: any) => { used.add(f.source); return `<tr><td>${esc(L(PROPS[f.prop], f.prop))}</td><td>${/^https?:\/\//.test(f.value) ? link(f.value) : esc(f.value)}${f.unit ? ' ' + esc(f.unit) : ''}${f.validFrom || f.validTo ? ` <span class="mono">(${esc(f.validFrom ?? '…')} – ${esc(f.validTo ?? tr('heute', 'today'))})</span>` : ''}</td><td>${link(f.sourceUrl, srcShort(f.source))}</td><td class="mono">${esc(f.statedOn ?? `${tr('abger.', 'retr.')} ${day(f.retrievedAt)}`)}</td></tr>`; }).join('');
    const rels = d.relations.map((x: any) => { used.add(x.source); return `<tr><td>${esc(rel(x.type, x.dir))}</td><td>${esc(x.other.name)}${x.other.country ? ` <span class="mono">${esc(x.other.country)}</span>` : ''}</td><td class="mono">${x.validFrom || x.validTo ? `${esc(x.validFrom ?? '…')} – ${esc(x.validTo ?? tr('heute', 'today'))}` : ''}</td><td>${esc(L(VERIF[x.verification] ? [VERIF[x.verification][0], VERIF[x.verification][1]] : undefined, x.verification))}</td><td>${link(x.sourceUrl, srcShort(x.source))} <span class="mono">${day(x.retrievedAt)}</span></td></tr>`; }).join('');
    return `<section class="ent"><h3>${esc(e.name)}</h3>
      <div class="meta"><span class="tag">${esc(L(TYPES[e.type], e.type))}</span>${e.country ? esc(e.country) + ' · ' : ''}${d.xrefs.map((x: any) => `${esc(XREF_LABEL[x.scheme] ?? x.scheme)} <span class="mono">${esc(x.value)}</span>`).join(' · ')}</div>
      ${e.descr ? `<p>${esc(e.descr)}</p>` : ''}
      ${facts ? `<table><thead><tr><th style="width:24%">${tr('Merkmal', 'Property')}</th><th>${tr('Angabe', 'Value')}</th><th style="width:19%">${tr('Quelle', 'Source')}</th><th style="width:15%">${tr('Stand', 'As of')}</th></tr></thead><tbody>${facts}</tbody></table>` : `<p class="meta">${tr('Keine gespeicherten Angaben.', 'No stored statements.')}</p>`}
      ${rels ? `<table><thead><tr><th style="width:22%">${tr('Beziehung', 'Relation')}</th><th>${tr('Gegenüber', 'Counterpart')}</th><th style="width:17%">${tr('Gültigkeit', 'Validity')}</th><th style="width:11%">${tr('Nachweis', 'Evidence')}</th><th style="width:20%">${tr('Quelle, Abruf', 'Source, retrieved')}</th></tr></thead><tbody>${rels}</tbody></table>` : ''}
    </section>`;
  }).join('');

  const names = new Map<string, string>(r.graph.nodes.map((n: any) => [n.id, n.name]));
  const inProject = new Set<string>(r.entities.map((d: any) => d.entity.id));
  const between = r.graph.edges.filter((e: any) => inProject.has(e.src) && inProject.has(e.dst));
  const notes = r.items.filter((i: any) => i.kind === 'note'), srcs = r.items.filter((i: any) => i.kind === 'source'), docs = r.items.filter((i: any) => i.kind === 'document');
  const html = `<!doctype html><html lang="${de ? 'de' : 'en'}"><head><meta charset="utf-8"><title>${esc(r.project.name)} – ATLAS ${tr('Recherchebericht', 'research report')}</title><style>${CSS}</style></head><body>
    <div class="bar"><span>ATLAS · ${tr('Recherchebericht', 'Research report')}</span><span style="flex:1"></span><button onclick="window.print()">${tr('Drucken / als PDF speichern', 'Print / save as PDF')}</button></div>
    <div class="k">ATLAS · ${tr('Recherchebericht', 'Research report')}</div>
    <h1>${esc(r.project.name)}</h1>
    <div class="meta">${tr('Erstellt', 'Generated')} ${stamp(r.generatedAt)} · ${tr('Projekt angelegt', 'project created')} ${day(r.project.createdAt)} · ${r.entities.length} ${tr('Einträge', 'entries')}</div>
    ${r.project.descr ? `<h2>${tr('Fragestellung', 'Question')}</h2><p style="white-space:pre-wrap">${esc(r.project.descr)}</p>` : ''}
    <div class="box">${esc(de ? NOTICE[0] : NOTICE[1])}</div>
    ${between.length ? `<h2>${tr('Dokumentierte Verbindungen zwischen den Einträgen', 'Documented connections between the entries')}</h2><table><thead><tr><th>${tr('Von', 'From')}</th><th>${tr('Beziehung', 'Relation')}</th><th>${tr('Zu', 'To')}</th><th>${tr('Nachweis', 'Evidence')}</th><th>${tr('Quelle', 'Source')}</th></tr></thead><tbody>${between.map((e: any) => `<tr><td>${esc(names.get(e.src))}</td><td>${esc(rel(e.type, 'out'))}</td><td>${esc(names.get(e.dst))}</td><td>${esc(L(VERIF[e.verification] ? [VERIF[e.verification][0], VERIF[e.verification][1]] : undefined, e.verification))}</td><td>${link(e.sourceUrl, srcShort(e.source))}</td></tr>`).join('')}</tbody></table>` : ''}
    <h2>${tr('Einträge', 'Entries')}</h2>${entities || `<p class="meta">${tr('Das Projekt enthält noch keine Einträge.', 'The project contains no entries yet.')}</p>`}
    ${docs.length ? `<h2>${tr('Dokumente', 'Documents')}</h2><table><thead><tr><th>${tr('Titel', 'Title')}</th><th>${tr('Herkunft', 'Origin')}</th><th style="width:13%">${tr('Umfang', 'Extent')}</th><th style="width:13%">${tr('Aufgenommen', 'Added')}</th></tr></thead><tbody>${docs.map((d: any) => `<tr><td>${esc(d.doc?.title ?? d.title)}</td><td>${d.doc?.url ? link(d.doc.url) : d.doc ? tr('eigene Datei', 'own file') : tr('nicht mehr vorhanden', 'no longer present')}</td><td class="mono">${esc(String(d.doc?.kind ?? '').toUpperCase())}${d.doc?.pages ? ' · ' + d.doc.pages : ''}</td><td class="mono">${day(d.createdAt)}</td></tr>`).join('')}</tbody></table>` : ''}
    ${notes.length ? `<h2>${tr('Notizen und Fundstellen', 'Notes and locations')}</h2>${notes.map((n: any) => `<h3>${esc(n.title)} <span class="meta">${day(n.createdAt)}</span></h3>${n.body ? `<div class="note">${esc(n.body)}</div>` : ''}`).join('')}` : ''}
    ${srcs.length ? `<h2>${tr('Gespeicherte Quellen', 'Saved sources')}</h2><table><tbody>${srcs.map((s: any) => `<tr><td>${esc(s.title)}</td><td>${link(s.ref)}</td><td class="mono" style="width:15%">${day(s.createdAt)}</td></tr>`).join('')}</tbody></table>` : ''}
    <h2>${tr('Verwendete Datenquellen', 'Data sources used')}</h2>
    <table><thead><tr><th>${tr('Quelle', 'Source')}</th><th>${tr('Lizenz / Bedingungen', 'Licence / terms')}</th></tr></thead><tbody>${r.sources.filter((s: any) => used.has(s.id)).map((s: any) => `<tr><td>${link(s.homepage, s.name)}</td><td>${esc(s.license)}</td></tr>`).join('') || `<tr><td colspan="2">–</td></tr>`}</tbody></table>
  </body></html>`;
  w.document.open(); w.document.write(html); w.document.close();
}
