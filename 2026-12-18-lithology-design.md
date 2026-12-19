# LITHOLOGY: rancangan pembangunan ulang

## Maksud dan alasan
Geologist mengisi data lubang bor di HP di lapangan dan mendapat log bor (gambar, PDF, Excel) yang meniru format "BOREHOLE LOG DATA" milik PT. Kaltim Diamond Coal. Dibangun ulang karena versi lama tidak punya test, rumus bercampur dengan kode gambar, dan dua bug lolos (kolom skala/mata bor tidak tersambung, id bentrok). Hasil harus bisa dipercaya.

## Tujuan
- Semua fitur versi sekarang tetap ada (daftar di bawah).
- Setiap rumus punya test yang ditulis lebih dulu dan terbukti gagal sebelum kodenya ada.
- Dapat dipakai di HP: tombol besar, kontras tinggi, tanpa zoom otomatis.
- Tetap bisa dipasang dengan mengunggah file ke GitHub Pages dan jalan offline.

## Bukan tujuan
- Tidak ada langkah build, framework, atau instal paket.
- Tidak ada fitur baru di luar permintaan Anda.
- Tidak ada akun, server, atau sinkronisasi antar perangkat.

## Anti-tujuan (gagal walau tampak jalan)
- Angka di layar berbeda dengan angka di PDF atau Excel.
- Ada kolom yang diisi tetapi tidak berpengaruh.
- Hasil log kosong atau salah saat satu isian dikosongkan.

## Batasan
- Rumus dalam satu modul tanpa akses ke layar (`hitung.js`), bisa dijalankan di browser dan Node.
- Tata letak log (posisi tiap kolom, lapisan, halaman) dihitung oleh fungsi murni (`tataletak.js`) yang bisa diuji. Canvas hanya menggambar hasilnya.
- Test memakai `node --test`. Pustaka PDF dan Excel dari CDN seperti sekarang.
- Lingkungan saya tidak punya browser: tampilan hanya bisa saya uji lewat tata letak, bukan piksel. Pemeriksaan visual akhir di HP dilakukan Anda.

## Pendekatan (Anda memilih no. 1)
1. **File biasa, modul terpisah, test Node bawaan.** Dipilih.
2. Vite + TypeScript + Vitest: tidak dipilih, butuh build dan GitHub Actions.
3. Tambah test di atas `app.js` lama: tidak dipilih, rumus masih menempel pada kode gambar.

## Keputusan Anda (berlaku apa adanya)
- Empat bar tetap di bawah: Keterangan, Kedalaman, Foto, Hasil. Pengaturan logo, tema, mode di ikon gear. "create by Jim" hanya di bawah aplikasi, tidak di hasil log.
- Keterangan lubang bor memakai kolom seperti gambar contoh. Drilling Depth kosong berarti otomatis.
- Kedalaman open hole = mata bor + (panjang pipa × jumlah pipa) − sisa gantung.
- Kedalaman coring = panjang pipa × (jumlah pipa − 1) + (core barrel − mata bor) − sisa gantung (hanya satu batang diganti, contoh core barrel 1,5 m).
- Satu run coring boleh berisi beberapa lapisan dan core loss.
- Core recovery (%) = core didapat ÷ kemajuan run × 100. Core loss = kemajuan − core didapat.
- **Average Core Recovery = total core didapat ÷ jumlah kemajuan semua run × 100** (contoh: 2,5 ÷ 2,7 = 92,6%).
- Skala kosong = otomatis. Tulisan "SCALE : 1 : N" di hasil mengikuti skala yang dipakai. Header tabel hasil putih, tidak mengikuti tema.
- Foto 1 sampai 5 (kamera atau upload) di footer hasil. Ekspor PDF dan Excel. Logo bawaan dari gambar Anda dan bisa diganti.

## Keputusan saya (mohon diperiksa)
- From otomatis mengikuti To lapisan sebelumnya (lapisan 1 mulai 0), bisa diisi manual. Alasan: urutan From/To di Excel acuan tidak konsisten mulai lapisan 3.
- Core loss yang tidak dicatat ditaruh di bagian bawah run. Jika jumlah tebal lapisan melebihi kemajuan, ditampilkan peringatan dan gambar dipotong di batas run.
- Skala otomatis memilih yang terkecil dari 50, 100, 200, 250, 500, 1000, 2000 yang membuat seluruh kedalaman muat satu halaman.
- Angka tampil dua desimal. Foto dikecilkan ke sisi terpanjang 900 px dan disimpan di browser.
- Gaya: palet Kertas #F6F7F5, Tinta #14181A, Biru KDC #2E3192 (bawaan, bisa diganti), Hijau KDC #1E9B4B, Peringatan #B3261E. Huruf bawaan sistem agar jalan offline. Elemen sentral hanya bar bawah yang besar; sisanya tenang.

## Daftar test (ditulis lebih dulu)
Kedalaman open hole; kedalaman coring (1 pipa, banyak pipa); From otomatis dan manual; tebal; core recovery dan core loss (termasuk core loss yang dicatat dan melebihi run); average core recovery (contoh di atas, tanpa coring, run bertebal nol); skala otomatis dan manual; tata letak halaman (potong per halaman, kedalaman 40 m pada skala 1:100 menjadi 2 halaman); data Excel (baris, rumus, sheet).

## Diserahkan ke pembangun
Detail piksel kolom, urutan sheet Excel, teks pesan galat, dan pembagian file selain `hitung.js` dan `tataletak.js`.
