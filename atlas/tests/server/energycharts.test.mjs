// Energy-Charts adapter (server/sources/energycharts.mjs): parsing of one country's answer, the order in which a round
// asks for countries, and the summary the data hub shows. The records below are taken from the API's real answer for
// Germany of 21.12.2026 (GET /v2/public_power?country=de, intervals 16:00–16:30 CET), shortened to six series; the
// last record (16:45) lies after `available_until` and carries no values, as the API delivers it at the window's end.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCountry, dueCountries, summarize, COUNTRIES, MAX_AGE_MS, datasets, layers } from '../../server/sources/energycharts.mjs';

const answer = () => ({
  schema_version: '2.0', endpoint: 'public_power', country: 'de', bidding_zone: null, timezone: 'Europe/Berlin',
  resolution: 'PT15M', interval_minutes: 15, unit: 'MW',
  generated_at: '2026-12-21T18:30:35+01:00', available_from: '2026-12-20T18:30:00+01:00', available_until: '2026-12-21T16:30:00+01:00',
  series: [
    { id: 'cross_border_electricity_trading', name: 'Cross border electricity trading' }, { id: 'wind_onshore', name: 'Wind onshore' },
    { id: 'solar', name: 'Solar' }, { id: 'load', name: 'Load' }, { id: 'nuclear', name: 'Nuclear' },
    { id: 'renewable_share_of_load', name: 'Renewable share of load', unit: '%' }, { id: 'renewable_share_of_generation', name: 'Renewable share of generation', unit: '%' },
  ],
  data: [
    { timestamp: '2026-12-21T16:15:00+01:00', values: { solar: 11, wind_onshore: 3792.5, load: 63118.3, cross_border_electricity_trading: 11575.4, renewable_share_of_generation: 27, renewable_share_of_load: 19.6, nuclear: null } },
    { timestamp: '2026-12-21T16:00:00+01:00', values: { solar: 83.9, wind_onshore: 3597.3, load: 62514.9, cross_border_electricity_trading: 11320.3, renewable_share_of_generation: 26.9, renewable_share_of_load: 19.7, nuclear: null } },
    { timestamp: '2026-12-21T16:30:00+01:00', values: { solar: 0, wind_onshore: 4077, load: 63577.5, cross_border_electricity_trading: 11419.3, renewable_share_of_generation: 27.5, renewable_share_of_load: 20, nuclear: null } },
    { timestamp: '2026-12-21T16:45:00+01:00', values: { solar: null, wind_onshore: null, load: null, cross_border_electricity_trading: null, renewable_share_of_generation: null, renewable_share_of_load: null, nuclear: null } },
  ],
  attributes: {}, license: 'CC BY 4.0 (creativecommons.org/licenses/by/4.0), attribution: energy-charts.info', deprecated: false,
});

test('one country: records sorted, cut at available_until, series without values dropped, units kept', () => {
  const { rec, series } = parseCountry(answer(), 'de');
  assert.deepEqual(rec.t, [Date.UTC(2026, 11, 21, 15, 0), Date.UTC(2026, 11, 21, 15, 15), Date.UTC(2026, 11, 21, 15, 30)]);
  assert.deepEqual(rec.s.renewable_share_of_generation, [26.9, 27, 27.5]);
  assert.deepEqual(rec.s.load, [62514.9, 63118.3, 63577.5]);
  assert.equal(rec.s.nuclear, undefined, 'Germany delivers no nuclear values: no empty series');
  assert.equal(series.renewable_share_of_load.unit, '%');
  assert.equal(series.load.unit, 'MW', 'the envelope unit applies where a series names none');
  assert.equal(rec.step, 15);
  assert.equal(rec.tz, 'Europe/Berlin');
  assert.equal(rec.until, Date.UTC(2026, 11, 21, 15, 30));
  assert.match(rec.license, /CC BY 4\.0/);
});

test('one country: trailing records without any value are no data, and a broken answer is an error', () => {
  const j = answer();
  j.available_until = null; // without the bound, the empty 16:45 record must still not become an interval
  const { rec } = parseCountry(j, 'de');
  assert.equal(rec.t.length, 3);
  assert.ok(Object.values(rec.s).every((a) => a.length === 3));
  assert.throws(() => parseCountry({ detail: 'Not Found' }, 'xx'), /kein data\/series/);
  const empty = parseCountry({ ...answer(), data: [] }, 'de');
  assert.equal(empty.rec.t.length, 0);
  assert.deepEqual(empty.rec.s, {});
});

test('one country: a load of exactly 0 MW (an interval the source has not filled yet) and what derives from it are missing', () => {
  // as Slovenia's answer of 21.12.2026 ended: load 0, residual load −17.1, generation and trading present
  const j = answer();
  j.series.push({ id: 'residual_load', name: 'Residual load' });
  j.data[2].values = { ...j.data[2].values, load: 0, residual_load: -17.1, renewable_share_of_load: 0 };
  const { rec, series } = parseCountry(j, 'de');
  assert.deepEqual(rec.s.load, [62514.9, 63118.3, null]);
  assert.deepEqual(rec.s.renewable_share_of_load, [19.7, 19.6, null]);
  assert.equal(rec.s.residual_load, undefined, 'residual load had only the derived value: the series is dropped');
  assert.equal(series.residual_load, undefined);
  assert.deepEqual(rec.s.cross_border_electricity_trading, [11320.3, 11575.4, 11419.3], 'the other series of that interval stay');
  assert.equal(rec.t.length, 3);
  // 0 MW of a generation type is a real value (no solar at night) and stays
  assert.deepEqual(rec.s.solar, [83.9, 11, 0]);
});

test('round order: never asked first (largest systems first), then the longest ago; failures wait six hours', () => {
  const now = Date.UTC(2026, 11, 21, 18, 0);
  const all = dueCountries({}, now);
  assert.equal(all.length, COUNTRIES.length);
  assert.deepEqual(all.slice(0, 4).map((x) => x.cc), ['de', 'fr', 'it', 'es']);
  const ok = (min) => ({ t: [now - 2 * 3600e3], s: { load: [1] }, fetched: now - min * 60e3, err: null });
  const prev = Object.fromEntries(COUNTRIES.map(([, iso]) => [iso, ok(10)]));
  assert.equal(dueCountries(prev, now).length, 0, 'everything asked ten minutes ago: nothing due');
  prev.FRA = ok(61); prev.DEU = ok(90);
  prev.GEO = { t: [], s: {}, fetched: now - 2 * 3600e3, err: 'HTTP 404' };
  prev.MDA = { t: [], s: {}, fetched: now - 7 * 3600e3, err: 'HTTP 404' };
  assert.deepEqual(dueCountries(prev, now).map((x) => x.iso), ['MDA', 'DEU', 'FRA']);
});

test('summary: data time is the oldest current country, stale countries do not pull it back, the note counts', () => {
  const now = Date.UTC(2026, 11, 21, 18, 0);
  const c = (h, err = null) => ({ t: [now - h * 3600e3], s: { load: [1] }, fetched: now, err });
  const s = summarize({ DEU: c(2), FRA: c(3), UKR: c(30), GEO: { t: [], s: {}, fetched: now, err: 'HTTP 404' } }, now);
  assert.equal(s.withData, 3);
  assert.equal(s.failed, 1);
  assert.equal(s.pending, COUNTRIES.length - 4);
  assert.equal(s.dataTime, now - 3 * 3600e3, 'Ukraine (30 h) is older than the 12 h limit and does not count');
  assert.ok(30 * 3600e3 > MAX_AGE_MS);
  assert.match(s.note, new RegExp(`^3 von ${COUNTRIES.length} Ländern mit Werten`));
  assert.match(s.note, new RegExp(`${COUNTRIES.length - 4} noch nicht abgerufen`));
  const none = summarize({}, now);
  assert.equal(none.dataTime, null);
});

test('load: the first call asks for one country only and keeps the source’s licence and timestamps', async () => {
  const urls = [];
  const ctx = { fetchJson: async (url) => { urls.push(url); return answer(); } };
  const r = await datasets[0].load(ctx, {}, null);
  assert.equal(urls.length, 1);
  assert.match(urls[0], /^https:\/\/api\.energy-charts\.info\/v2\/public_power\?country=de&start=\d{4}-\d\d-\d\dT\d\d:\d\dZ&end=\d{4}-\d\d-\d\dT\d\d:\d\dZ$/);
  assert.equal(r.count, 1);
  assert.equal(r.data.kind, 'country-series');
  assert.equal(r.data.countries.DEU.s.load.at(-1), 63577.5);
  assert.equal(r.dataTime === null || Number.isFinite(r.dataTime), true);
  // the next step continues with up to four further countries, the previous one stays as it was
  const r2 = await datasets[0].load({ fetchJson: async (url) => { urls.push(url); return { ...answer(), country: url.match(/country=(\w+)/)[1] }; } }, {}, r.data);
  assert.equal(urls.length, 5);
  assert.deepEqual(urls.slice(1).map((u) => u.match(/country=(\w+)/)[1]), ['fr', 'it', 'es', 'pl']);
  assert.equal(r2.data.countries.DEU.fetched, r.data.countries.DEU.fetched);
  assert.equal(r2.count, 5);
});

test('load: a country the source does not know is marked, a disturbed source is reported as such', async () => {
  const { UpstreamError } = await import('../../server/lib/fetcher.mjs');
  const prev = (await datasets[0].load({ fetchJson: async () => answer() }, {}, null)).data;
  // 404 for one country: recorded with that country, the step still succeeds
  const r = await datasets[0].load({ fetchJson: async (url) => { if (url.includes('country=fr')) throw new UpstreamError('HTTP 404 from api.energy-charts.info', { status: 404 }); return answer(); } }, {}, prev);
  assert.match(r.data.countries.FRA.err, /404/);
  assert.equal(r.data.countries.FRA.t.length, 0);
  assert.equal(r.count, 4);
  // every request of a step fails at the source (rate limit): the step fails, so the hub keeps the cache and reports it
  await assert.rejects(datasets[0].load({ fetchJson: async () => { throw new UpstreamError('HTTP 429 from api.energy-charts.info (rate limited / unavailable)', { status: 429 }); } }, {}, prev), /429/);
});

test('layers: three country maps on the same dataset, every series field with a unit, colour field first', () => {
  assert.equal(layers.length, 3);
  for (const l of layers) {
    assert.equal(l.dataset, 'power.europe');
    assert.equal(l.custom, 'choropleth');
    assert.equal(l.style.mode, 'series');
    assert.equal(l.fields[0].key, l.style.field);
    for (const f of l.fields) if (f.fmt !== 'text' && f.fmt !== 'datetime') assert.ok(f.unit, `${l.id}: ${f.key} has a unit`);
  }
});
