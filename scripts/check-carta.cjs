'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const {fixture,host,launch} = require('./carta-fixture.cjs');
const sizes = [[320,568],[360,640],[390,844],[740,360],[768,1024],[1024,768],[1280,800],[1920,1080]];
async function verificarLayout(page){
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('#sorprendeme,#filtros button,#menu button,.overlay[open] button,#cartbar')]
    .filter(el => el.getClientRects().length).filter(el => {
      const r=el.getBoundingClientRect(); return r.width < 44-.01 || r.height < 44-.01;
    }).map(el => el.outerHTML.slice(0,100))),[]);
}
async function redLocal(context, sitio){
  await context.route('**/*', route => {
    const solicitud = route.request();
    return new URL(solicitud.url()).origin === new URL(sitio.url).origin && solicitud.method() === 'GET'
      ? route.continue() : route.abort();
  });
  await context.addInitScript(() => {
    localStorage.setItem('clowder_seen_guide','1');
    if(localStorage.getItem('clowder_movimiento') === null) localStorage.setItem('clowder_movimiento','0');
  });
}
async function editarCatalogoInstalado(browser){
  const actual = path.resolve(__dirname,'..');
  const edicion = await fs.mkdtemp(path.join(os.tmpdir(),'clowder-catalogo-'));
  let editado = false;
  const sitio = await host(request => editado && request === '/app.js' ? edicion : actual);
  const context = await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
  try {
    await redLocal(context,sitio);
    await context.addInitScript(() => {
      const RealDate = Date;
      const instante = RealDate.parse('2026-12-27T20:31:00-05:00');
      window.Date = class extends RealDate {
        constructor(...args){ super(...(args.length ? args : [instante])); }
        static now(){ return instante; }
      };
    });
    const page = await context.newPage();
    const errores = [];
    page.on('pageerror', error => errores.push(error.message));
    await page.goto(sitio.url);
    await page.waitForFunction(() => navigator.serviceWorker.controller);
    assert.equal(await page.locator('[integrity]').count(),0,'la página cargada tampoco debe agregar integridad por script');
    await page.evaluate(() => {
      navigator.serviceWorker.addEventListener('controllerchange', () => sessionStorage.setItem('clowder_probe_worker','cambió'));
    });
    const carta = () => page.locator('#menu .carta-fila').evaluateAll(filas => filas.map(fila => fila.id));
    const filas = await carta();
    assert.ok(filas.length >= 15);
    const catpuccino = page.locator('#menu-group-catpuccino .fila-subtitulo b');
    assert.equal(await catpuccino.textContent(),'$2.50');
    assert.ok(filas.includes('menu-group-cozy-claws'));
    await page.locator('#menu-group-vanilatte .fila-mas').tap();
    await page.evaluate(() => {
      document.getElementById('customerName').value = 'Borrador de prueba';
      setMode('mesa');
      persistOrderDraft();
    });

    const app = await fs.readFile(path.join(actual,'app.js'),'utf8');
    const nuevo = app
      .replace(/^\/\* Carta [^\n]+\*\/\n/, '')
      .replace(/(id:'catpuccino'[^\n]+price:)2\.50/, (_precio, prefijo) => prefijo + '3.15')
      .replace("id:'cozy-claws',", "id:'cozy-claws', soldOut:true,")
      .replace('const MENU = [', "const MENU = [\n  {id:'cafe-prueba',cat:'Bebidas Calientes',name:'Café de prueba',price:2},");
    await fs.writeFile(path.join(edicion,'app.js'),nuevo);
    editado = true;
    for(const sinConexion of [false,true]){
      await context.setOffline(sinConexion);
      await page.reload();
      assert.equal(await page.locator('#cartaActualizacion').isVisible(),false);
      assert.equal(await catpuccino.textContent(),'$3.15');
      assert.deepEqual((await carta()).sort(), filas.filter(id => id !== 'menu-group-cozy-claws')
        .concat('menu-group-cafe-prueba').sort());
      assert.equal(await page.locator('#vuelvePronto #menu-group-cozy-claws').count(),1);
      assert.equal(await page.locator('#cartCount').textContent(),'1');
      assert.equal(await page.locator('#customerName').inputValue(),'Borrador de prueba');
      assert.equal(await page.evaluate(() => navigator.serviceWorker.controller?.scriptURL), sitio.url + 'sw.js');
    }
    assert.equal(await page.evaluate(() => sessionStorage.getItem('clowder_probe_worker')),null);
    assert.deepEqual(errores,[]);
  } finally {
    await context.close();
    await sitio.close();
    await fs.rm(edicion,{recursive:true,force:true});
  }
}
async function actualizacion(browser,anterior,shellInstalado){
  const actual = path.resolve(__dirname,'..');
  let fase = 'anterior';
  const sitio = await host(request => {
    if(fase === 'actual' || (fase === 'html' && request === '/index.html') || (fase === 'html' && request === '/')) return actual;
    return anterior;
  });
  const context = await browser.newContext({reducedMotion:'reduce'});
  try {
    await redLocal(context,sitio);
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    await page.goto(sitio.url);
    await page.waitForFunction(() => navigator.serviceWorker.controller);
    await page.evaluate(() => {
      changeQty('catpuccino',1);
      document.getElementById('customerName').value='Prueba de actualización';
      setMode('mesa');
      persistOrderDraft();
    });
    // El servidor expone el HTML nuevo antes que el JS. El worker viejo todavía controla la visita.
    if(!shellInstalado){
      await page.evaluate(async () => {
        const shell = await caches.open('clowder-menu:/:shell-v122');
        await shell.delete(new URL('index.html',location.href));
      });
    }
    fase = 'html';
    await page.reload();
    if(shellInstalado){
      assert.equal(await page.locator('#cartaActualizacion').isVisible(),false);
      assert.equal(await page.locator('#filtros [aria-pressed=true]').textContent(),'Todo');
      assert.equal(await page.locator('#cartCount').textContent(),'1');
    } else {
      assert.equal(await page.locator('#cartaActualizacion').isVisible(),true);
      assert.equal(await page.evaluate(() => typeof changeQty), 'undefined');
    }
    fase = 'actual';
    await page.evaluate(async () => {
      window.__cartaWorkerUpdated = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => { window.__cartaWorkerUpdated = true; }, {once:true});
      const registration = await navigator.serviceWorker.getRegistration();
      await registration.update();
    });
    await page.waitForFunction(() => window.__cartaWorkerUpdated);
    await page.reload();
    assert.equal(await page.locator('#filtros [aria-pressed=true]').textContent(),'Algo frío');
    assert.equal(await page.locator('#cartCount').textContent(),'1');
    assert.equal(await page.locator('#customerName').inputValue(),'Prueba de actualización');
    await context.setOffline(true);
    await page.reload();
    assert.equal(await page.locator('#filtros [aria-pressed=true]').textContent(),'Algo frío');
    assert.equal(await page.locator('#cartCount').textContent(),'1');
    assert.equal(await page.locator('#customerName').inputValue(),'Prueba de actualización');
    assert.equal(await page.locator('#cartaActualizacion').isVisible(),false);
  } finally {
    await context.close();
    await sitio.close();
  }
}
(async () => {
  const site = await host(path.resolve(__dirname,'..'));
  let browser;
  let correctos = 0, total = 0;
  const filtro = (page,id) => page.locator(`#filtros [data-filter="${id}"]`);
  const dialogo = page => page.locator('#sorpresaDialog');
  const boton = (page,name) => dialogo(page).getByRole('button',{name,exact:true});
  const ruta = async (page,antojo,cafe) => {
    await page.locator('#sorprendeme').click();
    await boton(page,antojo).click();
    if(cafe) await boton(page,cafe).click();
  };
  async function probar(nombre,run,options,mostrarTodo = false){
    total++;
    const f = await fixture(browser,site.url,options);
    try {
      if(mostrarTodo) await filtro(f.page,'').click();
      await run(f.page);
      await f.close();
      correctos++;
      console.log('PASS ' + nombre);
    } catch(error){
      await f.context.close();
      console.error('FAIL ' + nombre + '\n' + error.stack);
    }
  }
  try {
    browser = await launch();
    await probar('Orden exacto, inicio en Algo frío y primer filtro disponible como respaldo',async page => {
      const pulsado = page.locator('#filtros [aria-pressed=true]');
      assert.deepEqual(await page.locator('#filtros button:visible').allTextContents(),
        ['Algo frío','Algo caliente','Sin café','Para comer','Hasta $3','Todo']);
      assert.equal(await pulsado.textContent(),'Algo frío');
      assert.equal(await page.locator('#menu-group-catpuccino').isVisible(),false);
      await page.evaluate(() => {
        for(const item of MENU) if(etiquetasCarta(item).includes('frio')) item.soldOut = true;
        renderMenu();
      });
      assert.equal(await filtro(page,'frio').isVisible(),false);
      assert.equal(await pulsado.textContent(),'Algo caliente');
    });
    await probar('Encabezados h2 Salado y Dulce en Para comer y Todo, en orden y sin grupos vacíos',async page => {
      const grupos = page.locator('#menu h2:visible');
      for(const id of ['comer','']){
        await filtro(page,id).click();
        assert.deepEqual(await grupos.allTextContents(),['Salado','Dulce']);
        assert.ok(await page.locator('#filas-salado #menu-group-empanada').isVisible());
        assert.ok(await page.locator('#filas-dulce #menu-group-affocato').isVisible());
        assert.equal(await page.locator('#carta-otros #menu-group-milkishaki,#carta-otros #menu-group-moccatto,#carta-otros #menu-group-nimbus').count(),0);
      }
      for(const id of ['frio','caliente','sincafe','3']){
        await filtro(page,id).click();
        assert.equal(await grupos.count(),0);
      }
      await page.evaluate(() => {
        MENU.push({id:'prueba-sal',cat:'Snack Sal',name:'Salado de prueba',price:4},
          {id:'prueba-dulce',cat:'Snack Dulce',name:'Dulce de prueba',price:4});
        renderMenu();
      });
      await filtro(page,'comer').click();
      assert.ok(await page.locator('#filas-salado #menu-group-prueba-sal').isVisible());
      assert.ok(await page.locator('#filas-dulce #menu-group-prueba-dulce').isVisible());
      await page.evaluate(() => {
        for(const item of MENU) if(columnaCarta(item) === 'filas-dulce') item.soldOut = true;
        renderMenu();
      });
      assert.deepEqual(await grupos.allTextContents(),['Salado']);
    });
    for(const width of [320,390]) await probar(`${width} px: tocar Para comer desde arriba conserva la cabecera y Sorpréndeme`,async page => {
      const comer = filtro(page,'comer');
      await comer.evaluate(el => {
        el.parentElement.scrollLeft = el.offsetLeft - 14;
      });
      assert.equal(await page.evaluate(() => scrollY),0);
      await comer.tap();
      assert.equal(await comer.getAttribute('aria-pressed'),'true');
      assert.equal(await page.evaluate(() => scrollY),0);
      for(const selector of ['.carta-cabecera','#sorprendeme']){
        assert.ok(await page.locator(selector).evaluate(el => {
          const r = el.getBoundingClientRect();
          return r.top >= 0 && r.bottom <= innerHeight;
        }));
      }
    },{viewport:{width,height:width === 320 ? 568 : 844}});
    await probar('1280 px: Para comer conserva la escala de las bebidas y los h2 dominan la jerarquía',async page => {
      const medidas = selector => page.locator(selector).evaluateAll(filas => filas.map(fila => {
        const rect = el => el.getBoundingClientRect();
        return {
          ancho: rect(fila).width,
          titulo: parseFloat(getComputedStyle(fila.querySelector('.fila-titulo')).fontSize),
          recorte: rect(fila.querySelector('.fila-foto')).height,
          franja: rect(fila.querySelector('.fila-foto')).width
        };
      }));
      const [bebida] = await medidas('#menu-group-vanilatte');
      await filtro(page,'comer').click();
      const comida = await medidas('#carta-otros .carta-fila:visible');
      assert.equal(comida.length,5);
      for(const fila of comida){
        for(const valor of Object.keys(bebida)){
          assert.ok(Math.abs(fila[valor] - bebida[valor]) < 1.1, `${valor}: ${fila[valor]} vs ${bebida[valor]}`);
        }
      }
      const titulos = await page.locator('#carta-otros h2:visible').evaluateAll(
        grupos => grupos.map(grupo => parseFloat(getComputedStyle(grupo).fontSize)));
      assert.equal(titulos.length,2);
      assert.ok(titulos.every(titulo => titulo > bebida.titulo));
      console.log(`  Filas de ${bebida.ancho.toFixed(1)} px, nombres de ${bebida.titulo.toFixed(1)} px, recortes sobre franjas de ${bebida.franja.toFixed(1)} × ${bebida.recorte.toFixed(1)} px, h2 de ${titulos.join(' y ')} px.`);
    },{viewport:{width:1280,height:800}});
    await probar('Cada producto comprable aparece en otro filtro y las limonadas y la dirty soda van sin café',async page => {
      const faltantes = await page.evaluate(() => {
        HIDDEN_ITEM_IDS.splice(HIDDEN_ITEM_IDS.indexOf('jacks-o-lantern'),1);
        MENU.find(item => item.id === 'berrybloom').soldOut = false;
        renderMenu();
        const visibles = new Set();
        for(const [id] of FILTROS_CARTA.filter(([id]) => id)){
          if(document.querySelector(`#filtros [data-filter="${id}"]`).hidden) continue;
          elegirFiltro(id);
          for(const fila of filasCarta.values()) if(!fila.pausada && !fila.elemento.hidden){
            for(const item of fila.variantes) if(coincideProductoCarta(item,id)) visibles.add(item.id);
          }
        }
        return MENU.filter(item => isItemOrderable(item) && !visibles.has(item.id)).map(item => item.id);
      });
      assert.deepEqual(faltantes,[]);
      await filtro(page,'sincafe').click();
      for(const id of ['jacks-o-lantern','berrybloom']){
        assert.ok(await page.locator('#menu-group-' + id).isVisible());
        assert.equal(await page.evaluate(id => etiquetasCarta(MENU.find(item => item.id === id)).includes('cafe'),id),false);
      }
    });
    for(const [antojo,cafe,id] of [
      ['Algo frío','Con café','vanilatte'], ['Algo frío','Sin café','milkishaki-fresa'],
      ['Algo caliente','Con café','catpuccino'], ['Algo caliente','Sin café','cozy-claws'],
      ['Algo de comer','','empanada-queso']
    ]) await probar(`Sorpréndeme · ${antojo}${cafe ? ' / ' + cafe : ''} → ${id}`,async page => {
      await ruta(page,antojo,cafe);
      const esperado = await page.evaluate(id => {
        const item = MENU.find(item => item.id === id);
        return [item.name, dineroCarta(item.price), FRASES_SORPRESA[id]];
      },id);
      assert.equal(await dialogo(page).evaluate(el => el.matches('dialog:modal')),true);
      assert.equal(await dialogo(page).getAttribute('aria-labelledby'),'sorpresaTitulo');
      assert.equal(await dialogo(page).locator('h2').textContent(),esperado[0]);
      assert.equal(await dialogo(page).locator('img').count(),1);
      assert.ok(await dialogo(page).locator('img').evaluate(async imagen => {
        await imagen.decode();
        return imagen.naturalWidth > 0;
      }));
      assert.equal(await dialogo(page).locator('strong').textContent(),esperado[1]);
      assert.equal(await dialogo(page).locator('.sorpresa-motivo').textContent(),esperado[2]);
      assert.ok(await boton(page,'Lo quiero').isVisible());
    });
    await probar('Sorpréndeme con una sola opción comprable ofrece Lo quiero y oculta Otra opción',async page => {
      assert.deepEqual(await page.evaluate(() => MENU.filter(item => isItemOrderable(item) &&
        ['caliente','sincafe'].every(tag => etiquetasCarta(item).includes(tag))).map(item => item.id)),['cozy-claws']);
      await ruta(page,'Algo caliente','Sin café');
      assert.equal(await dialogo(page).locator('h2').textContent(),'Cozy Claws');
      assert.equal(await boton(page,'Otra opción').count(),0);
      assert.ok(await boton(page,'Lo quiero').isVisible());
      assert.ok(await boton(page,'Empezar de nuevo').isVisible());
    });
    await probar('Frases por id de MENU y respaldo literal de la descripción de un producto nuevo',async page => {
      const desc = 'Cacao y leche de avena <bien calientes>.';
      const errores = await page.evaluate(desc => {
        const errores = Object.entries(FRASES_SORPRESA).filter(([id,frase]) =>
          !MENU.some(item => item.id === id) || !frase.trim() ||
          /sin cafeína|más vendid|favorit[oa]|premiad|premio/i.test(frase));
        MENU.find(item => item.id === 'cozy-claws').soldOut = true;
        const id = 'chocolate-de-prueba';
        MENU.push({id,cat:'Bebidas Calientes',name:'Chocolate de prueba',classic:'Chocolate caliente',desc,price:3});
        ETIQUETAS_CARTA[id] = ['caliente','sincafe'];
        renderMenu();
        return errores;
      },desc);
      assert.deepEqual(errores,[]);
      await ruta(page,'Algo caliente','Sin café');
      assert.equal(await dialogo(page).locator('h2').textContent(),'Chocolate de prueba');
      assert.equal(await dialogo(page).locator('.sorpresa-motivo').textContent(),desc);
      assert.equal(await dialogo(page).locator('.sorpresa-motivo *').count(),0);
    });
    await probar('Sorpréndeme omite la primera agotada, no repite y permite reiniciar al agotar el grupo',async page => {
      const candidatas = await page.evaluate(() => {
        MENU.find(item => item.id === 'vanilatte').soldOut = true;
        renderMenu();
        return MENU.filter(item => isItemOrderable(item) &&
          ['frio','cafe'].every(tag => etiquetasCarta(item).includes(tag))).map(item => item.name);
      });
      assert.ok(candidatas.length > 1);
      await ruta(page,'Algo frío','Con café');
      const nombres = [];
      for(;;){
        nombres.push(await dialogo(page).locator('h2').textContent());
        if(!await boton(page,'Otra opción').count()) break;
        assert.ok(nombres.length < candidatas.length);
        await boton(page,'Otra opción').click();
      }
      assert.deepEqual(nombres.sort(),candidatas.sort());
      await boton(page,'Empezar de nuevo').click();
      assert.equal(await dialogo(page).locator('h2').textContent(),'¿Qué se te antoja?');
    });
    await probar('Sorpréndeme con cero opciones muestra el aviso y permite elegir otro antojo',async page => {
      await page.evaluate(() => {
        MENU.find(item => item.id === 'cozy-claws').soldOut = true;
        renderMenu();
      });
      await ruta(page,'Algo caliente','Sin café');
      assert.equal(await dialogo(page).locator('h2').textContent(),'Hoy no hay más opciones aquí');
      assert.equal(await boton(page,'Lo quiero').count(),0);
      assert.equal(await boton(page,'Otra opción').count(),0);
      await boton(page,'Atrás').click();
      assert.ok(await boton(page,'Con café').isVisible());
      await boton(page,'Sin café').click();
      await boton(page,'Elegir otro antojo').click();
      await boton(page,'Algo frío').click();
      await boton(page,'Con café').click();
      assert.equal(await dialogo(page).locator('h2').textContent(),'Ice Latte');
    });
    await probar('Sorpréndeme respeta horarios, categorías e ids ocultos, próximos, fechas y días',async page => {
      await page.evaluate(() => {
        const papas = MENU.find(item => item.id === 'papas-fritas');
        for(const item of MENU) if(item !== papas && etiquetasCarta(item).includes('comer')) item.soldOut = true;
        MENU.push({...papas,id:'comida-oculta',cat:'Congelados y Más'},
          {...papas,id:'comida-pausada'}, {...papas,id:'comida-proxima',comingSoon:true},
          {...papas,id:'comida-futura',availableFrom:'2027-01-01T00:00:00-05:00'},
          {...papas,id:'comida-lunes',days:[1]});
        HIDDEN_ITEM_IDS.push('comida-pausada');
      });
      await ruta(page,'Algo de comer');
      assert.equal(await boton(page,'Lo quiero').count(),0);
      assert.ok(await boton(page,'Elegir otro antojo').isVisible());
      await boton(page,'Elegir otro antojo').click();
      assert.ok(await boton(page,'Algo frío').isVisible());
    },{time:'2026-12-27T04:00:00-05:00'});
    await probar('Lo quiero abre la variante indicada, cambia el filtro y conserva el pedido',async page => {
      await filtro(page,'caliente').click();
      await page.locator('#menu-group-catpuccino .fila-mas').click();
      const antes = await page.evaluate(() => localStorage.getItem('clowder_order_draft'));
      await page.evaluate(() => {groupView.milkishaki = 'milkishaki-salted-caramel';});
      await ruta(page,'Algo frío','Sin café');
      await boton(page,'Lo quiero').click();
      const ficha = page.locator('#menu-group-milkishaki .ficha');
      await ficha.waitFor({state:'visible'});
      assert.equal(await dialogo(page).isVisible(),false);
      assert.equal(await filtro(page,'frio').getAttribute('aria-pressed'),'true');
      assert.equal(await ficha.locator('[data-option="variante"][aria-pressed=true]').getAttribute('data-value'),'milkishaki-fresa');
      assert.equal(await page.evaluate(() => localStorage.getItem('clowder_order_draft')),antes);
      assert.deepEqual(await page.evaluate(() => Object.keys(cart)),['catpuccino']);
      await page.goBack();
      assert.equal(await ficha.isVisible(),false);
      assert.equal(await page.locator('#cartCount').textContent(),'1');
    });
    await probar('Una recomendación que acaba de agotarse se reemplaza sin tocar el pedido',async page => {
      await ruta(page,'Algo frío','Con café');
      await page.evaluate(() => {
        MENU.find(item => item.id === 'vanilatte').soldOut = true;
        renderMenu();
      });
      assert.notEqual(await dialogo(page).locator('h2').textContent(),'Ice Latte');
      assert.equal(await page.evaluate(() => Object.keys(cart).length),0);
    });
    await probar('Atrás entre preguntas, Escape y Atrás del navegador restauran foco y botón',async page => {
      const disparador = page.locator('#sorprendeme');
      const enFoco = control => control.evaluate(el => el === document.activeElement);
      await disparador.press('Enter');
      assert.ok(await enFoco(dialogo(page).locator('h2')));
      await boton(page,'Algo frío').click();
      assert.equal(await dialogo(page).locator('h2').textContent(),'¿Con café o sin café?');
      await boton(page,'Atrás').click();
      assert.ok(await boton(page,'Algo de comer').isVisible());
      await boton(page,'Algo caliente').click();
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !volviendo);
      assert.ok(await enFoco(disparador));
      assert.equal(await disparador.getAttribute('aria-expanded'),'false');
      await ruta(page,'Algo caliente','Sin café');
      await page.goBack();
      assert.equal(await dialogo(page).isVisible(),false);
      assert.ok(await enFoco(disparador));
      assert.equal(await disparador.getAttribute('aria-expanded'),'false');
    });
    await probar('El resultado anima el recorte solo con movimiento activado',async page => {
      await ruta(page,'Algo frío','Con café');
      assert.equal(await page.evaluate(() => document.getElementById('sorpresaPaso').getAnimations({subtree:true}).length),0);
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !volviendo);
      await page.locator('#movimiento').click();
      await page.locator('#sorprendeme').click();
      await boton(page,'Algo frío').click();
      await boton(page,'Con café').click();
      await page.waitForFunction(() => {
        const foto = document.querySelector('.sorpresa-foto');
        return foto.querySelector('img').getAnimations().length > 0;
      });
    });
    await probar('Filtros por etiqueta y precio base, catálogo nuevo y colores reactivados',async page => {
      const aplicar = id => page.locator('#filtros [data-filter="' + id + '"]').click();
      const fila = id => page.locator('#menu-group-' + id);
      await aplicar('frio');
      assert.equal(await fila('vanilatte').isVisible(),true);
      assert.equal(await fila('catpuccino').isVisible(),false);
      await aplicar('sincafe');
      assert.equal(await fila('nekomatchalatte').isVisible(),true);
      assert.equal(await fila('vanilatte').isVisible(),false);
      await aplicar('caliente');
      assert.equal(await fila('moccatto').isVisible(),true);
      await aplicar('3');
      assert.equal(await fila('milkishaki').isVisible(),false);
      assert.equal(await fila('mini-clowder-pizza-halloween').isVisible(),true);
      await page.evaluate(() => {
        MENU.push({id:'prueba-larga',cat:'Bebidas Calientes',name:'Chocolate de temporada de la casa',price:2});
        HIDDEN_CATS.splice(HIDDEN_CATS.indexOf('Congelados y Más'),1);
        renderMenu();
      });
      await aplicar('caliente');
      assert.equal(await fila('prueba-larga').isVisible(),true);
      assert.equal(await fila('prueba-larga').locator('.fila-titulo').textContent(),'Chocolate de temporada de la casa');
      await aplicar('');
      assert.equal(await fila('yuki-10').isVisible(),true);
      assert.equal(await fila('yuki-10').evaluate(el=>getComputedStyle(el).getPropertyValue('--c')),'#b6daea');
    });
    await probar('Ficha, variantes agotadas, precio con opciones, nota, foto, cantidades y Escape',async page => {
      const empanada = page.locator('#menu-group-empanada');
      await empanada.locator('.fila-foto').click();
      assert.equal(await empanada.locator('[data-value=empanada-pollo]').isDisabled(),true);
      assert.equal(await empanada.locator('[data-value=empanada-capresse]').isDisabled(),true);
      await empanada.locator('[data-value=empanada-pizza]').click();
      assert.equal(await empanada.locator('.ficha-nombre').textContent(),'Empanada de Hojaldre de pizza');
      const foto = empanada.locator('.ficha-foto');
      await foto.click();
      const dialogo = page.locator('#productPhotoDialog');
      assert.equal(await dialogo.isVisible(),true);
      await page.keyboard.press('Escape');
      assert.equal(await dialogo.isVisible(),false);
      assert.equal(await foto.evaluate(el=>el===document.activeElement),true);
      await page.waitForFunction(() => !volviendo);
      await page.keyboard.press('Escape');
      assert.equal(await empanada.locator('.ficha').isVisible(),false);
      await page.waitForFunction(() => !volviendo);
      const latte = page.locator('#menu-group-vanilatte');
      await latte.locator('.fila-nombre').click();
      await latte.locator('[data-value=almendra]').click();
      await latte.locator('[data-value=vainilla-francesa]').click();
      await latte.getByRole('button',{name:'Aumentar cantidad para agregar'}).click();
      assert.equal(await latte.locator('.agregar').textContent(),'Agregar $7.50');
      await latte.locator('textarea').fill('Poco hielo');
      await latte.locator('.agregar').click();
      assert.equal(await latte.locator('.fila-cifra').textContent(),'2');
      await latte.locator('.fila-mas').click();
      assert.equal(await latte.locator('.fila-cifra').textContent(),'3');
      await latte.locator('.restar-ficha').click();
      assert.deepEqual(await page.evaluate(() => Object.values(cart).map(({qty,note})=>({qty,note}))),[{qty:2,note:'Poco hielo'}]);
      await page.locator('#cartbar').click();
      assert.match(await page.locator('#sendHint').textContent(),/tu nombre/);
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#overlay').isVisible(),false);
    },undefined,true);
    await probar('Rótulos cortos de opciones y nombres accesibles completos',async page => {
      const cafe = page.locator('#menu-group-catpuccino');
      await cafe.locator('.fila-nombre').click();
      const leche = cafe.locator('.opciones-milk button');
      const toques = cafe.locator('.opciones-syrup button');
      assert.deepEqual(await leche.allTextContents(),['Deslactosada','Almendras +$0.50']);
      assert.deepEqual(await toques.allTextContents(),['Sin toque','Vainilla francesa +$0.50','Caramelo salado +$0.50']);
      for(const [campo,nombres] of [[leche,['Leche deslactosada','Leche vegetal de almendras, casera (+$0.50)']],
        [toques,['Sin toque','Toque de vainilla francesa (+$0.50)','Toque de caramelo salado (+$0.50)']]]){
        assert.deepEqual(await campo.evaluateAll(botones => botones.map(boton => boton.getAttribute('aria-label') || boton.textContent)),nombres);
      }
      assert.equal(await leche.first().evaluate(boton => getComputedStyle(boton.parentElement).display),'flex');
      assert.ok(await leche.first().evaluate(boton => boton.offsetWidth < boton.nextElementSibling.offsetWidth));
      assert.equal(await toques.last().evaluate(boton => getComputedStyle(boton).whiteSpace),'nowrap');
      await page.evaluate(() => {
        HIDDEN_ITEM_IDS.splice(HIDDEN_ITEM_IDS.indexOf('brownie'),1);
        MENU.find(item => item.id === 'brownie').soldOut = false;
        renderMenu();
      });
      const brownie = page.locator('#menu-group-brownie');
      await brownie.locator('.fila-nombre').click();
      const helado = brownie.locator('button[data-option=scoop][data-value=si]');
      assert.equal(await helado.textContent(),'Con helado +$0.75');
      assert.equal(await helado.getAttribute('aria-label'),'Bola de helado de vainilla Madagascar (+$0.75)');
    },undefined,true);
    await probar('Sabor, intensidad, orden de variantes y presentación de las fotos y descripciones',async page => {
      const abrir = async id => {
        const fila = page.locator('#menu-group-' + id);
        await fila.locator('.fila-nombre').click();
        return fila;
      };
      const empanada = await abrir('empanada');
      const variantes = ficha => ficha.locator('[data-option=variante]');
      assert.equal(await empanada.locator('legend').textContent(),'Sabor');
      assert.deepEqual(await variantes(empanada).evaluateAll(botones => botones.map(boton => boton.disabled)),[false,false,true,true]);
      assert.match(await empanada.locator('.ficha-nombre').evaluate(el => getComputedStyle(el).fontFamily), /^Rubik/);
      assert.equal(await empanada.locator('.ficha-nombre').evaluate(el => getComputedStyle(el).fontWeight),'700');
      const milkishaki = await abrir('milkishaki');
      assert.equal(await milkishaki.locator('legend').first().textContent(),'Sabor');
      assert.deepEqual(await variantes(milkishaki).evaluateAll(botones => botones.map(boton => boton.disabled)),[false,false,true]);
      const borde = milkishaki.locator('.ficha-foto img');
      assert.equal(await borde.evaluate(el => getComputedStyle(el).borderBottom),'4px solid rgb(0, 0, 0)');
      const longTail = await abrir('long-tail-intensity');
      assert.equal(await longTail.locator('legend').first().textContent(),'Intensidad');
      assert.deepEqual(await variantes(longTail).allTextContents(),['Estándar','Suave','Muy suave']);
      for(const id of ['mini-clowder-pizza-halloween','cupcake-chocolate-blanco']){
        const fila = await abrir(id);
        const orden = await fila.locator('.ficha-resumen').evaluate(el => {
          const foto = el.querySelector('.ficha-foto').getBoundingClientRect();
          const texto = el.querySelector('.ficha-texto').getBoundingClientRect();
          return {debajo:texto.top > foto.bottom, ancho:Math.abs(texto.width - el.getBoundingClientRect().width) < .5};
        });
        assert.deepEqual(orden,{debajo:true,ancho:true});
      }
      await page.evaluate(() => {
        const items = ['a','b'].map(id => ({id:'variante-prueba-' + id,cat:'Bebidas Calientes',group:'prueba',name:'Variante ' + id,price:2}));
        MENU.push(...items);
        renderMenu();
      });
      const otra = await abrir('prueba');
      assert.equal(await otra.locator('legend').textContent(),'Variante');
    },undefined,true);
    for(const [width,height] of [[390,844],[1280,800]]) await probar(`${width} px: todos los botones de opción y variante caben en una sola línea`,async page => {
      await page.evaluate(() => {
        HIDDEN_ITEM_IDS.splice(HIDDEN_ITEM_IDS.indexOf('brownie'),1);
        MENU.find(item => item.id === 'brownie').soldOut = false;
        renderMenu();
      });
      await page.evaluate(() => document.fonts.ready);
      const filas = page.locator('#menu .carta-fila');
      let opciones = 0, agotadas = 0;
      for(const fila of await filas.all()){
        await fila.locator('.fila-nombre').click();
        const variantes = fila.locator('[data-option=variante]:enabled:not([aria-pressed=true])');
        const alternas = await variantes.evaluateAll(botones => botones.map(boton => boton.dataset.value));
        for(const variante of [null,...alternas]){
          if(variante) await fila.locator(`[data-option=variante][data-value="${variante}"]`).click();
          const medidas = await fila.locator('.opciones button').evaluateAll(botones => botones.map(boton => {
            const rango = document.createRange();
            rango.selectNodeContents(boton);
            const fragmentos = [...rango.getClientRects()];
            const texto = rango.getBoundingClientRect();
            const caja = boton.getBoundingClientRect();
            return {
              rotulo: boton.textContent,
              agotada: boton.disabled,
              lineas: new Set(fragmentos.map(rect => rect.top)).size,
              cabe: caja.left <= texto.left && texto.right <= caja.right
            };
          }));
          for(const {rotulo,agotada,lineas,cabe} of medidas){
            assert.equal(lineas,1,`${width} px: «${rotulo}» ocupa ${lineas} líneas`);
            assert.ok(cabe,`${width} px: «${rotulo}» desborda su botón`);
            opciones++;
            if(agotada) agotadas++;
          }
        }
        if(await fila.getAttribute('id') === 'menu-group-milkishaki'){
          const chocolate = fila.getByRole('button', {
            name:'Chocolate de Clowder + Brownie Bites · Vuelve pronto', exact:true
          });
          assert.equal(await chocolate.textContent(),'Chocolate + Brownie · Vuelve pronto');
          assert.ok(await chocolate.isDisabled());
        }
      }
      assert.ok(opciones > agotadas && agotadas >= 3);
      console.log(`  ${opciones} botones medidos, ${agotadas} agotados (incluye los cambios de variante).`);
    },{viewport:{width,height}},true);
    await probar('Toque y clic sin recuadro de foco, Tab con recuadro visible',async page => {
      const empanada = page.locator('#menu-group-empanada');
      const boton = empanada.locator('.fila-nombre');
      const foco = elemento => elemento.evaluate(el => {
        const estilo = getComputedStyle(el);
        return {activo:document.activeElement === el, visible:estilo.outlineStyle !== 'none' || estilo.boxShadow !== 'none'};
      });
      const foto = empanada.locator('.fila-foto');
      await foto.tap();
      assert.deepEqual(await foco(foto),{activo:true,visible:false});
      assert.equal(await foto.evaluate(el => getComputedStyle(el).webkitTapHighlightColor),'rgba(0, 0, 0, 0)');
      const sabor = empanada.locator('[data-value=empanada-pizza]');
      await sabor.tap();
      assert.deepEqual(await foco(sabor),{activo:true,visible:false});
      await page.keyboard.press('Shift+Tab');
      assert.deepEqual(await foco(empanada.locator('[data-value=empanada-queso]')),{activo:true,visible:true});
      const cafe = page.locator('#menu-group-catpuccino .fila-nombre');
      await cafe.click();
      assert.deepEqual(await foco(cafe),{activo:true,visible:false});
      await page.keyboard.press('Tab');
      assert.deepEqual(await foco(page.locator('#menu-group-catpuccino .fila-mas')),{activo:true,visible:true});
      assert.equal(await boton.getAttribute('aria-expanded'),'false');
    },undefined,true);
    await probar('Pedido con etiquetas blancas, controles de 44 px y espacios de 8 px en delivery',async page => {
      const cafe = page.locator('#menu-group-catpuccino');
      await cafe.locator('.fila-nombre').click();
      await cafe.locator('[data-value=almendra]').click();
      await cafe.locator('[data-value=caramelo-salado]').click();
      await cafe.locator('.agregar').click();
      await page.locator('#cartbar').click();
      await page.locator('#btnDelivery').click();
      const chips = await page.locator('#cartList .modifier-chip').evaluateAll(etiquetas => etiquetas.map(etiqueta => {
        const estilo = getComputedStyle(etiqueta);
        const boton = etiqueta.querySelector('button').getBoundingClientRect();
        return [estilo.backgroundColor,estilo.borderTopColor,estilo.borderTopWidth,boton.width,boton.height];
      }));
      assert.deepEqual(chips,Array(2).fill(['rgb(255, 255, 255)','rgb(0, 0, 0)','1px',44,44]));
      const espacio = elemento => elemento.evaluate(el => el.getBoundingClientRect().top - el.previousElementSibling.getBoundingClientRect().bottom);
      for(const selector of ['#modeToggleRow','#deliveryHint','#deliveryFields','.fields .toggle-row:has(#btnEfectivo)']){
        assert.equal(await espacio(page.locator(selector)),8);
      }
    },undefined,true);
    await probar('Agotados y próximos quedan plegados y ofrecen la solicitud de Snack Dulce',async page => {
      const pronto=page.locator('#vuelvePronto');
      assert.match(await pronto.locator('summary').textContent(),/^Vuelve pronto \(\d+\)$/);
      assert.equal(await pronto.evaluate(el=>el.open),false);
      assert.equal(await pronto.locator('.sweet-request').first().isVisible(),false);
      await pronto.locator('summary').click();
      assert.equal(await pronto.locator('.sweet-request').first().isVisible(),true);
      assert.equal(await pronto.locator('.fila-mas').count(),0);
    });
    await probar('Refrescos de 15 y 30 s preservan DOM, ficha y nota',async page => {
      const fila=page.locator('#menu-group-catpuccino');
      await fila.locator('.fila-nombre').click();
      await fila.locator('textarea').fill('Café tibio');
      const resultado = await page.evaluate(async () => {
        const row = document.querySelector('#menu-group-catpuccino');
        const note = row.querySelector('textarea');
        note.blur();
        const observer = new MutationObserver(() => {});
        observer.observe(document.getElementById('menu'),{childList:true,subtree:true});
        refreshAvailability();
        await refreshPizzaAvailability();
        return {misma: row === document.querySelector('#menu-group-catpuccino'),
          nota: note === row.querySelector('textarea') && note.value, abierta: !row.querySelector('.ficha').hidden,
          cambios:observer.takeRecords().length};
      });
      assert.deepEqual(resultado,{misma:true,nota:'Café tibio',abierta:true,cambios:0});
    },undefined,true);
    await probar('Primera carga 390 × 844: menos de 450 KB de imágenes con dimensiones',async page => {
      await page.waitForFunction(() => document.querySelector('#menu-group-vanilatte img').naturalWidth > 0);
      await page.waitForTimeout(250);
      const datos = await page.evaluate(() => ({
        bytes:performance.getEntriesByType('resource').filter(r=>/\.(png|webp|jpe?g)(\?|$)/.test(r.name)).reduce((n,r)=>n+r.encodedBodySize,0),
        sinDimensiones:[...document.querySelectorAll('#menu img')].filter(el=>!el.width && !el.hasAttribute('width')).length,
        diferidas:document.querySelectorAll('#menu img[data-src]:not([src])').length,
      }));
      console.log('  Imágenes iniciales: ' + datos.bytes + ' bytes.');
      assert.ok(datos.bytes > 0 && datos.bytes < 450000);
      assert.equal(datos.sinDimensiones,0);
      assert.ok(datos.diferidas > 0);
    });
    for(const [width,height] of sizes) await probar(`${width} × ${height}: carta, ficha, pedido y Sorpréndeme sin desborde`,async page => {
      await verificarLayout(page);
      assert.ok(await page.locator('#sorprendeme').evaluate(el => el.getBoundingClientRect().bottom <= innerHeight));
      if(width >= 660){
        for(const id of ['frio','caliente']){
          await filtro(page,id).click();
          const columnas = await page.locator('#menu .carta-fila:visible').evaluateAll(filas => {
            const conteo = {};
            for(const fila of filas){
              const x = fila.getBoundingClientRect().left;
              conteo[x] = (conteo[x] || 0) + 1;
            }
            return Object.values(conteo);
          });
          assert.equal(columnas.length,width >= 1080 ? 3 : 2);
          assert.ok(Math.max(...columnas) - Math.min(...columnas) <= 1);
          console.log(`  ${width} × ${height}, ${id === 'frio' ? 'Algo frío' : 'Algo caliente'}: ${columnas.join(' + ')} filas en ${columnas.length} columnas.`);
        }
        await filtro(page,'frio').click();
      }
      const fila=page.locator('#menu-group-vanilatte');
      await fila.locator('.fila-foto').click();
      await fila.locator('.agregar').click();
      await verificarLayout(page);
      const agregar = fila.locator('.agregar');
      await agregar.evaluate(el=>el.scrollIntoView({block:'center'}));
      assert.ok(await agregar.evaluate(el=>{
        const rect=el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2));
      }));
      await page.locator('#cartbar').click();
      await page.locator('#btnDelivery').click();
      await verificarLayout(page);
      const cabe = await page.locator('#overlay').evaluate(el=>{
        const r=el.getBoundingClientRect(); return r.x>=0 && r.right<=innerWidth && r.height<=innerHeight && el.scrollWidth<=el.clientWidth+1;
      });
      assert.equal(cabe,true);
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !volviendo);
      await page.locator('#sorprendeme').click();
      await verificarLayout(page);
      await boton(page,'Algo frío').click();
      await verificarLayout(page);
      await boton(page,'Con café').click();
      await verificarLayout(page);
      assert.ok(await dialogo(page).evaluate(el => {
        const r = el.getBoundingClientRect();
        return r.x >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight &&
          el.scrollWidth <= el.clientWidth + 1;
      }));
      await boton(page,'Lo quiero').scrollIntoViewIfNeeded();
      assert.ok(await boton(page,'Lo quiero').evaluate(el => {
        const rect = el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(rect.left + rect.width/2,rect.top + rect.height/2));
      }));
    },{viewport:{width,height}});
    total++;
    try {
      await editarCatalogoInstalado(browser);
      correctos++;
      console.log('PASS Recarga móvil con worker instalado: precio, agotado y producto nuevo desde app.js; carta y borrador sin conexión');
    } catch(error){ console.error('FAIL Recarga móvil con worker instalado\n' + error.stack); }
    for(const [escenario,directorio,shellInstalado] of [['caché de documento ausente',process.argv[2],false],['caché completa',process.argv[3],true]]){
      if(!directorio) continue;
      total++;
      try {
        await actualizacion(browser,path.resolve(directorio),shellInstalado);
        correctos++;
        console.log(`PASS Actualización v122 → v124 (${escenario}): recuperación, recarga sin conexión y borrador conservado`);
      } catch(error){ console.error(`FAIL Actualización v122 → v124 (${escenario})\n` + error.stack); }
    }
  } finally {
    await browser?.close();
    await site.close();
  }
  console.log(`${correctos}/${total} pruebas de carta correctas.`);
  process.exitCode = Number(correctos !== total);
})().catch(error=>{console.error(error);process.exitCode=1;});
