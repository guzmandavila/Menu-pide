'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || require.resolve('playwright', {
  paths: [process.cwd(), '/Users/rnnld/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules'],
}));
const types = {
  '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json',
  '.webmanifest':'application/manifest+json', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.ttf':'font/ttf',
};
async function host(root){
  const server = http.createServer(async (req,res) => {
    try {
      const url = new URL(req.url,'http://127.0.0.1');
      const relative = decodeURIComponent(url.pathname).replace(/^\/+/, '');
      const directory = typeof root === 'function' ? root(url.pathname) : root;
      const file = path.resolve(directory,relative + (url.pathname.endsWith('/') ? 'index.html' : ''));
      if(!file.startsWith(directory + path.sep) || !['GET','HEAD'].includes(req.method)){ res.writeHead(403).end(); return; }
      const body = await fs.readFile(file);
      res.writeHead(200,{'Content-Type':types[path.extname(file)] || 'application/octet-stream'});
      res.end(body);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise((resolve,reject) => server.once('error',reject).listen(0,'127.0.0.1',resolve));
  return { url:`http://127.0.0.1:${server.address().port}/`, close:() => new Promise(resolve => server.close(resolve)) };
}
async function launch({bfcache = false} = {}){
  return chromium.launch({
    headless:true,
    executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    ignoreDefaultArgs:bfcache ? ['--disable-back-forward-cache'] : undefined,
    args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost']
  });
}
async function fixture(browser,url,options={}){
  const config = {
    whatsappNumber:'593900000000', ordersApiUrl:new URL(url).origin,
    instagramUrl:'https://example.invalid/instagram', communityUrl:'https://example.invalid/community',
    paymentsUrl:'https://example.invalid/accounts'
  };
  const viewport = options.viewport || {width:390,height:844};
  const context = await browser.newContext({
    viewport, timezoneId:'America/Guayaquil', locale:'es-EC', serviceWorkers:'block',
    hasTouch:viewport.width < 660, reducedMotion:options.motion || 'reduce'
  });
  await context.addInitScript(({time,paridad}) => {
    let instante = new Date(time).getTime();
    const RealDate = Date;
    window.Date = class extends RealDate {
      constructor(...args){ super(...(args.length ? args : [instante])); }
      static now(){ return instante; }
    };
    window.__hour = value => { instante = new RealDate(value).getTime(); };
    window.__messages = [];
    window.open = () => ({closed:false,close(){ this.closed=true; }});
    localStorage.setItem('clowder_seen_guide','1');
    if(paridad){
      const generate = crypto.getRandomValues.bind(crypto);
      crypto.getRandomValues = bytes => bytes.length === 32 ? bytes.fill(169) : generate(bytes);
    }
  },{time:options.time || '2026-12-27T20:31:00-05:00', paridad:!!options.paridad});
  if(options.location){
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({latitude:-2.1765,longitude:-79.896});
  }
  // Carta quieta para medir sin animaciones; la carta real se mueve por defecto.
  if(!options.motion) await context.addInitScript(() => { if(localStorage.getItem('clowder_movimiento') === null) localStorage.setItem('clowder_movimiento','0'); });
  const orders = [];
  await context.route('**/*', async route => {
    const request = route.request(), target = new URL(request.url());
    if(target.origin !== new URL(url).origin) return route.abort();
    if(target.pathname === '/menu-config.json') return route.fulfill({json:config});
    if(target.pathname === '/api/availability') return route.fulfill({json:{'clowder-pizza':5}});
    if(target.pathname === '/api/orders' && request.method() === 'POST'){
      orders.push(request.postDataJSON());
      return route.fulfill({json:{ok:true}});
    }
    if(request.method() !== 'GET') return route.abort();
    return route.continue();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror',error => errors.push(error.message));
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(() => window.MenuContact?.value && typeof sendOrder === 'function');
  await page.evaluate(() => {
    MenuContact.navigate = (_target, value) => window.__messages.push(value);
    document.getElementById('introSkip')?.click();
  });
  return {page,orders,context,async close(){ await context.close(); assert.deepEqual(errors,[]); }};
}
module.exports = {fixture,host,launch};
