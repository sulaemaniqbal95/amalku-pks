/* Service worker AmalKu PKS: cangkang aplikasi (HTML/CSS/JS/ikon) cache-dulu + segarkan di latar.
 * Panggilan ke Google Apps Script TIDAK PERNAH di-cache. Naikkan VERSI tiap rilis (dibuat otomatis oleh bangun_web.py). */
var VERSI = 'amalku-202701020325';
var CANGKANG = ['./', './index.html', './css/style.css', './js/config.js', './js/app.js', './js/pwa.js', './manifest.json', './icons/amalku-192.png', './icons/amalku-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSI).then(function (c) { return Promise.all(CANGKANG.map(function (u) { return c.add(new Request(u, { cache: 'reload' })).catch(function () { }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VERSI && k.indexOf('amalku-') === 0; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin) return;     // API GAS & font: biarkan jaringan
  if (u.pathname.slice(-10) === 'versi.json') return;                      // pemeriksa versi: selalu ke jaringan
  e.respondWith(caches.open(VERSI).then(function (c) {
    return c.match(r, { ignoreSearch: true }).then(function (hit) {
      var jar = fetch(r.url, { cache: 'no-cache' }).then(function (res) { if (res && res.ok) c.put(r, res.clone()); return res; }).catch(function () { return hit || (r.mode === 'navigate' ? c.match('./index.html') : undefined); });
      return hit || jar;
    });
  }));
});

