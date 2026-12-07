/* Service worker: membuat aplikasi bisa di-install dan tetap terbuka saat offline.
   Strategi "jaringan dulu": kalau online selalu ambil versi terbaru, kalau offline pakai salinan terakhir.
   Data latihan TIDAK disimpan di sini (tetap di localStorage). */
const CACHE = 'levelup-v6';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
// Library Supabase (versi dikunci) juga disimpan supaya aplikasi tetap terbuka saat offline.
const LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.url.startsWith(LIB)) {
    // versi dikunci = isinya tidak pernah berubah, jadi ambil dari simpanan dulu
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    })));
    return;
  }
  if (new URL(req.url).origin !== location.origin) return;   // panggilan ke server Supabase tidak disentuh
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req).then(r => r || caches.match('index.html')))
  );
});
