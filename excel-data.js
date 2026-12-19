(function (root, f) { const m = f(typeof require === 'function' ? require('./hitung.js') : root.Hitung); if (typeof module === 'object' && module.exports) module.exports = m; else root.Xl = m; })(typeof globalThis !== 'undefined' ? globalThis : this, function (H) {
  const CAMPUR = [['location', 'LOCATION'], ['hole', 'HOLE ID'], ['rig', 'RIG ID'], ['unit', 'TYPE UNIT'], ['start', 'STARTED DATE'], ['end', 'COMPLETED DATE'],
    ['ge', 'GPS E'], ['gn', 'GPS N'], ['gz', 'GPS ELV'], ['se', 'SURVEY E'], ['sn', 'SURVEY N'], ['sz', 'SURVEY ELV'],
    ['method', 'METHODE DRILL'], ['depth', 'DRILLING DEPTH'], ['driller', 'DRILLER'], ['well', 'WELLSITE'], ['azi', 'AZIMUTH DRILL'], ['dip', 'DIP DRILL'],
    ['vendor', 'VENDOR DRILL'], ['rec', 'AVERAGE CORE REC'], ['bit', 'MATA BOR (m)'], ['pipe', 'PANJANG PIPA (m)'], ['barrel', 'PIPA CORE BARREL (m)'], ['scale', 'SKALA 1 :']];
  const cell = (f, v) => ({ f, v });

  function dataExcel(state, rows) {
    const I = state.info || {}, layers = state.layers || [];
    const bit = H.angka(I.bit), pipa = H.angka(I.pipe), barrel = H.angka(I.barrel);

    const b1 = [['', 'Mata Bor', 'Panjang Pipa', 'Total Pipa', 'Sisa Masuk Pipa (Gantung)', 'Total Kedalaman', 'Lapisan Batuan', 'Pipa Core Barrel (Coring)'], ['', '(m)', '(m)', '(buah)', '(m)', '(m)', '', '(m)']];
    const ref = rows.map((r, i) => {
      const l = layers[i] || {}, cr = r.met === 'CR', manual = l.fn !== '' && l.fn != null;
      const put = (label, n, s, v, lit) => {
        const k = b1.length + 1;
        const f = cr ? `IF(D${k}>=1,C${k}*(D${k}-1)+(H${k}-B${k})-E${k},B${k}+C${k}*D${k}-E${k})` : `B${k}+(C${k}*D${k})-E${k}`;
        b1.push([label, bit, pipa, H.angka(n), H.angka(s), cell(f, v), lit, cr ? barrel : '']);
        return k;
      };
      const fk = manual ? put('From', l.fn, l.fs, r.from, '') : 0;
      return { fk, tk: put('To', l.n, l.s, r.to, r.lit) };
    });

    const b2 = [['No', 'From', 'To', 'Thicknes', 'Lithology', 'Description', 'Metode', 'Run', 'Core didapat (m)', 'Core Recovery (%)', 'Core Hilang (%)']];
    rows.forEach((r, i) => {
      const k = b2.length + 1, cr = r.met === 'CR';
      const from = ref[i].fk ? cell(`'Bagian 1'!F${ref[i].fk}`, r.from) : i > 0 ? cell(`C${k - 1}`, r.from) : 0;
      b2.push([i + 1, from, cell(`'Bagian 1'!F${ref[i].tk}`, r.to), cell(`C${k}-B${k}`, r.tebal), cell(`'Bagian 1'!G${ref[i].tk}`, r.lit), r.desc,
        cr ? 'Coring' : 'Open hole', r.run, cr ? r.got : '',
        cr ? cell(`IF(D${k}>0,MIN(100,I${k}/D${k}*100),0)`, r.rec) : '', cr ? cell(`100-J${k}`, 100 - r.rec) : '']);
    });

    const ket = CAMPUR.map(([k, label]) => [label, I[k] == null ? '' : I[k]]);
    const cor = rows.filter(r => r.met === 'CR');
    const tr = cor.reduce((t, r) => t + r.got, 0), tn = cor.reduce((t, r) => t + r.tebal, 0);
    ket.push(['Total recovery (m)', cell("SUM('Bagian 2'!I2:I500)", tr)]);
    ket.push(['Total run (m)', cell("SUMIF('Bagian 2'!G2:G500,\"Coring\",'Bagian 2'!D2:D500)", tn)]);
    const k = ket.length;
    ket.push(['Average Core Recovery (%)', cell(`IF(B${k}>0,B${k - 1}/B${k}*100,0)`, tn > 0 ? tr / tn * 100 : 0)]);

    const coring = [['Run', 'From (m)', 'To (m)', 'Lithology / Core loss', 'Tebal (m)', 'Description']];
    for (const r of cor) {
      const daftar = r.subs.map(x => ({ ...x }));
      const dipakai = daftar.reduce((t, x) => t + x.t, 0);
      if (dipakai < r.tebal - 1e-9) daftar.push({ lit: 'Core loss', t: r.tebal - dipakai, desc: '' });
      let cum = r.from;
      for (const x of daftar) { coring.push([r.run, cum, cum + x.t, x.lit, x.t, x.desc]); cum += x.t; }
    }

    return { sheets: [
      { nama: 'Bagian 1', tajuk: 2, lebar: [8, 12, 14, 12, 28, 18, 18, 22], baris: b1 },
      { nama: 'Bagian 2', tajuk: 1, lebar: [6, 12, 12, 12, 18, 50, 12, 8, 16, 18, 16], baris: b2 },
      { nama: 'Keterangan', tajuk: 0, lebar: [28, 30], baris: ket },
      { nama: 'Coring', tajuk: 1, lebar: [8, 12, 12, 22, 12, 50], baris: coring },
    ] };
  }

  return { dataExcel };
});
