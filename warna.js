(function (root, f) { const m = f(); if (typeof module === 'object' && module.exports) module.exports = m; else root.Warna = m; })(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const HEX = /^#[0-9a-f]{6}$/i;
  const lum = hex => {
    const n = parseInt(hex.slice(1), 16), k = c => { const v = c / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * k(n >> 16 & 255) + 0.7152 * k(n >> 8 & 255) + 0.0722 * k(n & 255);
  };
  // Rasio kontras WCAG antara dua warna #rrggbb.
  function rasio(a, b) { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  // Peringatan bila warna huruf kurang kontras terhadap kertas dan kartu pada mode terang/gelap; kosong bila aman atau otomatis.
  function catatan(huruf, mode) {
    if (typeof huruf !== 'string' || !HEX.test(huruf)) return '';
    const latar = mode === 'dark' ? ['#14161c', '#20232c'] : ['#f6f7f5', '#ffffff'];
    const r = Math.min(...latar.map(l => rasio(huruf, l)));
    return r >= 4.5 ? '' : `Kontras rendah (${r.toFixed(1).replace('.', ',')}:1). Teks sulit dibaca; disarankan minimal 4,5:1.`;
  }
  return { rasio, catatan };
});
