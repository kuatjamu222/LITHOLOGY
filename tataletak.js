(function (root, f) { const m = f(typeof require === 'function' ? require('./hitung.js') : root.Hitung); if (typeof module === 'object' && module.exports) module.exports = m; else root.Tata = m; })(typeof globalThis !== 'undefined' ? globalThis : this, function (H) {
  const Y0_PERTAMA = 388, Y0_LAIN = 30, BAWAH = 1380, BAWAH_FOTO = 1170, MAKS_HALAMAN = 40, EPS = 1e-9;

  function susunHalaman(rows, { skala, kedalaman, adaFoto }) {
    const ppm = H.PX / skala, batas = adaFoto ? BAWAH_FOTO : BAWAH, total = Math.max(1, H.angka(kedalaman));
    const halaman = [];
    let atas = 0;
    while (atas < total - EPS && halaman.length < MAKS_HALAMAN) {
      const y0 = halaman.length === 0 ? Y0_PERTAMA : Y0_LAIN;
      const bawah = Math.min(total, atas + Math.max(1, Math.floor((batas - y0) / ppm)));
      const Y = d => y0 + (d - atas) * ppm;
      const klip = (dari, ke) => { const a = Math.max(dari, atas), b = Math.min(ke, bawah); return b > a + EPS ? { a, b } : null; };
      const potongan = [], lapisan = [];
      const tambah = (r, jenis, lit, label, tebal, dari, ke, awalDari) => {
        const k = klip(dari, ke);
        if (k) potongan.push({ baris: r.i, jenis, lit, label, tebal, dari: k.a, ke: k.b, y: Y(k.a), h: (k.b - k.a) * ppm, awal: awalDari >= atas - EPS });
      };
      for (const r of rows) {
        if (!(r.tebal > 0)) continue;
        const k = klip(r.from, r.to);
        if (!k) continue;
        lapisan.push({ baris: r.i, jenis: r.met, dari: k.a, ke: k.b, y: Y(k.a), h: (k.b - k.a) * ppm, awal: r.from >= atas - EPS });
        if (r.met !== 'CR') { tambah(r, 'OH', r.lit, r.desc, r.tebal, r.from, r.to, r.from); continue; }
        const daftar = r.subs.map(x => ({ ...x }));
        const dipakai = daftar.reduce((t, x) => t + x.t, 0);
        if (dipakai < r.tebal - EPS) daftar.push({ lit: 'Core loss', t: r.tebal - dipakai, desc: '' });
        let cum = r.from;
        for (const x of daftar) {
          const se = Math.min(cum + x.t, r.to), loss = x.lit === 'Core loss';
          tambah(r, loss ? 'LOSS' : 'CR', x.lit, loss ? 'CORE LOSS' : x.desc, x.t, cum, se, cum);
          cum = se;
        }
      }
      halaman.push({ no: halaman.length + 1, atas, bawah, y0, tinggi: (bawah - atas) * ppm, potongan, lapisan });
      atas = bawah;
    }
    return { skala, ppm, halaman };
  }

  return { susunHalaman };
});
