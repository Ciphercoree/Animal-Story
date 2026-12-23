// Keeps a copy of the story on the device, so it opens without internet.
// Try the internet first, so visitors always get the newest version.
const STORE = "croc-2";
const FILES = ["./", "index.html", "css/story.css", "js/prefs.js", "js/story.js", "js/pairs.js", "js/pictures.js", "manifest.webmanifest",
  ...["valley", "hello", "laugh", "rain", "dream", "beach", "river",
      "friend-panda", "friend-croc", "friend-kitten", "friend-elephant", "friend-tiger", "friend-rhino"]
    .map(name => `story-images/${name}.webp`)];

self.addEventListener("install", e => e.waitUntil(caches.open(STORE).then(c => c.addAll(FILES))));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(keys =>
  Promise.all(keys.filter(k => k.startsWith("croc-") && k !== STORE).map(k => caches.delete(k))))));

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const store = await caches.open(STORE);
    try {
      const answer = await fetch(e.request);
      if (answer.status === 200) e.waitUntil(store.put(e.request, answer.clone()));
      return answer;
    } catch {
      return (await store.match(e.request, { ignoreSearch: true })) ?? Response.error();
    }
  })());
});
