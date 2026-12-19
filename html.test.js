const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
const ada = f => fs.existsSync(__dirname + '/../' + f);

// Kontrak HTML-JS: id ganda atau id yang dicari tetapi tidak ada adalah penyebab layar kosong sebelumnya.
test('id di index.html unik', () => assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), []));
test('setiap $("id") di app.js ada di index.html', () => {
  const js = fs.readFileSync(__dirname + '/../app.js', 'utf8');
  const dicari = [...js.matchAll(/\$\('([a-z0-9-]+)'\)/g)].map(m => m[1]);
  assert.ok(dicari.length > 15);
  assert.deepEqual([...new Set(dicari)].filter(x => !ids.includes(x)), []);
});
test('tombol bar bawah menunjuk bagian yang ada', () => {
  const t = [...html.matchAll(/data-t="([^"]+)"/g)].map(m => m[1]);
  assert.equal(t.length, 4); assert.deepEqual(t.filter(x => !ids.includes(x)), []);
});
// Logo/ikon/skrip yang tidak ikut terunggah ke GitHub membuat aplikasi rusak seperti logo patah sebelumnya.
test('semua file lokal yang dirujuk index.html dan manifest ada', () => {
  const rujuk = [...html.matchAll(/(?:src|href)="([^":#]+\.[a-z]+)"/g)].map(m => m[1]);
  const manifest = ada('manifest.json') ? JSON.parse(fs.readFileSync(__dirname + '/../manifest.json', 'utf8')).icons.map(i => i.src) : ['manifest.json'];
  assert.deepEqual([...rujuk, ...manifest, 'logo.png'].filter(f => !ada(f)), []);
});
