'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const {fixture, host, launch} = require('./carta-fixture.cjs');

const raiz = path.resolve(__dirname, '..');
const capturas = process.env.CLOWDER_CAPTURAS;
const volver = '← Volver a mi pedido';
const verCarta = 'Ver la carta';
const tamanos = [{width:390,height:844},{width:320,height:568}];
const campoCuentas = '#bankField a';
const botonRetorno = '#retorno';
const panelPedido = '#overlay';
const areaPagos = '.contenido-pagos';

async function prepararPedido(page, personal){
  await page.evaluate(() => {
    setMilk('catpuccino', 'almendra');
    setSyrup('catpuccino', 'caramelo-salado');
    changeQty('catpuccino', 2);
    const linea = Object.keys(cart)[0];
    cart[linea].note = 'Sin azúcar, por favor.';
    changeQty('empanada-queso', 1);
  });
  await page.locator('#cartbar').click();
  await page.locator('#customerName').fill('Cliente de prueba');
  if(personal) await page.locator('#staffCustomerPhone').fill('0990000000');
  await page.locator('#btnDelivery').click();
  await page.locator('#deliveryManzana').fill('12');
  await page.locator('#deliveryVilla').fill('8');
  await page.getByRole('button',{name:'Compartir ubicación'}).click();
  await page.waitForFunction(() => deliveryLocationUrl);
  await page.locator('#btnTransfer').click();
}

async function leerPedido(page){
  await page.locator(panelPedido).waitFor({state:'visible'});
  assert.equal(await page.locator('#btnTransfer').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('#btnDelivery').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('#cartCount').textContent(), '3');
  assert.equal(await page.locator('#customerName').inputValue(), 'Cliente de prueba');
  assert.equal(await page.locator('#deliveryManzana').inputValue(), '12');
  assert.equal(await page.locator('#deliveryVilla').inputValue(), '8');
  assert.match(await page.locator('#cartList').textContent(), /almendra[\s\S]*caramelo salado[\s\S]*Sin azúcar, por favor\./);
  return page.evaluate(() => ({
    cart, mode, payMethod, deliveryLocationUrl,
    telefono:document.getElementById('staffCustomerPhone')?.value || '',
    borrador:JSON.parse(draftStorage.getItem(ORDER_DRAFT_KEY))
  }));
}

async function abrirPagos(page, url, personal){
  const enlace = page.locator(campoCuentas);
  assert.equal(await enlace.getAttribute('href'), personal ? './pagos/?staff=1' : './pagos/');
  assert.equal(await enlace.getAttribute('target'), null);
  assert.equal(await enlace.textContent(), 'ver cuentas para transferir');
  await enlace.click();
  await page.waitForURL(url);
  await page.getByRole('link',{name:volver,exact:true}).waitFor();
  assert.equal(page.context().pages().length, 1);
}

async function capturar(page, viewport, etapa){
  if(!capturas) return;
  await page.evaluate(() => document.fonts.ready.then(() => {}));
  await page.screenshot({path:path.join(capturas, viewport.width + '-' + etapa + '.png'), animations:'disabled'});
}

async function verificarBarra(page, nombre){
  const enlace = page.getByRole('link',{name:nombre,exact:true});
  assert.equal(await enlace.evaluate(el => el.tagName), 'A');
  const datos = await enlace.evaluate(el => {
    const r = el.getBoundingClientRect();
    const contenido = document.querySelector('.contenido-pagos').getBoundingClientRect();
    const estilo = getComputedStyle(el);
    return {
      top:r.top, visible:r.top >= 0 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight,
      alto:r.height, encima:r.bottom <= contenido.top,
      accesible:el.contains(document.elementFromPoint(r.x + r.width/2, r.y + r.height/2)),
      colores:[estilo.color, estilo.backgroundColor]
    };
  });
  assert.ok(datos.visible && datos.encima && datos.accesible, JSON.stringify(datos));
  assert.ok(datos.alto >= 44);
  const [oscuro, claro] = datos.colores.map(color => color.match(/\d+/g)
    .map(Number).map(c => c / 255).map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
    .reduce((total, c, i) => total + c * [0.2126, 0.7152, 0.0722][i], 0));
  assert.ok((claro + 0.05) / (oscuro + 0.05) >= 4.5, 'contraste AA del texto');
  return datos.top;
}

async function recorrido(browser, site, viewport, personal, bfcache){
  const cartaURL = site.url + (personal ? '?staff=1' : '');
  const pagosURL = site.url + 'pagos/' + (personal ? '?staff=1' : '');
  const f = await fixture(browser, cartaURL, {viewport,location:true});
  const {page,context} = f;
  try {
    await context.addInitScript(personal => {
      if(personal) sessionStorage.setItem('clowder_staff_session', JSON.stringify({user:'personal-prueba'}));
      window.__retornoPersistido = null;
      addEventListener('pagehide', () => { window.__retornoPersistido = null; });
      addEventListener('pageshow', evento => { window.__retornoPersistido = evento.persisted; });
    }, personal);
    await page.reload();
    await page.waitForFunction(() => !!window.MenuContact?.value);
    const anterior = await page.evaluate(() => {
      const url = new URL(location.href);
      url.searchParams.set('origen', 'prueba');
      history.replaceState(history.state, '', url);
      history.pushState(history.state, '', location.pathname + (url.searchParams.has('staff') ? '?staff=1' : ''));
      return url.href;
    });
    await prepararPedido(page, personal);
    const pedido = await leerPedido(page);
    assert.equal(pedido.telefono, personal ? '0990000000' : '');
    assert.match(pedido.deliveryLocationUrl, /^https:\/\/www\.google\.com\/maps\?q=/);
    await page.locator(campoCuentas).scrollIntoViewIfNeeded();
    const scrollPedido = await page.locator(panelPedido).evaluate(el => el.scrollTop);
    await page.waitForLoadState('networkidle');
    await abrirPagos(page, pagosURL, personal);
    const top = await verificarBarra(page, volver);
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(botonRetorno).evaluate(el => el.matches(':focus-visible') && getComputedStyle(el).outlineStyle === 'solid'), true);
    await page.locator(botonRetorno).blur();
    await page.getByRole('option',{name:/Banco del Pacífico/}).click();
    await page.locator('#details.open').waitFor();
    await page.locator(areaPagos).evaluate(el => { el.scrollTop = el.scrollHeight; });
    assert.ok(await page.locator(areaPagos).evaluate(el => el.scrollTop > 0));
    assert.equal(await verificarBarra(page, volver), top);
    assert.ok(await page.locator('#copyBtn').evaluate(el => {
      const r = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(r.x + r.width/2, r.y + r.height/2));
    }), 'la barra no tapa el botón de copiar');

    await page.goBack({waitUntil:'commit'});
    await page.waitForURL(cartaURL,{waitUntil:'commit'});
    await page.waitForFunction(() => window.__retornoPersistido !== null);
    assert.equal(await page.evaluate(() => window.__retornoPersistido), bfcache, 'pageshow.persisted al usar Atrás');
    if(!bfcache) assert.equal(await page.evaluate(() => performance.getEntriesByType('navigation')[0].type), 'back_forward');
    assert.deepEqual(await leerPedido(page), pedido);
    const scrollRestaurado = await page.locator(panelPedido).evaluate(el => ({
      actual:el.scrollTop, maximo:el.scrollHeight - el.clientHeight
    }));
    assert.ok(Math.abs(scrollRestaurado.actual - Math.min(scrollPedido, scrollRestaurado.maximo)) <= 1);

    if(!bfcache) await page.waitForLoadState('networkidle');
    await abrirPagos(page, pagosURL, personal);
    await page.getByRole('link',{name:volver,exact:true}).click();
    await page.waitForURL(cartaURL,{waitUntil:'commit'});
    await page.waitForFunction(() => window.__retornoPersistido !== null);
    assert.equal(await page.evaluate(() => window.__retornoPersistido), bfcache, 'pageshow.persisted al tocar Volver');
    assert.deepEqual(await leerPedido(page), pedido);
    await page.locator(panelPedido).getByRole('button',{name:'Cerrar',exact:true}).click();
    await page.waitForFunction(() => history.state?.cartaCapas?.length === 0);
    assert.equal(page.url(), cartaURL);
    await page.goBack({waitUntil:'commit'});
    await page.waitForURL(anterior,{waitUntil:'commit'});
    assert.equal(await page.locator(panelPedido).isVisible(), false);

    await page.locator('#cartbar').click();
    await page.reload();
    await page.locator('#cartbar').waitFor({state:'visible'});
    assert.equal(await page.locator(panelPedido).isVisible(), false, 'recarga normal con productos');
    assert.equal(await page.locator('#cartCount').textContent(), '3');
    assert.equal(f.orders.length, 0);
    assert.deepEqual(await page.evaluate(() => window.__messages), []);
  } finally { await f.close(); }
}

async function verificarConCapturas(browser, site, viewport){
  const f = await fixture(browser, site.url, {viewport});
  const {page} = f;
  const pedidoListo = () => page.waitForFunction(() => [...document.querySelectorAll('#cartList img')]
    .some(img => img.complete && img.naturalWidth > 0));
  try {
    await page.evaluate(() => changeQty('doble-sippi', 1));
    await page.locator('#cartbar').click();
    await page.locator('#customerName').fill('Cliente de prueba');
    await page.locator('#btnMesa').click();
    await page.locator('#btnTransfer').click();
    await page.locator(campoCuentas).evaluate(el => {
      el.closest('dialog').scrollTop = 0;
      el.scrollIntoView({block:'nearest'});
    });
    await pedidoListo();
    await capturar(page,viewport,'1-pedido');
    await abrirPagos(page,site.url + 'pagos/',false);
    await capturar(page,viewport,'2-pagos');
    await page.getByRole('option',{name:/Banco del Pacífico/}).click();
    await page.locator(areaPagos).evaluate(el => { el.scrollTop = el.scrollHeight; });
    await capturar(page,viewport,'3-banco');
    await page.locator(botonRetorno).click();
    await page.waitForURL(site.url);
    await page.locator(panelPedido).waitFor({state:'visible'});
    assert.equal(await page.locator('#btnTransfer').getAttribute('aria-pressed'), 'true');
    await pedidoListo();
    await capturar(page,viewport,'4-volvi');
    assert.equal(f.orders.length, 0);
  } finally { await f.close(); }
}

async function zonaSegura(browser, site){
  const f = await fixture(browser, site.url, {viewport:tamanos[1]});
  try {
    const {page,context} = f;
    const cdp = await context.newCDPSession(page);
    await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:47,bottom:34,left:12,right:12}});
    await page.goto(site.url + 'pagos/');
    assert.ok(await verificarBarra(page,verCarta) >= 47, 'el enlace deja libre la zona segura superior');
    assert.equal(await page.locator(areaPagos).evaluate(el => getComputedStyle(el).paddingBottom), '58px');
  } finally { await f.close(); }
}

async function accesoDirecto(browser, site, viewport, tipo){
  const sinJS = tipo === 'sin JavaScript';
  const context = await browser.newContext({viewport, hasTouch:true, javaScriptEnabled:!sinJS, serviceWorkers:'block'});
  try {
    await context.route('**/*', ruta => new URL(ruta.request().url()).origin === new URL(site.url).origin
      && ruta.request().method() === 'GET' ? ruta.continue() : ruta.abort());
    await context.addInitScript(tipo => {
      localStorage.setItem('clowder_seen_guide','1');
      if(tipo === 'dañado') localStorage.setItem('clowder_order_draft', '{ JSON dañado');
      if(tipo === 'vacío con campos') localStorage.setItem('clowder_order_draft', JSON.stringify({cart:{a:null, b:{qty:0}, c:{qty:'2'}},customerName:'Prueba'}));
      if(tipo === 'bloqueado') Object.defineProperty(window,'localStorage',{get(){ throw new DOMException('Bloqueado','SecurityError'); }});
      if(tipo === 'con productos') localStorage.setItem('clowder_order_draft', JSON.stringify({cart:{catpuccino:{qty:1,note:'Nota guardada'}},customerName:'Prueba',mode:'llevar',payMethod:'transferencia'}));
    },tipo);
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    const errores = [];
    page.on('pageerror', error => errores.push(error.message));
    await page.goto(site.url + 'pagos/');
    const conPedido = tipo === 'con productos';
    await verificarBarra(page, conPedido ? volver : verCarta);
    if(!sinJS){
      assert.equal(await page.getByRole('option').count(), 5);
      if(tipo === 'sin borrador') await capturar(page, viewport, '5-sin-pedido');
    }
    await page.locator(botonRetorno).click();
    await page.waitForURL(site.url);
    if(conPedido){
      await page.locator(panelPedido).waitFor({state:'visible'});
      assert.equal(await page.locator('#customerName').inputValue(), 'Prueba');
      assert.equal(await page.locator('#btnTransfer').getAttribute('aria-pressed'), 'true');
      assert.match(await page.locator('#cartList').textContent(), /Nota guardada/);
      await page.locator(panelPedido).getByRole('button',{name:'Cerrar',exact:true}).click();
      await page.waitForFunction(() => history.state?.cartaCapas?.length === 0);
      assert.equal(await page.locator(panelPedido).isVisible(), false);
      assert.equal(page.url(), site.url);
    } else {
      if(!sinJS) await page.waitForFunction(() => typeof sendOrder === 'function');
      assert.equal(await page.locator(panelPedido).isVisible(), false);
    }
    assert.deepEqual(errores,[]);
  } finally { await context.close(); }
}

async function actualizarDesdeAnterior(browser, original){
  let actual = false;
  const sitio = await host(() => actual ? raiz : original);
  const context = await browser.newContext({viewport:tamanos[0]});
  try {
    await context.route('**/*', ruta => new URL(ruta.request().url()).origin === new URL(sitio.url).origin
      && ruta.request().method() === 'GET' ? ruta.continue() : ruta.abort());
    const carta = await context.newPage();
    carta.setDefaultTimeout(10000);
    await carta.goto(sitio.url);
    await carta.waitForFunction(() => !!navigator.serviceWorker.controller);
    await carta.evaluate(() => {
      if(VERSION_CARTA !== '20261228-sinpatita') throw new Error('Se requiere la copia original v124');
      changeQty('catpuccino',1);
      document.getElementById('customerName').value = 'Borrador v124';
      setPay('transferencia');
    });
    assert.equal(await carta.evaluate(() => caches.has('clowder-menu:/:shell-v124')), true);
    await carta.close();

    actual = true;
    const pagos = await context.newPage();
    pagos.setDefaultTimeout(10000);
    await pagos.goto(sitio.url + 'pagos/');
    assert.equal(await pagos.evaluate(() => !!navigator.serviceWorker.controller), true);
    assert.equal(await pagos.evaluate(() => caches.has('clowder-menu:/:shell-v124')), true);
    await pagos.getByRole('link',{name:volver,exact:true}).click();
    await pagos.waitForURL(sitio.url);
    await pagos.locator(panelPedido).waitFor({state:'visible'});
    assert.equal(await pagos.evaluate(() => VERSION_CARTA), '20261228-volver');
    assert.equal(await pagos.evaluate(() => caches.has('clowder-menu:/:shell-v125')), true);
    assert.equal(await pagos.locator('#customerName').inputValue(), 'Borrador v124');
    assert.equal(await pagos.locator('#btnTransfer').getAttribute('aria-pressed'), 'true');
  } finally {
    await context.close();
    await sitio.close();
  }
}

(async () => {
  if(capturas) await fs.mkdir(capturas,{recursive:true});
  const sitio = await host(raiz);
  let correctos = 0, total = 0;
  async function probar(nombre, ejecutar){
    total++;
    try {
      await ejecutar();
      correctos++;
      console.log('PASS ' + nombre);
    } catch(error){
      console.error('FAIL ' + nombre + '\n' + error.stack);
    }
  }
  try {
    for(const bfcache of [false,true]){
      const browser = await launch({bfcache});
      try {
        if(!bfcache) console.log('Chrome sin ventana ' + browser.version());
        for(const viewport of tamanos){
          const medida = viewport.width + '×' + viewport.height;
          for(const personal of [false,true]){
            await probar(`${medida} · ${personal ? 'personal' : 'público'} · ${bfcache ? 'con' : 'sin'} bfcache · Atrás, botón, cerrar y recargar`, () => recorrido(browser,sitio,viewport,personal,bfcache));
          }
          if(!bfcache){
            if(capturas) await probar(medida + ' · pedido y regreso para la hoja de capturas', () => verificarConCapturas(browser,sitio,viewport));
            for(const tipo of ['sin borrador','con productos','dañado','bloqueado','vacío con campos','sin JavaScript']){
              await probar(medida + ' · pagos directos · ' + tipo, () => accesoDirecto(browser,sitio,viewport,tipo));
            }
          }
        }
        if(!bfcache){
          await probar('320×568 · zona segura superior e inferior simulada en Chrome', () => zonaSegura(browser,sitio));
          if(process.argv[2]) await probar('actualización desde un worker v124 activo con borrador', () => actualizarDesdeAnterior(browser,path.resolve(process.argv[2])));
        }
      } finally { await browser.close(); }
    }
  } finally { await sitio.close(); }
  console.log(`${correctos}/${total} pruebas de regreso correctas. Cero pedidos reales.`);
  process.exitCode = Number(correctos !== total);
})().catch(error => { console.error(error); process.exitCode = 1; });
