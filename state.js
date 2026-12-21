(function (root, f) { const m = f(); if (typeof module === 'object' && module.exports) module.exports = m; else root.State = m; })(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const KUNCI = 'lithology';
  const INFO = { location: '', hole: '', rig: '', unit: '', start: '', end: '', ge: '', gn: '', gz: '', se: '', sn: '', sz: '',
    method: 'OPEN HOLE', depth: '', driller: '', well: '', azi: '0', dip: '90°', vendor: '', rec: '', bit: 0.15, pipe: 1.5, barrel: 1.5, scale: '' };
  const lapisanBaru = () => ({ met: 'OH', lit: 'Soil', desc: '', fn: '', fs: '', n: 2, s: 0.1 });

  function awal() { return { warna: '#2e3192', mode: '', font: 'm', warnaHuruf: '', logo: 'logo.png', foto: [], info: { ...INFO }, layers: [lapisanBaru()] }; }

  function batasiFoto(list, maks = 5) {
    return Array.isArray(list) ? list.filter(x => typeof x === 'string' && x !== '').slice(0, maks) : [];
  }

  function lapisan(l) {
    const o = l && typeof l === 'object' ? l : {};
    const cr = o.met === 'CR';
    const hasil = { met: cr ? 'CR' : 'OH', lit: o.lit || 'Soil', desc: o.desc || '', fn: o.fn ?? '', fs: o.fs ?? '', n: o.n ?? '', s: o.s ?? '' };
    if (Array.isArray(o.subs)) hasil.subs = o.subs.map(x => ({ lit: (x && x.lit) || 'Claystone', t: x && x.t != null ? x.t : '', desc: (x && x.desc) || '' }));
    else if (cr) hasil.subs = [{ lit: hasil.lit, t: o.got ?? '', desc: hasil.desc }];
    return hasil;
  }

  function migrasi(raw) {
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.layers)) return awal();
    const dasar = awal(), ri = raw.info && typeof raw.info === 'object' ? raw.info : {};
    const info = { ...dasar.info, ...ri };
    if (!ri.location && ri.loc) info.location = ri.loc;
    delete info.loc;
    return {
      warna: raw.warna || raw.color || dasar.warna, mode: raw.mode === 'dark' ? 'dark' : '', font: ['xs', 's', 'm', 'l', 'xl'].includes(raw.font) ? raw.font : 'm',
      warnaHuruf: typeof raw.warnaHuruf === 'string' && /^#[0-9a-f]{6}$/i.test(raw.warnaHuruf) ? raw.warnaHuruf : '', logo: raw.logo || dasar.logo,
      foto: batasiFoto(raw.foto || raw.photos), info, layers: raw.layers.map(lapisan),
    };
  }

  return { KUNCI, awal, migrasi, batasiFoto };
});
