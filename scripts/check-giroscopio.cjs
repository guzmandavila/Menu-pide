'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const {host,launch} = require('./carta-fixture.cjs');

(async () => {
  const sitio = await host(path.resolve(__dirname,'..'));
  const browser = await launch();
  const abrir = async (opciones,permiso) => {
    const context = await browser.newContext({serviceWorkers:'block',reducedMotion:'reduce',...opciones});
    await context.route('**/*',r => new URL(r.request().url()).origin === new URL(sitio.url).origin ? r.continue() : r.abort());
    await context.addInitScript(permiso => {
      localStorage.setItem('clowder_seen_guide','1');
      window.__pedidos = 0;
      DeviceOrientationEvent.requestPermission = async () => { window.__pedidos++; window.__permiso = permiso; return permiso; };
      // Como en iPhone: sin permiso no llega ninguna lectura.
      if(permiso) addEventListener('deviceorientation',e => { if(window.__permiso !== 'granted') e.stopImmediatePropagation(); },true);
    },permiso);
    const page = await context.newPage();
    page.errores = [];
    page.on('pageerror',e => page.errores.push(e.message));
    await page.goto(sitio.url);
    await page.waitForFunction(() => document.documentElement.classList.contains('con-movimiento'));
    return page;
  };
  const inclinar = async (page,beta,gamma) => {
    await page.evaluate(async ([beta,gamma]) => {
      for(let i=0;i<40;i++){
        dispatchEvent(new DeviceOrientationEvent('deviceorientation',{alpha:0,beta,gamma}));
        await new Promise(requestAnimationFrame);
      }
    },[beta,gamma]);
    return page.evaluate(() => parseFloat(document.getElementById('menu').style.getPropertyValue('--giro')) || 0);
  };
  const celular = {viewport:{width:390,height:844},hasTouch:true,isMobile:true};
  const vaso = page => page.evaluate(() => getComputedStyle(document.querySelector('.carta-fila .fila-vaso')).transform);
  try {
    let page = await abrir(celular);
    await inclinar(page,50,0);
    const quieto = await vaso(page);
    const derecha = await inclinar(page,50,20);
    assert.ok(derecha > 3,'derecha '+derecha);
    assert.notEqual(await vaso(page),quieto);
    assert.ok(await inclinar(page,50,-20) < -3);
    // Con el teléfono vertical gamma salta de un lado a otro; el vaso no.
    await page.reload();
    await inclinar(page,89,40);
    assert.ok(Math.abs(await inclinar(page,89,-40)) < 2);
    await page.locator('#filtros button').nth(1).click();
    assert.equal(await page.evaluate(() => __pedidos),0);
    await page.locator('#movimiento').click();
    assert.equal(await inclinar(page,50,20),0);
    assert.deepEqual(page.errores,[]);
    console.log('✓ Android: se inclina sin permiso, no salta en vertical y se puede quitar');

    page = await abrir(celular,'granted');
    assert.equal(await page.evaluate(() => __pedidos),0);
    await inclinar(page,50,0);
    assert.equal(await inclinar(page,50,20),0);
    await page.locator('#filtros button').nth(1).click();
    await inclinar(page,50,0);
    assert.ok(await inclinar(page,50,20) > 3);
    await page.locator('#filtros button').first().click();
    assert.equal(await page.evaluate(() => __pedidos),1);
    assert.deepEqual(page.errores,[]);
    console.log('✓ iPhone: pide permiso una vez, en el primer toque, y se inclina');

    page = await abrir(celular,'denied');
    await page.locator('#filtros button').nth(1).click();
    await page.reload();
    await page.locator('#filtros button').nth(1).click();
    assert.equal(await page.evaluate(() => __pedidos),0);
    assert.equal(await inclinar(page,50,20),0);
    assert.deepEqual(page.errores,[]);
    console.log('✓ iPhone: si se niega, no vuelve a preguntar');

    page = await abrir({viewport:{width:1280,height:800}},'granted');
    await page.waitForFunction(() => document.getAnimations().length > 0);
    const caja = await page.locator('.carta-fila .fila-vaso').first().boundingBox();
    await page.mouse.move(caja.x-20,caja.y+20);
    await page.waitForFunction(() => parseFloat(document.querySelector('.carta-fila .fila-vaso').style.getPropertyValue('--raton')));
    await page.locator('#filtros button').nth(1).click();
    assert.equal(await page.evaluate(() => __pedidos),0);
    assert.deepEqual(page.errores,[]);
    console.log('✓ Computadora: animada por defecto y sigue el mouse');
  } finally { await browser.close(); await sitio.close?.(); }
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
