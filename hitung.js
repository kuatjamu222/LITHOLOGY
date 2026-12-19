(function (root, f) { const m = f(); if (typeof module === 'object' && module.exports) module.exports = m; else root.Hitung = m; })(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const angka = x => { const v = typeof x === 'string' ? (x.trim() === '' ? NaN : Number(x)) : Number(x); return Number.isFinite(v) ? v : 0; };
  const pipaValid = n => typeof n === 'number' ? Number.isFinite(n) && n >= 0 : String(n ?? '').trim() !== '' && Number.isFinite(Number(n)) && Number(n) >= 0;

  function kedalaman(n, sisa, cfg, coring) {
    const b = angka(cfg.bit), p = angka(cfg.pipa), r = angka(cfg.barrel), jml = Math.max(0, angka(n)), s = angka(sisa);
    return coring && jml >= 1 ? p * (jml - 1) + (r - b) - s : b + p * jml - s;
  }

  function hitungLapisan(layers, cfg) {
    let prev = 0, run = 0;
    return layers.map((l, i) => {
      const met = l.met === 'CR' ? 'CR' : 'OH', cr = met === 'CR', peringatan = [];
      if (!pipaValid(l.n)) peringatan.push('Jumlah pipa To tidak valid');
      const manual = l.fn !== '' && l.fn != null;
      if (manual && !pipaValid(l.fn)) peringatan.push('Jumlah pipa From tidak valid');
      const to = kedalaman(l.n, l.s, cfg, cr);
      const from = manual ? kedalaman(l.fn, l.fs, cfg, cr) : prev;
      prev = to;
      if (cr) run++;
      const tebal = to - from;
      if (tebal <= 0) peringatan.push('To harus lebih dalam dari From');
      const subs = cr ? (l.subs || []).map(x => ({ lit: x.lit, t: angka(x.t), desc: x.desc || '' })) : [];
      const got = subs.filter(x => x.lit !== 'Core loss').reduce((t, x) => t + x.t, 0);
      if (cr && got > tebal + 1e-9) peringatan.push('Core melebihi kemajuan run');
      const loss = cr ? Math.max(0, tebal - got) : 0;
      const rec = cr && tebal > 0 ? Math.min(100, got / tebal * 100) : 0;
      return { i, from, to, tebal, met, run: cr ? run : '', lit: l.lit, desc: l.desc || '', subs, got, loss, rec, peringatan };
    });
  }

  function rataRecovery(rows) {
    const cr = rows.filter(r => r.met === 'CR' && r.tebal > 0);
    const run = cr.reduce((t, r) => t + r.tebal, 0), recovery = cr.reduce((t, r) => t + Math.min(r.got, r.tebal), 0);
    return { recovery, run, persen: run > 0 ? recovery / run * 100 : null };
  }

  function kedalamanTotal(info, rows) {
    const d = angka(info && info.depth);
    return d > 0 ? d : rows.reduce((m, r) => Math.max(m, r.to), 0);
  }

  function kedalamanGambar(info, rows) { return Math.max(kedalamanTotal(info, rows), rows.reduce((m, r) => Math.max(m, r.to), 0)); }

  const PX = 3000, SKALA = [50, 100, 200, 250, 500, 1000, 2000];
  function pilihSkala(kedalamanMax, skalaInput) {
    const s = angka(skalaInput);
    if (s > 0) return s;
    return SKALA.find(x => angka(kedalamanMax) * PX / x <= 780) || SKALA[SKALA.length - 1];
  }

  return { kedalaman, hitungLapisan, rataRecovery, kedalamanTotal, kedalamanGambar, pilihSkala, PX, angka };
});
