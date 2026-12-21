// Reading PDF documents in the browser for Document Intelligence (Vorgabe B §7): the text layer of each page with its
// layout (pdf.js), and text recognition (tesseract.js) for pages without a text layer (scans). Both libraries and
// their runtime files are served by the local ATLAS server (web/public/vendor, scripts/copy-vendor.mjs); the OCR
// language data comes through the server too (GET /api/docs/ocr/<lang>.traineddata – fetched once from the official
// tessdata_fast repository and kept in var/ocr). Nothing of the document leaves the machine.
//
// The page text is exactly the lines of the layout joined by "\n" – positions of extracted statements (start/end
// on the server) therefore point into the same text that the document view shows.
import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';
import type Tesseract from 'tesseract.js';

export interface DocItem { x: number; w: number; s: string }
export interface DocLine { text: string; y: number; h: number; items: DocItem[] }
export interface DocPage { text: string; ocr?: boolean; conf?: number | null; layout?: { lines: DocLine[] } }
export interface PdfInfo { title: string | null; created: string | null; modified: string | null; pages: number; textPages: number; ocrPages: number; ocrSkipped: number }
export interface Step { phase: 'load' | 'text' | 'ocr-init' | 'ocr' | 'send'; page?: number; of?: number; progress?: number; note?: string }

/** pages with fewer visible characters than this count as "no text layer" (scan) */
export const MIN_TEXT_CHARS = 25;
const abs = (p: string) => new URL(p, document.baseURI).href;

let pdfjsP: Promise<typeof import('pdfjs-dist')> | null = null;
function pdfLib() {
  pdfjsP ??= import('pdfjs-dist').then((m) => { m.GlobalWorkerOptions.workerSrc = abs('vendor/pdfjs/pdf.worker.min.mjs'); return m; });
  return pdfjsP;
}

export async function openPdf(data: ArrayBuffer | Uint8Array): Promise<PDFDocumentProxy> {
  const pdfjs = await pdfLib();
  return pdfjs.getDocument({
    data: data instanceof Uint8Array ? data : new Uint8Array(data),
    wasmUrl: abs('vendor/pdfjs/wasm/'), cMapUrl: abs('vendor/pdfjs/cmaps/'), cMapPacked: true,
    standardFontDataUrl: abs('vendor/pdfjs/standard_fonts/'), enableXfa: false,
  }).promise;
}

/** "D:20240115103000+01'00'" → ISO time (null when absent or unreadable) */
async function pdfDate(s: unknown): Promise<string | null> {
  if (typeof s !== 'string' || !s) return null;
  const pdfjs = await pdfLib();
  const d = pdfjs.PDFDateString.toDateObject(s);
  return d && Number.isFinite(d.getTime()) ? d.toISOString() : null;
}

/** text layer of a page, as lines in reading order (the order of the content stream) with item positions */
export async function pageText(page: PDFPageProxy): Promise<DocPage> {
  const pdfjs = await pdfLib();
  const vp = page.getViewport({ scale: 1 });
  const W = vp.width, H = vp.height;
  const tc = await page.getTextContent();
  const lines: DocLine[] = [];
  let cur: { text: string; y: number; h: number; x1: number; items: DocItem[] } | null = null;
  const close = () => { if (cur && cur.text.trim()) lines.push({ text: cur.text.replace(/\s+$/, ''), y: +(cur.y / H).toFixed(4), h: +(cur.h / H).toFixed(4), items: cur.items }); cur = null; };
  for (const it of tc.items) {
    if (!('str' in it)) continue;                                          // marked-content markers
    const tx = pdfjs.Util.transform(vp.transform, it.transform);
    const fh = Math.hypot(tx[2], tx[3]) || Math.abs(it.height) || 10;    // font height in px
    const x = tx[4], y = tx[5], w = Math.abs(it.width) * vp.scale;
    const s = it.str.replace(/\u0000/g, '');
    if (cur && s && (Math.abs(y - cur.y) > 0.55 * Math.max(fh, cur.h) || x < cur.x1 - 2 * fh)) close();   // new line: baseline jump or back to the left
    if (s) {
      if (!cur) cur = { text: '', y, h: fh, x1: x, items: [] };
      if (cur.text && !/\s$/.test(cur.text) && !/^\s/.test(s) && x - cur.x1 > fh * 0.15) cur.text += ' ';
      cur.text += s;
      cur.items.push({ x: +(x / W).toFixed(4), w: +(w / W).toFixed(4), s });
      cur.x1 = Math.max(cur.x1, x + w); cur.h = Math.max(cur.h, fh);
    }
    if (it.hasEOL) close();
  }
  close();
  return withParagraphs(lines);
}

/** blank line where the vertical gap shows a new paragraph – helps sentence and heading detection on the server */
function withParagraphs(lines: DocLine[]): DocPage {
  const out: DocLine[] = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i], prev = lines[i - 1];
    if (prev && l.y - prev.y > 1.75 * Math.max(prev.h, l.h) && out[out.length - 1]?.text !== '') out.push({ text: '', y: prev.y, h: 0, items: [] });
    out.push(l);
  }
  return { text: out.map((l) => l.text).join('\n'), layout: { lines: out } };
}

export async function renderPage(page: PDFPageProxy, scale: number, canvas?: HTMLCanvasElement): Promise<HTMLCanvasElement> {
  const vp = page.getViewport({ scale });
  const c = canvas ?? document.createElement('canvas');
  c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
  await page.render({ canvas: c, viewport: vp }).promise;
  return c;
}

// ---- OCR ------------------------------------------------------------------------------------------------------------
// SIMD check: the same module wasm-feature-detect uses (i8x16 operation), so the matching tesseract core is loaded
const SIMD = (() => { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch { return false; } })();

export async function createOcr(langs: string[], onProgress?: (m: Tesseract.LoggerMessage) => void): Promise<Tesseract.Worker> {
  const T = (await import('tesseract.js')).default;
  return T.createWorker(langs, T.OEM.LSTM_ONLY, {
    workerPath: abs('vendor/tesseract/worker.min.js'),
    corePath: abs(`vendor/tesseract/tesseract-core-${SIMD ? 'simd-' : ''}lstm.wasm.js`),
    langPath: abs('api/docs/ocr'), gzip: false, workerBlobURL: false,
    // only when given: `logger: undefined` would replace tesseract.js' own no-op and fail on every progress message
    ...(onProgress ? { logger: onProgress } : {}),
  });
}

/** recognise the text of a rendered page; lines with word positions like the text layer */
export async function ocrCanvas(worker: Tesseract.Worker, c: HTMLCanvasElement): Promise<DocPage> {
  const { data } = await worker.recognize(c, {}, { text: true, blocks: true });
  const W = c.width, H = c.height;
  const lines: DocLine[] = [];
  for (const b of data.blocks ?? []) {
    for (const p of b.paragraphs) {
      for (const l of p.lines) {
        const words = l.words.filter((w) => w.text.trim());
        if (!words.length) continue;
        lines.push({ text: words.map((w) => w.text).join(' '), y: +(l.bbox.y1 / H).toFixed(4), h: +((l.bbox.y1 - l.bbox.y0) / H).toFixed(4), items: words.map((w) => ({ x: +(w.bbox.x0 / W).toFixed(4), w: +((w.bbox.x1 - w.bbox.x0) / W).toFixed(4), s: w.text })) });
      }
      if (lines.length && lines[lines.length - 1].text !== '') lines.push({ text: '', y: lines[lines.length - 1].y, h: 0, items: [] });   // paragraph end
    }
  }
  while (lines.length && lines[lines.length - 1].text === '') lines.pop();
  return { text: lines.map((l) => l.text).join('\n'), ocr: true, conf: Number.isFinite(data.confidence) ? Math.round(data.confidence) : null, layout: { lines } };
}

/** about 250 dpi for A4, at most 2600 px wide */
export const ocrScale = (page: PDFPageProxy) => Math.min(3.5, 2600 / page.getViewport({ scale: 1 }).width);

export interface ProcessOptions { ocr: boolean; maxOcrPages: number; langs: string[]; onStep?: (s: Step) => void; signal?: AbortSignal }

/** all pages of a PDF: text layer, OCR for pages without one (up to maxOcrPages) */
export async function processPdf(data: ArrayBuffer, o: ProcessOptions): Promise<{ pages: DocPage[]; info: PdfInfo }> {
  o.onStep?.({ phase: 'load' });
  const pdf = await openPdf(data);
  const meta: any = await pdf.getMetadata().catch(() => null);
  const info: PdfInfo = { title: typeof meta?.info?.Title === 'string' ? meta.info.Title.trim() || null : null, created: await pdfDate(meta?.info?.CreationDate), modified: await pdfDate(meta?.info?.ModDate), pages: pdf.numPages, textPages: 0, ocrPages: 0, ocrSkipped: 0 };
  const pages: DocPage[] = [];
  let worker: Tesseract.Worker | null = null, ocrPage = 0, ocrTried = 0;
  // the worker's messages: loading the core and the language data first, then the recognition of the current page
  const log = (m: Tesseract.LoggerMessage) => o.onStep?.(m.status === 'recognizing text' ? { phase: 'ocr', page: ocrPage, of: pdf.numPages, progress: m.progress } : { phase: 'ocr-init', progress: m.progress });
  try {
    for (let i = 1; i <= pdf.numPages; i++) {
      if (o.signal?.aborted) throw new DOMException('abgebrochen', 'AbortError');
      o.onStep?.({ phase: 'text', page: i, of: pdf.numPages });
      const page = await pdf.getPage(i);
      let p = await pageText(page);
      const chars = p.text.replace(/\s/g, '').length;
      if (chars >= MIN_TEXT_CHARS) info.textPages++;
      else if (o.ocr) {
        if (ocrTried >= o.maxOcrPages) info.ocrSkipped++;
        else {
          ocrTried++; ocrPage = i;
          worker ??= await createOcr(o.langs, log);
          o.onStep?.({ phase: 'ocr', page: i, of: pdf.numPages });
          const c = await renderPage(page, ocrScale(page));
          const r = await ocrCanvas(worker, c);
          c.width = c.height = 0;
          if (r.text.replace(/\s/g, '').length > chars) { p = r; info.ocrPages++; }
        }
      }
      pages.push(p);
      page.cleanup();
    }
  } finally {
    await worker?.terminate().catch(() => {});
    await pdf.loadingTask.destroy().catch(() => {});
  }
  return { pages, info };
}

if (typeof window !== 'undefined') (window as any).__atlasDocproc = { openPdf, pageText, renderPage, createOcr, ocrCanvas, ocrScale, processPdf }; // test hook
