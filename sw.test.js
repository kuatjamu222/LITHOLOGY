const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const baca = f => fs.readFileSync(__dirname + '/' + f, 'utf8');

// Menjalankan sw.js sungguhan dengan lingkungan service worker tiruan.
const handlers = {}; let cache = null;
globalThis.self = { addEventListener: (t, f) => { handlers[t] = f; }, skipWaiting() {}, clients: { claim() {} } };
globalThis.caches = { open: async () => ({ addAll: async l => { cache = l; }, add: async u => { cache ??= []; if (!cache.includes(u)) cache.push(u); } }), keys: async () => [], delete: async () => true, match: async r => 'dari-cache:' + r };
eval(baca('sw.js'));

// File yang tidak masuk cache membuat aplikasi rusak saat offline di lapangan.
test('cache offline memuat semua berkas lokal yang dipakai index.html', async () => {
  await handlers.install({ waitUntil: p => p });
  const html = baca('index.html');
  const lokal = [...html.matchAll(/(?:src|href)="([^":#]+\.[a-z]+)"/g)].map(m => m[1]);
  assert.ok(lokal.length >= 10);
  assert.deepEqual([...lokal, 'logo.png', 'icon.png', 'manifest.json'].filter(f => !cache.includes(f)), []);
  assert.deepEqual(cache.filter(f => !/^https:/.test(f) && f !== './').filter(f => !fs.existsSync(__dirname + '/' + f)), []);
  assert.ok(cache.includes('ekspor.js'));
  assert.deepEqual(cache.filter(u => /^https?:/.test(u)), []);
});
// Tanpa jaringan harus jatuh ke cache; dengan jaringan harus memakai versi terbaru.
test('fetch: jaringan lebih dulu, cadangan dari cache saat offline', async () => {
  globalThis.fetch = () => Promise.reject(new Error('offline'));
  let hasil; handlers.fetch({ request: 'app.js', respondWith: p => { hasil = p; } });
  assert.equal(await hasil, 'dari-cache:app.js');
  globalThis.fetch = async r => 'dari-jaringan:' + r;
  handlers.fetch({ request: 'app.js', respondWith: p => { hasil = p; } });
  assert.equal(await hasil, 'dari-jaringan:app.js');
});
