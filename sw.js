/* 오프라인용 저장 (서비스 워커)
   - 인터넷이 되면: 항상 최신 파일을 받아서 보여 주고, 사본을 저장
   - 인터넷이 안 되면: 저장해 둔 사본으로 열림
   파일을 고쳐 올리면 다음에 열 때 자동으로 새 버전이 보입니다. */
// 앱 버전 1.1.2 (index.html 의 APP_VERSION 과 맞춰 주세요)
const CACHE = 'juggler-app-1.1.2';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', e => {
  // 파일 하나가 없어도 나머지는 저장되도록 하나씩 저장
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
