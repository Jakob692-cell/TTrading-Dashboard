// Copies CesiumJS runtime assets (workers, textures, third-party wasm) into web/public/cesium
// so that the app runs fully offline from the local server. Idempotent.
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'node_modules', 'cesium', 'Build', 'Cesium');
const dst = path.join(root, 'web', 'public', 'cesium');
const version = JSON.parse(readFileSync(path.join(root, 'node_modules', 'cesium', 'package.json'), 'utf8')).version;
const stamp = path.join(dst, '.version');

if (existsSync(stamp) && readFileSync(stamp, 'utf8') === version) {
  console.log(`[copy-cesium] assets for cesium ${version} already present`);
} else {
  mkdirSync(dst, { recursive: true });
  for (const dir of ['Assets', 'Workers', 'ThirdParty']) {
    cpSync(path.join(src, dir), path.join(dst, dir), { recursive: true });
  }
  writeFileSync(stamp, version);
  console.log(`[copy-cesium] copied cesium ${version} assets to web/public/cesium`);
}
