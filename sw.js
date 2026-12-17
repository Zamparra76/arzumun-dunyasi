// Servis çalışanı: uygulamayı telefona kaydeder, internet olmadan da açılır.
// Yeni bir sürüm yayınlandığında VERSION'ı artır; telefon bir sonraki açılışta günceller.
const VERSION = 'v6';
const CACHE = 'arzumun-dunyasi-' + VERSION;
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css', 'vendor/three.min.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'js/main.js', 'js/util.js', 'js/state.js', 'js/planet.js', 'js/place.js', 'js/models.js',
  'js/stages.js', 'js/game.js', 'js/space.js', 'js/ui.js', 'js/hadis.js', 'js/sound.js', 'js/backup.js', 'js/calendar.js',
  'js/terrain1.js', 'js/terrain2.js', 'js/models2.js', 'js/stages2.js', 'js/worlds.js',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('arzumun-dunyasi-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Önce kayıttakini hemen göster, arkada internetten yenisini al (varsa).
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const font = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin !== location.origin && !font) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, { ignoreSearch: url.origin === location.origin });
    const net = fetch(req).then(res => { if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone()); return res; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || (req.mode === 'navigate' ? c.match('index.html') : Response.error());
  }));
});
