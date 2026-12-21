// Copies the runtime files of pdf.js and tesseract.js (Document Intelligence) into web/public/vendor, so that PDF
// reading and text recognition run fully from the local server – no CDN. Idempotent (version stamp).
//   pdf.js:       worker, wasm image decoders (JBIG2, JPEG 2000, colour management), CMaps, standard fonts
//   tesseract.js: worker and the LSTM cores with and without SIMD (the language data comes through the server,
//                 GET /api/docs/ocr/<lang>.traineddata, from the official tessdata_fast repository)
// Licence texts are copied alongside (Apache-2.0 / BSD / MIT notices of the redistributed files).
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nm = (...p) => path.join(root, 'node_modules', ...p);
const dst = path.join(root, 'web', 'public', 'vendor');
const ver = (p) => JSON.parse(readFileSync(nm(p, 'package.json'), 'utf8')).version;
const versions = `pdfjs-dist ${ver('pdfjs-dist')} · tesseract.js ${ver('tesseract.js')} · tesseract.js-core ${ver('tesseract.js-core')}`;
const stamp = path.join(dst, '.version');

if (existsSync(stamp) && readFileSync(stamp, 'utf8') === versions) {
  console.log(`[copy-vendor] ${versions} already present`);
} else {
  rmSync(dst, { recursive: true, force: true });
  const copy = (from, to) => { mkdirSync(path.dirname(to), { recursive: true }); cpSync(from, to, { recursive: true }); };
  // pdf.js
  copy(nm('pdfjs-dist', 'build', 'pdf.worker.min.mjs'), path.join(dst, 'pdfjs', 'pdf.worker.min.mjs'));
  for (const f of ['jbig2.wasm', 'openjpeg.wasm', 'qcms_bg.wasm', 'LICENSE_JBIG2', 'LICENSE_OPENJPEG', 'LICENSE_QCMS', 'LICENSE_PDFJS_JBIG2', 'LICENSE_PDFJS_OPENJPEG', 'LICENSE_PDFJS_QCMS']) copy(nm('pdfjs-dist', 'wasm', f), path.join(dst, 'pdfjs', 'wasm', f));
  copy(nm('pdfjs-dist', 'cmaps'), path.join(dst, 'pdfjs', 'cmaps'));
  copy(nm('pdfjs-dist', 'standard_fonts'), path.join(dst, 'pdfjs', 'standard_fonts'));
  copy(nm('pdfjs-dist', 'LICENSE'), path.join(dst, 'pdfjs', 'LICENSE'));
  // tesseract.js
  copy(nm('tesseract.js', 'dist', 'worker.min.js'), path.join(dst, 'tesseract', 'worker.min.js'));
  copy(nm('tesseract.js', 'dist', 'worker.min.js.LICENSE.txt'), path.join(dst, 'tesseract', 'worker.min.js.LICENSE.txt'));
  for (const f of ['tesseract-core-simd-lstm.wasm.js', 'tesseract-core-lstm.wasm.js']) copy(nm('tesseract.js-core', f), path.join(dst, 'tesseract', f));
  copy(nm('tesseract.js', 'LICENSE.md'), path.join(dst, 'tesseract', 'LICENSE-tesseract.js.md'));
  copy(nm('tesseract.js-core', 'LICENSE'), path.join(dst, 'tesseract', 'LICENSE-tesseract.js-core'));
  writeFileSync(stamp, versions);
  console.log(`[copy-vendor] copied ${versions} to web/public/vendor`);
}
