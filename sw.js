// Cache names include the scope: another menu on this origin keeps its own data.
const SCOPE_URL = new URL(self.registration.scope);
const CACHE_PREFIX = `clowder-menu:${SCOPE_URL.pathname}:`;
const SHELL_CACHE = `${CACHE_PREFIX}shell-v123`;
const ASSET_CACHE = `${CACHE_PREFIX}assets-v123`;
const INDEX_URL = new URL('index.html', SCOPE_URL).href;
const CONFIG_URL = new URL('menu-config.json', SCOPE_URL).href;
const MAX_RUNTIME_ASSETS = 80;
const release = '20261227-sorprendeme';
const editableURL = new URL('app.js?v=' + release, SCOPE_URL).href;
const releaseFiles = ['app.js','carta.js','styles.css','order-ticket.js','order-ticket.css','manifest.webmanifest'];
const releasePaths = releaseFiles.map(file => file + '?v=' + release);
const releaseURLs = new Set(releasePaths.map(file => new URL(file,SCOPE_URL).href));
const APP_SHELL = [
  ...releasePaths,
  'contact-config.js',
  'icons/clowder-icon-192-v9.png',
  'icons/clowder-icon-512-v9.png',
  'fuentes/Doughie.ttf',
  'evento/logo.webp'
];

function isInScope(url) {
  return url.origin === SCOPE_URL.origin && url.pathname.startsWith(SCOPE_URL.pathname);
}

async function fetchFresh(request) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    return await fetch(request, { cache: 'no-store', signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

async function remember(cacheName, key, response) {
  // Cache storage may be unavailable or full. That must never block an online order.
  try {
    const cache = await caches.open(cacheName);
    await cache.put(key, response.clone());
    if (cacheName === ASSET_CACHE) {
      const keys = await cache.keys();
      await Promise.all(keys.slice(0, Math.max(0, keys.length - MAX_RUNTIME_ASSETS))
        .map(request => cache.delete(request)));
    }
  } catch (_) {}
}

async function findCached(key) {
  try {
    const shell = await caches.open(SHELL_CACHE);
    const assets = await caches.open(ASSET_CACHE);
    return (await assets.match(key)) || (await shell.match(key));
  } catch (_) {
    return undefined;
  }
}

function isUsableResponse(response, kind) {
  if (!response.ok || response.status === 206 || response.type === 'opaque') return false;
  const type = (response.headers.get('Content-Type') || '').toLowerCase();
  if (kind === 'document') return type.includes('text/html');
  if (kind === 'script') return /(?:java|ecma)script/.test(type);
  if (kind === 'style') return type.includes('text/css');
  if (kind === 'manifest' || kind === 'config') return /application\/(?:[\w.+-]*\+)?json/.test(type);
  if (kind === 'image') return type.startsWith('image/');
  if (kind === 'font') return /^(?:font\/|application\/(?:font|x-font|octet-stream))/.test(type);
  return false;
}

async function matchesRelease(response) {
  return (await response.clone().text()).startsWith(`/* Carta ${release} */`);
}

// app.js se edita a mano: si se borra o se mueve el comentario de versión, el catálogo sigue valiendo.
// Solo se rechaza cuando el comentario dice otra versión o el archivo no trae el catálogo.
async function isUsableCatalog(response) {
  const text = await response.clone().text();
  const version = text.match(/^\s*\/\* Carta (\S+) \*\//m);
  return version ? version[1] === release : /^const MENU\s*=/m.test(text);
}

async function networkFirst(request, key, kind) {
  try {
    const response = await fetchFresh(request);
    if (isUsableResponse(response, kind)) {
      if (key === editableURL && !(await isUsableCatalog(response))) throw new Error('Different menu release');
      if (kind === 'config') {
        const config = await response.clone().json();
        if (!config || typeof config !== 'object' || Array.isArray(config)) throw new Error('Invalid configuration');
      }
      await remember(SHELL_CACHE, key, response);
      return response;
    }
  } catch (_) {}
  // Checkout must verify the current destination, never accept an offline copy.
  if (kind === 'config' && request.headers.get('X-Clowder-Contact') === 'live') return Response.error();
  const cached = await findCached(key);
  if (cached) return cached;
  if (kind === 'document') {
    return new Response('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Clowder</title><h1>No pudimos cargar el menú</h1><p>Revisa tu conexión y vuelve a intentarlo.</p><button onclick="location.reload()">Reintentar</button></html>', {
      status: 503,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }
    });
  }
  // Never return the menu HTML for a missing JSON, script, image or stylesheet.
  return Response.error();
}

async function refreshAsset(request, key, kind) {
  try {
    const response = await fetchFresh(request);
    if (isUsableResponse(response, kind)) {
      await remember(ASSET_CACHE, key, response);
      return response;
    }
  } catch (_) {}
  return (await findCached(key)) || Response.error();
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const document = await fetchFresh(new Request(INDEX_URL));
    if (!isUsableResponse(document, 'document')) throw new Error('Invalid menu document');
    const markup = await document.clone().text();
    if (!releasePaths.every(path => markup.includes(path + '"'))) {
      throw new Error('Incomplete menu release');
    }
    // Download and validate the shell before making the installation available.
    const entries = await Promise.all(APP_SHELL.map(async path => {
      const url = new URL(path, SCOPE_URL).href;
      const response = await fetchFresh(new Request(url));
      if (!response.ok) throw new Error('Incomplete menu release');
      if (url === editableURL ? !(await isUsableCatalog(response))
        : /^(carta\.js|styles\.css)\?/.test(path) && !(await matchesRelease(response))) {
        throw new Error('Different menu release');
      }
      return [url, response];
    }));
    const cache = await caches.open(SHELL_CACHE);
    await Promise.all(entries.map(([url, response]) => cache.put(url, response)));
    await cache.put(INDEX_URL, document);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.map(async name => {
      if (name.startsWith(CACHE_PREFIX) && name !== SHELL_CACHE && name !== ASSET_CACHE) {
        await caches.delete(name);
      } else if (name.startsWith('clowder-pwa-')) {
        // Legacy caches were shared across scopes. Remove only our own entries.
        const cache = await caches.open(name);
        const keys = await cache.keys();
        await Promise.all(keys.filter(request => isInScope(new URL(request.url)))
          .map(request => cache.delete(request)));
        if (!(await cache.keys()).length) await caches.delete(name);
      }
    }));
    await self.clients.claim();
    const windows = await self.clients.matchAll({ type: 'window' });
    windows.filter(client => isInScope(new URL(client.url))).forEach(client => {
      client.postMessage({ type: 'MENU_UPDATE_AVAILABLE' });
    });
    // Do not navigate clients: a customer may be writing an address or placing an order.
    // Legacy pages without a message listener need their next navigation to load new JS.
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || event.request.headers.has('range')) return;
  const url = new URL(event.request.url);
  if (!isInScope(url)) return;
  const key = `${url.origin}${url.pathname}`;
  if (url.pathname === SCOPE_URL.pathname || key === INDEX_URL) {
    // Un documento se sirve junto con los scripts y estilos de su instalación.
    event.respondWith(findCached(INDEX_URL).then(cached => cached || networkFirst(event.request, INDEX_URL, 'document')));
    return;
  }
  if (url.href === editableURL) {
    // Los cambios de catálogo conservan la versión y refrescan su copia sin conexión.
    event.respondWith(networkFirst(event.request, url.href, 'script'));
    return;
  }
  if (releaseURLs.has(url.href)) {
    event.respondWith(findCached(url.href).then(cached => cached || fetchFresh(event.request)));
    return;
  }
  if (key === CONFIG_URL) {
    event.respondWith(networkFirst(event.request, CONFIG_URL, 'config'));
    return;
  }
  // Other navigation routes retain their real response (including a real 404).
  if (event.request.mode === 'navigate') return;
  let kind = event.request.destination;
  if (!kind) {
    if (/\.m?js$/i.test(url.pathname)) kind = 'script';
    else if (/\.css$/i.test(url.pathname)) kind = 'style';
    else if (/\.webmanifest$/i.test(url.pathname)) kind = 'manifest';
  }
  if (['script', 'style', 'manifest'].includes(kind)) {
    event.respondWith(networkFirst(event.request, key, kind));
  } else if (['image', 'font'].includes(kind)) {
    const refresh = refreshAsset(event.request, key, kind);
    event.waitUntil(refresh);
    event.respondWith(findCached(key).then(cached => cached || refresh));
  }
});
