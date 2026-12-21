// Thin client for the local ATLAS server. Every dataset answer carries its own provenance (meta).
import type { Envelope, Meta } from './types';

export class ApiError extends Error {
  status: number; detail: any;
  constructor(status: number, message: string, detail?: any) { super(message); this.status = status; this.detail = detail; }
}

const inflight = new Map<string, Promise<any>>();
const qs = (p?: Record<string, any>) => {
  if (!p) return '';
  const e = Object.entries(p).filter(([, v]) => v !== undefined && v !== null && v !== '');
  return e.length ? '?' + e.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`).join('&') : '';
};

async function parseError(r: Response): Promise<ApiError> {
  let body: any = null;
  try { body = await r.json(); } catch { /* not json */ }
  return new ApiError(r.status, body?.error ?? `HTTP ${r.status}`, body);
}

export function getData<T = any>(id: string, params?: Record<string, any>): Promise<Envelope<T>> {
  const url = `/api/data/${id}${qs(params)}`;
  let p = inflight.get(url);
  if (!p) {
    p = (async () => {
      const r = await fetch(url);
      if (!r.ok) throw await parseError(r);
      return (await r.json()) as Envelope<T>;
    })().finally(() => inflight.delete(url));
    inflight.set(url, p);
  }
  return p;
}

export async function getBinary(id: string, params?: Record<string, any>): Promise<{ meta: Meta; buf: ArrayBuffer }> {
  const r = await fetch(`/api/data/${id}${qs(params)}`);
  if (!r.ok) throw await parseError(r);
  const meta = JSON.parse(decodeURIComponent(r.headers.get('X-Atlas-Meta') ?? '%7B%7D')) as Meta;
  return { meta, buf: await r.arrayBuffer() };
}

export async function getJson<T = any>(path: string, params?: Record<string, any>): Promise<T> {
  const r = await fetch(path + qs(params));
  if (!r.ok) throw await parseError(r);
  return r.json();
}

export async function sendJson<T = any>(method: 'POST' | 'PUT' | 'DELETE' | 'PATCH', path: string, body?: any): Promise<T> {
  const r = await fetch(path, { method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
  if (!r.ok) throw await parseError(r);
  return r.json();
}

const staticCache = new Map<string, Promise<any>>();
/** bundled static base data (web/public/data) */
export function getStatic<T = any>(name: string): Promise<T> {
  let p = staticCache.get(name);
  if (!p) { p = fetch(`./data/${name}`).then((r) => { if (!r.ok) throw new ApiError(r.status, `static ${name}: HTTP ${r.status}`); return r.json(); }); staticCache.set(name, p); }
  return p;
}

/** server-sent events: dataset refresh notifications etc. All subscribers share ONE connection: the browser allows only
 *  six connections per host, and every open event stream holds one of them for good, so a second stream would leave
 *  fewer for data and tile requests (slow sources could then hold up everything else). */
type StreamListener = (type: string, data: any) => void;
const streamListeners = new Set<StreamListener>();
let stream: EventSource | null = null, streamRetry: any = null;
function connectStream() {
  if (stream || !streamListeners.size) return;
  stream = new EventSource('/api/stream');
  for (const type of ['dataset', 'event', 'change', 'hello', 'anomaly']) stream.addEventListener(type, (e) => {
    let d: any;
    try { d = JSON.parse((e as MessageEvent).data); } catch { return; }
    for (const l of [...streamListeners]) { try { l(type, d); } catch (err) { console.error(err); } }
  });
  stream.onerror = () => { stream?.close(); stream = null; clearTimeout(streamRetry); streamRetry = setTimeout(connectStream, 5000); };
}
export function openStream(onEvent: StreamListener): () => void {
  streamListeners.add(onEvent);
  connectStream();
  return () => {
    streamListeners.delete(onEvent);
    if (!streamListeners.size) { clearTimeout(streamRetry); stream?.close(); stream = null; }
  };
}
