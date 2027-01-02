/* 导航入口 Service Worker
   改版时把 CACHE 的版本号 +1（site-v3 → site-v4），旧缓存会在 activate 阶段清掉 */

const CACHE = "site-v3";

/* 首屏必需文件：install 时一次性写入缓存，离线才有内容可回退 */
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./styles.css",
  "./icon.svg",
  "./icon-192.png",
  "./manifest.webmanifest"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;

  // 只接管 GET
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  // 只接管本站同源请求；入口跳转的外链交给浏览器直连，避免被缓存规则改写
  if (url.origin !== self.location.origin) return;

  // 页面导航：优先走网络，保证入口地址始终是最新的；断网时回退缓存
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
          return res;
        })
        .catch(() =>
          caches
            .match(req)
            .then((hit) => hit || caches.match("./index.html"))
            .then((hit) => hit || Response.error())
        )
    );
    return;
  }

  // 静态资源：先缓存，未命中再请求并写回缓存
  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;

      return fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => Response.error());
    })
  );
});
