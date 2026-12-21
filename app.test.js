const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

// DOM tiruan: cukup untuk menjalankan app.js apa adanya dan menembakkan kejadian pengguna.
const els = {};
const kanvas = () => ({ width: 0, height: 0, getContext: () => new Proxy({}, { get: (t, p) => p === 'measureText' ? s => ({ width: String(s).length * 6 }) : p in t ? t[p] : () => {}, set: (t, p, v) => { t[p] = v; return true; } }) });
const el = id => els[id] ??= { id, innerHTML: '', textContent: '', value: '', style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { toggle() {}, add() {}, remove() {} }, handlers: {}, children: [],
  addEventListener(t, f) { (this.handlers[t] ??= []).push(f); }, replaceChildren(...c) { this.children = c; }, click() {}, close() {}, showModal() {}, setAttribute() {} };
const tembak = (id, tipe, evt) => { const e = el(id); [...(e.handlers[tipe] || []), ...(e['on' + tipe] ? [e['on' + tipe]] : [])].forEach(f => f(evt)); };
const simpan = {};
globalThis.localStorage = { getItem: k => simpan[k] ?? null, setItem: (k, v) => { simpan[k] = v; } };
globalThis.document = { getElementById: el, querySelector: () => el('meta'), querySelectorAll: () => [], documentElement: el('html'), createElement: kanvas };
globalThis.Image = class { set src(v) { this._s = v; } get src() { return this._s; } };
globalThis.navigator = {}; globalThis.scrollTo = () => {};
Object.assign(globalThis, { Hitung: require('./hitung.js'), Tata: require('./tataletak.js'), Xl: require('./excel-data.js'), State: require('./state.js'), Gambar: require('./gambar.js'), Simpanan: require('./simpanan.js'), Warna: require('./warna.js'), Zoom: require('./zoom.js'), Ekspor: require('./ekspor.js') });
const tunggu = () => new Promise(r => setTimeout(r, 350));

// Menjalankan app.js sungguhan: galat acuan/ketik apa pun membuat test ini gagal.
test('app.js berjalan: lapisan awal terhitung, halaman tergambar, skala otomatis', async () => {
  eval(fs.readFileSync(__dirname + '/app.js', 'utf8'));
  await tunggu();
  assert.equal(el('out-t-0').textContent, '3,05 m');
  assert.equal(el('pages').children.length, 1);
  assert.match(el('skala-info').textContent, /Skala dipakai: 1 : \d+ \(otomatis\)/);
  assert.match(el('avg').innerHTML, /Belum ada lapisan coring/);
});
// Mengganti metode ke coring harus membangun ulang kartu dan memakai rumus coring (2,75 m).
test('ganti ke coring: kartu coring muncul, To memakai rumus coring, average dihitung', () => {
  tembak('layers', 'input', { target: { dataset: { i: '0', k: 'met' }, value: 'CR' } });
  assert.match(el('layers').innerHTML, /Tambah lapisan coring/);
  assert.equal(el('out-t-0').textContent, '2,75 m');
  assert.match(el('avg').innerHTML, /0,00 %/);
});
test('isi tebal lapisan coring dan tambah lapisan dalam run: recovery berubah', () => {
  tembak('layers', 'input', { target: { dataset: { i: '0', j: '0', k: 't' }, value: '2' } });
  assert.match(el('avg').innerHTML, /72,73 %/); // 2 / 2,75
  tembak('layers', 'click', { target: { dataset: { addsub: '0' } } });
  assert.equal((el('layers').innerHTML.match(/class="sub"/g) || []).length, 2);
});
// Review Focus: kolom skala/mata bor yang tidak tersambung adalah bug sebelumnya.
test('isian skala dan mata bor tersambung ke hasil', async () => {
  tembak('pipe', 'input', { target: { dataset: { k: 'scale' }, value: '100' } });
  assert.match(el('skala-info').textContent, /^Skala dipakai: 1 : 100$/);
  tembak('pipe', 'input', { target: { dataset: { k: 'bit' }, value: '0.25' } });
  assert.equal(el('out-t-0').textContent, '2,65 m'); // coring n=2: 1,5 x 1 + (1,5 - 0,25) - 0,1
});
test('tombol tambah dan hapus lapisan', () => {
  el('add').onclick(); assert.equal((el('layers').innerHTML.match(/Lapisan \d+: metode/g) || []).length, 2);
  tembak('layers', 'click', { target: { dataset: { del: '1' } } }); assert.equal((el('layers').innerHTML.match(/Lapisan \d+: metode/g) || []).length, 1);
});
test('data tersimpan di penyimpanan browser', () => assert.ok(JSON.parse(simpan.lithology).layers.length === 1));
// Review akhir: isian Drilling Depth 1 m dengan lapisan sampai 60,15 m harus memilih skala untuk 60,15 m (1:250), bukan 1:50.
test('Drilling Depth lebih dangkal dari lapisan tidak mengacaukan skala', () => {
  tembak('pipe', 'input', { target: { dataset: { k: 'scale' }, value: '' } });
  tembak('layers', 'input', { target: { dataset: { i: '0', k: 'met' }, value: 'OH' } });
  tembak('layers', 'input', { target: { dataset: { i: '0', k: 'n' }, value: '40' } });
  tembak('info', 'input', { target: { dataset: { k: 'depth' }, value: '1' } });
  assert.equal(el('skala-info').textContent, 'Skala dipakai: 1 : 250 (otomatis)');
});
