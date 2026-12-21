// زعربانة — service worker (offline cache)
const CACHE = 'zaarabana-v1';
const ASSETS = [
  "./abdo_delivery.mp3",
  "./abdo_hammo.mp3",
  "./abdo_kimo.mp3",
  "./abdo_lose.mp3",
  "./abdo_serve.mp3",
  "./abdo_welcome.mp3",
  "./abdo_win.mp3",
  "./buyer_arrive.mp3",
  "./buyer_impatient.mp3",
  "./buyer_leave.mp3",
  "./buyer_served.mp3",
  "./citizen_blackout.mp3",
  "./citizen_party.mp3",
  "./citizen_storm.mp3",
  "./citizen_tram.mp3",
  "./citizen_tuktuk.mp3",
  "./hammo_blackout.mp3",
  "./hammo_delivered.mp3",
  "./hammo_help.mp3",
  "./hammo_rescued.mp3",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./index.html",
  "./kimo_arrive.mp3",
  "./kimo_chased.mp3",
  "./kimo_deal.mp3",
  "./kimo_patrol.mp3",
  "./patrol_caught.mp3",
  "./patrol_chase.mp3",
  "./patrol_investigate.mp3",
  "./patrol_spot.mp3",
  "./vendor/cairo.css",
  "./vendor/fonts/SLXVc1nY6HkvangtZmpQdkhzfH5lkSscQyyS4J0.woff2",
  "./vendor/fonts/SLXVc1nY6HkvangtZmpQdkhzfH5lkSscRiyS.woff2",
  "./vendor/fonts/SLXVc1nY6HkvangtZmpQdkhzfH5lkSscSCyS4J0.woff2",
  "./vendor/three.min.js"
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(ASSETS.map((u) => c.add(new Request(u, {cache: 'reload'})).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    caches.match(req, {ignoreSearch: true}).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
