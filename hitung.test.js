const test = require('node:test');
const assert = require('node:assert/strict');
const H = require('../hitung.js');
const cfg = { bit: 0.15, pipa: 1.5, barrel: 1.5 };
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} != ${b}`);

// Kedalaman: rumus open hole salah (mis. lupa menambah mata bor) harus gagal.
test('open hole: mata bor + pipa x jumlah - sisa', () => near(H.kedalaman(9, 0.4, cfg, false), 13.25));
// Rumus coring salah (mis. masih menambah mata bor) harus gagal.
test('coring: satu batang diganti core barrel, mata bor tidak ditambah', () => near(H.kedalaman(10, 0.9, cfg, true), 13.95));
// Input kosong/teks yang menjadi NaN harus gagal.
test('input kosong atau teks dianggap 0, bukan NaN', () => near(H.kedalaman('', 'abc', cfg, false), 0.15));
// Coring dengan 0 pipa tidak boleh menghasilkan pipa x (-1).
test('coring dengan 0 pipa memakai rumus open hole', () => near(H.kedalaman(0, 0, cfg, true), 0.15));

const dua = [
  { met: 'OH', lit: 'Soil', n: 2, s: 0.1, fn: '', fs: '' },
  { met: 'CR', lit: 'Coal', n: 4, s: 0.2, fn: '', fs: '', subs: [] },
];
// From otomatis: kalau From tidak mengikuti To sebelumnya, tebal salah.
test('From otomatis mengikuti To lapisan sebelumnya', () => {
  const r = H.hitungLapisan(dua, cfg);
  near(r[0].from, 0); near(r[0].to, 3.05);
  near(r[1].from, 3.05); near(r[1].to, 5.65); near(r[1].tebal, 2.6);
});
// From manual diabaikan -> gagal.
test('From manual dipakai bila fn diisi', () => {
  const r = H.hitungLapisan([{ met: 'OH', lit: 'Soil', n: 4, s: 0, fn: 2, fs: 0 }], cfg);
  near(r[0].from, 3.15);
});
// Lapisan terbalik tanpa peringatan membuat tinggi negatif di gambar.
test('To <= From memberi peringatan', () => {
  const r = H.hitungLapisan([{ met: 'OH', lit: 'Soil', n: 0, s: 0, fn: 3, fs: 0 }], cfg);
  assert.equal(r[0].peringatan.length, 1);
});
// Nomor run salah bila open hole ikut dihitung.
test('nomor run hanya untuk coring', () => {
  const r = H.hitungLapisan([{ met: 'OH', n: 1, s: 0 }, { met: 'CR', n: 3, s: 0, subs: [] }, { met: 'CR', n: 5, s: 0, subs: [] }], cfg);
  assert.deepEqual(r.map(x => x.run), ['', 1, 2]);
});
// Review Focus 1: pipa kosong/negatif/teks tidak boleh NaN dan harus diperingatkan.
for (const [nama, n] of [['kosong', ''], ['teks', 'abc'], ['negatif', -2]]) {
  test(`jumlah pipa ${nama}: nilai terhingga dan ada peringatan`, () => {
    const r = H.hitungLapisan([{ met: 'OH', lit: 'Soil', n, s: 0, fn: '', fs: '' }], cfg)[0];
    assert.ok(Number.isFinite(r.to) && Number.isFinite(r.tebal));
    assert.ok(r.peringatan.length >= 1);
  });
}

// ---- Task 2: recovery, loss, rata-rata ----
// Recovery memakai pembagi salah (mis. jumlah pipa) atau loss tercatat dihitung sebagai core -> gagal.
test('recovery dan loss satu run (loss tercatat bukan core)', () => {
  const r = H.hitungLapisan([{ met: 'OH', n: 2, s: 0.1 }, { met: 'CR', n: 4, s: 0.2, subs: [{ lit: 'Coal', t: 2.0 }, { lit: 'Core loss', t: 0.1 }] }], cfg)[1];
  near(r.got, 2.0); near(r.loss, 0.6); near(r.rec, 76.923, 0.001);
});
// Review Focus 3: run kosong harus 100% loss dan recovery 0, bukan NaN.
test('run coring tanpa lapisan: seluruh run core loss', () => {
  const r = H.hitungLapisan([{ met: 'CR', n: 2, s: 0, subs: [] }], cfg)[0];
  assert.equal(r.got, 0); assert.equal(r.rec, 0); near(r.loss, r.tebal);
});
// Core melebihi kemajuan tanpa peringatan menyembunyikan data salah.
test('core melebihi kemajuan memberi peringatan dan recovery maksimal 100', () => {
  const r = H.hitungLapisan([{ met: 'CR', n: 2, s: 0, subs: [{ lit: 'Coal', t: 9 }] }], cfg)[0];
  assert.equal(r.peringatan.length, 1); assert.equal(r.rec, 100); assert.equal(r.loss, 0);
});
// Pilihan A: pembagi = jumlah kemajuan (2,7), bukan jumlah run x barrel (3,0).
test('average = 2,5 / 2,7 x 100', () => {
  const a = H.rataRecovery([{ met: 'CR', tebal: 1.2, got: 1.0 }, { met: 'CR', tebal: 1.5, got: 1.5 }]);
  near(a.persen, 92.5926, 0.001); near(a.run, 2.7); near(a.recovery, 2.5);
});
// Open hole ikut dihitung sebagai run -> gagal.
test('average mengabaikan open hole', () => {
  const a = H.rataRecovery([{ met: 'OH', tebal: 10, got: 0 }, { met: 'CR', tebal: 1, got: 0.5 }]);
  near(a.persen, 50); near(a.run, 1);
});
test('average tanpa coring: persen null', () => assert.equal(H.rataRecovery([{ met: 'OH', tebal: 3, got: 0 }]).persen, null));
test('kedalaman total: isian dipakai, kosong memakai To terdalam', () => {
  assert.equal(H.kedalamanTotal({ depth: '40' }, []), 40);
  assert.equal(H.kedalamanTotal({ depth: '' }, [{ to: 7 }, { to: 3 }]), 7);
  assert.equal(H.kedalamanTotal({ depth: 'abc' }, []), 0);
});

// ---- Task 3: skala ----
// Batas 780 piksel salah (mis. < bukan <=) atau daftar skala salah -> gagal.
test('skala otomatis: terkecil yang muat satu halaman (batas 780 px)', () => {
  for (const [m, want] of [[10, 50], [26, 100], [26.1, 200], [40, 200], [600, 2000]]) assert.equal(H.pilihSkala(m, ''), want, `${m} m`);
});
// Isian skala diabaikan -> gagal.
test('isian skala valid dipakai apa adanya', () => { assert.equal(H.pilihSkala(40, '100'), 100); assert.equal(H.pilihSkala(40, 75), 75); });
// Isian tidak valid yang dianggap skala (NaN/0/negatif) merusak seluruh gambar.
test('isian tidak valid kembali ke otomatis', () => { for (const v of ['abc', 0, '-5', null]) assert.equal(H.pilihSkala(40, v), 200, String(v)); });
// Piksel per meter di gambar = PX / skala; salah konstanta menggeser seluruh tata letak.
test('PX: 1:100 berarti 30 piksel per meter', () => near(H.PX / 100, 30));

// ---- Perbaikan hasil review akhir ----
// Drilling Depth yang diisi lebih dangkal dari lapisan terdalam tidak boleh memotong lapisan dari gambar.
test('kedalaman gambar: lapisan yang lebih dalam dari isian tetap tercakup', () => {
  assert.equal(H.kedalamanGambar({ depth: '10' }, [{ to: 13.25 }]), 13.25);
  assert.equal(H.kedalamanGambar({ depth: '40' }, [{ to: 7 }]), 40);
  assert.equal(H.kedalamanGambar({ depth: '' }, []), 0);
});
