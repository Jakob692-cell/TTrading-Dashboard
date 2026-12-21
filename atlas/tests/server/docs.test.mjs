// Unit tests of the document import (server/api/docs.mjs): format detection, the readers for HTML, CSV, JSON and XML,
// and the check that only public addresses are fetched. The small inputs below exist only inside these tests; the
// running app reads the documents the user imports.
//   node --test tests/server/
import test from 'node:test';
import assert from 'node:assert/strict';
import { sniff, readHtml, readCsv, readJsonDoc, readXmlDoc, privateIp, checkPublicUrl, fetchPublic } from '../../server/api/docs.mjs';

const B = (s) => Buffer.from(s, 'latin1');

test('format detection: by content first, never trusting a false PDF name', () => {
  assert.equal(sniff(B('%PDF-1.7\n%âãÏÓ\n1 0 obj')), 'pdf');
  assert.equal(sniff(B('PK\x03\x04\x14\x00'), 'bericht.docx'), null);              // Office / ZIP is not read
  assert.equal(sniff(B('hello'), 'bericht.pdf'), null);                           // claims to be PDF, is not
  assert.equal(sniff(B('hello'), 'x', 'application/pdf'), null);
  assert.equal(sniff(B('<!DOCTYPE html><html><head><title>t</title></head></html>')), 'html');
  assert.equal(sniff(B('{"records":[{"a":1}]}')), 'json');
  assert.equal(sniff(B('{"broken": '), 'daten.json'), null);                      // named JSON but not parseable
  assert.equal(sniff(B('<?xml version="1.0"?><root><a>1</a></root>')), 'xml');
  assert.equal(sniff(B('jahr;wert\n2024;1\n'), 'reihe.csv'), 'csv');
  assert.equal(sniff(B('Ein kurzer Text.'), 'notiz.txt'), 'txt');
  assert.equal(sniff(Buffer.from(Array.from({ length: 4000 }, (_, i) => i % 9))), null); // binary noise
});

test('XML: values in attributes become text and table columns (ECB-style files)', () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<gesmes:Envelope xmlns:gesmes="http://www.gesmes.org/xml/2002-08-01" xmlns="http://www.ecb.int/vocabulary/2002-08-01/eurofxref">
  <gesmes:subject>Reference rates</gesmes:subject>
  <Cube><Cube time="2026-01-02"><Cube currency="AAA" rate="1.5"/><Cube currency="BBB" rate="160.25"/><Cube currency="CCC" rate="0.75"/></Cube></Cube>
</gesmes:Envelope>`;
  const r = readXmlDoc(xml);
  const text = r.pages.join('\n');
  assert.match(text, /Cube \[time=2026-01-02\]/);
  assert.match(text, /Cube \[currency=AAA, rate=1\.5\]/);
  assert.doesNotMatch(text, /xmlns/);                                              // namespace declarations are noise
  assert.equal(r.tables.length, 1);
  assert.deepEqual(r.tables[0].header, ['@currency', '@rate']);
  assert.deepEqual(r.tables[0].rows, [['AAA', '1.5'], ['BBB', '160.25'], ['CCC', '0.75']]);
  assert.equal(r.tables[0].total, 3);
});

test('XML: records with child elements, optional fields included', () => {
  const xml = '<list><item><name>A</name><v>1</v></item><item><name>B</name><v>2</v><note>x</note></item><item><name>C</name><v>3</v></item></list>';
  const r = readXmlDoc(xml);
  assert.deepEqual(r.tables[0].header, ['name', 'v', 'note']);
  assert.deepEqual(r.tables[0].rows[1], ['B', '2', 'x']);
  assert.deepEqual(r.tables[0].rows[2], ['C', '3', '']);
});

test('CSV: delimiter detection, quoted cells, header and row count', () => {
  const r = readCsv('Land;Wert;Hinweis\nA;1,5;"mit ; Semikolon"\nB;2;\n', 'reihe.csv');
  assert.equal(r.meta.delimiter, ';');
  assert.deepEqual(r.tables[0].header, ['Land', 'Wert', 'Hinweis']);
  assert.deepEqual(r.tables[0].rows[0], ['A', '1,5', 'mit ; Semikolon']);
  assert.equal(r.tables[0].total, 2);
  assert.equal(readCsv('a,b\n1,2\n', 'x.csv').meta.delimiter, ',');
  assert.equal(readCsv('a\tb\n1\t2\n', 'x.tsv').meta.delimiter, '\t');
});

test('JSON: the first array of records becomes a table, nested values as JSON', () => {
  const r = readJsonDoc(JSON.stringify({ meta: { n: 2 }, data: { items: [{ id: 1, name: 'A', geo: { x: 1 } }, { id: 2, name: 'B', extra: true }] } }));
  assert.deepEqual(r.tables[0].header, ['id', 'name', 'geo', 'extra']);
  assert.deepEqual(r.tables[0].rows[0], ['1', 'A', '{"x":1}', '']);
  assert.equal(r.meta.records, 2);
  assert.match(r.pages[0], /"name": "A"/);
});

test('HTML: title and publication date from the page, scripts dropped, tables with header', () => {
  const html = `<!doctype html><html><head><title>Pressemitteilung Nr. 1</title><meta property="article:published_time" content="2026-01-05T09:00:00+01:00">
<script>var secret = 1;</script><style>p{}</style></head><body><h1>Überschrift</h1><p>Erster Absatz mit Text.</p>
<table><tr><th>Jahr</th><th>Wert</th></tr><tr><td>2024</td><td>1,5</td></tr><tr><td>2025</td><td>1,7</td></tr></table></body></html>`;
  const r = readHtml(html);
  assert.equal(r.meta.title, 'Pressemitteilung Nr. 1');
  assert.equal(r.meta.published, '2026-01-05T09:00:00+01:00');
  const text = r.pages.join('\n');
  assert.match(text, /Erster Absatz mit Text\./);
  assert.doesNotMatch(text, /secret/);
  assert.deepEqual(r.tables[0].header, ['Jahr', 'Wert']);
  assert.deepEqual(r.tables[0].rows, [['2024', '1,5'], ['2025', '1,7']]);
});

test('only public addresses are fetched', async () => {
  for (const ip of ['10.1.2.3', '127.0.0.1', '192.168.0.10', '172.20.0.1', '169.254.169.254', '100.64.0.1', '0.0.0.0', '::1', 'fd00::1', 'fe80::1', '::ffff:127.0.0.1']) assert.equal(privateIp(ip), true, ip);
  for (const ip of ['8.8.8.8', '93.184.216.34', '2001:4860:4860::8888']) assert.equal(privateIp(ip), false, ip);
  for (const u of ['file:///etc/passwd', 'ftp://example.org/x', 'http://localhost:8484/api/docs', 'http://intranet.local/x', 'http://127.0.0.1/', 'http://[::1]/', 'http://169.254.169.254/latest/meta-data/', 'kein link']) {
    await assert.rejects(checkPublicUrl(u), undefined, u);
  }
  assert.equal((await checkPublicUrl('https://93.184.216.34/bericht.pdf')).hostname, '93.184.216.34');
});

test('fetching by address: every redirect target is checked, at most five redirects', async () => {
  const resp = (status, location, data = Buffer.from('ok')) => ({ status, data, headers: new Headers(location ? { location } : {}), url: '' });
  const run = (chain, start = 'https://93.184.216.34/a') => {
    const asked = [];
    const deps = {
      fetchUp: async (href) => { asked.push(href); const next = chain.shift(); if (!next) throw new Error('no more'); return next; },
      // the address check without name resolution: literal addresses only, as in these tests
      checkPublicUrl: (href) => checkPublicUrl(href),
    };
    return { asked, p: fetchPublic(new URL(start), deps) };
  };
  // public → public: followed, the final address is reported
  let t = run([resp(302, 'https://93.184.216.35/b.pdf'), resp(200)]);
  let r = await t.p;
  assert.equal(r.at.href, 'https://93.184.216.35/b.pdf');
  assert.deepEqual(t.asked, ['https://93.184.216.34/a', 'https://93.184.216.35/b.pdf']);
  // relative redirect
  t = run([resp(301, '/c.pdf'), resp(200)]);
  assert.equal((await t.p).at.href, 'https://93.184.216.34/c.pdf');
  // public → this computer, the local network or a metadata address: refused before the second request
  for (const target of ['http://127.0.0.1:8484/api/docs', 'http://192.168.1.1/', 'http://169.254.169.254/latest/meta-data/', 'http://[::1]/', 'file:///etc/passwd']) {
    t = run([resp(302, target), resp(200)]);
    await assert.rejects(t.p, (e) => e.status === 400 && /Weiterleitung/.test(e.message), target);
    assert.equal(t.asked.length, 1, target);
  }
  // endless redirects and redirects without a target
  t = run(Array.from({ length: 8 }, (_, k) => resp(307, `https://93.184.216.34/r${k}`)));
  await assert.rejects(t.p, (e) => e.status === 502 && /Weiterleitungen/.test(e.message));
  assert.equal(t.asked.length, 6);
  t = run([resp(302, null)]);
  await assert.rejects(t.p, (e) => e.status === 502);
});
