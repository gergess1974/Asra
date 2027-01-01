/* sw.js — أسرة العمل
   ملاحظة مهمة: هذا الملف لا يحذف إلا الكاشات التي تبدأ بـ asra- فقط،
   حتى لا يمس أي تطبيق آخر على نفس النطاق (gergess1974.github.io). */
const CACHE = 'asra-v10';
const PREFIX = 'asra-';
const CORE = ['./', './index.html'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(CORE).catch(() => null))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.map((k) => {
        if (k.indexOf(PREFIX) === 0 && k !== CACHE) return caches.delete(k);
        return null;
      }))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // صفحات: الأحدث أولاً، ثم الكاش عند انقطاع الإنترنت
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') > -1) {
    e.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => null);
        return res;
      }).catch(() =>
        caches.match(req).then((r) => r || caches.match('./index.html')).then((r) => r || caches.match('./'))
      )
    );
    return;
  }

  // بقية الملفات: من الكاش أولاً
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => null);
      return res;
    }).catch(() => hit))
  );
});
