// Unit tests of the live-camera layers: parsing of the authorities' camera lists (with a fake fetch context), the
// layer specs and the helpers of the picture route. Synthetic inputs exist only inside these tests; the running app
// reads the authorities' real camera lists and pictures.
//   node --test tests/server/
import test from 'node:test';
import assert from 'node:assert/strict';
import { sources } from '../../server/sources/cams.mjs';
import { sniffImage, capturedAt } from '../../server/api/cams.mjs';
import { validateLayer } from '../../server/core/layerspec.mjs';

const byId = Object.fromEntries(sources.map((s) => [s.source.id, s]));
const dataset = (src, id) => byId[src].datasets.find((d) => d.id === id);
/** fake ctx: answers from a URL → body table, fails for anything else */
const ctx = (bodies, datasets = {}) => {
  const get = async (url) => { if (!(url in bodies)) throw new Error(`unexpected fetch ${url}`); const b = bodies[url]; if (b instanceof Error) throw b; return b; };
  return { fetchJson: get, fetchText: get, dataset: async (id) => ({ value: datasets[id] }) };
};

test('every camera layer spec is valid and declares only https picture hosts of its own source', () => {
  const ds = new Map(sources.flatMap((s) => s.datasets.map((d) => [d.id, d])));
  for (const s of sources) {
    for (const l of s.layers) {
      assert.deepEqual(validateLayer(l, ds), [], `${l.id}: ${validateLayer(l, ds).join('; ')}`);
      assert.equal(l.cat, 'cams');
      assert.equal(l.defaultOn, false, `${l.id} must not switch itself on`);
      for (const h of l.camera.hosts) assert.ok(h in s.source.hosts, `${l.id}: picture host ${h} needs a host policy in its source`);
    }
    // every source names its licence and an attribution line
    assert.ok(s.source.license && s.source.attribution, s.source.id);
  }
  // the camera block is checked by the validator
  const l = { ...byId['caltrans-cctv'].layers[0] };
  assert.ok(validateLayer({ ...l, camera: { hosts: ['x'], refreshMs: 1000, time: 'now' } }, ds).length >= 3);
  assert.ok(validateLayer({ ...l, kind: 'raster', camera: l.camera }, ds).some((e) => /only for points/.test(e)));
});

test('Singapore: keeps only cameras with a picture on images.data.gov.sg, capture time per camera', async () => {
  const now = Date.now(), t1 = new Date(now - 60e3).toISOString(), t2 = new Date(now - 3 * 3600e3).toISOString();
  const body = { items: [{ timestamp: t1, cameras: [
    { camera_id: '1001', timestamp: t1, image: 'https://images.data.gov.sg/api/traffic-images/2026/12/a.jpg', location: { latitude: 1.29, longitude: 103.87 } },
    { camera_id: '1002', timestamp: t2, image: 'https://images.data.gov.sg/api/traffic-images/2026/12/b.jpg', location: { latitude: 1.31, longitude: 103.8 } },
    { camera_id: '1003', timestamp: t1, image: 'http://images.data.gov.sg/c.jpg', location: { latitude: 1.3, longitude: 103.8 } },       // not https
    { camera_id: '1004', timestamp: t1, image: 'https://example.org/d.jpg', location: { latitude: 1.3, longitude: 103.8 } },            // foreign host
    { camera_id: '1005', timestamp: t1, image: 'https://images.data.gov.sg/e.jpg', location: { latitude: 'x', longitude: 103.8 } },   // no position
  ] }] };
  const d = dataset('lta-traffic-cams', 'lta-traffic-cams.list');
  const r = await d.load(ctx({ 'https://api.data.gov.sg/v1/transport/traffic-images': body }));
  assert.deepEqual(r.data.features.map((f) => f.id), ['1001', '1002']);
  const [a, b] = r.data.features;
  assert.equal(a.views[0].t, Date.parse(t1));
  assert.equal(a.age, 'fresh');
  assert.equal(b.age, 'stale');
  assert.equal(r.dataTime, Date.parse(t1));
  assert.match(r.note, /2 Kameras/);
  await assert.rejects(d.load(ctx({ 'https://api.data.gov.sg/v1/transport/traffic-images': { items: [] } })), /unerwartete Antwort/);
});

test('Finland: only collecting stations with valid presets; capture times joined per view', async () => {
  const api = 'https://tie.digitraffic.fi/api/weathercam/v1';
  const stations = { dataUpdatedTime: '2026-12-21T10:00:00Z', features: [
    { geometry: { coordinates: [25.0, 60.2, 0] }, properties: { id: 'C01503', name: 'vt1_Espoo_Kehä_III', collectionStatus: 'GATHERING', state: 'OK', presets: [{ id: 'C0150301', inCollection: true }, { id: 'C0150302', inCollection: false }, { id: 'bad', inCollection: true }] } },
    { geometry: { coordinates: [24.0, 61.0, 0] }, properties: { id: 'C02000', name: 'kt51_Inkoo', collectionStatus: 'REMOVED_TEMPORARILY', presets: [{ id: 'C0200001', inCollection: true }] } },
    { geometry: { coordinates: [26.0, 62.0, 0] }, properties: { id: 'C03000', name: 'Joensuu', collectionStatus: 'GATHERING', state: 'FAULT_DOUBTFUL', presets: [{ id: 'C0300001', inCollection: true }, { id: 'C0300009', inCollection: true }] } },
  ] };
  const st = await dataset('fintraffic-weathercams', 'fintraffic-weathercams.stations').load(ctx({ [`${api}/stations`]: stations }));
  assert.deepEqual(Object.keys(st.data.stations), ['C01503', 'C03000']);
  assert.equal(st.data.skipped, 1);
  assert.deepEqual(st.data.stations.C01503[3], ['C0150301']);

  const now = Date.now(), tA = now - 5 * 60e3, tB = now - 40 * 60e3;
  const data = { dataUpdatedTime: new Date(now).toISOString(), stations: [
    { id: 'C01503', presets: [{ id: 'C0150301', measuredTime: new Date(tB).toISOString() }] },
    { id: 'C03000', presets: [{ id: 'C0300001', measuredTime: new Date(tA).toISOString() }] },     // C0300009 has no time
  ] };
  const r = await dataset('fintraffic-weathercams', 'fintraffic-weathercams.list').load(ctx({ [`${api}/stations/data`]: data }, { 'fintraffic-weathercams.stations': st.data }));
  const f = Object.fromEntries(r.data.features.map((x) => [x.id, x]));
  assert.equal(f.C01503.title, 'Espoo Kehä III (vt1)');
  assert.equal(f.C01503.age, 'old');
  assert.equal(f.C01503.views[0].img, 'https://weathercam.digitraffic.fi/C0150301.jpg');
  assert.equal(f.C03000.nViews, 2);
  assert.equal(f.C03000.t, tA);                                   // newest view
  assert.equal(f.C03000.views[1].t, null);                        // unknown stays unknown
  assert.equal(f.C03000.views[1].label, 'Ansicht 09');
  assert.equal(f.C03000.state, 'FAULT_DOUBTFUL');
  assert.equal(f.C01503.state, null);
  assert.match(r.note, /1 Standorte meldet Fintraffic mit Wartungs- oder Störungsvermerk/);
});

test('Hong Kong: directory without capture times; foreign hosts dropped', async () => {
  const url = 'https://static.data.gov.hk/td/traffic-snapshot-images/code/Traffic_Camera_Locations_En.xml';
  const xml = `<?xml version="1.0"?><image-list>
    <image><key>H210F</key><region>Hong Kong Island</region><district>Central &amp; Western</district><description>Connaught Road Central near Exchange Square [H210F]</description><latitude>22.2836</latitude><longitude>114.1582</longitude><url>https://tdcctv.data.one.gov.hk/H210F.JPG</url></image>
    <image><key>K109F</key><description>Foreign</description><latitude>22.3</latitude><longitude>114.1</longitude><url>https://example.org/K109F.JPG</url></image>
    <image><key>../x</key><description>Bad key</description><latitude>22.3</latitude><longitude>114.1</longitude><url>https://tdcctv.data.one.gov.hk/x.JPG</url></image>
  </image-list>`;
  const r = await dataset('hk-td-cams', 'hk-td-cams.list').load(ctx({ [url]: xml }));
  assert.equal(r.count, 1);
  const [f] = r.data.features;
  assert.equal(f.title, 'Connaught Road Central near Exchange Square');
  assert.equal(f.place, 'Central & Western, Hong Kong Island');
  assert.equal(f.t, null);
  assert.equal(f.age, 'unknown');
  assert.equal(r.dataTime, null);                                  // no time claimed that the source does not state
});

test('Caltrans: out-of-service cameras excluded, video only for HLS on wzmedia.dot.ca.gov, failed districts named', async () => {
  const cam = (index, extra = {}) => ({ cctv: { index: String(index), inService: 'true', location: { district: '7', locationName: ` I-110 : (196)  Avenue 26 `, nearbyPlace: 'Cypress Park', latitude: '34.08', longitude: '-118.22', direction: 'South', route: 'I-110', routeSuffix: '' }, imageData: { streamingVideoURL: `https://wzmedia.dot.ca.gov/D7/CCTV-${index}.stream/playlist.m3u8`, static: { currentImageUpdateFrequency: '2', currentImageURL: `https://cwwp2.dot.ca.gov/data/d7/cctv/image/c${index}/c${index}.jpg` } }, ...extra } });
  const d7 = { data: [
    cam(1),
    cam(2, { inService: 'false' }),
    { cctv: { ...cam(3).cctv, imageData: { streamingVideoURL: 'https://example.org/x.m3u8', static: cam(3).cctv.imageData.static } } },  // foreign stream host
    { cctv: { ...cam(4).cctv, imageData: { streamingVideoURL: 'Not Reported', static: cam(4).cctv.imageData.static } } },
    { cctv: { ...cam(5).cctv, location: { ...cam(5).cctv.location, latitude: '0', longitude: '0' } } },                                     // no position
  ] };
  const bodies = {};
  for (let i = 1; i <= 12; i++) {
    const dd = String(i).padStart(2, '0');
    bodies[`https://cwwp2.dot.ca.gov/data/d${i}/cctv/cctvStatusD${dd}.json`] = i === 7 ? d7 : i === 3 ? new Error('HTTP 503') : { data: [] };
  }
  const r = await dataset('caltrans-cctv', 'caltrans-cctv.list').load(ctx(bodies));
  const f = Object.fromEntries(r.data.features.map((x) => [x.id, x]));
  assert.deepEqual(Object.keys(f), ['7-1', '7-3', '7-4']);
  assert.equal(f['7-1'].title, 'I-110 : (196) Avenue 26');
  assert.equal(f['7-1'].video, true);
  assert.equal(f['7-1'].cls, 'video');
  assert.match(f['7-1'].hls, /^https:\/\/wzmedia\.dot\.ca\.gov\/.+\.m3u8$/);
  assert.equal(f['7-1'].freq, 2);
  assert.equal(f['7-3'].video, false);
  assert.equal(f['7-3'].hls, null);
  assert.equal(f['7-4'].cls, 'still');
  assert.equal(r.dataTime, null);
  assert.match(r.note, /1 Kameras laut Caltrans außer Betrieb/);
  assert.match(r.note, /Distrikte 3 derzeit nicht abrufbar/);
});

test('picture type is taken from the bytes, not from the server header', () => {
  const pad = (b) => Buffer.concat([Buffer.from(b), Buffer.alloc(16)]);
  assert.equal(sniffImage(pad([0xff, 0xd8, 0xff, 0xe0])), 'image/jpeg');
  assert.equal(sniffImage(pad([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), 'image/png');
  assert.equal(sniffImage(pad(Buffer.from('GIF89a'))), 'image/gif');
  assert.equal(sniffImage(Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBPVP8 ')])), 'image/webp');
  assert.equal(sniffImage(pad(Buffer.from('<!DOCTYPE html>'))), null);
  assert.equal(sniffImage(Buffer.from([0xff, 0xd8])), null);
  assert.equal(sniffImage(null), null);
});

test('capture time: list time for list layers, else Last-Modified, else unknown', () => {
  const t = Date.UTC(2026, 11, 21, 15, 0), m = t + 30e3;
  assert.deepEqual(capturedAt({ time: 'list' }, { t }, m), { t, basis: 'list' });
  assert.deepEqual(capturedAt({ time: 'list' }, { t: null }, m), { t: m, basis: 'last-modified' });
  assert.deepEqual(capturedAt({ time: 'header' }, { t }, m), { t: m, basis: 'last-modified' });
  assert.deepEqual(capturedAt({ time: 'header' }, { t }, null), { t, basis: 'list' });
  assert.deepEqual(capturedAt({ time: 'header' }, { t: null }, null), { t: null, basis: 'none' });
});
