(function (root, f) { const m = f(typeof require === 'function' ? require('./state.js') : root.State); if (typeof module === 'object' && module.exports) module.exports = m; else root.Simpanan = m; })(typeof globalThis !== 'undefined' ? globalThis : this, function (State) {
  const KUNCI = 'lithology-simpanan';
  const id = nama => String(nama == null ? '' : nama).trim().toLowerCase();

  function buat(storage, sekarang = () => new Date().toISOString()) {
    const baca = () => { try { const x = JSON.parse(storage.getItem(KUNCI)); return Array.isArray(x) ? x : []; } catch (e) { return []; } };
    const tulis = list => { try { storage.setItem(KUNCI, JSON.stringify(list)); return true; } catch (e) { return false; } };
    const cari = nama => baca().find(x => x.id === id(nama));

    return {
      ada: nama => !!cari(nama),
      simpan(S, { tanpaFoto = false } = {}) {
        const nama = String((S.info && S.info.hole) == null ? '' : S.info.hole).trim();
        if (!nama) return { ok: false, alasan: 'nama-kosong' };
        const data = JSON.parse(JSON.stringify({ info: S.info, layers: S.layers, foto: tanpaFoto ? [] : S.foto || [] }));
        const list = baca(), i = list.findIndex(x => x.id === id(nama)), item = { id: id(nama), nama, diubah: sekarang(), data };
        if (i >= 0) list[i] = item; else list.push(item);
        return tulis(list) ? { ok: true, timpa: i >= 0 } : { ok: false, alasan: 'penuh' };
      },
      daftar: () => baca().slice().sort((a, b) => String(b.diubah).localeCompare(String(a.diubah)))
        .map(x => ({ nama: x.nama, diubah: x.diubah, lapisan: ((x.data || {}).layers || []).length, foto: ((x.data || {}).foto || []).length })),
      buka(nama) {
        const x = cari(nama);
        if (!x || !x.data || !Array.isArray(x.data.layers)) return null;
        const m = State.migrasi({ info: x.data.info, layers: x.data.layers, foto: x.data.foto });
        return { info: m.info, layers: m.layers, foto: m.foto };
      },
      hapus(nama) { const list = baca(), sisa = list.filter(x => x.id !== id(nama)); return sisa.length < list.length && tulis(sisa); },
    };
  }

  return { KUNCI, buat };
});
