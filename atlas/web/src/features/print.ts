// Shared helpers for the printable pages that ATLAS opens in an own browser window ("Drucken → Als PDF speichern"):
// the daily briefing (Briefing.tsx) and the country report (countryReport.ts). Plain HTML with escaped text, light
// paper colours, A4 page rules; links only for http(s) addresses.
export const esc = (v: any) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
export const link = (url: string | null | undefined, label: string) => (url && /^https?:\/\//.test(url) ? `<a href="${esc(url)}">${esc(label)}</a>` : esc(label));
export const PRINT_CSS = `
*{box-sizing:border-box} html{font:10pt/1.45 "IBM Plex Sans","Segoe UI",Helvetica,Arial,sans-serif;color:#14181d;background:#fff}
body{max-width:190mm;margin:14mm auto;padding:0 6mm} h1{font-size:19pt;line-height:1.2;margin:0 0 2mm} h2{font-size:12pt;margin:7mm 0 1.5mm;padding-bottom:1mm;border-bottom:1px solid #14181d;break-after:avoid-page}
.k{font:600 7.5pt/1.2 "IBM Plex Sans Condensed","Segoe UI",sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#5b6672} .meta{color:#5b6672;font-size:8.5pt}
p{margin:1mm 0} table{width:100%;border-collapse:collapse;margin:1.5mm 0 2mm;font-size:8.5pt} th{text-align:left;font-weight:600;border-bottom:1px solid #8a94a0;padding:.8mm 1.5mm;color:#39424c}
td{border-bottom:1px solid #dfe3e8;padding:.8mm 1.5mm;vertical-align:top;word-break:break-word} a{color:#0b5f8a;text-decoration:none} .mono{font-family:"IBM Plex Mono",Consolas,monospace;font-size:8pt}
.box{border:1px solid #8a94a0;padding:2.5mm 3mm;margin:4mm 0;font-size:8.5pt;color:#39424c} .err{color:#a3261b} section{break-inside:avoid-page}
.bar{position:sticky;top:0;background:#14181d;color:#fff;padding:2mm 4mm;margin:-14mm -6mm 8mm;display:flex;gap:4mm;align-items:center;font-size:9pt} .bar button{font:inherit;padding:1mm 4mm;cursor:pointer}
@media print{.bar{display:none} body{margin:0 auto} @page{size:A4;margin:15mm 14mm}}
.num{text-align:right;white-space:nowrap} .grid{display:grid;grid-template-columns:1fr 1fr;gap:3mm 5mm} .chart{break-inside:avoid}
.chart h3{font-size:9pt;margin:0;font-weight:600} .chart svg{display:block;width:100%;height:auto} .chart .meta{font-size:7.5pt}
section h3{font-size:10pt;margin:4mm 0 .5mm} th.cat{padding-top:2.5mm;color:#0b5f8a;border-bottom:1px solid #c9d0d7}
.nw{white-space:nowrap} td.w{word-break:normal;overflow-wrap:normal} .num .note{white-space:normal;display:inline-block;text-align:left;min-width:28mm}
`;
/** opens the print window synchronously (pop-up blockers allow it only inside the click) */
export function printWindow(de: boolean): Window {
  const w = window.open('', '_blank');
  if (!w) throw new Error(de ? 'Das Browserfenster für den Druck wurde blockiert. Bitte Pop-ups für diese Seite erlauben.' : 'The browser blocked the print window. Please allow pop-ups for this page.');
  return w;
}
