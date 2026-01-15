const CACHE_NAME = 'mi-app-cache-v1';
const urlsToCache = [
  './',
  './index.html',
  './manifest.json',
  './icon-192x192.png',
  './icon-512x512.png'
];

// Si tienes CSS o JS externo, añádelos también
// Ejemplo:
// './css/style.css',
// './js/main.js'

self.addEventListener('install', (event) => {
  // Instalar y cachear archivos esenciales
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Cacheando archivos...');
        return cache.addAll(urlsToCache);
      })
  );
});

// Activación del Service Worker y limpieza de caches antiguas
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => 
      Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('Eliminando cache antigua:', cache);
            return caches.delete(cache);
          }
        })
      )
    )
  );
});

// Intercepta las solicitudes y sirve archivos desde cache si hay conexión limitada
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        // Devuelve el archivo cacheado
        return cachedResponse;
      }
      // Si no está cacheado, lo descarga y lo guarda en cache
      return fetch(event.request).then((response) => {
        return caches.open(CACHE_NAME).then((cache) => {
          // Solo cachea respuestas válidas (200)
          if (response.status === 200 && response.type === 'basic') {
            cache.put(event.request, response.clone());
          }
          return response;
        });
      });
    }).catch(() => {
      // Opcional: fallback si no hay internet
      if (event.request.destination === 'document') {
        return caches.match('./index.html');
      }
    })
  );
});
