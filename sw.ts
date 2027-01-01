// Service worker: keeps all files of the app for offline use (e.g. in the lecture hall without Wi-Fi). Per build a
// cache of its own; a new version is loaded at the next opening, old caches are removed.
import { VERSION } from './src/version.ts';

// only what this service worker needs (the types of the lib “webworker” do not get along with those of the page)
type SwEvent = Event & { waitUntil: (p: Promise<unknown>) => void };
type FetchRequest = Event & { request: Request, respondWith: (r: Promise<Response>) => void };
declare const self: {
  /** Inserted by the build (vite.config.ts): every built file with its checksum. */
  __WB_MANIFEST: { url: string, revision: string | null }[];
  location: Location;
  clients: { claim: () => Promise<void> };
  skipWaiting: () => Promise<void>;
  addEventListener: {
    (art: 'install' | 'activate', f: (e: SwEvent) => void): void;
    (art: 'fetch', f: (e: FetchRequest) => void): void;
  };
};

const LIST = self.__WB_MANIFEST;

/** Short checksum of the list (FNV-1a): if a file changes, the cache has a new name. */
function checksum(text: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(16).padStart(8, '0');
}

// choose the prefix unique per app and do not change it: activate deletes old caches by the prefix
const CACHE = `stereographic-projection-${VERSION}-${checksum(JSON.stringify(LIST))}`;
const FILES = ['./', ...LIST.map((e) => e.url)];

/** Standalone pages; every other page request (e.g. ./ or ?sw) leads to the app. */
const PAGES = ['index.html', 'help.html', 'notes.html', 'notes.de.html', 'quiz.html'];

self.addEventListener('install', (event) => {
  // cache: 'reload' bypasses the HTTP cache of the browser, so that no files of the previous version are taken over
  const reqs = FILES.map((f) => new Request(f, { cache: 'reload' }));
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(reqs)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('stereographic-projection-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // page requests (also with search parameters) deliver their page, otherwise index.html; everything else from the
  // cache, otherwise the network
  const path = new URL(req.url).pathname;
  const page = PAGES.find((p) => path.endsWith('/' + p));
  // files that are not pages come from the network, not as index.html
  const file = /\.[a-z0-9]+$/i.test(path) && !path.endsWith('.html');
  const key = req.mode === 'navigate' && !file ? page || 'index.html' : req;
  event.respondWith(
    caches.open(CACHE)
      .then((c) => c.match(key, { ignoreSearch: true }))
      .then((hit) => hit || fetch(req)),
  );
});
