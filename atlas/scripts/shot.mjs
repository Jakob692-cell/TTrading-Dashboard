// Headless screenshot helper for visual QA.
// usage: node scripts/shot.mjs <url> <out.png> [--w 1920] [--h 1080] [--wait 8000] [--eval "js"] [--full]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const args = process.argv.slice(2);
const url = args[0];
const out = args[1];
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
const w = Number(opt('w', 1920)), h = Number(opt('h', 1080)), wait = Number(opt('wait', 8000));
const evalJs = opt('eval', null);
const dsf = Number(opt('dsf', 1));

const browser = await chromium.launch({
  args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--no-sandbox'],
});
const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dsf });
const logs = [];
page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) logs.push(`[${m.type()}] ${m.text().slice(0, 300)}`); });
page.on('pageerror', (e) => logs.push(`[pageerror] ${String(e).slice(0, 400)}`));
page.on('requestfailed', (r) => logs.push(`[reqfail] ${r.url().slice(0, 160)} ${r.failure()?.errorText}`));
await page.goto(url, { waitUntil: 'load', timeout: 60000 });
if (evalJs) { try { const r = await page.evaluate(evalJs); if (r !== undefined) console.log('eval:', JSON.stringify(r)); } catch (e) { console.log('eval error:', String(e)); } }
await page.waitForTimeout(wait);
const post = opt('post', null);
if (post) { try { const r = await page.evaluate(post); if (r !== undefined) console.log('post:', JSON.stringify(r).slice(0, 4000)); } catch (e) { console.log('post error:', String(e)); } await page.waitForTimeout(Number(opt('postwait', 1500))); }
await page.screenshot({ path: out, fullPage: args.includes('--full') });
console.log(`shot ${out} ${w}x${h}`);
const uniq = [...new Set(logs)];
if (uniq.length) console.log(uniq.slice(0, 25).join('\n'));
await browser.close();
