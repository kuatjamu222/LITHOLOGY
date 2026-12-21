(function (root, f) { const m = f(typeof require === 'function' ? require('./hitung.js') : root.Hitung); if (typeof module === 'object' && module.exports) module.exports = m; else root.Gambar = m; })(typeof globalThis !== 'undefined' ? globalThis : this, function (H) {
  const L = { Soil: ['SO', '#ff8000', '^'], Clay: ['CL', '#9ccc65', '┬'], Claystone: ['CS', '#00e600', '┬'], Silt: ['SL', '#b3e5fc', '··'], Siltstone: ['ST', '#81d4fa', '··'],
    Sand: ['SD', '#fff9c4', '·'], Sandstone: ['SS', '#ffff00', '•'], Gravel: ['GR', '#bdbdbd', 'o'], Conglomerate: ['CG', '#d7a86e', 'o'], Shale: ['SH', '#9e9e9e', '≡'],
    Mudstone: ['MS', '#c8b79a', '—'], 'Carbonaceous shale': ['CB', '#78909c', '≡'], 'Coaly clay': ['CC', '#6d4c41', '▪'], Coal: ['CO', '#000000', ''], Limestone: ['LS', '#80deea', '┼'], Tuff: ['TF', '#e1bee7', 'v'] };
  const COL = [['METHODE DRILL', 20], ['DEPTH OPEN HOLE', 24], ['THICKNESS UNIT', 22], ['THICK OPEN HOLE', 34], ['LITHO OPEN HOLE', 42], ['LITHO CORING', 42], ['DEPTH CORING', 46], ['THICK CORING', 34], ['RUN', 34], ['CORE RECOVERY (%)', 34], ['DESCRIPTION', 588]];
  const X = []; COL.reduce((a, [, w]) => (X.push(a), a + w), 40);
  const DW = COL[10][1];
  const f2 = n => (Number.isFinite(+n) ? +n : 0).toFixed(2).replace('.', ',');

  function txt(c, s, x, y, o = {}) { c.font = `${o.b ? 'bold ' : ''}${o.s || 11}px Arial, sans-serif`; c.fillStyle = o.c || '#000'; c.textAlign = o.a || 'center'; c.fillText(String(s), x, y, o.w); }
  function cell(c, x, y, w, h, fill) { if (fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); } c.strokeStyle = '#333'; c.lineWidth = 1; c.strokeRect(x, y, w, h); }
  function rot(c, s, x, y, o) { c.save(); c.translate(x, y); c.rotate(-Math.PI / 2); txt(c, s, 0, 4, { ...o, a: 'left' }); c.restore(); }
  function wrap(c, s, w) { c.font = '11px Arial, sans-serif'; const o = ['']; for (const k of s.split(' ')) { const t = (o[o.length - 1] + ' ' + k).trim(); if (c.measureText(t).width > w && o[o.length - 1]) o.push(k); else o[o.length - 1] = t; } return o; }
  function pattern(c, p, x, y, w, h) {
    cell(c, x, y, w, h, p[1]); const m = p[2]; if (!m || h < 6) return;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    for (let r = 0, py = y + 9; py < y + h + 10; r++, py += 10) for (let px = x + 6 + (r % 2) * 5; px < x + w; px += 11) {
      if (m === '•') { c.fillStyle = '#000'; c.beginPath(); c.arc(px, py, 1.8, 0, 7); c.fill(); } else txt(c, m, px, py + 3, { s: 9 });
    }
    c.restore(); cell(c, x, y, w, h);
  }
  function lossBox(c, x, y, w, h) {
    c.fillStyle = '#fff'; c.fillRect(x, y, w, h); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.strokeStyle = '#777'; c.lineWidth = .6;
    for (let k = -h; k < w; k += 6) { c.beginPath(); c.moveTo(x + k, y + h); c.lineTo(x + k + h, y); c.stroke(); }
    c.restore(); cell(c, x, y, w, h);
  }
  const dbl = (c, x, y, w, h) => { cell(c, x, y, w, h); cell(c, x + 3, y + 3, w - 6, h - 6); };
  const tgl = v => { if (!v) return '-'; const d = new Date(v + 'T00:00'); return isNaN(d) ? String(v) : d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' }).replace(/ /g, '-'); };

  function head(c, S, rows, logo, kd) {
    const I = S.info, rr = H.rataRecovery(rows);
    dbl(c, 40, 30, 920, 70);
    if (logo && logo.naturalWidth) { const k = Math.min(130 / logo.width, 60 / logo.height); c.drawImage(logo, 50, 35, logo.width * k, logo.height * k); }
    txt(c, 'BOREHOLE LOG DATA', 530, 77, { s: 34, b: 1, w: 520 });
    dbl(c, 40, 113, 920, 118);
    [300, 518, 728].forEach(x => { c.beginPath(); c.moveTo(x, 116); c.lineTo(x, 228); c.stroke(); });
    const t = (v, x, y, w) => txt(c, v, x, y, { a: 'left', w });
    const col = (list, x, cx, vx, w) => list.forEach(([l, v], i) => { const y = 133 + i * 17; t(l, x, y); t(':', cx, y); t(v === '' || v == null ? '-' : v, vx, y, w); });
    col([['LOCATION', I.location], ['HOLE ID', I.hole], ['RIG ID', I.rig], ['TYPE UNIT', I.unit], ['STARTED DATE', tgl(I.start)], ['COMPLETED DATE', tgl(I.end)]], 46, 145, 157, 138);
    t('FROM GPS', 306, 133); t('FROM SURVEY', 306, 184);
    col([['E', I.ge], ['N', I.gn], ['ELV', I.gz], ['E', I.se], ['N', I.sn], ['ELV', I.sz]], 392, 416, 428, 86);
    col([['METHODE DRILL', I.method], ['DRILLING DEPTH', I.depth || f2(kd)], ['DRILLER', I.driller], ['WELLSITE', I.well], ['AZIMUTH DRILL', I.azi], ['DIP DRILL', I.dip]], 524, 622, 633, 92);
    col([['VENDOR DRILL', I.vendor], ['AVERAGE CORE REC', I.rec || (rr.persen == null ? '' : f2(rr.persen) + ' %')]], 736, 852, 864, 90);
  }

  function render(S, rows, tata, logo, fotos) {
    const ppm = tata.ppm, kd = H.kedalamanTotal(S.info, rows), out = [];
    tata.halaman.forEach((h, hi) => {
      const v = document.createElement('canvas'); v.width = 2000; v.height = 2828;
      const c = v.getContext('2d'); c.scale(2, 2); c.fillStyle = '#fff'; c.fillRect(0, 0, 1000, 1414);
      if (hi === 0) {
        head(c, S, rows, logo, kd);
        COL.forEach(([t, w], k) => { cell(c, X[k], 246, w, 120, '#fff'); if (k === 10) txt(c, t, X[k] + w / 2, 312, { b: 1, s: 14 }); else rot(c, t, X[k] + w / 2 - 1, 358, { b: 1, s: 11 }); });
        txt(c, 'SCALE  :  1 : ' + tata.skala, 530, 381, { s: 11 });
      }
      COL.forEach(([, w], k) => cell(c, X[k], h.y0, w, k === 10 ? h.tinggiDeskripsi : h.tinggi));
      const step = ppm >= 25 ? 1 : ppm >= 10 ? 5 : 10;
      for (let i = Math.ceil(h.atas * 10 - 1e-6); i <= Math.floor(h.bawah * 10 + 1e-6); i++) {
        const m = i / 10, whole = i % 10 === 0, y = h.y0 + (m - h.atas) * ppm;
        if (!whole && ppm < 15) continue;
        c.beginPath(); c.moveTo(X[2], y); c.lineTo(X[2] + (whole ? 22 : i % 5 === 0 ? 14 : 8), y); c.lineWidth = .5; c.stroke();
        if (whole && m % step === 0) txt(c, m, X[1] + 22, y + 4, { a: 'right', s: 10 });
      }
      let g = null;
      const tutup = () => { if (g && g.b - g.a > 62) rot(c, g.m === 'CR' ? 'CORING' : 'OPEN HOLE', X[0] + 10, (g.a + g.b) / 2 + 30, { s: 11 }); g = null; };
      h.lapisan.forEach(l => {
        if (g && g.m === l.jenis) g.b = l.y + l.h; else { tutup(); g = { m: l.jenis, a: l.y, b: l.y + l.h }; if (l.y > h.y0 + 1) { c.beginPath(); c.moveTo(X[0], l.y); c.lineTo(X[1], l.y); c.lineWidth = .8; c.stroke(); } }
      });
      tutup();
      h.lapisan.forEach(l => {
        const r = rows[l.baris], mid = l.y + l.h / 2 + 4;
        if (l.jenis === 'CR') {
          cell(c, X[6], l.y, COL[6][1], l.h); cell(c, X[8], l.y, COL[8][1], l.h); txt(c, r.run, X[8] + COL[8][1] / 2, mid, { s: 8 });
          cell(c, X[7], l.y, COL[7][1], l.h); txt(c, f2(r.tebal), X[7] + COL[7][1] / 2, mid, { s: 8 });
          const dari = l.awal, sampai = Math.abs(l.ke - r.to) < 1e-6, tx = X[6] + COL[6][1] / 2;
          if (l.h >= 24) { if (dari) txt(c, f2(r.from), tx, l.y + 11, { s: 8 }); if (sampai) txt(c, f2(r.to), tx, l.y + l.h - 4, { s: 8 }); }
          else if (dari && sampai) txt(c, f2(r.from) + '-' + f2(r.to), tx, mid, { s: 8, w: COL[6][1] - 2 });
          cell(c, X[9], l.y, 34, l.h); txt(c, f2(r.rec), X[9] + 17, l.h > 26 ? mid - 5 : mid, { s: 9 });
          if (l.h > 26) txt(c, '(' + f2(100 - r.rec) + ')', X[9] + 17, mid + 7, { s: 8, c: '#a00' });
        } else { cell(c, X[3], l.y, 34, l.h); txt(c, f2(r.tebal), X[3] + 17, mid, { s: 8 }); }
        if (l.awal) txt(c, f2(r.from), X[1] + 3, l.y + 10, { a: 'left', s: 8, c: '#b00' });
      });
      h.potongan.forEach(p => {
        const lc = L[p.lit] || L.Sandstone, loss = p.jenis === 'LOSS', k = p.kotak;
        if (loss) lossBox(c, X[5], p.y, 42, p.h); else pattern(c, lc, X[p.jenis === 'OH' ? 4 : 5], p.y, 42, p.h);
        if (p.jenis !== 'OH') { cell(c, X[7], p.y, COL[7][1], p.h); txt(c, f2(p.tebal), X[7] + COL[7][1] / 2, p.y + p.h / 2 + 4, { s: 8 }); }
        const b = bentukKotak(p, X[10], X[10] + DW);
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(b.kiriAtas, b.y1); c.lineTo(b.kananAtas, b.y1); c.lineTo(b.kananBawah, b.y2); c.lineTo(b.kiriBawah, b.y2); c.closePath(); c.fill();
        c.strokeStyle = '#333'; c.lineWidth = 1; c.stroke();
        if (p.awal) wrap(c, labelPotongan(p), DW - 28).forEach((z, q) => txt(c, z, X[10] + DW / 2, k.y + 13 + q * 13, { s: 11 }));
      });
      if (hi === tata.halaman.length - 1 && fotos && fotos.length) {
        txt(c, 'FOTO', 40, 1188, { a: 'left', b: 1 });
        fotos.slice(0, 5).forEach((m, i) => {
          const x = 40 + i * 184; cell(c, x, 1196, 184, 160);
          if (!m || !m.naturalWidth) return;
          const k = Math.min(176 / m.width, 152 / m.height), w = m.width * k, hh = m.height * k;
          c.drawImage(m, x + (184 - w) / 2, 1196 + (160 - hh) / 2, w, hh);
        });
      }
      txt(c, 'Halaman ' + (hi + 1), 960, 1402, { a: 'right', s: 12 });
      out.push(v);
    });
    return out;
  }

  // Atas kotak sejajar lapisan; sisi miring ke dalam hanya bila batas bawah kotak turun melewati batas bawah lapisan (contoh 156730).
  function bentukKotak(p, xl, xr) {
    const k = p.kotak, geser = Math.max(0, (k.y + k.h) - (p.y + p.h)), ins = Math.min(3, geser * 0.12);
    return { y1: k.y, y2: k.y + k.h, kiriAtas: xl, kananAtas: xr, kiriBawah: xl + ins, kananBawah: xr - ins };
  }
  const labelPotongan = p => (p.jenis === 'LOSS' ? 'CORE LOSS ' + f2(p.tebal) + ' m' : ((L[p.lit] || L.Sandstone)[0] + ': ' + p.label).toUpperCase());
  let ukur = null;
  const barisTeks = p => { ukur = ukur || document.createElement('canvas').getContext('2d'); return wrap(ukur, labelPotongan(p), DW - 28).length; };

  return { render, bentukKotak, labelPotongan, barisTeks, LITOLOGI: Object.keys(L) };
});
