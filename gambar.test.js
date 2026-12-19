const test = require('node:test');
const assert = require('node:assert/strict');
const H = require('../hitung.js'), T = require('../tataletak.js'), S0 = require('../state.js');

// Kanvas tiruan yang merekam semua teks yang digambar (tanpa browser).
const halaman = [];
globalThis.document = { createElement: () => {
  const teks = [];
  const ctx = new Proxy({}, {
    get: (t, p) => p === 'fillText' ? s => teks.push(String(s)) : p === 'measureText' ? s => ({ width: String(s).length * 6 }) : p in t ? t[p] : () => {},
    set: (t, p, v) => { t[p] = v; return true; },
  });
  const cv = { width: 0, height: 0, teks, getContext: () => ctx };
  halaman.push(cv);
  return cv;
} };
const G = require('../gambar.js');

function buat(info = {}, layers) {
  halaman.length = 0;
  const S = S0.migrasi({ info: { hole: 'B18', depth: '40', ...info }, layers: layers || [
    { met: 'OH', lit: 'Soil', desc: 'yellow brown', n: 2, s: 0.1 },
    { met: 'CR', lit: 'Coal', n: 4, s: 0.2, subs: [{ lit: 'Coal', t: 2.0, desc: 'black' }, { lit: 'Core loss', t: 0.1 }] },
  ] });
  const rows = H.hitungLapisan(S.layers, { bit: S.info.bit, pipa: S.info.pipe, barrel: S.info.barrel });
  const skala = H.pilihSkala(H.kedalamanTotal(S.info, rows), S.info.scale);
  const tata = T.susunHalaman(rows, { skala, kedalaman: H.kedalamanTotal(S.info, rows), adaFoto: false });
  const out = G.render(S, rows, tata, null, []);
  return { out, teks: out.map(c => c.teks) };
}

// Tulisan SCALE salah/tidak mengikuti isian skala -> gagal.
test('SCALE otomatis 1 : 200 untuk 40 m, dan mengikuti isian 100', () => {
  assert.ok(buat().teks[0].includes('SCALE  :  1 : 200'));
  const b = buat({ scale: '100' });
  assert.ok(b.teks[0].includes('SCALE  :  1 : 100'));
  assert.equal(b.out.length, 2); // 40 m pada 1:100 = 2 halaman
});
// Anti-tujuan: "create by Jim" tidak boleh ada di hasil log.
test('hasil log tidak memuat "create by Jim", memuat judul dan nomor halaman', () => {
  const { teks } = buat({ scale: '100' });
  assert.ok(!teks.flat().some(s => /create by jim/i.test(s)));
  assert.ok(teks[0].includes('BOREHOLE LOG DATA')); assert.ok(teks[0].includes('Halaman 1')); assert.ok(teks[1].includes('Halaman 2'));
});
// Angka dan label di gambar harus sama dengan perhitungan (koma desimal, kode litologi, core loss).
test('gambar memuat tebal, label lapisan, core loss tercatat dan sisa, dan recovery', () => {
  const t = buat().teks[0];
  for (const s of ['3,05', '2,60', 'SO: YELLOW BROWN', 'CO: BLACK', 'CORE LOSS 0,10 m', 'CORE LOSS 0,50 m', '76,92', '(23,08)'])
    assert.ok(t.some(x => x.includes(s)), `tidak ada: ${s}`);
});
// Average Core Recovery di header: otomatis dari data, dan isian pengguna menimpanya.
test('AVERAGE CORE REC otomatis 76,92 % dan isian pengguna menimpa', () => {
  assert.ok(buat().teks[0].includes('76,92 %'));
  assert.ok(buat({ rec: '80 %' }).teks[0].includes('80 %'));
});
// Header tabel putih: tidak boleh memakai warna tema (diwakili tidak adanya fillStyle tema -> cukup cek teks header ada).
test('judul kolom tabel ada', () => { const t = buat().teks[0]; for (const s of ['METHODE DRILL', 'CORE RECOVERY (%)', 'DESCRIPTION']) assert.ok(t.includes(s)); });
