const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../state.js');
const H = require('../hitung.js');

const lama = () => ({
  color: '#ff0000', mode: 'dark', logo: 'logo.png',
  info: { loc: 'PAGUNTAKA', hole: 'B18', bit: 0.15, pipe: 1.5, scale: '' },
  layers: [{ lit: 'Soil', desc: 'x', met: 'OH', got: '', n: 2, s: 0.1, fn: '', fs: '' }],
});

// Review Focus 5: data lama tanpa core barrel harus terbuka dengan nilai bawaan, bukan NaN.
test('data lama: core barrel bawaan 1,5 dan loc lama menjadi location', () => {
  const s = S.migrasi(lama());
  assert.equal(s.info.barrel, 1.5); assert.equal(s.info.location, 'PAGUNTAKA'); assert.equal(s.info.hole, 'B18');
  assert.equal(s.warna, '#ff0000'); assert.equal(s.mode, 'dark');
});
// Isian pengguna jangan tertimpa bawaan (mis. mata bor diubah).
test('isian pengguna dipertahankan', () => { const r = lama(); r.info.bit = 0.2; r.info.barrel = 1.2; const s = S.migrasi(r); assert.deepEqual([s.info.bit, s.info.barrel], [0.2, 1.2]); });
// Run coring versi lama (satu lithology + got) harus tetap punya core yang sama setelah migrasi.
test('coring lama tanpa subs menjadi satu lapisan dengan core yang sama', () => {
  const r = lama(); r.layers = [{ met: 'CR', lit: 'Coal', desc: 'black', got: 0.85, n: 10, s: 0.9, fn: '', fs: '' }];
  const s = S.migrasi(r);
  assert.deepEqual(s.layers[0].subs, [{ lit: 'Coal', t: 0.85, desc: 'black' }]);
  near(H.hitungLapisan(s.layers, { bit: 0.15, pipa: 1.5, barrel: 1.5 })[0].got, 0.85);
});
function near(a, b) { assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`); }
// Data rusak tidak boleh membuat aplikasi gagal terbuka.
test('data rusak atau kosong memberi keadaan awal', () => {
  for (const x of [null, undefined, 'rusak', 42, {}, { layers: 'x' }]) assert.deepEqual(S.migrasi(x), S.awal(), String(x));
});
// Layar kosong setelah semua lapisan dihapus adalah keadaan sah, bukan data rusak.
test('daftar lapisan kosong dipertahankan', () => assert.deepEqual(S.migrasi({ ...lama(), layers: [] }).layers, []));
// Migrasi mengubah data asli -> penyimpanan lama ikut berubah diam-diam.
test('migrasi tidak mengubah masukan', () => { const r = lama(), salin = JSON.parse(JSON.stringify(r)); S.migrasi(r); assert.deepEqual(r, salin); });
// Keadaan awal berbagi objek -> mengedit satu sesi merusak yang lain.
test('awal() menghasilkan objek terpisah', () => { const a = S.awal(); a.info.hole = 'X'; a.layers.push({}); assert.equal(S.awal().info.hole, ''); assert.equal(S.awal().layers.length, 1); });
// Foto: batas 5 dan hanya teks (data URL) yang valid.
test('batasiFoto: maksimal 5, urutan dipertahankan, bukan-teks dibuang', () => {
  assert.deepEqual(S.batasiFoto(['a', 'b', 'c', 'd', 'e', 'f', 'g']), ['a', 'b', 'c', 'd', 'e']);
  assert.deepEqual(S.batasiFoto(['a', null, '', 7, 'b']), ['a', 'b']);
  assert.deepEqual(S.batasiFoto('bukan array'), []);
  assert.deepEqual(S.batasiFoto(['a', 'b', 'c'], 2), ['a', 'b']);
});
// Foto dari data lama (kunci 'photos') ikut terbawa dan dibatasi.
test('foto lama dibawa dan dibatasi 5', () => { const r = lama(); r.photos = ['1', '2', '3', '4', '5', '6']; assert.equal(S.migrasi(r).foto.length, 5); });
