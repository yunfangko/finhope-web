const release = "3e2f642bdccf379c"
const shell = ["./","./app.webmanifest","./finhope.svg","./hope-landscape.webp","./icon-180.png","./icon-192.png","./icon-512.png","./icon-maskable.png","./assets/index-BJCwzWUv.css","./assets/index-CLUQLLJN.js"]
const scope = new URL(self.registration.scope)
const prefix = `finhope:${scope.pathname}:`
const cacheName = prefix + release
const entry = new URL('./', scope)
const assets = new URL('./assets/', scope)
const staticFiles = new Set(shell.slice(1).map((file) => new URL(file, scope).href))

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(shell)))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((key) => key.startsWith(prefix) && key !== cacheName).map((key) => caches.delete(key)),
  )))
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => (await caches.match(entry)) ?? Response.error()))
    return
  }
  const isPublicAsset = staticFiles.has(url.href)
    || (url.pathname.startsWith(assets.pathname) && request.destination === 'font')
    || (url.pathname.startsWith(new URL('./pets/', scope).pathname) && request.destination === 'image')
  if (isPublicAsset) {
    event.respondWith((async () => {
      const cache = await caches.open(cacheName)
      const cached = await cache.match(request)
      if (cached) return cached
      const response = await fetch(request)
      if (response.ok) await cache.put(request, response.clone())
      return response
    })())
  }
})
