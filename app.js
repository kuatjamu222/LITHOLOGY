(function () {
  const $ = id => document.getElementById(id);
  const f2 = n => (Number.isFinite(+n) ? +n : 0).toFixed(2).replace('.', ',');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  let S; try { S = State.migrasi(JSON.parse(localStorage.getItem(State.KUNCI))); } catch (e) { S = State.awal(); }
  const logoImg = new Image(), fotoImgs = [];
  let hasil = null, timer = null, penuhAktif = false;

  const GRUP = [
    ['Umum', [['location', 'LOCATION'], ['hole', 'HOLE ID'], ['rig', 'RIG ID'], ['unit', 'TYPE UNIT'], ['start', 'STARTED DATE', 'date'], ['end', 'COMPLETED DATE', 'date']]],
    ['FROM GPS', [['ge', 'E'], ['gn', 'N'], ['gz', 'ELV']]], ['FROM SURVEY', [['se', 'E'], ['sn', 'N'], ['sz', 'ELV']]],
    ['Pengeboran', [['method', 'METHODE DRILL'], ['depth', 'DRILLING DEPTH (kosong = otomatis)'], ['driller', 'DRILLER'], ['well', 'WELLSITE'], ['azi', 'AZIMUTH DRILL'], ['dip', 'DIP DRILL']]],
    ['Vendor', [['vendor', 'VENDOR DRILL'], ['rec', 'AVERAGE CORE REC (kosong = otomatis)']]],
  ];
  const POMPA = [['bit', 'Mata bor (m)'], ['pipe', 'Panjang pipa (m)'], ['barrel', 'Pipa core barrel (m), pengganti 1 pipa saat coring'], ['scale', 'Skala 1 : (kosong = otomatis)']];
  const kolom = (k, t, y) => `<label>${t}<input data-k="${k}" type="${y || 'text'}" value="${esc(S.info[k])}"></label>`;
  const angka = (k, t) => `<label>${t}<input data-k="${k}" type="number" inputmode="decimal" step="any" min="0" value="${esc(S.info[k])}"></label>`;
  const opsi = (daftar, v) => daftar.map(n => `<option${n === v ? ' selected' : ''}>${n}</option>`).join('');

  function lapisanHtml(l, i) {
    const cr = l.met === 'CR', num = (k, v, t, p) => `<label>${t}<input type="number" inputmode="decimal" step="any" min="0" data-i="${i}" data-k="${k}" value="${esc(v)}" placeholder="${p || ''}"></label>`;
    const subs = cr ? '<b>Lapisan dalam run (lithology dan core loss)</b>' + (l.subs || []).map((x, j) => `<div class="sub"><select data-i="${i}" data-j="${j}" data-k="lit" aria-label="Lithology">${opsi([...Gambar.LITOLOGI, 'Core loss'], x.lit)}</select><input type="number" inputmode="decimal" step="any" min="0" placeholder="Tebal (m)" aria-label="Tebal (m)" data-i="${i}" data-j="${j}" data-k="t" value="${esc(x.t)}"><input placeholder="Deskripsi" aria-label="Deskripsi" data-i="${i}" data-j="${j}" data-k="desc" value="${esc(x.desc)}"><button data-delsub="${i},${j}" class="bahaya" aria-label="Hapus lapisan coring">×</button></div>`).join('') + `<button data-addsub="${i}">Tambah lapisan coring</button>` : '';
    return `<div class="kartu"><div class="grid"><label>Lapisan ${i + 1}: metode<select data-i="${i}" data-k="met"><option value="OH"${cr ? '' : ' selected'}>Open hole</option><option value="CR"${cr ? ' selected' : ''}>Coring</option></select></label>${cr ? '' : `<label>Lithology<select data-i="${i}" data-k="lit">${opsi(Gambar.LITOLOGI, l.lit)}</select></label><label>Deskripsi<input data-i="${i}" data-k="desc" value="${esc(l.desc)}"></label>`}</div>
<div class="r"><b>From</b>${num('fn', l.fn, 'Total pipa', 'otomatis')}${num('fs', l.fs, 'Sisa gantung (m)', 'otomatis')}<output id="out-f-${i}"></output></div>
<div class="r"><b>To</b>${num('n', l.n, 'Total pipa')}${num('s', l.s, 'Sisa gantung (m)')}<output id="out-t-${i}"></output></div>${subs}<p class="peringatan" id="out-w-${i}"></p><button data-del="${i}" class="bahaya">Hapus lapisan</button></div>`;
  }
  const bangunLapisan = () => { $('layers').innerHTML = S.layers.map(lapisanHtml).join(''); };
  function thumbs() { $('photos').innerHTML = S.foto.map((u, i) => `<div class="foto"><img src="${u}" alt="Foto ${i + 1}"><button data-hapus="${i}" class="bahaya">Hapus</button></div>`).join(''); }
  function bangun() {
    $('info').innerHTML = GRUP.map(([t, l]) => `<div class="kartu"><b>${t}</b><div class="grid">${l.map(([k, n, y]) => kolom(k, n, y)).join('')}</div></div>`).join('');
    $('pipe').innerHTML = POMPA.map(([k, n]) => angka(k, n)).join('');
    bangunLapisan(); thumbs();
  }

  const terang = hex => { const n = parseInt(String(hex).slice(1), 16); return (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) > 160; };
  function tetapkanTinggi() { const hd = document.querySelector('header'); if (hd && hd.offsetHeight) document.documentElement.style.setProperty('--tinggi-header', hd.offsetHeight + 'px'); }
  if (globalThis.addEventListener) globalThis.addEventListener('resize', tetapkanTinggi);
  function tema() {
    tetapkanTinggi();
    const r = document.documentElement; r.style.setProperty('--c', S.warna); r.style.setProperty('--on', terang(S.warna) ? '#14181a' : '#ffffff');
    r.classList.toggle('dark', S.mode === 'dark'); $('warna').value = S.warna; $('mode').value = S.mode;
    r.style.setProperty('--fs', ({ xs: 11, s: 13, m: 15, l: 18, xl: 21 }[S.font] || 15) + 'px'); $('font').value = S.font;
    if (S.warnaHuruf) r.style.setProperty('--huruf', S.warnaHuruf); else r.style.removeProperty('--huruf');
    $('warna-huruf').value = S.warnaHuruf || (S.mode === 'dark' ? '#f2f4f7' : '#14181a'); $('kontras').textContent = Warna.catatan(S.warnaHuruf, S.mode);
  }
  function pasangLogo() {
    logoImg.onload = () => { $('logo').style.visibility = 'visible'; gambarTunda(); };
    logoImg.onerror = () => { $('logo').style.visibility = 'hidden'; };
    $('logo').onerror = logoImg.onerror; logoImg.src = S.logo; $('logo').src = S.logo;
  }
  function muatFoto() { fotoImgs.length = 0; S.foto.forEach(u => { const m = new Image(); m.onload = gambarTunda; m.src = u; fotoImgs.push(m); }); }

  function hitungSemua() {
    const rows = Hitung.hitungLapisan(S.layers, { bit: S.info.bit, pipa: S.info.pipe, barrel: S.info.barrel });
    const kd = Hitung.kedalamanTotal(S.info, rows);
    const kg = Hitung.kedalamanGambar(S.info, rows);
    return { rows, kd, kg, skala: Hitung.pilihSkala(kg, S.info.scale), pages: [] };
  }
  function gambar() {
    if (!hasil) return;
    const tata = Tata.susunHalaman(hasil.rows, { skala: hasil.skala, kedalaman: hasil.kg, adaFoto: S.foto.length > 0, barisTeks: Gambar.barisTeks });
    hasil.pages = Gambar.render(S, hasil.rows, tata, logoImg, fotoImgs);
    (penuhAktif ? $('layar-penuh') : $('pages')).replaceChildren(...hasil.pages);
  }
  function gambarTunda() { clearTimeout(timer); timer = setTimeout(gambar, 200); }
  function simpan() {
    try { localStorage.setItem(State.KUNCI, JSON.stringify(S)); } catch (e) {
      try { localStorage.setItem(State.KUNCI, JSON.stringify({ ...S, foto: [] })); $('msg').textContent = 'Foto terlalu besar untuk disimpan; data lain tersimpan.'; } catch (e2) { /* penyimpanan penuh */ }
    }
  }
  function perbarui() {
    hasil = hitungSemua();
    const { rows, skala } = hasil, w = [];
    rows.forEach(r => {
      $('out-f-' + r.i).textContent = f2(r.from) + ' m'; $('out-t-' + r.i).textContent = f2(r.to) + ' m';
      const ket = r.met === 'CR' ? `Kemajuan run ${f2(r.tebal)} m, core didapat ${f2(r.got)} m, core loss ${f2(r.loss)} m, recovery ${f2(r.rec)}%, hilang ${f2(100 - r.rec)}%. ` : '';
      $('out-w-' + r.i).textContent = ket + r.peringatan.join('. ');
      r.peringatan.forEach(p => w.push(`Lapisan ${r.i + 1}: ${p}`));
    });
    $('peringatan').innerHTML = w.length ? `<b>Periksa data</b><ul>${w.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
    const a = Hitung.rataRecovery(rows);
    $('avg').innerHTML = '<b>Average Core Recovery</b><br>' + (a.persen == null ? 'Belum ada lapisan coring.' : `Total recovery ${f2(a.recovery)} m ÷ Total run ${f2(a.run)} m × 100 = <b>${f2(a.persen)} %</b>`);
    $('skala-info').textContent = 'Skala dipakai: 1 : ' + skala + (Number(S.info.scale) > 0 ? '' : ' (otomatis)');
    simpan(); gambarTunda();
  }

  $('info').addEventListener('input', e => { const k = e.target.dataset.k; if (k) { S.info[k] = e.target.value; perbarui(); } });
  $('pipe').addEventListener('input', e => { const k = e.target.dataset.k; if (k) { S.info[k] = e.target.value; perbarui(); } });
  $('layers').addEventListener('input', e => {
    const d = e.target.dataset, l = S.layers[d.i]; if (!l || !d.k) return;
    if (d.j !== undefined) l.subs[d.j][d.k] = e.target.value; else l[d.k] = e.target.value;
    if (d.k === 'met') { if (l.met === 'CR' && !l.subs) l.subs = [{ lit: l.lit, t: '', desc: l.desc }]; bangunLapisan(); }
    perbarui();
  });
  $('layers').addEventListener('click', e => {
    const d = e.target.dataset;
    if (d.del !== undefined) S.layers.splice(d.del, 1);
    else if (d.delsub !== undefined) { const [i, j] = d.delsub.split(','); S.layers[i].subs.splice(j, 1); }
    else if (d.addsub !== undefined) S.layers[d.addsub].subs.push({ lit: 'Claystone', t: '', desc: '' });
    else return;
    bangunLapisan(); perbarui();
  });
  $('add').onclick = () => { const p = S.layers[S.layers.length - 1]; S.layers.push({ met: 'OH', lit: 'Claystone', desc: '', fn: '', fs: '', n: p ? Number(p.n) + 1 || 1 : 1, s: 0 }); bangunLapisan(); perbarui(); };

  function kecilkan(file, maks, tipe) {
    return new Promise(ok => {
      const u = URL.createObjectURL(file), i = new Image();
      i.onload = () => { const k = Math.min(1, maks / Math.max(i.width, i.height)), v = document.createElement('canvas'); v.width = Math.round(i.width * k); v.height = Math.round(i.height * k); v.getContext('2d').drawImage(i, 0, 0, v.width, v.height); URL.revokeObjectURL(u); ok(v.toDataURL(tipe, 0.8)); };
      i.onerror = () => ok(''); i.src = u;
    });
  }
  async function tambahFoto(e) {
    const files = [...e.target.files]; e.target.value = ''; const sisa = Math.max(0, 5 - S.foto.length);
    $('msg').textContent = files.length > sisa ? 'Maksimal 5 foto.' : '';
    const baru = []; for (const f of files.slice(0, sisa)) baru.push(await kecilkan(f, 900, 'image/jpeg'));
    S.foto = State.batasiFoto([...S.foto, ...baru]); muatFoto(); thumbs(); perbarui();
  }
  $('cam').onclick = () => $('in-cam').click(); $('gal').onclick = () => $('in-gal').click();
  $('in-cam').onchange = tambahFoto; $('in-gal').onchange = tambahFoto;
  $('photos').addEventListener('click', e => { const i = e.target.dataset.hapus; if (i === undefined) return; S.foto.splice(i, 1); $('msg').textContent = ''; muatFoto(); thumbs(); perbarui(); });

  $('gear').onclick = () => $('set').showModal(); $('tutup').onclick = () => $('set').close();
  $('warna').oninput = e => { S.warna = e.target.value; tema(); simpan(); };
  $('mode').onchange = e => { S.mode = e.target.value; tema(); simpan(); };
  $('file-logo').onchange = async e => { const f = e.target.files[0]; if (!f) return; const u = await kecilkan(f, 700, 'image/png'); if (u) { S.logo = u; pasangLogo(); simpan(); } };
  $('logo-reset').onclick = () => { S.logo = 'logo.png'; pasangLogo(); simpan(); };
  $('reset').onclick = e => {
    const b = e.target; if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Tekan lagi untuk menghapus'; return; }
    delete b.dataset.ok; b.textContent = 'Hapus semua data';
    S = { ...State.awal(), logo: S.logo, warna: S.warna, mode: S.mode, font: S.font, warnaHuruf: S.warnaHuruf }; muatFoto(); bangun(); perbarui(); $('set').close();
  };
  $('nav').addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    document.querySelectorAll('.tab').forEach(x => x.classList.toggle('on', x.id === t.dataset.t));
    document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b === t)); scrollTo(0, 0);
  });

  $('penuh').onclick = () => {
    segarkan(); penuhAktif = true; $('layar-penuh').replaceChildren(...hasil.pages); document.documentElement.classList.add('penuh');
    const e = $('layar-penuh'); if (e.requestFullscreen) { try { e.requestFullscreen().catch(() => {}); } catch (x) { /* layar penuh browser tidak tersedia */ } }
    if (globalThis.visualViewport) tetapkanBar();
  };
  $('penuh-tutup').onclick = () => {
    penuhAktif = false; document.documentElement.classList.remove('penuh'); $('layar-penuh').replaceChildren(); $('pages').replaceChildren(...hasil.pages);
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
  };

  const nama = () => 'LITHOLOGY_' + (S.info.hole || 'log');
  const segarkan = () => { clearTimeout(timer); gambar(); };
  $('pdf').onclick = () => { segarkan(); try { Ekspor.pdf(hasil.pages, nama()); $('status-ekspor').textContent = ''; } catch (e) { $('status-ekspor').textContent = 'Gagal membuat PDF: ' + e.message; } };
  $('xls').onclick = async () => { segarkan(); try { await Ekspor.excel(S, hasil.rows, hasil.pages, nama()); $('status-ekspor').textContent = ''; } catch (e) { $('status-ekspor').textContent = 'Gagal membuat Excel: ' + e.message; } };

  $('font').onchange = e => { S.font = e.target.value; tema(); simpan(); };
  $('warna-huruf').oninput = e => { S.warnaHuruf = e.target.value; tema(); simpan(); };
  $('huruf-otomatis').onclick = () => { S.warnaHuruf = ''; tema(); simpan(); };

  const SM = Simpanan.buat(localStorage);
  let tunggu = null;
  const status = t => { $('status-simpanan').textContent = t; };
  const tgl = v => { const d = new Date(v); return isNaN(d) ? '' : d.toLocaleString('id-ID'); };
  function tampilDaftar() {
    const d = SM.daftar();
    $('daftar-simpanan').innerHTML = d.length ? d.map(x => `<div class="kartu"><b>${esc(x.nama)}</b>: ${x.lapisan} lapisan, ${x.foto} foto<br><small>${esc(tgl(x.diubah))}</small><br><button data-buka="${esc(x.nama)}">Buka</button><button data-hapus-sim="${esc(x.nama)}" class="bahaya">Hapus</button></div>`).join('') : '<p>Belum ada lubang bor tersimpan.</p>';
  }
  $('simpan').onclick = () => {
    const nama = String(S.info.hole || '').trim(), kunci = nama.toLowerCase();
    if (!nama) { tunggu = null; status('Isi HOLE ID di bagian Keterangan dulu.'); return; }
    if (SM.ada(nama) && tunggu !== 'timpa:' + kunci && tunggu !== 'foto:' + kunci) { tunggu = 'timpa:' + kunci; status('Lubang dengan Hole ID ini sudah tersimpan. Tekan Simpan sekali lagi untuk menimpa.'); return; }
    const r = SM.simpan(S, { tanpaFoto: tunggu === 'foto:' + kunci });
    if (r.ok) { tunggu = null; status('Tersimpan: ' + nama + (r.timpa ? ' (menimpa yang lama).' : '.')); tampilDaftar(); }
    else { tunggu = 'foto:' + kunci; status('Penyimpanan penuh. Tekan Simpan sekali lagi untuk menyimpan tanpa foto.'); }
  };
  $('daftar-simpanan').addEventListener('click', e => {
    const d = e.target.dataset;
    if (d.buka !== undefined) {
      if (tunggu !== 'buka:' + d.buka) { tunggu = 'buka:' + d.buka; status('Membuka akan mengganti data kerja saat ini. Tekan Buka sekali lagi untuk melanjutkan.'); return; }
      tunggu = null; const x = SM.buka(d.buka);
      if (!x) { status('Data tersimpan tidak bisa dibuka.'); return; }
      S = { ...S, info: x.info, layers: x.layers, foto: x.foto }; muatFoto(); bangun(); perbarui(); status('Dibuka: ' + d.buka + '.');
    } else if (d.hapusSim !== undefined) {
      if (tunggu !== 'hapus:' + d.hapusSim) { tunggu = 'hapus:' + d.hapusSim; status('Tekan Hapus sekali lagi untuk menghapus ' + d.hapusSim + ' dari simpanan.'); return; }
      tunggu = null; SM.hapus(d.hapusSim); tampilDaftar(); status('Dihapus: ' + d.hapusSim + '.');
    }
  });

  const vv = globalThis.visualViewport;
  function tetapkanBar() {
    const z = Zoom.transform(vv, $('nav').offsetHeight || 64), h = document.querySelector('header'), n = $('nav');
    h.style.width = z.lebar + 'px'; h.style.transform = z.header; n.style.width = z.lebar + 'px'; n.style.transform = z.nav;
    $('penuh-tutup').style.transform = Zoom.pojok(vv, $('penuh-tutup').offsetWidth || 96);
  }
  if (vv) { document.documentElement.classList.add('vv'); vv.addEventListener('resize', tetapkanBar); vv.addEventListener('scroll', tetapkanBar); tetapkanBar(); }

  tema(); pasangLogo(); muatFoto(); bangun(); tampilDaftar(); perbarui();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
})();
