const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../tataletak.js');
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} != ${b}`);
const row = (o) => ({ i: 0, met: 'OH', lit: 'Sandstone', desc: 'x', subs: [], tebal: o.to - o.from, ...o });

// Rentang halaman salah (mis. memakai batas bawah 1414) membuat log terpotong di cetakan.
test('40 m skala 1:100 tanpa foto: 2 halaman, 0-33 dan 33-40', () => {
  const h = T.susunHalaman([], { skala: 100, kedalaman: 40, adaFoto: false }).halaman;
  assert.deepEqual(h.map(x => [x.atas, x.bawah]), [[0, 33], [33, 40]]);
});
// Footer foto tidak diberi ruang -> foto menimpa log.
test('dengan foto halaman pertama hanya 0-26 m', () => {
  const h = T.susunHalaman([], { skala: 100, kedalaman: 40, adaFoto: true }).halaman;
  assert.deepEqual(h.map(x => [x.atas, x.bawah]), [[0, 26], [26, 40]]);
});
// Lapisan yang melewati batas halaman harus terpotong dan tetap utuh jumlahnya.
test('lapisan 20-40 m terpotong di 33 m dengan posisi y yang benar', () => {
  const h = T.susunHalaman([row({ from: 20, to: 40 })], { skala: 100, kedalaman: 40, adaFoto: false }).halaman;
  const [p1] = h[0].potongan, [p2] = h[1].potongan;
  near(p1.dari, 20); near(p1.ke, 33); near(p1.y, 388 + 20 * 30); near(p1.h, 13 * 30); assert.equal(p1.awal, true);
  near(p2.dari, 33); near(p2.ke, 40); near(p2.y, 30); near(p2.h, 7 * 30); assert.equal(p2.awal, false);
});
// Urutan/ukuran lapisan coring dan core loss tak tercatat salah -> gambar tidak cocok dengan data.
test('run coring: lapisan dan sisa core loss berurutan dan menjumlah ke tebal run', () => {
  const r = row({ from: 13.25, to: 13.95, met: 'CR', subs: [{ lit: 'Coal', t: 0.4, desc: 'a' }, { lit: 'Carbonaceous shale', t: 0.15, desc: 'b' }] });
  const p = T.susunHalaman([r], { skala: 100, kedalaman: 14, adaFoto: false }).halaman[0].potongan;
  assert.deepEqual(p.map(x => x.jenis), ['CR', 'CR', 'LOSS']);
  assert.deepEqual(p.map(x => x.lit), ['Coal', 'Carbonaceous shale', 'Core loss']);
  near(p[0].y, 388 + 13.25 * 30); near(p[0].h, 12); near(p[1].h, 4.5); near(p[2].h, 4.5);
  near(p[2].y + p[2].h, 388 + 13.95 * 30);
});
// Core loss yang dicatat pengguna tetap di urutannya dan tidak menambah loss ganda.
test('core loss yang dicatat berada di urutannya, tanpa loss tambahan bila run penuh', () => {
  const r = row({ from: 0, to: 1, met: 'CR', subs: [{ lit: 'Coal', t: 0.7 }, { lit: 'Core loss', t: 0.3 }] });
  const p = T.susunHalaman([r], { skala: 100, kedalaman: 1, adaFoto: false }).halaman[0].potongan;
  assert.deepEqual(p.map(x => x.jenis), ['CR', 'LOSS']);
});
// Lapisan di dalam run yang melebihi run harus dipotong di batas run.
test('lapisan melebihi run dipotong di batas run', () => {
  const r = row({ from: 0, to: 1, met: 'CR', subs: [{ lit: 'Coal', t: 5 }] });
  const p = T.susunHalaman([r], { skala: 100, kedalaman: 1, adaFoto: false }).halaman[0].potongan;
  assert.equal(p.length, 1); near(p[0].ke, 1);
});
// Review Focus 2: tinggi negatif/nol.
test('baris dengan To <= From tidak menghasilkan potongan', () => {
  const h = T.susunHalaman([row({ from: 5, to: 3 }), row({ from: 4, to: 4 })], { skala: 100, kedalaman: 10, adaFoto: false }).halaman[0];
  assert.equal(h.potongan.length, 0); assert.equal(h.lapisan.length, 0);
});
// Review Focus 4: kedalaman ekstrem tidak boleh berulang tanpa henti.
test('2000 m skala 1:50 dibatasi 40 halaman', () => assert.equal(T.susunHalaman([], { skala: 50, kedalaman: 2000, adaFoto: false }).halaman.length, 40));
// Batas 40 tidak boleh memotong data yang masih muat: 16 m + 27 x 22 m menutup 600 m dalam 28 halaman.
test('600 m skala 1:50 memakai 28 halaman dan berakhir di 600', () => {
  const h = T.susunHalaman([], { skala: 50, kedalaman: 600, adaFoto: false }).halaman;
  assert.equal(h.length, 28); assert.equal(h[27].bawah, 600);
});
// Kedalaman 0 (belum ada data) tetap menghasilkan satu halaman agar layar tidak kosong.
test('kedalaman 0 tetap satu halaman 0-1 m', () => {
  const h = T.susunHalaman([], { skala: 100, kedalaman: 0, adaFoto: false }).halaman;
  assert.deepEqual(h.map(x => [x.atas, x.bawah]), [[0, 1]]);
});
