// Service Worker for TrendScope Pro
const CACHE_NAME = 'trendscope-pro-v1';
const urlsToCache = [
    '/',
    '/index.html',
    '/css/styles.css',
    '/js/background.js',
    '/js/sources.js',
    '/js/projector.js',
    '/js/app.js',
    '/manifest.json',
    '/assets/icon.svg'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(urlsToCache))
    );
});

self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => response || fetch(event.request))
    );
});
