/* Offline copy. Pages: newest from the network, saved copy when offline or slow. Python files: saved once, because their address contains a version. */
const PAGES = 'dmpm-pages', PY = 'dmpm-python-0.29.5', HERE = new URL('./', self.location).href;
const SHELL = ['./', 'index.html', 'home.md', '_sidebar.md', '404.md', 'manifest.webmanifest', 'assets/theme.css', 'assets/course.js', 'assets/demos.js', 'assets/visuals.js', 'assets/study.js', 'assets/terms.js', 'assets/challenges.js', 'assets/py-worker.js',
  'assets/orders.json', 'assets/students.json', 'assets/sales.json', 'assets/icon-192.png', 'assets/vendor/katex.min.js', 'assets/vendor/katex.min.css', 'assets/vendor/docsify.min.js', 'assets/vendor/search.min.js', 'assets/vendor/prism-python.min.js', 'assets/vendor/docsify-copy-code.min.js',
  'assets/vendor/fonts/bricolage-grotesque-latin-wght-normal.woff2', 'assets/vendor/fonts/literata-latin-wght-normal.woff2', 'assets/vendor/fonts/literata-latin-wght-italic.woff2',
  ...['AMS-Regular', 'Main-Regular', 'Main-Bold', 'Main-Italic', 'Math-Italic', 'Size1-Regular', 'Size2-Regular', 'Size3-Regular', 'Size4-Regular'].map(f => 'assets/vendor/fonts/KaTeX_' + f + '.woff2'),
  ...['students', 'orders', 'daily_sales', 'survey', 'ratings', 'items', 'reviews', 'pickups'].map(f => 'datasets/' + f + '.csv')];
async function keep(url) { const c = await caches.open(PAGES), r = await fetch(url, { cache: 'no-cache' }); if (r.ok) await c.put(url, r.clone()); return r; }
async function saveAll() { // follow the links from the menu, so new pages are found without editing this file
  await Promise.allSettled(SHELL.map(u => keep(HERE + u)));
  const seen = new Set(), todo = ['_sidebar.md'];
  while (todo.length) { const f = todo.pop(); if (seen.has(f)) continue; seen.add(f); try { const t = await (await keep(HERE + f)).text(); for (const m of t.matchAll(/\]\(\/([^)#\s]+\.md)\)/g)) todo.push(m[1]); } catch (e) { } }
}
self.addEventListener('install', e => e.waitUntil(Promise.allSettled(SHELL.slice(0, 14).map(u => keep(HERE + u))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('dmpm-') && n !== PAGES && n !== PY).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'save-all') e.waitUntil(saveAll()); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (u.href.startsWith('https://cdn.jsdelivr.net/pyodide/')) return e.respondWith(caches.open(PY).then(async c => { const h = await c.match(u.href); if (h) return h; const n = await fetch(r); if (n.ok && n.type !== 'opaque') c.put(u.href, n.clone()); return n; }));
  if (!u.href.startsWith(HERE) || /\/downloads\//.test(u.pathname)) return;
  e.respondWith((async () => {
    const c = await caches.open(PAGES), old = await c.match(u.origin + u.pathname), net = fetch(r).then(n => { if (n.ok) c.put(u.origin + u.pathname, n.clone()); return n; });
    if (!old) return net; net.catch(() => { });
    return Promise.race([net.then(n => n.ok || n.status === 304 ? n : old), new Promise(ok => setTimeout(() => ok(old), 4000))]).catch(() => old);
  })());
});
