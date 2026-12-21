(function (root, f) { const m = f(); if (typeof module === 'object' && module.exports) module.exports = m; else root.Zoom = m; })(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const n = x => (Number.isFinite(+x) ? +x : 0);
  // Header dan bar bawah dikecilkan sebesar skala zoom sehingga tampak berukuran tetap dan menempel di tepi area yang terlihat.
  function transform(vv, tinggiNav) {
    const skala = n(vv.scale) > 0 ? n(vv.scale) : 1, k = Number((1 / skala).toFixed(4)), x = n(vv.offsetLeft), y = n(vv.offsetTop);
    return {
      lebar: n(vv.width) * skala,
      header: `translate(${x}px,${y}px) scale(${k})`,
      nav: `translate(${x}px,${y + n(vv.height) - n(tinggiNav) * k}px) scale(${k})`,
    };
  }
  function pojok(vv, lebarEl) {
    const skala = n(vv.scale) > 0 ? n(vv.scale) : 1, k = Number((1 / skala).toFixed(4));
    return `translate(${n(vv.offsetLeft) + n(vv.width) - n(lebarEl) * k}px,${n(vv.offsetTop)}px) scale(${k})`;
  }
  return { transform, pojok };
});
