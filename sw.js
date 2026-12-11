// Service worker: makes the site installable and usable without signal.
// - app shell (page, data, icons, MapLibre) cached on install, refreshed in the background
// - map tiles cached as you view them (LRU-trimmed); saved offline areas live in their own caches "dvat-reg-<id>" (extras.js)
const VER = 'b4216723bd';
const SHELL = 'dvat-shell-' + VER, TILES = 'dvat-tiles', REGION = 'dvat-region';
const SHELL_URLS = ['./', './index.html', './dvat-osm.json.gz', './manifest.webmanifest', './favicon.svg', './favicon.ico', './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  'https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.0/dist/maplibre-gl.js', 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.0/dist/maplibre-gl.css',
  'https://tiles.openfreemap.org/fonts/Noto%20Sans%20Bold/0-255.pbf', 'https://tiles.openfreemap.org/fonts/Noto%20Sans%20Bold/256-511.pbf',
  'https://tiles.mapterhorn.com/tilejson.json', 'https://tiles.openfreemap.org/planet'];
const MAX_TILES = 8000;   // ~150–250 MB on disk: a few 360 panoramas + browsing; oldest dropped first

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => Promise.all(SHELL_URLS.map(u => c.add(new Request(u, {cache:'reload'})).catch(() => {})))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  // a file the new version could not fetch while installing (weak signal: e.g. the 4-5 MB trails pack) is kept from the old copy,
  // so the app never ends up without trails, huts and routes
  // (sw.js and old ?query page copies are not carried over)
  e.waitUntil((async () => { const ks = (await caches.keys()).filter(k => k.startsWith('dvat-shell-') && k !== SHELL), nc = await caches.open(SHELL);
    for (const k of ks){ try{ const oc = await caches.open(k); for (const r of await oc.keys()) if (!/\/sw\.js(\?|$)|\/(index\.html)?\?/.test(r.url) && !(await nc.match(r))){ const h = await oc.match(r); if (h) await nc.put(r, h); } }catch(_){} }
    await Promise.all(ks.map(k => caches.delete(k))); await self.clients.claim(); })());
});
const isTile = u => /tiles\.mapterhorn\.com\/\d+\/|arcgisonline\.com\/.*\/tile\/|ibasemaps-api\.arcgis\.com\/.*\/tile\/|tile\.opentopomap\.org\/|tile\.waymarkedtrails\.org\/|\/dof050[\w-]*\/\d+\/\d+\/\d+\.webp|tiles\.openfreemap\.org\/(fonts|planet)\//.test(u);
// Esri satellite comes from two hosts (server. / services.arcgisonline.com - twice the parallel downloads); cached under one name
// Esri with our key (ibasemaps-api, ?token=…) is the same picture: one cache name for all three, so a new key keeps the cache
const keyOf = u => u.replace('//services.arcgisonline.com/', '//server.arcgisonline.com/').replace(/^https:\/\/ibasemaps-api\.arcgis\.com\/arcgis\/rest\/services\/World_Imagery\/MapServer\/tile\/(\d+\/\d+\/\d+)\?.*$/, 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/$1');
// trimming the tile cache lists every key (thousands) - done once a while after loading calms down, not after every tile
let trimT = 0, trimming = false;
function trimLater(){ clearTimeout(trimT); trimT = setTimeout(trim, 20000); }
async function trim(){ if (trimming) return; trimming = true;
  try{ const c = await tilesC(), ks = await c.keys(), n = ks.length - Math.round(MAX_TILES * 0.9);
    if (ks.length > MAX_TILES) for (let i = 0; i < n; i += 50) await Promise.all(ks.slice(i, Math.min(n, i + 50)).map(k => c.delete(k))); }
  finally { trimming = false; } }
let tc = null; const tilesC = () => tc || (tc = caches.open(TILES).catch(e => { tc = null; throw e; }));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = r.url;
  if (/api\.open-meteo\.com|overpass/.test(u)) return;                       // live data: network only
  if (/\/sw\.js(\?|$)/.test(u)) return;                                     // the update check must read the real sw.js, never a saved copy
  if (isTile(u) && r.cache !== 'no-store'){                                  // tiles: cache first (viewed tiles, then downloaded area)
    e.respondWith((async () => {
      const k = keyOf(u), c = await tilesC();
      const hit = (await c.match(k, {ignoreVary:true})) || (await caches.match(k, {ignoreVary:true})); if (hit) return hit;   // viewed tiles, then any saved area (dvat-reg-*, old dvat-region)
      try{ const res = await fetch(r); if (res.ok || res.type === 'opaque'){ c.put(k, res.clone()).catch(() => {}); trimLater(); } return res; }
      catch(err){ return new Response('', {status:504}); }
    })()); return;
  }
  const same = new URL(u).origin === self.location.origin;
  if (same || /cdn\.jsdelivr\.net|tilejson\.json|tiles\.openfreemap\.org\/planet$/.test(u)){                  // app files: cache, update in background (snow.json / weather.json: network first)
    e.respondWith((async () => {
      const c = await caches.open(SHELL), hit = await c.match(r, {ignoreSearch: /(snow|weather)\.json/.test(u) ? false : true});
      // page + data files: always ask GitHub whether they changed (cheap 304 if not) instead of trusting the browser's 10-min HTTP cache
      const fresh = /snow\.json|weather\.json|avalanche\.json|snowsat\.(json|png)|snowpack\.json|offtrail\.json|tiles\.json|\.html$|\/$|dvat-osm\.json\.gz/.test(u) || r.mode === 'navigate';
      const net = (fresh ? fetch(r.url, {cache:'no-cache', credentials:'same-origin'}) : fetch(r)).then(res => { if (res.ok) c.put(r.mode === 'navigate' ? u.split(/[?#]/)[0] : r, res.clone()); return res; })   // one page copy, not one per ?query.catch(() => null);
      // website down (404 / 5xx) counts like no signal: the saved copy wins over an error page
      if (r.mode === 'navigate' || /snow\.json|weather\.json|avalanche\.json|snowsat\.(json|png)|snowpack\.json|offtrail\.json|\.html$|\/$/.test(u)){
        // weak signal (v1.07): with a saved copy, wait for the network at most 3.5 s (page) / 6 s (data) - then the saved copy now and
        // the new one is still saved for next time (before: no limit, the app sat on a blank screen until the connection gave up)
        if (hit){ const slow = await Promise.race([net, new Promise(ok => setTimeout(() => ok('slow'), r.mode === 'navigate' ? 3500 : 6000))]);
          if (slow === 'slow'){ e.waitUntil(net); return hit; }
          return slow && slow.ok ? slow : hit; }
        const res = await net; return res || new Response('', {status:504}); }
      return hit || (await net) || new Response('', {status:504});
    })());
  }
});
