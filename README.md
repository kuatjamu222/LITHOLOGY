# LITHOLOGY
Aplikasi log bor (BOREHOLE LOG DATA) untuk HP: isi keterangan, kedalaman lapisan, foto, lalu ekspor PDF dan Excel. Jalan offline.

## Pasang di GitHub Pages
1. Buat repository `LITHOLOGY`, unggah SEMUA file di folder ini (termasuk `logo.png`, `icon.png`, `manifest.json`).
2. Settings > Pages > Deploy from a branch > `main` / root.
3. Buka `https://USERNAME.github.io/LITHOLOGY/`. Setelah memperbarui file, tutup lalu buka lagi aplikasinya (versi cache: `lithology-v13` di `sw.js`). Semua berkas aplikasi dan ekspor disimpan lokal; tidak ada CDN yang diperlukan saat offline.

## Rumus
- Open hole: mata bor + (panjang pipa × jumlah pipa) − sisa gantung.
- Coring: panjang pipa × (jumlah pipa − 1) + (core barrel − mata bor) − sisa gantung.
- From kosong = To lapisan sebelumnya (lapisan 1 mulai 0).
- Core recovery = core didapat ÷ kemajuan run × 100; core loss = kemajuan − core didapat.
- Average Core Recovery = total core didapat ÷ jumlah kemajuan semua run × 100.
- Skala kosong = otomatis (terkecil dari 50, 100, 200, 250, 500, 1000, 2000 yang muat satu halaman).

## Fitur tambahan
- Pengaturan (ikon gear): ukuran font (Sangat kecil sampai Sangat besar), warna huruf (dengan peringatan kontras), warna tema, mode, logo. Header dan bar bawah dijaga berukuran tetap saat di-zoom.
- Bagian Kedalaman: Simpan, Buka, dan Hapus lubang bor (Keterangan, Kedalaman, Foto) berdasarkan Hole ID.

- Bagian Hasil: tombol Layar penuh membuka log memenuhi layar (zoom dan geser), dengan tombol tutup.

## Pengembangan
`node --test` menjalankan semua test (butuh Node 20+, tanpa instal paket). Rumus ada di `hitung.js`, tata letak di `tataletak.js`, data Excel di `excel-data.js`.

create by Jim
