'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const {fixture,host,launch} = require('./carta-fixture.cjs');

const cafe = (id, extras = {}) => ({id, ...extras});
const caliente = 'Bebidas Calientes', fria = 'Bebidas Frías', sal = 'Snack Sal';
const pedidos = [
  ['Latte, deslactosada, aquí, transferencia', [cafe('vanilatte')]],
  ['Almendra, vainilla francesa, efectivo con cambio', [cafe('vanilatte',{milk:'almendra',syrup:'vainilla-francesa'})], 'llevar','efectivo'],
  ['Caramelo salado y nota', [cafe('catpuccino',{syrup:'caramelo-salado',note:'Sin azúcar, por favor.'})]],
  ['Matcha con caramelo', [cafe('nekomatchalatte',{syrup:'caramelo'})], 'delivery'],
  ['Matcha con vainilla', [cafe('nekomatchalatte',{syrup:'vainilla'})]],
  ['Long Tail estándar', [cafe('long-tail')]],
  ['Long Tail suave', [cafe('long-tail-suave',{syrup:'vainilla-francesa'})]],
  ['Long Tail muy suave', [cafe('long-tail-muy-suave',{syrup:'caramelo-salado'})]],
  ['Empanada de queso', [cafe('empanada-queso',{qty:2})], 'llevar'],
  ['Empanada de pizza, delivery con ubicación', [cafe('empanada-pizza')], 'delivery','efectivo'],
  ['MilkiShaki Fresa', [cafe('milkishaki-fresa',{qty:3})], 'llevar','efectivo'],
  ['MilkiShaki Salted Caramel', [cafe('milkishaki-salted-caramel',{milk:'almendra'})]],
  ['Dos combinaciones del mismo producto y empaque mixto', [cafe('catpuccino',{note:'Mesa 2'}),cafe('catpuccino',{milk:'almendra',syrup:'caramelo-salado',qty:2,note:'Tibio'}),cafe('empanada-pizza'),cafe('papas-fritas')], 'delivery'],
  ['Scoop de vainilla, catálogo reactivado en ambos', [cafe('brownie',{scoop:'si',note:'Por separado'})], 'llevar']
];
const grupos = {
  'long-tail':'long-tail-intensity', 'long-tail-suave':'long-tail-intensity', 'long-tail-muy-suave':'long-tail-intensity',
  'empanada-queso':'empanada', 'empanada-pizza':'empanada',
  'milkishaki-fresa':'milkishaki', 'milkishaki-salted-caramel':'milkishaki'
};
function categoria(id){
  if(id.startsWith('empanada') || id === 'papas-fritas') return sal;
  if(id.startsWith('milkishaki') || id === 'vanilatte') return fria;
  if(id === 'nekomatchalatte') return 'Matcha';
  if(id === 'brownie') return 'Snack Dulce';
  return caliente;
}
async function agregarOriginal(page,linea){
  const {id,qty=1,note} = linea;
  await page.evaluate(cat => selectCat(cat),categoria(id));
  const fila = page.locator('#menu-group-' + (grupos[id] || id));
  if(grupos[id]) await fila.locator('.variant-select').selectOption(id);
  for(const opcion of ['milk','syrup','scoop']){
    if(linea[opcion] !== undefined) await page.locator('#' + opcion + '-' + id).selectOption(linea[opcion]);
    else if(await page.locator('#' + opcion + '-' + id).count()) await page.locator('#' + opcion + '-' + id).selectOption('');
  }
  for(let i=0;i<qty;i++) await fila.locator('.stepper button').last().click();
  if(note){
    await page.locator('#notebtn-' + id).click();
    await page.locator('#note-' + id).fill(note);
  }
}
async function agregarCartaViva(page,linea){
  const {id,qty=1,note} = linea;
  const fila = page.locator('#menu-group-' + (grupos[id] || id));
  if(await fila.locator('.fila-nombre').getAttribute('aria-expanded') === 'false') await fila.locator('.fila-nombre').click();
  if(grupos[id]) await fila.locator(`[data-option="variante"][data-value="${id}"]`).click();
  for(const opcion of ['milk','syrup','scoop']){
    const boton = fila.locator(`[data-option="${opcion}"][data-value="${linea[opcion] || ''}"]`);
    if(await boton.count()) await boton.click();
  }
  if(note) await fila.locator('textarea').fill(note);
  const cantidad = +(await fila.locator('output').textContent());
  for(let i=cantidad;i<qty;i++) await fila.getByRole('button',{name:'Aumentar cantidad para agregar'}).click();
  for(let i=cantidad;i>qty;i--) await fila.getByRole('button',{name:'Reducir cantidad para agregar'}).click();
  await fila.locator('.agregar').click();
}
async function ejecutar(browser,url,pedido,original){
  const [nombre,lineas,mode='mesa',pay='transferencia'] = pedido;
  const usarUbicacion = nombre.includes('con ubicación');
  const f = await fixture(browser,url,{paridad:true,location:usarUbicacion});
  const {page} = f;
  try {
    if(lineas[0].id === 'brownie'){
      await page.evaluate(() => {
        HIDDEN_ITEM_IDS.splice(HIDDEN_ITEM_IDS.indexOf('brownie'),1);
        MENU.find(item => item.id === 'brownie').soldOut = false;
        renderMenu();
      });
    }
    const cartaViva = await page.locator('#filtros').count() > 0;
    if(cartaViva) await page.locator('#filtros').getByRole('button',{name:'Todo',exact:true}).click();
    for(const linea of lineas) await (original && !cartaViva ? agregarOriginal : agregarCartaViva)(page,linea);
    await page.locator('#cartbar').click();
    await page.locator('#customerName').fill('Cliente de prueba');
    await page.locator({mesa:'#btnMesa',llevar:'#btnLlevar',delivery:'#btnDelivery'}[mode]).click();
    if(mode === 'delivery'){
      await page.locator('#deliveryManzana').fill('12');
      await page.locator('#deliveryVilla').fill('8');
      if(usarUbicacion){
        await page.getByRole('button',{name:'Compartir ubicación'}).click();
        await page.waitForFunction(() => deliveryLocationUrl);
      }
    }
    await page.locator(pay === 'efectivo' ? '#btnEfectivo' : '#btnTransfer').click();
    if(pay === 'efectivo') await page.locator('#cashAmount').fill('20');
    await page.locator('#sendBtn').click();
    await page.waitForFunction(() => window.__messages.length === 1);
    assert.equal(f.orders.length,1);
    const destino = new URL(await page.evaluate(() => window.__messages[0]));
    const normalize = texto => texto.replaceAll(f.orders[0].code,'<codigo>');
    return {
      pedido:{...f.orders[0],code:'<codigo>',details:normalize(f.orders[0].details)},
      whatsapp:normalize(destino.searchParams.get('text')),
      destino:destino.origin + destino.pathname,
    };
  } finally { await f.close(); }
}
(async () => {
  assert.ok(process.argv[2],'Uso: node scripts/check-paridad.cjs /ruta/al/repo-original');
  const anterior = await host(path.resolve(process.argv[2]));
  const nuevo = await host(path.resolve(__dirname,'..'));
  let browser, correctos = 0;
  try {
    browser = await launch();
    for(const pedido of pedidos){
      try {
        const referencia = await ejecutar(browser,anterior.url,pedido,true);
        const actual = await ejecutar(browser,nuevo.url,pedido,false);
        assert.deepEqual(actual,referencia);
        correctos++;
        console.log('PASS ' + pedido[0]);
      } catch(error){ console.error('FAIL ' + pedido[0] + '\n' + error.message); }
    }
  } finally {
    await browser?.close();
    await anterior.close();
    await nuevo.close();
  }
  console.log(`${correctos}/${pedidos.length} pedidos idénticos. Cero pedidos reales.`);
  process.exitCode = Number(correctos !== pedidos.length);
})().catch(error => { console.error(error); process.exitCode=1; });
