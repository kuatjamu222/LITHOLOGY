const test = require('node:test');
const assert = require('node:assert/strict');
const H = require('../hitung.js');
const X = require('../excel-data.js');
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} != ${b}`);
const info = { bit: 0.15, pipe: 1.5, barrel: 1.5, hole: 'B18', depth: '' };
const cfg = { bit: 0.15, pipa: 1.5, barrel: 1.5 };
const hitung = layers => H.hitungLapisan(layers, cfg);
const sheet = (d, nama) => d.sheets.find(s => s.nama === nama);

// Contoh: open hole 0-3,05 lalu coring 3,05-5,65 (core 2,0 + loss tercatat 0,1 + sisa loss 0,5).
const layers = [
  { met: 'OH', lit: 'Soil', desc: 'brown', n: 2, s: 0.1, fn: '', fs: '' },
  { met: 'CR', lit: 'Coal', desc: '', n: 4, s: 0.2, fn: '', fs: '', subs: [{ lit: 'Coal', t: 2.0, desc: 'black' }, { lit: 'Core loss', t: 0.1, desc: '' }] },
];
const d = X.dataExcel({ info, layers }, hitung(layers));

// Urutan sheet salah mengubah apa yang dibuka pengguna pertama kali.
test('urutan sheet', () => assert.deepEqual(d.sheets.map(s => s.nama), ['Bagian 1', 'Bagian 2', 'Keterangan', 'Coring']));

// Rumus kedalaman di Excel harus sama dengan rumus aplikasi (open hole dan coring).
test('Bagian 1: rumus open hole dan coring (dengan cadangan bila pipa < 1)', () => {
  const b = sheet(d, 'Bagian 1').baris;
  assert.equal(b[2][0], 'To'); assert.equal(b[2][5].f, 'B3+(C3*D3)-E3'); near(b[2][5].v, 3.05); assert.equal(b[2][7], '');
  assert.equal(b[3][5].f, 'IF(D4>=1,C4*(D4-1)+(H4-B4)-E4,B4+C4*D4-E4)'); near(b[3][5].v, 5.65); assert.equal(b[3][7], 1.5);
  assert.deepEqual(b[3].slice(1, 5), [0.15, 1.5, 4, 0.2]);
});
// From manual harus punya baris sendiri, dan rumus To menunjuk baris yang benar.
test('Bagian 1: From manual menambah baris From sebelum To', () => {
  const l = [{ met: 'OH', lit: 'Soil', n: 4, s: 0, fn: 2, fs: 0 }];
  const b = sheet(X.dataExcel({ info, layers: l }, hitung(l)), 'Bagian 1').baris;
  assert.deepEqual([b[2][0], b[3][0]], ['From', 'To']); near(b[2][5].v, 3.15); assert.equal(b[3][5].f, 'B4+(C4*D4)-E4');
});
// Acuan sel antar sheet yang salah membuat From/To/Lithology tidak sinkron.
test('Bagian 2: From menyambung, To dan Lithology merujuk Bagian 1', () => {
  const b = sheet(d, 'Bagian 2').baris;
  assert.equal(b[1][1], 0); assert.deepEqual(b[2][1], { f: 'C2', v: b[1][2].v });
  assert.equal(b[2][2].f, "'Bagian 1'!F4"); assert.equal(b[2][3].f, 'C3-B3'); assert.equal(b[2][4].f, "'Bagian 1'!G4");
});
test('Bagian 2: kolom coring terisi untuk coring dan kosong untuk open hole', () => {
  const b = sheet(d, 'Bagian 2').baris;
  assert.deepEqual(b[1].slice(6), ['Open hole', '', '', '', '']);
  assert.deepEqual([b[2][6], b[2][7], b[2][8]], ['Coring', 1, 2.0]);
  assert.equal(b[2][9].f, 'IF(D3>0,MIN(100,I3/D3*100),0)'); near(b[2][9].v, 76.923, 0.001);
  assert.equal(b[2][10].f, '100-J3'); near(b[2][10].v, 23.077, 0.001);
});
// Average di Excel = 2,5 / 2,7 x 100, sama dengan aplikasi (pilihan A).
test('Keterangan: Average Core Recovery 92,59 dengan rumus', () => {
  const l = [
    { met: 'CR', lit: 'Coal', n: 1, s: 0.15, fn: '', fs: '', subs: [{ lit: 'Coal', t: 1.0 }] },
    { met: 'CR', lit: 'Coal', n: 2, s: 0.15, fn: '', fs: '', subs: [{ lit: 'Coal', t: 1.5 }] },
  ];
  const k = sheet(X.dataExcel({ info, layers: l }, hitung(l)), 'Keterangan').baris;
  const [tr, tn, av] = k.slice(-3);
  assert.deepEqual([tr[0], tn[0], av[0]], ['Total recovery (m)', 'Total run (m)', 'Average Core Recovery (%)']);
  near(tr[1].v, 2.5); near(tn[1].v, 2.7); near(av[1].v, 92.5926, 0.001);
  assert.match(av[1].f, /^IF\(B\d+>0,B\d+\/B\d+\*100,0\)$/);
});
test('Keterangan memuat isian lubang bor', () => assert.ok(sheet(d, 'Keterangan').baris.some(r => r[0] === 'HOLE ID' && r[1] === 'B18')));
// Core loss sisa harus muncul sebagai baris agar total sub-lapisan = kemajuan run.
test('Coring: lapisan, loss tercatat, dan sisa loss berurutan', () => {
  const c = sheet(d, 'Coring').baris.slice(1);
  assert.deepEqual(c.map(r => r[3]), ['Coal', 'Core loss', 'Core loss']);
  near(c[0][1], 3.05); near(c[0][2], 5.05); near(c[1][2], 5.15); near(c[2][2], 5.65); near(c[2][4], 0.5);
});
