# LITHOLOGY Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun ulang aplikasi LITHOLOGY (log bor di HP, ekspor PDF/Excel) dengan rumus dan tata letak yang diuji lebih dulu.

**Architecture:** Modul murni tanpa akses layar (`hitung.js`, `tataletak.js`, `excel-data.js`, `state.js`) diuji dengan `node --test`. `gambar.js`, `ekspor.js`, dan `app.js` hanya menggambar, mengekspor, dan menyambungkan layar ke modul tersebut. Semua modul berbentuk UMD: `globalThis.<Nama>` di browser, `module.exports` di Node.

**Tech Stack:** HTML/CSS/JS biasa, Node (`node --test`, tanpa paket), jsPDF 2.5.1 dan ExcelJS 4.4.0 dari cdnjs, PWA (service worker).

**Spec:** `docs/superpowers/specs/2026-12-18-lithology-design.md`

## Global Constraints
- Tanpa langkah build, framework, atau instal paket.
- Rumus dalam `hitung.js`; angka tampil 2 desimal; nilai tidak valid menjadi 0, tidak pernah NaN.
- Kedalaman open hole = mata bor + (panjang pipa × jumlah pipa) − sisa gantung.
- Kedalaman coring = panjang pipa × (jumlah pipa − 1) + (core barrel − mata bor) − sisa gantung. Bawaan: mata bor 0,15; pipa 1,5; core barrel 1,5.
- Core recovery (%) = core didapat ÷ kemajuan run × 100; core loss = kemajuan − core didapat.
- Average Core Recovery = total core didapat ÷ jumlah kemajuan semua run coring × 100.
- Skala kosong = otomatis: terkecil dari [50,100,200,250,500,1000,2000] yang membuat kedalaman × 3000 ÷ skala ≤ 780 piksel.
- Kanvas hasil 1000 × 1414 (logis); header tabel hasil putih; "create by Jim" hanya di bawah aplikasi, bukan di hasil.
- Foto maksimal 5; empat bar tetap: Keterangan, Kedalaman, Foto, Hasil; pengaturan di ikon gear.
- Nama kolom data lapisan dipertahankan agar data lama terbuka: `met, lit, desc, fn, fs, n, s, subs`.

## Review Focus
1. Jumlah pipa kosong, 0, negatif, atau teks: tampil 0,00 dan peringatan, bukan NaN (Task 1).
2. To ≤ From: peringatan dan tidak ada tinggi negatif pada gambar (Task 1, 4).
3. Run coring tanpa lapisan di dalamnya: seluruh run jadi core loss, recovery 0 (Task 2).
4. Kedalaman sangat besar (600 m) atau skala terlalu kecil: jumlah halaman dibatasi 40, tidak berulang tanpa henti (Task 3, 4).
5. Data lama di penyimpanan browser (tanpa core barrel, coring tanpa `subs`) tetap terbuka (Task 6).

## File Structure
- `hitung.js`, `tataletak.js`, `excel-data.js`, `state.js`: logika murni. Tes di `tests/*.test.js`.
- `gambar.js`: menggambar halaman ke canvas dari hasil `tataletak`. `ekspor.js`: PDF dan Excel. `app.js`: layar. `index.html`, `gaya.css`, `sw.js`, `manifest.json`, `logo.png`, `icon.png`, `README.md`.
- Folder kerja `/home/claude/lithology/` (`git init` di Task 1).

---

### Task 1: Kedalaman dan lapisan
**Files:** Create `hitung.js`; Test `tests/hitung.test.js`
**Interfaces:**
- Produces: `Hitung.kedalaman(n, sisa, cfg, coring): number`, `cfg = {bit, pipa, barrel}`; `Hitung.hitungLapisan(layers, cfg): Row[]`, `Row = {i, from, to, tebal, met, run, lit, desc, subs, got, loss, rec, peringatan:string[]}` (`got/loss/rec` diisi Task 2).

- [ ] **Step 1: Test gagal** (`cfg = {bit:0.15, pipa:1.5, barrel:1.5}`)
```js
test('open hole', () => assert.equal(H.kedalaman(9, 0.4, cfg, false), 13.25));
test('coring satu batang diganti core barrel', () => assert.ok(Math.abs(H.kedalaman(10, 0.9, cfg, true) - 13.95) < 1e-9));
test('input kosong atau teks menjadi 0, bukan NaN', () => assert.equal(H.kedalaman('', 'abc', cfg, false), 0.15));
test('From otomatis mengikuti To sebelumnya', () => {
  const r = H.hitungLapisan([{met:'OH',lit:'Soil',n:2,s:0.1,fn:'',fs:''},{met:'CR',lit:'Coal',n:4,s:0.2,fn:'',fs:'',subs:[]}], cfg);
  assert.ok(Math.abs(r[0].to - 3.05) < 1e-9); assert.ok(Math.abs(r[1].from - 3.05) < 1e-9);
  assert.ok(Math.abs(r[1].to - 5.65) < 1e-9); assert.ok(Math.abs(r[1].tebal - 2.6) < 1e-9);
});
test('From manual dipakai bila fn diisi', () => assert.ok(Math.abs(H.hitungLapisan([{met:'OH',lit:'Soil',n:4,s:0,fn:2,fs:0}], cfg)[0].from - 3.15) < 1e-9));
test('To <= From memberi peringatan', () => assert.equal(H.hitungLapisan([{met:'OH',lit:'Soil',n:0,s:0,fn:3,fs:0}], cfg)[0].peringatan.length, 1));
test('nomor run hanya untuk coring', () => { const r = H.hitungLapisan([{met:'OH',n:1,s:0},{met:'CR',n:3,s:0,subs:[]},{met:'CR',n:5,s:0,subs:[]}], cfg); assert.deepEqual(r.map(x => x.run), ['', 1, 2]); });
```
- [ ] **Step 2:** `cd /home/claude/lithology && git init && node --test tests/` — Expected: FAIL, `Cannot find module '../hitung.js'`.
- [ ] **Step 3: Implement** `kedalaman` dan `hitungLapisan` di `hitung.js` (UMD). Coring dengan `n < 1` memakai rumus open hole. Angka lewat pembantu `angka(x)` (non-finite → 0).
- [ ] **Step 4:** `node --test tests/` — Expected: PASS semua.
- [ ] **Step 5:** `git add -A && git commit -m "kedalaman dan lapisan"`

### Task 2: Core recovery, core loss, rata-rata, kedalaman total
**Files:** Modify `hitung.js`; Test `tests/hitung.test.js`
**Interfaces:**
- Consumes: `hitungLapisan` (Task 1). Subs berbentuk `{lit, t, desc}`; `lit:'Core loss'` = core loss yang dicatat.
- Produces: `Hitung.rataRecovery(rows): {recovery, run, persen:number|null}`; `Hitung.kedalamanTotal(info, rows): number` (`info.depth` bila > 0, selain itu To terdalam).

- [ ] **Step 1: Test gagal**
```js
test('recovery dan loss satu run', () => { // tebal 2.6, subs 2.0 + loss tercatat 0.1
  const r = H.hitungLapisan([{met:'OH',n:2,s:0.1},{met:'CR',n:4,s:0.2,subs:[{lit:'Coal',t:2.0},{lit:'Core loss',t:0.1}]}], cfg)[1];
  assert.ok(Math.abs(r.got - 2.0) < 1e-9); assert.ok(Math.abs(r.loss - 0.6) < 1e-9); assert.ok(Math.abs(r.rec - 76.923) < 0.001);
});
test('run tanpa lapisan: seluruh run core loss', () => { const r = H.hitungLapisan([{met:'CR',n:2,s:0,subs:[]}], cfg)[0]; assert.equal(r.got, 0); assert.equal(r.rec, 0); assert.ok(r.loss > 0); });
test('core melebihi kemajuan memberi peringatan', () => assert.equal(H.hitungLapisan([{met:'CR',n:2,s:0,subs:[{lit:'Coal',t:9}]}], cfg)[0].peringatan.length, 1));
test('average = 2,5 / 2,7 x 100', () => { const a = H.rataRecovery([{met:'CR',tebal:1.2,got:1.0},{met:'CR',tebal:1.5,got:1.5}]); assert.ok(Math.abs(a.persen - 92.5926) < 0.001); assert.equal(a.run, 2.7); });
test('average tanpa coring null', () => assert.equal(H.rataRecovery([{met:'OH',tebal:3,got:0}]).persen, null));
test('kedalaman total', () => { assert.equal(H.kedalamanTotal({depth:'40'}, []), 40); assert.equal(H.kedalamanTotal({depth:''}, [{to:7}]), 7); });
```
- [ ] **Step 2:** Run — Expected: FAIL, `H.rataRecovery is not a function`.
- [ ] **Step 3: Implement** `got` = jumlah `t` non-loss, `loss = max(0, tebal − got)`, `rec = min(100, got/tebal×100)` (0 bila tebal ≤ 0); `rataRecovery` hanya baris coring bertebal > 0.
- [ ] **Step 4:** Run — Expected: PASS.
- [ ] **Step 5:** Commit `"recovery, loss, rata-rata"`.

### Task 3: Skala otomatis
**Files:** Modify `hitung.js`; Test `tests/hitung.test.js`
**Interfaces:** Produces `Hitung.pilihSkala(kedalamanMax, skalaInput): number`; `Hitung.PX = 3000` (piksel × skala per meter).

- [ ] **Step 1: Test gagal**
```js
test('40 m otomatis 1:200', () => assert.equal(H.pilihSkala(40, ''), 200));
test('input skala dipakai', () => assert.equal(H.pilihSkala(40, '100'), 100));
test('input tidak valid kembali otomatis', () => { assert.equal(H.pilihSkala(40, 'abc'), 200); assert.equal(H.pilihSkala(40, 0), 200); });
test('sangat dalam memakai skala terbesar', () => assert.equal(H.pilihSkala(600, ''), 2000));
```
- [ ] **Step 2:** Run — Expected: FAIL, `H.pilihSkala is not a function`.
- [ ] **Step 3: Implement** sesuai Global Constraints.
- [ ] **Step 4:** Run — Expected: PASS.
- [ ] **Step 5:** Commit `"skala otomatis"`.

### Task 4: Tata letak halaman
**Files:** Create `tataletak.js`; Test `tests/tataletak.test.js`
**Interfaces:**
- Consumes: `Hitung.PX`, `Row`.
- Produces: `Tata.susunHalaman(rows, {skala, kedalaman, adaFoto}): {halaman: Halaman[]}`, `Halaman = {no, atas, bawah, y0, potongan: Potongan[]}`, `Potongan = {baris, jenis:'OH'|'CR'|'LOSS', lit, dari, ke, y, h, label}`. Konstanta: `y0` halaman pertama 388, berikutnya 30; batas bawah 1380 (1170 bila `adaFoto`); maksimal 40 halaman.

- [ ] **Step 1: Test gagal**
```js
test('40 m skala 100 tanpa foto: 2 halaman 0-33 dan 33-40', () => { const h = Tata.susunHalaman([], {skala:100, kedalaman:40, adaFoto:false}).halaman; assert.equal(h.length, 2); assert.deepEqual([h[0].atas, h[0].bawah, h[1].atas, h[1].bawah], [0,33,33,40]); });
test('dengan foto halaman pertama 0-26', () => assert.equal(Tata.susunHalaman([], {skala:100, kedalaman:40, adaFoto:true}).halaman[0].bawah, 26));
test('lapisan terpotong di batas halaman', () => { /* lapisan OH 20-40 m pada skala 100 -> potongan di halaman 1 (ke=26) dan 2 (dari=26) */ });
test('run coring: lapisan dan core loss tersusun berurutan', () => { /* subs Coal 0.55 + sisa 0.15 -> potongan CR, CR, LOSS; jumlah h = tebal x piksel per meter */ });
test('tinggi tidak pernah negatif', () => { /* baris to<=from tidak menghasilkan potongan */ });
test('600 m skala 50 dibatasi 40 halaman', () => assert.equal(Tata.susunHalaman([], {skala:50, kedalaman:600, adaFoto:false}).halaman.length, 40));
```
Lengkapi tiga test berkomentar dengan assertion eksplisit sesuai komentar.
- [ ] **Step 2:** Run — Expected: FAIL, `Cannot find module '../tataletak.js'`.
- [ ] **Step 3: Implement** `susunHalaman`: rentang kedalaman per halaman = `floor((batasBawah − y0) / (PX/skala))`, minimum 1 m; `y = y0 + (kedalaman − atas) × PX/skala`. Core loss tak tercatat ditaruh di bawah run.
- [ ] **Step 4:** Run — Expected: PASS.
- [ ] **Step 5:** Commit `"tata letak halaman"`.

### Task 5: Data Excel
**Files:** Create `excel-data.js`; Test `tests/excel-data.test.js`
**Interfaces:**
- Consumes: `Row[]`, `state.info`, `Hitung.rataRecovery`.
- Produces: `Xl.dataExcel(state, rows): {sheets: {nama, baris: Cell[][]}[]}`, `Cell = string | number | {f: string, v: number|string}`. Sheet berurutan: `Bagian 1`, `Bagian 2`, `Keterangan`, `Coring`.

- [ ] **Step 1: Test gagal**: (a) baris coring di `Bagian 1` berformula `C{k}*(D{k}-1)+(H{k}-B{k})-E{k}`, baris open hole `B{k}+(C{k}*D{k})-E{k}`; (b) `Bagian 2` memuat kolom Metode, Run, Core didapat, Core Recovery, Core Hilang dengan formula `IF(D{k}>0,I{k}/D{k}*100,0)`; (c) `Keterangan` memuat Average Core Recovery bernilai 92,59 untuk contoh 1,2/1,5 m; (d) `Coring` memuat core loss sisa sebagai baris; (e) urutan nama sheet.
- [ ] **Step 2:** Run — Expected: FAIL, `Cannot find module '../excel-data.js'`.
- [ ] **Step 3: Implement** `dataExcel` (kolom Bagian 1: A label, B mata bor, C pipa, D total pipa, E sisa, F kedalaman, G lapisan, H core barrel).
- [ ] **Step 4:** Run — Expected: PASS.
- [ ] **Step 5:** Commit `"data excel"`.

### Task 6: State, migrasi, penyimpanan, foto
**Files:** Create `state.js`; Test `tests/state.test.js`
**Interfaces:** Produces `State.awal(): State`, `State.migrasi(raw): State`, `State.batasiFoto(list, maks=5): string[]`, `State.KUNCI = 'lithology'`. `State = {warna, mode, logo, foto:string[], info, layers}`; `info` memuat semua kolom keterangan (location, hole, rig, unit, start, end, ge, gn, gz, se, sn, sz, method, depth, driller, well, azi, dip, vendor, rec, bit, pipe, barrel, scale).

- [ ] **Step 1: Test gagal**: (a) `migrasi` data lama tanpa `barrel` memberi `barrel` 1,5 dan `loc` lama menjadi `location`; (b) lapisan `CR` tanpa `subs` mendapat `subs = [{lit, t: got, desc}]`; (c) `migrasi(null)` dan `migrasi('rusak')` memberi `awal()`; (d) `batasiFoto` 7 foto menjadi 5.
- [ ] **Step 2:** Run — Expected: FAIL, `Cannot find module '../state.js'`.
- [ ] **Step 3: Implement** modul sesuai Interfaces.
- [ ] **Step 4:** Run — Expected: PASS.
- [ ] **Step 5:** Commit `"state dan migrasi"`.

### Task 7: Antarmuka, gambar, ekspor
**Files:** Create `index.html`, `gaya.css`, `gambar.js`, `ekspor.js`, `app.js`
**Interfaces:** Consumes semua modul di atas. Produces `Gambar.render(state, rows, tata, logoImg, fotoImgs): HTMLCanvasElement[]` dan `Ekspor.pdf(canvases, nama)`, `Ekspor.excel(state, rows, canvases, nama)`.

Ini lapisan tipis tanpa logika rumus, jadi diverifikasi dengan tes yang ada ditambah daftar periksa. Tidak ada test baru untuk `gambar.js` karena posisi sudah diuji di Task 4.
- [ ] **Step 1:** Tulis `gaya.css` mengikuti Global Constraints dan rancangan: target sentuh ≥ 48 px, huruf input ≥ 16 px, kontras teks ≥ 7:1, bar bawah tetap, huruf bawaan sistem, fokus terlihat. Palet: Kertas #F6F7F5, Tinta #14181A, Biru KDC #2E3192, Hijau KDC #1E9B4B, Peringatan #B3261E.
- [ ] **Step 2:** `index.html`: id bagian bernama `bagian-keterangan`, `bagian-kedalaman`, `bagian-foto`, `bagian-hasil` (tidak boleh sama dengan id keluaran per lapisan, yang berawalan `out-`).
- [ ] **Step 3:** `app.js`: satu fungsi `perbarui()` yang menghitung ulang `hitungLapisan`, `rataRecovery`, `pilihSkala` lalu menggambar ulang; semua kolom (termasuk mata bor, pipa, core barrel, skala) terhubung lewat satu penangan `input` per wadah. `gambar.js`: kolom dan tulisan "SCALE : 1 : N" dari `tata.skala`. `ekspor.js`: PDF A4, Excel dari `Xl.dataExcel` plus sheet `Gambar Log`.
- [ ] **Step 4:** Run: `node --test tests/ && for f in *.js; do node --check $f; done` — Expected: semua PASS, tanpa galat sintaks.
- [ ] **Step 5:** Commit `"antarmuka, gambar, ekspor"`.

### Task 8: PWA dan paket GitHub
**Files:** Create `sw.js`, `manifest.json`, `README.md`; Copy `logo.png`, `icon.png`
- [ ] **Step 1:** `sw.js` (cache `lithology-v8`, jaringan lebih dulu, cadangan cache; semua file dan dua pustaka CDN), `manifest.json` (tema #2E3192), `README.md` (langkah GitHub Pages, cara menjalankan `node --test tests/`).
- [ ] **Step 2:** Run: `node --test tests/` — Expected: PASS semua; laporkan jumlahnya.
- [ ] **Step 3:** Buat `LITHOLOGY.zip` berisi semua file aplikasi (tanpa `tests/` dan `docs/`) dan serahkan beserta daftar periksa HP untuk Anda: isi keterangan lalu cek hasil; ganti skala lalu cek tulisan SCALE; ubah ke coring lalu cek kedalaman; tambah core loss; ambil foto; ekspor PDF dan Excel; ganti logo dan tema; buka offline.
- [ ] **Step 4:** Commit `"paket GitHub"`.

---

## Self-Review
- **Cakupan spec:** keterangan (T6, T7), kedalaman OH/CR (T1), From otomatis (T1), core loss dan recovery (T2), average (T2), skala (T3), halaman dan foto di footer (T4, T7), header putih dan tanpa "create by Jim" di hasil (T7), Excel (T5, T7), PWA dan logo (T7, T8), migrasi (T6). Tidak ada kebutuhan tanpa tugas.
- **Konsistensi nama:** `hitungLapisan`, `rataRecovery`, `pilihSkala`, `susunHalaman`, `dataExcel`, `migrasi` dipakai sama di semua tugas.
- **Proporsi:** rencana berisi tanda tangan fungsi dan test, bukan isi kode.
