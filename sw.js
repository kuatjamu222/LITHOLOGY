const C = 'lithology-v13';
const A = ['./', 'index.html', 'gaya.css', 'hitung.js', 'tataletak.js', 'excel-data.js', 'state.js', 'warna.js', 'simpanan.js', 'zoom.js', 'gambar.js', 'ekspor.js', 'app.js', 'logo.png', 'icon.png', 'manifest.json'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(async c => {
    await Promise.all(A.map(async u => {
      try { await c.add(u); } catch (err) { if (u === './' || u === 'index.html') throw err; }
    }));
  }));
});
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => e.respondWith(fetch(e.request).catch(() => caches.match(e.request))));
