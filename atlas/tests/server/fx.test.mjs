// Unit tests of the exchange-rate detector "fx-move" (server/events/detectors.mjs).
// The series below are synthetic and exist only inside these tests; in the app the detector only sees the ECB's rates.
//   node --test tests/server/
import test from 'node:test';
import assert from 'node:assert/strict';
import { DETECTORS } from '../../server/events/detectors.mjs';

const fx = DETECTORS.find((d) => d.id === 'fx-move');
const N = 600, T0 = Date.UTC(2024, 0, 1);

/** spec: { CODE: { amp: daily log change amplitude, last: log change of the last day } } */
function market(spec) {
  const dates = Array.from({ length: N }, (_, i) => new Date(T0 + i * 864e5).toISOString().slice(0, 10));
  const series = {}, currencies = [];
  for (const [code, { amp, last }] of Object.entries(spec)) {
    const v = [1];
    for (let i = 1; i < N; i++) v.push(v[i - 1] * Math.exp(i === N - 1 ? last : amp * Math.sin(i * 1.3 + code.charCodeAt(0))));
    series[code] = v;
    currencies.push({ code, iso3: null, de: `Währung ${code}`, en: `Currency ${code}`, last: dates[N - 1], lon: 0, lat: 0, countryDe: code, countryEn: code, url: `https://example.invalid/${code}` });
  }
  return { dates, series, currencies, lastDate: dates[N - 1] };
}
const quiet = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`Q${String.fromCharCode(65 + i)}${i}`, { amp: 0.004, last: 0.001 }]));
async function run(d) {
  const notes = [];
  const meta = { dataset: 'ecb.fx', sourceName: 'EZB', sourceUrl: 'https://example.invalid/', license: 'test', status: 'PERIODIC', fetchedAt: Date.now(), dataTime: Date.now() };
  const out = await fx.run({ now: Date.now(), note: (s) => notes.push(s), data: async () => ({ value: d, meta }) });
  return { out, notes };
}

test('fx-move: a large change of one currency is reported; a pegged one below 0.5 % is not', async () => {
  const d = market({ ...quiet(10), FLT: { amp: 0.004, last: 0.02 }, PEG: { amp: 0.0001, last: 0.003 } });
  const { out, notes } = await run(d);
  assert.deepEqual(out.map((f) => f.subject), [`FLT:${d.lastDate}`]);
  const f = out[0];
  assert.ok(Math.abs(f.metric.value - 2.02) < 0.01, `metric ${f.metric.value}`);      // e^0.02 − 1 = 2.02 %
  assert.ok(f.deviation.ratio > 4, 'far beyond the 99 % quantile of ±0.4 % moves');
  assert.equal(f.baseline.n, 598, 'all earlier daily changes of the 730-day window');
  assert.match(f.body, /der Euro wurde gegenüber dieser Währung teurer/);
  assert.match(f.uncertainty.de, /von welcher der beiden Währungen/);
  assert.match(notes.join(' '), /12 Währungen verglichen/);
});

test('fx-move: many currencies beyond their threshold in one direction give one joint finding', async () => {
  const many = Object.fromEntries(Array.from({ length: 6 }, (_, i) => [`M${i}`, { amp: 0.004, last: -0.02 }]));
  const d = market({ ...quiet(10), ...many, UP: { amp: 0.004, last: 0.02 } });
  const { out } = await run(d);
  const joint = out.find((f) => f.subject === `eur:${d.lastDate}`);
  assert.ok(joint, 'joint finding');
  assert.equal(joint.metric.value, 6);
  assert.match(joint.title, /Euro gegenüber 6 von 17 Währungen ungewöhnlich stark gefallen/);
  assert.match(joint.body, /lässt sich aus Kursen zum Euro allein nicht ablesen/);
  // the currency moving the other way stays a finding of its own; the grouped ones get none
  assert.deepEqual(out.filter((f) => f !== joint).map((f) => f.subject), [`UP:${d.lastDate}`]);
});

test('fx-move: no judgement without enough history', async () => {
  await assert.rejects(run(market(quiet(5))), /Währungen mit genügend Vergleichswerten/);
});
