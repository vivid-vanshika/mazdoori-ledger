const C = 'mz-v1', FILES = ['./', 'index.html', 'style.css', 'parser.js', 'app.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES))));
self.addEventListener('fetch', e => e.respondWith(caches.match(e.request).then(r => r || fetch(e.request))));
