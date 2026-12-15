const CACHE_NAME = 'books-tracker-v112';

const ASSETS = [

  './',

  './index.html',

  './style.css',

  './explore.css',

  './explore.js',
  './gmail-backup.css',
  './gmail-backup.js',
  './daily-goal.css',
  './daily-goal.js',
  './focus-guard.css',
  './focus-guard.js',
  './smart-hub.css',
  './smart-hub.js',
  './wisdom-reels.css',
  './wisdom-reels.js',
  './reels-studio.css',
  './reels-studio.js',
  './neural-2080.css',
  './neural-2080-core.js',
  './mind-galaxy-3d.js',
  './neural-2080-lab.js',
  './neural-3000-a.js',
  './neural-3000-b.js',
  './wrapped-xp-shelf.css',
  './wrapped-xp-shelf.js',

  './book-pages-data.js',

  './books-data.js',

  './dictionary-data.js',

  './broadcast-notice.js',

  './remote-config.js',

  './app.js',

  './manifest.json',

  './icon-192.png',

  './icon-512.png',

  './html2canvas.min.js',

  './jspdf.umd.min.js',

  './jspdf.plugin.autotable.min.js',

  './tesseract.min.js'

];



self.addEventListener('install', (event) => {

  event.waitUntil(

    caches.open(CACHE_NAME).then((cache) => {

      return Promise.allSettled(

        ASSETS.map((url) =>

          cache.add(url).catch((err) => {

            // Silently swallow individual asset failure so cache installation never breaks

          })

        )

      );

    })

  );

  self.skipWaiting();

});



self.addEventListener('activate', (event) => {

  event.waitUntil(

    caches.keys().then((keys) => {

      return Promise.all(

        keys.map((key) => {

          if (key !== CACHE_NAME) {

            return caches.delete(key);

          }

        })

      );

    })

  );

  self.clients.claim();

});



self.addEventListener('fetch', (event) => {

  if (event.request.method !== 'GET') return;

  event.respondWith(

    fetch(event.request)

      .then((response) => {

        if (response && response.status === 200) {

          const clone = response.clone();

          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));

        }

        return response;

      })

      .catch(() => {

        return caches.match(event.request).then((cached) => {

          return cached || caches.match('./index.html');

        });

      })

  );

});

