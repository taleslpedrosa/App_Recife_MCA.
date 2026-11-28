const CACHE_NAME = 'museu-recife-v20';
const TILE_CACHE_NAME = 'museu-recife-tiles-v1';
const MAX_CACHED_TILES = 250;

const ASSETS_ESTRUTURAIS = [
    './',
    './index.html',
    './manifest.json',
    './vendor/fonts/fonts.css',
    './vendor/fonts/ibm-plex-mono-1.woff2',
    './vendor/fonts/ibm-plex-mono-2.woff2',
    './vendor/fonts/ibm-plex-mono-3.woff2',
    './vendor/fonts/ibm-plex-mono-4.woff2',
    './vendor/fonts/ibm-plex-mono-5.woff2',
    './vendor/fonts/ibm-plex-mono-6.woff2',
    './vendor/fonts/ibm-plex-mono-7.woff2',
    './vendor/fonts/ibm-plex-mono-8.woff2',
    './vendor/fonts/ibm-plex-mono-9.woff2',
    './vendor/fonts/ibm-plex-mono-10.woff2',
    './vendor/fonts/ibm-plex-mono-11.woff2',
    './vendor/fonts/ibm-plex-mono-12.woff2',
    './vendor/fonts/instrument-sans-13.woff2',
    './vendor/fonts/instrument-sans-14.woff2',
    './vendor/fonts/newsreader-15.woff2',
    './vendor/fonts/newsreader-16.woff2',
    './vendor/fonts/newsreader-17.woff2',
    './vendor/fonts/material-symbols-outlined-18.woff2',
    './vendor/leaflet/leaflet.css',
    './vendor/leaflet/leaflet.js',
    './css/style.css',
    './css/tailwind.generated.css',
    './js/schema.js',
    './js/telemetry.js',
    './js/sync.js',
    './js/store.js',
    './js/i18n.js',
    './js/dados.js',
    './js/map.js',
    './js/routes.js',
    './js/ui/carousel.js',
    './js/ui/audioguide.js',
    './js/ui/notes.js',
    './js/ui/passport.js',
    './js/ui/modals.js',
    './js/ui/dashboard.js',
    './js/ui/gestures.js',
    './js/ui.js',
    './js/sheets.js',
    './js/config.js',
    './js/api.js',
    './js/app.js',
    './imagens/icone-192.png',
    './imagens/icone-512.png'
];

async function limitarCacheTiles(cache) {
    const keys = await cache.keys();
    if (keys.length > MAX_CACHED_TILES) {
        const excesso = keys.length - MAX_CACHED_TILES;
        await Promise.all(keys.slice(0, excesso).map((k) => cache.delete(k)));
    }
}

// Instala o Service Worker e armazena recursos essenciais (incluindo fontes locais)
self.addEventListener('install', (event) => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(ASSETS_ESTRUTURAIS).catch((err) => {
                console.warn('Algum asset opcional falhou no precache:', err);
            });
        })
    );
});

// Limpa caches obsoletos mantendo o cache atual de shell e o cache de tiles
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys.map((key) => {
                    if (key !== CACHE_NAME && key !== TILE_CACHE_NAME) {
                        return caches.delete(key);
                    }
                    return null;
                })
            );
        }).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;

    const url = new URL(event.request.url);

    // Nunca faz cache de chamadas dinâmicas de backend (Supabase Auth/REST) ou roteamento OSRM
    if (url.hostname.endsWith('.supabase.co') || url.hostname === 'router.project-osrm.org' || url.pathname.startsWith('/api/')) {
        return;
    }

    // Cache específico para tiles cartográficos Esri / OpenStreetMap (offline parcial de mapa)
    if (url.hostname.includes('arcgisonline.com') || url.hostname.includes('openstreetmap')) {
        event.respondWith(
            caches.open(TILE_CACHE_NAME).then((tileCache) => {
                return tileCache.match(event.request).then((cachedTile) => {
                    if (cachedTile) return cachedTile;
                    return fetch(event.request).then((networkResponse) => {
                        if (networkResponse && (networkResponse.status === 200 || networkResponse.type === 'opaque')) {
                            tileCache.put(event.request, networkResponse.clone()).then(() => limitarCacheTiles(tileCache));
                        }
                        return networkResponse;
                    });
                });
            })
        );
        return;
    }

    // Assets da própria origem: Cache First com Stale-While-Revalidate
    event.respondWith(
        caches.match(event.request).then((cachedResponse) => {
            if (cachedResponse) {
                if (url.origin === self.location.origin) {
                    fetch(event.request).then((networkResponse) => {
                        if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
                            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, networkResponse));
                        }
                    }).catch(() => {});
                }
                return cachedResponse;
            }

            return fetch(event.request).then((networkResponse) => {
                if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
                    const responseClone = networkResponse.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseClone));
                }
                return networkResponse;
            }).catch(() => {
                if (event.request.headers.get('accept') && event.request.headers.get('accept').includes('text/html')) {
                    return caches.match('./index.html');
                }
            });
        })
    );
});
