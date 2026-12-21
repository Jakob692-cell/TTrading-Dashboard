// Picture and video export of the globe. Every exported frame carries a footer with the time shown, the camera
// position, the layers that are switched on with their status and data time, and the attributions their sources
// require (OpenStreetMap, Copernicus, NASA, Esri …). An exported image without them would break the source licences
// and hide how current the picture is, so the footer cannot be switched off.
//
// The WebGL canvas is not kept between frames (preserveDrawingBuffer: false), so frames are copied in the scene's
// postRender event, while the drawing buffer is still valid.
import { useStore, tr } from '../app/store';
import { engineOrNull } from '../globe/engine';
import { manager } from '../layers/manager';
import { coord, statusLabel, utcDateTime } from '../app/format';

const MAX_LAYERS = 8;

/** the lines of the footer, in the current language */
export function captureInfo(now = Date.now()): string[] {
  const st = useStore.getState(), e = engineOrNull();
  const cam = st.camera;
  const when = st.live
    ? `${tr('Stand', 'As of')} ${utcDateTime(now)} (LIVE)`
    : `${tr('Zeitpunkt der Zeitleiste', 'Timeline time')} ${utcDateTime(st.time)} · ${tr('aufgenommen', 'captured')} ${utcDateTime(now)}`;
  const height = cam.height >= 10_000 ? `${Math.round(cam.height / 1000).toLocaleString(st.lang === 'de' ? 'de-DE' : 'en-GB')} km` : `${Math.round(cam.height).toLocaleString(st.lang === 'de' ? 'de-DE' : 'en-GB')} m`;
  const head = `ATLAS · ${when} · ${tr('Kamera', 'Camera')} ${coord(cam.lat, cam.lon, 3)}, ${tr('Höhe', 'height')} ${height}`;
  const on = st.catalog.filter((l) => st.layers[l.id]?.on);
  const layer = (id: string, title: string) => {
    const r = st.runtime[id];
    const status = r?.state === 'error' ? tr('FEHLER', 'ERROR') : r?.status ? statusLabel(r.status) : r?.state === 'loading' ? tr('lädt', 'loading') : '';
    const time = r?.dataTime ? ` ${utcDateTime(r.dataTime)}` : '';
    return `${title}${status || time ? ` [${status}${time}]` : ''}`;
  };
  const list = on.slice(0, MAX_LAYERS).map((l) => layer(l.id, l.title[st.lang])).join('; ');
  const more = on.length > MAX_LAYERS ? tr(` und ${on.length - MAX_LAYERS} weitere`, ` and ${on.length - MAX_LAYERS} more`) : '';
  const layers = `${tr('Ebenen', 'Layers')}: ${on.length ? list + more : tr('keine Datenebene eingeschaltet', 'no data layer switched on')}`;
  const credits = [e?.baseCredit() ?? '', ...(manager()?.credits() ?? [])].filter(Boolean);
  return [head, layers, `${tr('Quellen', 'Sources')}: ${credits.join(' · ') || '–'}`];
}

/** greedy line breaking for the canvas */
function wrap(c: CanvasRenderingContext2D, text: string, width: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const w of text.split(' ')) {
    const next = line ? `${line} ${w}` : w;
    if (c.measureText(next).width <= width || !line) line = next;
    else { out.push(line); line = w; }
  }
  if (line) out.push(line);
  return out;
}

/** layout of the footer for a frame of the given width; the same layout is reused for every video frame */
function footer(width: number, lines: string[]) {
  const fs = Math.max(11, Math.round(width / 125)), lh = Math.round(fs * 1.4), pad = Math.round(fs * 0.9);
  const probe = document.createElement('canvas').getContext('2d')!;
  probe.font = `${fs}px "IBM Plex Mono", ui-monospace, monospace`;
  const rows = lines.flatMap((l, i) => wrap(probe, l, width - 2 * pad).slice(0, i === 2 ? 3 : 2));
  return { fs, lh, pad, rows, height: pad * 2 + rows.length * lh };
}
function drawFooter(c: CanvasRenderingContext2D, y: number, width: number, f: ReturnType<typeof footer>) {
  c.fillStyle = '#07090c'; c.fillRect(0, y, width, f.height);
  c.fillStyle = 'rgba(77,208,225,0.55)'; c.fillRect(0, y, width, 1);
  c.font = `${f.fs}px "IBM Plex Mono", ui-monospace, monospace`; c.textBaseline = 'top';
  f.rows.forEach((r, i) => { c.fillStyle = i === 0 ? '#e6edf3' : '#9aa7b4'; c.fillText(r, f.pad, y + f.pad + i * f.lh); });
}

/** one rendered frame of the globe, copied while the drawing buffer is valid */
function grab(): Promise<HTMLCanvasElement> {
  const e = engineOrNull();
  if (!e) return Promise.reject(new Error(tr('Der Globus ist nicht bereit.', 'The globe is not ready.')));
  return new Promise((resolve, reject) => {
    const remove = e.scene.postRender.addEventListener(() => {
      remove();
      try {
        const src = e.canvas, out = document.createElement('canvas');
        out.width = src.width; out.height = src.height;
        out.getContext('2d')!.drawImage(src, 0, 0);
        resolve(out);
      } catch (err) { reject(err); }
    });
    e.scene.requestRender();
  });
}

const stamp = (t = Date.now()) => new Date(t).toISOString().slice(0, 19).replace(/[:T]/g, '-');
function download(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}

/** the globe as PNG with the footer below it */
export async function screenshotBlob(): Promise<Blob> {
  const frame = await grab();
  const f = footer(frame.width, captureInfo());
  const out = document.createElement('canvas');
  out.width = frame.width; out.height = frame.height + f.height;
  const c = out.getContext('2d')!;
  c.drawImage(frame, 0, 0);
  drawFooter(c, frame.height, out.width, f);
  return new Promise((resolve, reject) => out.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG'))), 'image/png'));
}
export async function saveScreenshot() {
  const st = useStore.getState();
  try {
    download(await screenshotBlob(), `atlas-${stamp()}.png`);
    st.toast(tr('Bildschirmfoto gespeichert (mit Zeitpunkt, Ebenen und Quellenangaben).', 'Screenshot saved (with time, layers and source credits).'));
  } catch (e: any) { st.toast(tr(`Bildschirmfoto fehlgeschlagen: ${e?.message ?? e}`, `Screenshot failed: ${e?.message ?? e}`), 'err'); }
}

// ---- video -------------------------------------------------------------------------------------------------------
const MAX_MS = 10 * 60e3;
const TYPES = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'];
interface Rec { rec: MediaRecorder; chunks: Blob[]; stop: () => void; t0: number; type: string; timer: number }
let cur: Rec | null = null;
const listeners = new Set<() => void>();
const emit = () => { for (const l of listeners) l(); };
export const onRecording = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const recordingSince = () => cur?.t0 ?? null;
export const canRecord = () => typeof MediaRecorder !== 'undefined' && typeof HTMLCanvasElement.prototype.captureStream === 'function' && TYPES.some((t) => MediaRecorder.isTypeSupported(t));

/** starts recording the globe (with footer) as WebM; frames are taken as the globe renders them */
export function startRecording() {
  const st = useStore.getState(), e = engineOrNull();
  if (cur || !e) return;
  if (!canRecord()) { st.toast(tr('Dieser Browser kann keine Videos aufnehmen.', 'This browser cannot record video.'), 'err'); return; }
  const type = TYPES.find((t) => MediaRecorder.isTypeSupported(t))!;
  // even dimensions: several encoders reject odd ones
  const W = e.canvas.width - (e.canvas.width % 2);
  let info = captureInfo(), f = footer(W, info), last = 0;
  const H = e.canvas.height - ((e.canvas.height + f.height) % 2);
  const out = document.createElement('canvas');
  out.width = W; out.height = H + f.height;
  const c = out.getContext('2d')!;
  const remove = e.scene.postRender.addEventListener(() => {
    const now = Date.now();
    if (now - last > 1000) { last = now; const next = captureInfo(now); if (next.join('\n') !== info.join('\n')) { info = next; const g = footer(W, info); if (g.height === f.height) f = g; } }
    c.drawImage(e.canvas, 0, 0, W, H);
    drawFooter(c, H, W, f);
  });
  const stream = out.captureStream(30);
  const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 6_000_000 });
  const chunks: Blob[] = [];
  rec.ondataavailable = (ev) => { if (ev.data.size) chunks.push(ev.data); };
  rec.onstop = () => {
    remove();
    stream.getTracks().forEach((t) => t.stop());
    const blob = new Blob(chunks, { type: type.split(';')[0] });
    const secs = Math.round((Date.now() - (cur?.t0 ?? Date.now())) / 1000);
    window.clearTimeout(cur?.timer);
    cur = null; emit();
    if (!blob.size) { st.toast(tr('Die Aufnahme ist leer.', 'The recording is empty.'), 'err'); return; }
    download(blob, `atlas-${stamp()}.${type.includes('mp4') ? 'mp4' : 'webm'}`);
    st.toast(tr(`Video gespeichert (${secs} s, mit Zeitpunkt, Ebenen und Quellenangaben).`, `Video saved (${secs} s, with time, layers and source credits).`));
  };
  rec.start(1000);
  cur = { rec, chunks, stop: () => { if (rec.state !== 'inactive') rec.stop(); }, t0: Date.now(), type, timer: window.setTimeout(() => stopRecording(), MAX_MS) };
  e.scene.requestRender();
  emit();
  st.toast(tr('Videoaufnahme läuft (höchstens 10 Minuten).', 'Recording video (at most 10 minutes).'));
}
export function stopRecording() { cur?.stop(); }
export function toggleRecording() { if (cur) stopRecording(); else startRecording(); }

// read-only hook for the end-to-end test (the footer text is drawn into the image and cannot be read back)
(window as any).__atlasCapture = { captureInfo };
