// OurAirports — open, community-maintained airport database (public domain), published nightly as CSV.
import { parseCsv } from '../lib/parse.mjs';

export const source = {
  id: 'ourairports',
  name: 'OurAirports – offene Flughafendatenbank',
  homepage: 'https://ourairports.com/data/',
  license: 'Public Domain (laut ourairports.com/data: „released to the Public Domain, no guarantee of accuracy“)',
  attribution: 'Flughafendaten: OurAirports (ourairports.com), Public Domain',
  categories: ['aviation', 'base'],
  auth: 'none',
  spatial: 'Punkte (Flughafenbezugspunkt), weltweit',
  temporal: 'Stammdaten',
  update: 'täglich neu veröffentlicht (nächtlicher Export)',
  history: 'nur aktueller Stand',
  limits: 'statische Dateien auf GitHub Pages (airports.csv ≈ 13 MB); ATLAS lädt höchstens wöchentlich',
  reliability: 'mittel bis hoch: von Freiwilligen gepflegt, ohne Gewähr; nicht für Navigation geeignet',
};

const BASE = 'https://davidmegginson.github.io/ourairports-data';
const FT = 0.3048;

// ISO 3166-1 alpha-2 → alpha-3 (official code list; XK/XKX = Kosovo, user-assigned, as used by OurAirports and ATLAS).
export const ISO2_TO_ISO3 = Object.fromEntries((
  'AD:AND,AE:ARE,AF:AFG,AG:ATG,AI:AIA,AL:ALB,AM:ARM,AO:AGO,AQ:ATA,AR:ARG,AS:ASM,AT:AUT,AU:AUS,AW:ABW,AX:ALA,AZ:AZE,' +
  'BA:BIH,BB:BRB,BD:BGD,BE:BEL,BF:BFA,BG:BGR,BH:BHR,BI:BDI,BJ:BEN,BL:BLM,BM:BMU,BN:BRN,BO:BOL,BQ:BES,BR:BRA,BS:BHS,BT:BTN,BV:BVT,BW:BWA,BY:BLR,BZ:BLZ,' +
  'CA:CAN,CC:CCK,CD:COD,CF:CAF,CG:COG,CH:CHE,CI:CIV,CK:COK,CL:CHL,CM:CMR,CN:CHN,CO:COL,CR:CRI,CU:CUB,CV:CPV,CW:CUW,CX:CXR,CY:CYP,CZ:CZE,' +
  'DE:DEU,DJ:DJI,DK:DNK,DM:DMA,DO:DOM,DZ:DZA,EC:ECU,EE:EST,EG:EGY,EH:ESH,ER:ERI,ES:ESP,ET:ETH,FI:FIN,FJ:FJI,FK:FLK,FM:FSM,FO:FRO,FR:FRA,' +
  'GA:GAB,GB:GBR,GD:GRD,GE:GEO,GF:GUF,GG:GGY,GH:GHA,GI:GIB,GL:GRL,GM:GMB,GN:GIN,GP:GLP,GQ:GNQ,GR:GRC,GS:SGS,GT:GTM,GU:GUM,GW:GNB,GY:GUY,' +
  'HK:HKG,HM:HMD,HN:HND,HR:HRV,HT:HTI,HU:HUN,ID:IDN,IE:IRL,IL:ISR,IM:IMN,IN:IND,IO:IOT,IQ:IRQ,IR:IRN,IS:ISL,IT:ITA,JE:JEY,JM:JAM,JO:JOR,JP:JPN,' +
  'KE:KEN,KG:KGZ,KH:KHM,KI:KIR,KM:COM,KN:KNA,KP:PRK,KR:KOR,KW:KWT,KY:CYM,KZ:KAZ,LA:LAO,LB:LBN,LC:LCA,LI:LIE,LK:LKA,LR:LBR,LS:LSO,LT:LTU,LU:LUX,LV:LVA,LY:LBY,' +
  'MA:MAR,MC:MCO,MD:MDA,ME:MNE,MF:MAF,MG:MDG,MH:MHL,MK:MKD,ML:MLI,MM:MMR,MN:MNG,MO:MAC,MP:MNP,MQ:MTQ,MR:MRT,MS:MSR,MT:MLT,MU:MUS,MV:MDV,MW:MWI,MX:MEX,MY:MYS,MZ:MOZ,' +
  'NA:NAM,NC:NCL,NE:NER,NF:NFK,NG:NGA,NI:NIC,NL:NLD,NO:NOR,NP:NPL,NR:NRU,NU:NIU,NZ:NZL,OM:OMN,' +
  'PA:PAN,PE:PER,PF:PYF,PG:PNG,PH:PHL,PK:PAK,PL:POL,PM:SPM,PN:PCN,PR:PRI,PS:PSE,PT:PRT,PW:PLW,PY:PRY,QA:QAT,RE:REU,RO:ROU,RS:SRB,RU:RUS,RW:RWA,' +
  'SA:SAU,SB:SLB,SC:SYC,SD:SDN,SE:SWE,SG:SGP,SH:SHN,SI:SVN,SJ:SJM,SK:SVK,SL:SLE,SM:SMR,SN:SEN,SO:SOM,SR:SUR,SS:SSD,ST:STP,SV:SLV,SX:SXM,SY:SYR,SZ:SWZ,' +
  'TC:TCA,TD:TCD,TF:ATF,TG:TGO,TH:THA,TJ:TJK,TK:TKL,TL:TLS,TM:TKM,TN:TUN,TO:TON,TR:TUR,TT:TTO,TV:TUV,TW:TWN,TZ:TZA,UA:UKR,UG:UGA,UM:UMI,US:USA,UY:URY,UZ:UZB,' +
  'VA:VAT,VC:VCT,VE:VEN,VG:VGB,VI:VIR,VN:VNM,VU:VUT,WF:WLF,WS:WSM,XK:XKX,YE:YEM,YT:MYT,ZA:ZAF,ZM:ZMB,ZW:ZWE'
).split(',').map((s) => s.split(':')));

const SIZE = {
  large: (a) => a.type === 'large_airport',
  medium: (a) => a.type === 'medium_airport',
  'all-scheduled': (a) => a.scheduled_service === 'yes' && a.type !== 'closed',
};

/** longest open runway per airport ident: { len (m), surface, n } */
function runwayIndex(text) {
  const idx = new Map();
  for (const r of parseCsv(text)) {
    if (r.closed === '1') continue;
    const len = +r.length_ft;
    let e = idx.get(r.airport_ident);
    if (!e) { e = { len: 0, surface: null, n: 0 }; idx.set(r.airport_ident, e); }
    e.n++;
    if (Number.isFinite(len) && len > e.len) { e.len = len; e.surface = r.surface || null; }
  }
  return idx;
}

export const datasets = [{
  id: 'ourairports.airports',
  title: 'Flughäfen (OurAirports)',
  nominal: 'PERIODIC',
  ttlMs: 7 * 24 * 3600e3,
  staleOkMs: 120 * 24 * 3600e3,
  softWaitMs: 1500,
  unit: null,
  sourceUrl: `${BASE}/airports.csv`,
  params: { size: { default: 'large', enum: Object.keys(SIZE) } },
  async load(ctx, p) {
    const [air, countriesTxt, runwaysTxt] = await Promise.all([
      ctx.fetchUp(`${BASE}/airports.csv`, { as: 'text', timeoutMs: 120_000 }),
      ctx.fetchText(`${BASE}/countries.csv`, { timeoutMs: 60_000 }),
      ctx.fetchText(`${BASE}/runways.csv`, { timeoutMs: 120_000 }),
    ]);
    const rows = parseCsv(air.data);
    if (rows.length < 10_000 || rows[0].ident === undefined || rows[0].latitude_deg === undefined) throw new Error('OurAirports: unerwarteter Aufbau von airports.csv');
    const countryName = new Map(parseCsv(countriesTxt).map((c) => [c.code, c.name]));
    const rw = runwayIndex(runwaysTxt);
    const keep = SIZE[p.size];
    const features = [];
    for (const a of rows) {
      if (!keep(a)) continue;
      const lat = +a.latitude_deg, lon = +a.longitude_deg;
      if (a.latitude_deg === '' || a.longitude_deg === '' || !Number.isFinite(lat) || !Number.isFinite(lon)) continue;
      const r = rw.get(a.ident);
      features.push({
        id: a.ident,
        lon: +lon.toFixed(4), lat: +lat.toFixed(4),
        title: a.name,
        iata: a.iata_code || null,
        icao: a.icao_code || null,
        city: a.municipality || null,
        country: countryName.get(a.iso_country) ?? null,
        iso2: a.iso_country || null,
        iso3: ISO2_TO_ISO3[a.iso_country] ?? null,
        region: a.iso_region || null,
        elev: a.elevation_ft === '' || !Number.isFinite(+a.elevation_ft) ? null : Math.round(+a.elevation_ft * FT),
        type: a.type,
        scheduled: a.scheduled_service === 'yes',
        runways: r ? r.n : null,
        rwyLen: r && r.len > 0 ? Math.round(r.len * FT) : null,
        rwySurface: r?.surface ?? null,
        wiki: a.wikipedia_link || null,
        url: `https://ourairports.com/airports/${encodeURIComponent(a.ident)}/`,
      });
    }
    if (!features.length) throw new Error('OurAirports: keine Flughäfen für diese Auswahl gefunden');
    features.sort((x, y) => (y.rwyLen ?? 0) - (x.rwyLen ?? 0));
    const lm = Date.parse(air.headers.get('last-modified') ?? '');
    return {
      data: { features }, count: features.length,
      dataTime: Number.isFinite(lm) ? lm : null,
      note: 'Stand = Veröffentlichungszeit der Datei airports.csv (Last-Modified). Höhe aus Fuß umgerechnet; Bahnlänge = längste nicht geschlossene Bahn laut runways.csv.',
    };
  },
}];

const FIELDS = [
  { key: 'iata', de: 'IATA-Code', en: 'IATA code', fmt: 'text' },
  { key: 'icao', de: 'ICAO-Code', en: 'ICAO code', fmt: 'text' },
  { key: 'city', de: 'Stadt', en: 'City', fmt: 'text' },
  { key: 'country', de: 'Land', en: 'Country', fmt: 'text' },
  { key: 'iso3', de: 'Ländercode (ISO 3166-1 alpha-3)', en: 'Country code (ISO 3166-1 alpha-3)', fmt: 'text' },
  { key: 'elev', de: 'Höhe über Meer', en: 'Elevation', unit: 'm', fmt: 'int' },
  { key: 'rwyLen', de: 'Längste Start-/Landebahn', en: 'Longest runway', unit: 'm', fmt: 'int' },
  { key: 'rwySurface', de: 'Bahnbelag (Kürzel der Quelle)', en: 'Runway surface (source code)', fmt: 'text' },
  { key: 'runways', de: 'Anzahl Bahnen', en: 'Number of runways', fmt: 'int' },
  { key: 'scheduled', de: 'Linienverkehr', en: 'Scheduled service', fmt: 'bool' },
  { key: 'type', de: 'Kategorie (OurAirports)', en: 'Category (OurAirports)', fmt: 'text' },
  { key: 'wiki', de: 'Wikipedia', en: 'Wikipedia', fmt: 'url' },
];
const LIMITS_DE = ' Von Freiwilligen gepflegte Daten ohne Gewähr, nicht für Navigation. Einstufung „groß/mittel“ nach OurAirports. Quelle: OurAirports (Public Domain), wöchentlich aktualisiert.';
const LIMITS_EN = ' Volunteer-maintained data without warranty, not for navigation. The “large/medium” classes are OurAirports categories. Source: OurAirports (public domain), refreshed weekly.';

export const layers = [
  {
    id: 'ourairports-grossflughaefen',
    cat: 'aviation',
    title: { de: 'Großflughäfen', en: 'Large airports' },
    desc: {
      de: 'Verkehrsflughäfen der Kategorie „large_airport“ mit IATA/ICAO-Code, Höhe und längster Bahn. Punktgröße nach Bahnlänge.' + LIMITS_DE,
      en: 'Airports of the “large_airport” category with IATA/ICAO code, elevation and longest runway. Point size by runway length.' + LIMITS_EN,
    },
    kind: 'points',
    dataset: 'ourairports.airports',
    params: { size: 'large' },
    style: { shape: 'square', color: '#39c5cf', size: { field: 'rwyLen', stops: [[1500, 4], [3000, 6], [4500, 8]] }, label: { field: 'iata' } },
    legend: { type: 'sizes', title: { de: 'Längste Bahn', en: 'Longest runway' }, unit: 'm', items: [{ size: 4, de: '≤ 1.500', en: '≤ 1,500' }, { size: 6, de: '3.000', en: '3,000' }, { size: 8, de: '≥ 4.500', en: '≥ 4,500' }] },
    fields: FIELDS,
    titleField: 'title', linkField: 'url',
    defaultOn: false,
  },
  {
    id: 'ourairports-mittlere-flughaefen',
    cat: 'aviation',
    title: { de: 'Mittlere Flughäfen', en: 'Medium airports' },
    desc: {
      de: 'Flughäfen der Kategorie „medium_airport“ (Regionalflughäfen, teils ohne Linienverkehr). Farbe: mit bzw. ohne Linienverkehr.' + LIMITS_DE,
      en: 'Airports of the “medium_airport” category (regional airports, some without scheduled service). Colour: with or without scheduled service.' + LIMITS_EN,
    },
    kind: 'points',
    dataset: 'ourairports.airports',
    params: { size: 'medium' },
    style: { shape: 'square', size: 4, color: { field: 'scheduled', map: { true: '#39c5cf', false: '#7d8590' }, default: '#7d8590' } },
    legend: { type: 'classes', title: { de: 'Linienverkehr', en: 'Scheduled service' }, items: [{ color: '#39c5cf', de: 'mit Linienverkehr', en: 'scheduled service' }, { color: '#7d8590', de: 'ohne Linienverkehr', en: 'no scheduled service' }] },
    fields: FIELDS,
    titleField: 'title', linkField: 'url',
    defaultOn: false,
  },
];
