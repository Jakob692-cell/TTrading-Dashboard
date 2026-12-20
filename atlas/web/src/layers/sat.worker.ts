// SGP4 propagation off the main thread. Input: GP elements (OMM fields) as delivered by the ATLAS server.
import { json2satrec, propagate, gstime, eciToEcf, eciToGeodetic } from './satlib';

let recs: any[] = [];
const ctx: any = self;
ctx.onmessage = (e: MessageEvent) => {
  const m = e.data;
  if (m.type === 'load') {
    recs = (m.rows as any[][]).map((r) => {
      try {
        return json2satrec({
          OBJECT_NAME: r[0], NORAD_CAT_ID: r[1], OBJECT_ID: r[2], EPOCH: r[3], MEAN_MOTION: r[4], ECCENTRICITY: r[5], INCLINATION: r[6], RA_OF_ASC_NODE: r[7],
          ARG_OF_PERICENTER: r[8], MEAN_ANOMALY: r[9], BSTAR: r[10], MEAN_MOTION_DOT: r[11], MEAN_MOTION_DDOT: r[12], REV_AT_EPOCH: r[13],
          EPHEMERIS_TYPE: 0, CLASSIFICATION_TYPE: 'U', ELEMENT_SET_NO: 999,
        } as any);
      } catch { return null; }
    });
    ctx.postMessage({ type: 'loaded', n: recs.length, gen: m.gen });
  } else if (m.type === 'prop') {
    const n = recs.length;
    const out = new Float32Array(n * 7); // x0 y0 z0 x1 y1 z1 (m, earth-fixed) + altitude km
    const d0 = new Date(m.t), d1 = new Date(m.t + m.dt), g0 = gstime(d0), g1 = gstime(d1);
    for (let i = 0; i < n; i++) {
      const o = i * 7, r = recs[i];
      let ok = false;
      if (r) {
        try {
          const a = propagate(r, d0), b = propagate(r, d1);
          if (a && b && a.position && b.position && Number.isFinite((a.position as any).x) && Number.isFinite((b.position as any).x)) {
            const pa = eciToEcf(a.position as any, g0), pb = eciToEcf(b.position as any, g1);
            out[o] = pa.x * 1000; out[o + 1] = pa.y * 1000; out[o + 2] = pa.z * 1000;
            out[o + 3] = pb.x * 1000; out[o + 4] = pb.y * 1000; out[o + 5] = pb.z * 1000;
            out[o + 6] = Math.hypot(pa.x, pa.y, pa.z) - 6371;
            ok = true;
          }
        } catch { /* decayed or invalid element set */ }
      }
      if (!ok) out[o] = NaN;
    }
    ctx.postMessage({ type: 'pos', t: m.t, dt: m.dt, buf: out, gen: m.gen }, [out.buffer]);
  } else if (m.type === 'detail') {
    const r = recs[m.i];
    if (!r) { ctx.postMessage({ type: 'detail', i: m.i, req: m.req, ok: false }); return; }
    const periodMin = (2 * Math.PI) / r.no; // rad/min → minutes
    const steps = 180, track = new Float32Array((steps + 1) * 3);
    let state: any = null;
    for (let k = 0; k <= steps; k++) {
      const d = new Date(m.t + (k / steps) * periodMin * 60000);
      try {
        const pv = propagate(r, d);
        if (!pv || !pv.position) { track[k * 3] = NaN; continue; }
        const g = gstime(d), p = eciToEcf(pv.position as any, g);
        track[k * 3] = p.x * 1000; track[k * 3 + 1] = p.y * 1000; track[k * 3 + 2] = p.z * 1000;
        if (k === 0) {
          const geo = eciToGeodetic(pv.position as any, g), v = pv.velocity as any;
          state = { lon: (geo.longitude * 180) / Math.PI, lat: (geo.latitude * 180) / Math.PI, altKm: geo.height, speedKms: v ? Math.hypot(v.x, v.y, v.z) : null };
        }
      } catch { track[k * 3] = NaN; }
    }
    ctx.postMessage({ type: 'detail', i: m.i, req: m.req, ok: true, periodMin, state, track }, [track.buffer]);
  }
};
