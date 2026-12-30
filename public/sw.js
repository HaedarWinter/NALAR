const STATIC_CACHE = "nalar-assets-v3"
const PUBLIC_PAGE_CACHE = "nalar-public-v3"

const PRECACHE_ASSETS = [
  "/logo.svg",
  "/icon-192x192.png",
  "/icon-512x512.png",
  "/maskable-512.png",
  "/apple-touch-icon.png",
  "/manifest.webmanifest",
]

const PUBLIC_PATHS = new Set(["/panduan", "/tentang", "/masuk", "/daftar"])

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener("activate", (event) => {
  const allowed = new Set([STATIC_CACHE, PUBLIC_PAGE_CACHE])
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => !allowed.has(key)).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  )
})

self.addEventListener("message", (event) => {
  if (event.data?.type === "CLEAR_USER_CACHE") {
    event.waitUntil(caches.delete(PUBLIC_PAGE_CACHE))
  }
})

self.addEventListener("fetch", (event) => {
  const { request } = event
  if (request.method !== "GET") return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname.startsWith("/api/")) return

  // 1. Immutable hashed Next bundles -> Cache First
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((res) => {
            if (res.ok) {
              const copy = res.clone()
              caches.open(STATIC_CACHE).then((c) => c.put(request, copy))
            }
            return res
          })
      )
    )
    return
  }

  // 2. Icons, logos & manifest -> Stale-While-Revalidate
  const isMediaAsset =
    PRECACHE_ASSETS.includes(url.pathname) ||
    url.pathname.endsWith(".svg") ||
    url.pathname.endsWith(".png") ||
    url.pathname.endsWith(".ico")

  if (isMediaAsset) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const networkFetch = fetch(request)
          .then((res) => {
            if (res.ok) {
              const copy = res.clone()
              caches.open(STATIC_CACHE).then((c) => c.put(request, copy))
            }
            return res
          })
          .catch(() => cached)
        return cached || networkFetch
      })
    )
    return
  }

  // 3. Navigations -> Network First; cache ONLY safe unredirected public HTML
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (
            res.ok &&
            !res.redirected &&
            res.type === "basic" &&
            PUBLIC_PATHS.has(url.pathname)
          ) {
            const copy = res.clone()
            caches.open(PUBLIC_PAGE_CACHE).then((c) => c.put(request, copy))
          }
          return res
        })
        .catch(() =>
          caches
            .match(request)
            .then((cached) => cached || caches.match("/panduan") || caches.match("/masuk"))
        )
    )
  }
})
