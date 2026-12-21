const C = 'lithology-v12';
const A = ['./', 'index.html', 'gaya.css', 'hitung.js', 'tataletak.js', 'excel-data.js', 'state.js', 'warna.js', 'simpanan.js', 'zoom.js', 'gambar.js', 'ekspor.js', 'app.js', 'logo.png', 'icon.png', 'manifest.json',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(A))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => e.respondWith(fetch(e.request).catch(() => caches.match(e.request))));
