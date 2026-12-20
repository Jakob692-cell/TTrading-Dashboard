// IMF PortWatch (IMF + University of Oxford) — AIS-based daily transit calls at 28 maritime chokepoints and
// port calls / trade-volume estimates for 2,071 ports, published as public ArcGIS feature services.
// Licence: the ArcGIS items point to the IMF terms. Read on 20 Dec 2026 (https://www.imf.org/en/about/copyright-and-terms):
// statistical data may be used, copied and redistributed with attribution "Source: International Monetary Fund,
// <database>, <link>"; transformations must be stated; commercial re-use needs permission; bulk download by
// automated technology is prohibited. Whether the data clause covers PortWatch is not stated explicitly, so the
// licence is declared as "not conclusively verified". ATLAS therefore only sends small, cached, targeted queries
// (no harvesting of the 6-million-row port table).
export const source = {
  id: 'portwatch',
  name: 'IMF PortWatch – Meerengen und Häfen',
  homepage: 'https://portwatch.imf.org/',
  license: 'Nutzungsbedingungen des IMF (imf.org/en/about/copyright-and-terms): Daten mit Quellenangabe nutzbar, kommerzielle Weiterverwendung nur mit Genehmigung, kein automatisierter Massenabruf; Anwendbarkeit auf PortWatch nicht abschließend geprüft',
  attribution: 'Source: International Monetary Fund, PortWatch (IMF & University of Oxford), https://portwatch.imf.org',
  categories: ['maritime', 'economy'],
  auth: 'none',
  spatial: '28 Meerengen/Kanäle und 2.071 Häfen weltweit (Punkte)',
  temporal: 'Tageswerte (UTC)',
  update: 'wöchentlich (dienstags), Rückstand etwa 1 Woche',
  history: 'ab 01.01.2019',
  limits: 'ArcGIS-Abfragen: Meerengen-Tabelle ≤ 10.000 Zeilen, Hafen-Tabelle ≤ 1.000 Zeilen je Abfrage; kein Massenabruf',
  reliability: 'mittel bis hoch: Zählungen aus AIS-Signalen; Ladungsmengen sind modellierte Schätzungen (keine amtliche Statistik)',
};

const BASE = 'https://services9.arcgis.com/weJ1QsnbMYJlCHdG/arcgis/rest/services';
const DAY = 86400e3;
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const dayMs = (d) => Date.parse(d + 'T00:00:00Z');
const dateOf = (v) => (typeof v === 'number' ? iso(v) : String(v).slice(0, 10));
const r1 = (v) => (v === null ? null : Math.round(v * 10) / 10);

async function query(ctx, service, params) {
  const url = `${BASE}/${service}/FeatureServer/0/query?` + new URLSearchParams({ f: 'json', returnGeometry: 'false', ...params });
  const j = await ctx.fetchJson(url, { timeoutMs: 60_000 });
  if (j?.error) throw new Error(`PortWatch (ArcGIS): ${j.error.message ?? 'Abfragefehler'}`);
  if (!Array.isArray(j?.features)) throw new Error('PortWatch (ArcGIS): unerwartete Antwort');
  return j;
}

/** paged query; returns attribute rows */
async function queryAll(ctx, service, params, pageSize, maxPages = 8) {
  const rows = [];
  for (let page = 0; page < maxPages; page++) {
    const j = await query(ctx, service, { ...params, resultOffset: String(page * pageSize), resultRecordCount: String(pageSize) });
    for (const f of j.features) rows.push(f.attributes);
    if (!j.exceededTransferLimit || j.features.length === 0) return rows;
  }
  throw new Error('PortWatch (ArcGIS): Ergebnis größer als erwartet (Seitenlimit erreicht)');
}

function yearBefore(d) {
  const [y, m, day] = d.split('-').map(Number);
  const t = new Date(Date.UTC(y - 1, m - 1, day));
  return t.getUTCMonth() === m - 1 ? iso(t.getTime()) : iso(Date.UTC(y - 1, m - 1, 28));   // 29 Feb → 28 Feb
}
const span = (endDate, days) => { const out = []; const e = dayMs(endDate); for (let i = days - 1; i >= 0; i--) out.push(iso(e - i * DAY)); return out; };
/** mean of `field` over the given dates; null unless at least `minDays` daily values exist */
function mean(byDate, dates, field, minDays) {
  let s = 0, n = 0;
  for (const d of dates) { const v = byDate.get(d)?.[field]; if (typeof v === 'number') { s += v; n++; } }
  return n >= minDays ? s / n : null;
}
const pct = (a, b) => (a === null || b === null || !(b > 0) ? null : r1((a / b - 1) * 100));
const devClass = (p) => (p === null ? 'na' : p <= -30 ? '-2' : p <= -10 ? '-1' : p < 10 ? '0' : p < 30 ? '1' : '2');

const CP_FIELDS = 'date,portid,n_total,n_tanker,n_container,n_dry_bulk,n_general_cargo,n_roro,n_cargo,capacity';
const CP_IDS = Array.from({ length: 28 }, (_, i) => `chokepoint${i + 1}`);
const YEARS = { 2: 2, 5: 5, all: null };
const sinceFor = (years) => (YEARS[years] ? iso(Date.now() - YEARS[years] * 365.25 * DAY) : '2019-01-01');
const series = (rows, defs) => defs.map(([key, id, de, en, unit]) => ({ id, title: de, titleEn: en, unit, points: rows.filter((r) => typeof r[key] === 'number').map((r) => [dayMs(dateOf(r.date)), r[key]]) }));

export const datasets = [
  {
    id: 'portwatch.chokepoints',
    title: 'Meerengen und Kanäle: Schiffstransite (letzter Tageswert, 7-Tage-Mittel, Vergleiche)',
    nominal: 'DELAYED',
    ttlMs: 6 * 3600e3,
    staleOkMs: 30 * 24 * 3600e3,
    unit: 'Transite/Tag',
    sourceUrl: 'https://portwatch.imf.org/pages/chokepoints',
    async load(ctx) {
      const [db, recent] = await Promise.all([
        query(ctx, 'PortWatch_chokepoints_database', { where: '1=1', orderByFields: 'ObjectId', outFields: 'portid,portname,lat,lon,vessel_count_total,industry_top1,industry_top2,industry_top3,pageid' }),
        queryAll(ctx, 'Daily_Chokepoints_Data', { where: `date >= DATE '${iso(Date.now() - 125 * DAY)}'`, outFields: CP_FIELDS, orderByFields: 'date,portid' }, 10_000),
      ]);
      if (!recent.length) throw new Error('PortWatch: keine Tagesdaten der letzten 125 Tage');
      const byCp = new Map();
      let latest = '';
      for (const r of recent) {
        const d = dateOf(r.date);
        if (d > latest) latest = d;
        if (!byCp.has(r.portid)) byCp.set(r.portid, new Map());
        byCp.get(r.portid).set(d, r);
      }
      const win = span(latest, 7), base = span(iso(dayMs(latest) - 7 * DAY), 90);
      const prevEnd = yearBefore(latest), prevWin = span(prevEnd, 7);
      const prevRows = await queryAll(ctx, 'Daily_Chokepoints_Data', { where: `date >= DATE '${prevWin[0]}' AND date <= DATE '${prevEnd}'`, outFields: 'date,portid,n_total,capacity', orderByFields: 'date,portid' }, 10_000);
      const prevByCp = new Map();
      for (const r of prevRows) { if (!prevByCp.has(r.portid)) prevByCp.set(r.portid, new Map()); prevByCp.get(r.portid).set(dateOf(r.date), r); }
      const features = [];
      for (const f of db.features) {
        const a = f.attributes, days = byCp.get(a.portid) ?? new Map(), last = days.get(latest) ?? null;
        if (!Number.isFinite(a.lon) || !Number.isFinite(a.lat)) continue;
        const avg7 = mean(days, win, 'n_total', 5), avg90 = mean(days, base, 'n_total', 60);
        const prev7 = mean(prevByCp.get(a.portid) ?? new Map(), prevWin, 'n_total', 5);
        const cap7 = mean(days, win, 'capacity', 5), cap90 = mean(days, base, 'capacity', 60);
        const tanker7 = mean(days, win, 'n_tanker', 5), tanker90 = mean(days, base, 'n_tanker', 60);
        const devPct = pct(avg7, avg90);
        features.push({
          id: a.portid, lon: +a.lon.toFixed(4), lat: +a.lat.toFixed(4), t: dayMs(latest), title: a.portname,
          n: last?.n_total ?? null, nTanker: last?.n_tanker ?? null, nContainer: last?.n_container ?? null, nDryBulk: last?.n_dry_bulk ?? null,
          nGeneralCargo: last?.n_general_cargo ?? null, nRoro: last?.n_roro ?? null, capacity: last?.capacity ?? null,
          avg7: r1(avg7), avg90: r1(avg90), devPct, devClass: avg90 !== null && avg90 < 1 ? 'na' : devClass(devPct),   // no class below 1 ship/day (percentages of tiny counts mislead)
          prev7: r1(prev7), yoyPct: pct(avg7, prev7), yoyClass: prev7 !== null && prev7 < 1 ? 'na' : devClass(pct(avg7, prev7)),
          tanker7: r1(tanker7), tankerDevPct: pct(tanker7, tanker90),
          cap7: cap7 === null ? null : Math.round(cap7), capDevPct: pct(cap7, cap90),
          yearly: a.vessel_count_total ?? null,
          ind1: a.industry_top1 ?? null, ind2: a.industry_top2 ?? null, ind3: a.industry_top3 ?? null,
          url: a.pageid ? `https://portwatch.imf.org/pages/${a.pageid}` : 'https://portwatch.imf.org/pages/chokepoints',
        });
      }
      if (!features.length) throw new Error('PortWatch: Meerengen-Stammdaten leer');
      return {
        data: { features, latest, window7: [win[0], latest], window90: [base[0], base[89]], windowPrevYear: [prevWin[0], prevEnd] },
        dataTime: dayMs(latest), count: features.length,
        note: `Letzter Tageswert ${latest}. Ø7 = Mittel der Tageswerte ${win[0]} bis ${latest}; Normalwert = Mittel der 90 Tage davor (${base[0]} bis ${base[89]}); Vorjahr = Mittel ${prevWin[0]} bis ${prevEnd}. Abweichung in % = (Ø7 / Vergleichswert − 1) × 100, von ATLAS aus den Tagesdaten berechnet (mind. 5 von 7 bzw. 60 von 90 Tageswerten, sonst leer; unter 1 Schiff/Tag im Normalwert keine Farbeinstufung). Transite: AIS-Zählung; Ladungsmenge (t): Modellschätzung des IMF.`,
      };
    },
  },
  {
    id: 'portwatch.chokepoint.series',
    title: 'Meerenge: Tageszeitreihe der Transite und Ladungsmenge',
    nominal: 'DELAYED',
    ttlMs: 6 * 3600e3,
    staleOkMs: 30 * 24 * 3600e3,
    unit: 'Transite/Tag',
    sourceUrl: 'https://portwatch.imf.org/datasets/42132aa4e2fc4d41bdaf9a445f688931/about',
    params: { id: { enum: CP_IDS }, years: { default: '2', enum: Object.keys(YEARS) } },
    async load(ctx, p) {
      const rows = await queryAll(ctx, 'Daily_Chokepoints_Data', { where: `portid='${p.id}' AND date >= DATE '${sinceFor(p.years)}'`, outFields: CP_FIELDS + ',portname', orderByFields: 'date' }, 10_000);
      if (!rows.length) throw new Error(`PortWatch: keine Tagesdaten für ${p.id}`);
      const last = dateOf(rows.at(-1).date);
      return {
        data: {
          id: p.id, title: rows[0].portname, from: dateOf(rows[0].date), to: last,
          series: series(rows, [
            ['n_total', 'n_total', 'Transite gesamt', 'Transit calls, total', 'Schiffe/Tag'],
            ['n_tanker', 'n_tanker', 'Tanker', 'Tankers', 'Schiffe/Tag'],
            ['n_container', 'n_container', 'Containerschiffe', 'Container ships', 'Schiffe/Tag'],
            ['n_dry_bulk', 'n_dry_bulk', 'Massengutfrachter', 'Dry bulk carriers', 'Schiffe/Tag'],
            ['n_general_cargo', 'n_general_cargo', 'Stückgutfrachter', 'General cargo ships', 'Schiffe/Tag'],
            ['n_roro', 'n_roro', 'RoRo-Schiffe', 'Ro-ro ships', 'Schiffe/Tag'],
            ['capacity', 'capacity', 'Geschätzte Ladungsmenge', 'Estimated transit trade volume', 't/Tag'],
          ]),
        },
        dataTime: dayMs(last), count: rows.length,
        note: 'Tageswerte in UTC laut IMF PortWatch; Ladungsmenge ist eine Modellschätzung aus Schiffsabmessungen und Tiefgang.',
      };
    },
  },
  {
    id: 'portwatch.ports',
    title: 'Häfen weltweit (PortWatch-Hafendatenbank)',
    nominal: 'PERIODIC',
    ttlMs: 7 * 24 * 3600e3,
    staleOkMs: 120 * 24 * 3600e3,
    unit: 'Schiffsanläufe/Jahr',
    sourceUrl: 'https://portwatch.imf.org/datasets/acc668d199d1472abaaf2467133d4ca4/about',
    async load(ctx) {
      const [rows, layer] = await Promise.all([
        queryAll(ctx, 'PortWatch_ports_database', {
          where: '1=1', orderByFields: 'ObjectId',
          outFields: 'portid,portname,country,ISO3,lat,lon,vessel_count_total,vessel_count_container,vessel_count_dry_bulk,vessel_count_general_cargo,vessel_count_RoRo,vessel_count_tanker,industry_top1,industry_top2,industry_top3,share_country_maritime_import,share_country_maritime_export,LOCODE',
        }, 1000),
        ctx.fetchJson(`${BASE}/PortWatch_ports_database/FeatureServer/0?f=json`, { timeoutMs: 40_000 }),
      ]);
      const int = (v) => (typeof v === 'number' ? Math.round(v) : null);
      const share = (v) => (typeof v === 'number' ? +v.toFixed(2) : null);   // source values are already percentages (e.g. Singapore 95.12)
      const features = [];
      for (const a of rows) {
        if (!Number.isFinite(a.lon) || !Number.isFinite(a.lat)) continue;
        features.push({
          id: a.portid, lon: +a.lon.toFixed(4), lat: +a.lat.toFixed(4), title: a.portname,
          country: a.country ?? null, iso3: a.ISO3 ?? null, locode: a.LOCODE ?? null,
          vessels: int(a.vessel_count_total), vContainer: int(a.vessel_count_container), vDryBulk: int(a.vessel_count_dry_bulk),
          vGeneralCargo: int(a.vessel_count_general_cargo), vRoRo: int(a.vessel_count_RoRo), vTanker: int(a.vessel_count_tanker),
          ind1: a.industry_top1 ?? null, ind2: a.industry_top2 ?? null, ind3: a.industry_top3 ?? null,
          shareImport: share(a.share_country_maritime_import), shareExport: share(a.share_country_maritime_export),
        });
      }
      if (features.length < 100) throw new Error('PortWatch: Hafendatenbank unvollständig geliefert');
      features.sort((x, y) => (y.vessels ?? 0) - (x.vessels ?? 0));
      return {
        data: { features }, count: features.length,
        dataTime: layer?.editingInfo?.dataLastEditDate ?? layer?.editingInfo?.lastEditDate ?? null,
        note: 'Schiffsanläufe = Jahresmittel laut IMF PortWatch (AIS, Zeitraum laut Quelle 2019–2025); Anteile am Seehandel des Landes in % (Wert der Quelle); Branchen = geschätzte Hauptgütergruppen, keine amtliche Statistik. Stand = letzte Änderung des Datenbestands.',
      };
    },
  },
  {
    id: 'portwatch.port.series',
    title: 'Hafen: Tageszeitreihe der Schiffsanläufe und Import-/Exportmengen',
    nominal: 'DELAYED',
    ttlMs: 12 * 3600e3,
    staleOkMs: 30 * 24 * 3600e3,
    unit: 'Schiffsanläufe/Tag',
    sourceUrl: 'https://portwatch.imf.org/datasets/959214444157458aad969389b3ebe1a0/about',
    params: { id: { pattern: /^port\d{1,5}$/ }, years: { default: '2', enum: Object.keys(YEARS) } },
    async load(ctx, p) {
      const rows = await queryAll(ctx, 'Daily_Ports_Data', {
        where: `portid='${p.id}' AND date >= DATE '${sinceFor(p.years)}'`, orderByFields: 'date',
        outFields: 'date,portname,country,ISO3,portcalls,portcalls_container,portcalls_dry_bulk,portcalls_general_cargo,portcalls_roro,portcalls_tanker,import,export',
      }, 1000);
      if (!rows.length) throw new Error(`PortWatch: keine Tagesdaten für Hafen ${p.id}`);
      const last = dateOf(rows.at(-1).date);
      return {
        data: {
          id: p.id, title: rows[0].portname, country: rows[0].country ?? null, iso3: rows[0].ISO3 ?? null, from: dateOf(rows[0].date), to: last,
          series: series(rows, [
            ['portcalls', 'portcalls', 'Schiffsanläufe gesamt', 'Port calls, total', 'Schiffe/Tag'],
            ['portcalls_container', 'portcalls_container', 'Containerschiffe', 'Container ships', 'Schiffe/Tag'],
            ['portcalls_dry_bulk', 'portcalls_dry_bulk', 'Massengutfrachter', 'Dry bulk carriers', 'Schiffe/Tag'],
            ['portcalls_general_cargo', 'portcalls_general_cargo', 'Stückgutfrachter', 'General cargo ships', 'Schiffe/Tag'],
            ['portcalls_roro', 'portcalls_roro', 'RoRo-Schiffe', 'Ro-ro ships', 'Schiffe/Tag'],
            ['portcalls_tanker', 'portcalls_tanker', 'Tanker', 'Tankers', 'Schiffe/Tag'],
            ['import', 'import', 'Geschätzte Importmenge', 'Estimated import volume', 't/Tag'],
            ['export', 'export', 'Geschätzte Exportmenge', 'Estimated export volume', 't/Tag'],
          ]),
        },
        dataTime: dayMs(last), count: rows.length,
        note: 'Anläufe mit weniger als 5 h Liegezeit ohne Tiefgangsänderung sind laut Quelle ausgeschlossen. Import-/Exportmengen sind Modellschätzungen (Tiefgangsänderung × Tragfähigkeit), keine amtliche Statistik.',
      };
    },
  },
];

const DEV = { '-2': '#ff4d3d', '-1': '#ffb020', 0: '#c9d1d9', 1: '#39c5cf', 2: '#4c8dff', na: '#6e7681' };

export const layers = [
  {
    id: 'portwatch-meerengen',
    cat: 'maritime',
    title: { de: 'Meerengen und Kanäle: Schiffsverkehr', en: 'Chokepoints: ship transits' },
    desc: {
      de: '28 Meerengen und Kanäle (Suez, Panama, Hormus, Malakka …) mit täglichen Schiffstransiten laut IMF PortWatch. Punktgröße: Mittel der letzten 7 Tage; Farbe: Abweichung dieses Mittels vom Mittel der 90 Tage davor. Zusätzlich Vorjahresvergleich, Tankeranteil und geschätzte Ladungsmenge. Methode: Zählung aus AIS-Signalen; Ladungsmengen sind Modellschätzungen. Einschränkungen: Daten erscheinen wöchentlich mit etwa einer Woche Rückstand; Vergleichswerte berechnet ATLAS aus den Tagesdaten. Quelle: International Monetary Fund, PortWatch.',
      en: '28 straits and canals (Suez, Panama, Hormuz, Malacca …) with daily transit calls from IMF PortWatch. Point size: mean of the last 7 days; colour: deviation of that mean from the mean of the 90 days before. Also year-on-year comparison, tankers and estimated trade volume. Method: counts from AIS signals; volumes are model estimates. Limitations: published weekly with about one week of lag; comparison values are computed by ATLAS from the daily data. Source: International Monetary Fund, PortWatch.',
    },
    kind: 'points',
    dataset: 'portwatch.chokepoints',
    style: {
      shape: 'diamond', size: { field: 'avg7', stops: [[0, 6], [30, 9], [100, 14], [300, 22]] },
      color: { field: 'devClass', map: DEV, default: DEV.na }, label: { field: 'title' },
    },
    legend: { type: 'classes', title: { de: 'Ø 7 Tage gegenüber Ø 90 Tage davor', en: '7-day mean vs. preceding 90-day mean' }, items: [
      { color: DEV['-2'], de: '−30 % oder weniger', en: '−30 % or less' }, { color: DEV['-1'], de: '−30 % bis −10 %', en: '−30 % to −10 %' },
      { color: DEV[0], de: 'normal (±10 %)', en: 'normal (±10 %)' }, { color: DEV[1], de: '+10 % bis +30 %', en: '+10 % to +30 %' },
      { color: DEV[2], de: '+30 % oder mehr', en: '+30 % or more' }, { color: DEV.na, de: 'keine Einstufung (unter 1 Schiff/Tag oder Daten fehlen)', en: 'not classified (under 1 ship/day or data missing)' },
    ] },
    fields: [
      { key: 'n', de: 'Transite am letzten Tag', en: 'Transits on latest day', unit: 'Schiffe', fmt: 'int' },
      { key: 'avg7', de: 'Mittel der letzten 7 Tage', en: 'Mean of last 7 days', unit: 'Schiffe/Tag', fmt: '0.0' },
      { key: 'avg90', de: 'Normalwert (Mittel der 90 Tage davor)', en: 'Normal (mean of preceding 90 days)', unit: 'Schiffe/Tag', fmt: '0.0' },
      { key: 'devPct', de: 'Abweichung vom Normalwert', en: 'Deviation from normal', unit: '%', fmt: '0.0' },
      { key: 'prev7', de: 'Gleicher Zeitraum im Vorjahr', en: 'Same period last year', unit: 'Schiffe/Tag', fmt: '0.0' },
      { key: 'yoyPct', de: 'Veränderung zum Vorjahr', en: 'Change year on year', unit: '%', fmt: '0.0' },
      { key: 'nTanker', de: 'Tanker (letzter Tag)', en: 'Tankers (latest day)', unit: 'Schiffe', fmt: 'int' },
      { key: 'tankerDevPct', de: 'Tanker: Abweichung vom Normalwert', en: 'Tankers: deviation from normal', unit: '%', fmt: '0.0' },
      { key: 'nContainer', de: 'Containerschiffe (letzter Tag)', en: 'Container ships (latest day)', unit: 'Schiffe', fmt: 'int' },
      { key: 'nDryBulk', de: 'Massengutfrachter (letzter Tag)', en: 'Dry bulk carriers (latest day)', unit: 'Schiffe', fmt: 'int' },
      { key: 'nGeneralCargo', de: 'Stückgutfrachter (letzter Tag)', en: 'General cargo ships (latest day)', unit: 'Schiffe', fmt: 'int' },
      { key: 'nRoro', de: 'RoRo-Schiffe (letzter Tag)', en: 'Ro-ro ships (latest day)', unit: 'Schiffe', fmt: 'int' },
      { key: 'capacity', de: 'Geschätzte Ladungsmenge (letzter Tag)', en: 'Estimated trade volume (latest day)', unit: 't', fmt: 'si' },
      { key: 'cap7', de: 'Geschätzte Ladungsmenge (Mittel 7 Tage)', en: 'Estimated trade volume (7-day mean)', unit: 't/Tag', fmt: 'si' },
      { key: 'capDevPct', de: 'Ladungsmenge: Abweichung vom Normalwert', en: 'Trade volume: deviation from normal', unit: '%', fmt: '0.0' },
      { key: 'yearly', de: 'Schiffe pro Jahr (Mittel 2019–2024 laut Quelle)', en: 'Ships per year (2019–2024 mean, per source)', unit: 'Schiffe/Jahr', fmt: 'int' },
      { key: 'ind1', de: 'Wichtigste Gütergruppe (Schätzung)', en: 'Top industry (estimate)', fmt: 'text' },
      { key: 'ind2', de: 'Zweitwichtigste Gütergruppe', en: 'Second industry', fmt: 'text' },
      { key: 't', de: 'Letzter Datentag', en: 'Latest data day', fmt: 'date' },
    ],
    titleField: 'title', linkField: 'url', timeField: 't',
    defaultOn: false,
  },
  {
    id: 'portwatch-haefen',
    cat: 'maritime',
    title: { de: 'Seehäfen weltweit (Schiffsanläufe)', en: 'Seaports worldwide (port calls)' },
    desc: {
      de: '2.071 Häfen der IMF-PortWatch-Datenbank. Punktgröße: mittlere jährliche Zahl der Schiffsanläufe (Fracht- und Tankschiffe, aus AIS-Daten). Dazu UN/LOCODE, Schiffskategorien, geschätzte Hauptgütergruppen und Anteil am Seehandel des Landes. Einschränkungen: Jahresmittel laut Quelle, keine Tageswerte in dieser Ebene; Gütergruppen und Handelsanteile sind Schätzungen des IMF, keine amtliche Statistik. Quelle: International Monetary Fund, PortWatch.',
      en: '2,071 ports of the IMF PortWatch database. Point size: mean yearly number of port calls (cargo ships and tankers, from AIS data). Also UN/LOCODE, ship categories, estimated top industries and share of the country\'s maritime trade. Limitations: yearly means as published, no daily values in this layer; industries and trade shares are IMF estimates, not official statistics. Source: International Monetary Fund, PortWatch.',
    },
    kind: 'points',
    dataset: 'portwatch.ports',
    options: [
      { key: 'minVessels', de: 'Mindestzahl Anläufe/Jahr', en: 'Min. port calls/year', type: 'range', min: 0, max: 10000, step: 250, default: 0, filter: { field: 'vessels', op: '>=' } },
    ],
    style: { shape: 'circle', color: '#39c5cf', opacity: 0.85, size: { field: 'vessels', stops: [[0, 2], [1000, 4], [5000, 7], [20000, 12]] } },
    legend: { type: 'sizes', title: { de: 'Schiffsanläufe pro Jahr', en: 'Port calls per year' }, unit: 'Schiffe/Jahr', items: [{ size: 2, de: 'unter 100', en: 'under 100' }, { size: 4, de: '1.000', en: '1,000' }, { size: 7, de: '5.000', en: '5,000' }, { size: 12, de: '20.000 und mehr', en: '20,000 or more' }] },
    fields: [
      { key: 'country', de: 'Land', en: 'Country', fmt: 'text' },
      { key: 'iso3', de: 'Ländercode (ISO 3166-1 alpha-3)', en: 'Country code (ISO 3166-1 alpha-3)', fmt: 'text' },
      { key: 'locode', de: 'UN/LOCODE', en: 'UN/LOCODE', fmt: 'text' },
      { key: 'vessels', de: 'Schiffsanläufe (Jahresmittel)', en: 'Port calls (yearly mean)', unit: 'Schiffe/Jahr', fmt: 'int' },
      { key: 'vContainer', de: 'davon Containerschiffe', en: 'of which container ships', unit: 'Schiffe/Jahr', fmt: 'int' },
      { key: 'vDryBulk', de: 'davon Massengutfrachter', en: 'of which dry bulk carriers', unit: 'Schiffe/Jahr', fmt: 'int' },
      { key: 'vGeneralCargo', de: 'davon Stückgutfrachter', en: 'of which general cargo ships', unit: 'Schiffe/Jahr', fmt: 'int' },
      { key: 'vRoRo', de: 'davon RoRo-Schiffe', en: 'of which ro-ro ships', unit: 'Schiffe/Jahr', fmt: 'int' },
      { key: 'vTanker', de: 'davon Tanker', en: 'of which tankers', unit: 'Schiffe/Jahr', fmt: 'int' },
      { key: 'ind1', de: 'Wichtigste Gütergruppe (Schätzung)', en: 'Top industry (estimate)', fmt: 'text' },
      { key: 'ind2', de: 'Zweitwichtigste Gütergruppe', en: 'Second industry', fmt: 'text' },
      { key: 'ind3', de: 'Drittwichtigste Gütergruppe', en: 'Third industry', fmt: 'text' },
      { key: 'shareImport', de: 'Anteil an den Seeimporten des Landes', en: 'Share of the country\'s maritime imports', unit: '%', fmt: '0.00' },
      { key: 'shareExport', de: 'Anteil an den Seeexporten des Landes', en: 'Share of the country\'s maritime exports', unit: '%', fmt: '0.00' },
      { key: 'id', de: 'PortWatch-Kennung (für Zeitreihe)', en: 'PortWatch id (for time series)', fmt: 'text' },
    ],
    titleField: 'title',
    defaultOn: false,
  },
];

// Second view of the same dataset: colour by change against the same seven calendar days of the previous year
// (a disruption lasting longer than 90 days no longer shows against the 90-day mean, but still shows year on year).
{
  const base = layers.find((l) => l.id === 'portwatch-meerengen');
  layers.splice(layers.indexOf(base) + 1, 0, {
    ...base,
    id: 'portwatch-meerengen-vorjahr',
    title: { de: 'Meerengen und Kanäle: Veränderung zum Vorjahr', en: 'Chokepoints: change year on year' },
    desc: {
      de: '28 Meerengen und Kanäle mit täglichen Schiffstransiten laut IMF PortWatch. Punktgröße: Mittel der letzten 7 Tage; Farbe: Veränderung dieses Mittels gegenüber denselben 7 Kalendertagen des Vorjahres. Zeigt auch länger anhaltende Störungen, die im Vergleich mit den letzten 90 Tagen nicht mehr auffallen. Methode: Zählung aus AIS-Signalen. Einschränkungen: Daten erscheinen wöchentlich mit etwa einer Woche Rückstand; Vergleichswerte berechnet ATLAS aus den Tagesdaten; saisonale Unterschiede einzelner Wochen sind möglich. Quelle: International Monetary Fund, PortWatch.',
      en: '28 straits and canals with daily transit calls from IMF PortWatch. Point size: mean of the last 7 days; colour: change of that mean against the same 7 calendar days of the previous year. Also reveals long-lasting disruptions that no longer stand out against the last 90 days. Method: counts from AIS signals. Limitations: published weekly with about one week of lag; comparison values are computed by ATLAS from the daily data; single weeks may differ seasonally. Source: International Monetary Fund, PortWatch.',
    },
    style: { ...base.style, color: { field: 'yoyClass', map: DEV, default: DEV.na } },
    legend: {
      ...base.legend, title: { de: 'Ø 7 Tage gegenüber Vorjahreszeitraum', en: '7-day mean vs. same period last year' },
      items: [...base.legend.items.slice(0, -1), { color: DEV.na, de: 'keine Einstufung (Vorjahr unter 1 Schiff/Tag oder Daten fehlen)', en: 'not classified (last year under 1 ship/day or data missing)' }],
    },
  });
}
