/* Carta 20261228-giro */
/* Presentación de la carta. Los productos y las líneas del pedido viven en app.js. */
const VERSION_CARTA = '20261228-giro';
const FILTROS_CARTA = [
  ['frio', 'Algo frío'], ['caliente', 'Algo caliente'], ['sincafe', 'Sin café'],
  ['comer', 'Para comer'], ['3', 'Hasta $3'], ['', 'Todo']
];
const ETIQUETAS_CARTA = {
  'jacks-o-lantern': ['frio','sincafe'], berrybloom: ['frio','sincafe'], 'blue-lemon': ['frio','sincafe'],
  'pumpkin-spice-frio': ['frio','cafe'], 'pumpkin-spice-caliente': ['caliente','cafe'],
  'strawberry-catpuccino': ['caliente','cafe'],
  vanilatte: ['frio','cafe'], 'milkishaki-fresa': ['frio','sincafe','dulce'],
  'milkishaki-salted-caramel': ['frio','sincafe','dulce'], 'milkishaki-nutella': ['frio','sincafe','dulce'],
  'ice-koffin': ['frio','cafe'], 'nara-sunset': ['frio','cafe'], nimbus: ['frio','cafe','dulce'],
  catpuccino: ['caliente','cafe'], 'cozy-claws': ['caliente','sincafe','dulce'],
  moccatto: ['caliente','cafe','dulce'], 'long-tail': ['caliente','cafe'], 'long-tail-suave': ['caliente','cafe'],
  'long-tail-muy-suave': ['caliente','cafe'], 'doble-sippi': ['caliente','cafe'], affocato: ['comer','cafe','dulce'],
  nekomatchalatte: ['frio','sincafe'], 'cupcake-chocolate-blanco': ['comer','dulce'],
  'mini-clowder-pizza-halloween': ['comer'], 'empanada-queso': ['comer'], 'empanada-pizza': ['comer'],
  'empanada-pollo': ['comer'], 'empanada-capresse': ['comer'], 'papas-fritas': ['comer']
};
const ETIQUETAS_CATEGORIA = {
  'Bebidas Frías': ['frio'], 'Bebidas Calientes': ['caliente'],
  'Matcha': ['frio','sincafe'], 'Snack Dulce': ['comer','dulce'], 'Snack Sal': ['comer'],
  'Combos': ['comer','cafe'], 'Bebida del Mes': ['frio'], 'Congelados y Más': ['comer']
};
const PRIMERAS_SORPRESAS = {
  'frio-cafe':'vanilatte', 'frio-sincafe':'milkishaki-fresa',
  'caliente-cafe':'catpuccino', 'caliente-sincafe':'cozy-claws', comer:'empanada-queso'
};
const FRASES_SORPRESA = {
  vanilatte:'Si quieres un café con leche bien frío, empieza con este latte.',
  'milkishaki-fresa':'Si te gusta la fresa, pruébala en un batido con leche y helado.',
  'milkishaki-salted-caramel':'Prueba el contraste del helado con el toque de sal del caramelo.',
  'milkishaki-nutella':'Si te gusta el chocolate, aquí lo tienes con helado y bocados de brownie.',
  'ice-koffin':'Prueba el espresso sobre hielo si prefieres tu café sin leche.',
  'nara-sunset':'Si te gustan los sabores cítricos, prueba esta mezcla de naranja y café.',
  nimbus:'Aquí puedes probar el espresso con leche y chocolate, bien frío.',
  nekomatchalatte:'Empieza por este matcha si te provoca algo verde, suave y cremoso.',
  catpuccino:'Prueba el espresso con leche y espuma suave.',
  'cozy-claws':'Si te provoca algo calentito, prueba el cacao con leche.',
  moccatto:'Pruébalo si te gusta combinar el café con cacao y leche caliente.',
  'long-tail':'Si tomas café sin leche, empieza con este espresso diluido en agua caliente.',
  'long-tail-suave':'Prueba el americano en intensidad suave.',
  'long-tail-muy-suave':'Prueba el americano en intensidad muy suave.',
  'doble-sippi':'Si te gusta el espresso, aquí tienes un doble shot.',
  affocato:'Prueba el helado de vainilla Madagascar con un espresso doble.',
  'cupcake-chocolate-blanco':'Prueba las chispas de chocolate con el buttercream de chocolate blanco.',
  galleta:'Si te gustan las galletas crocantes por fuera y suaves por dentro, prueba estas de avena y almendra.',
  'cake-cuadrito-limon':'Elige este cuadrito si te provoca un cake de limón.',
  'cupcake-banana':'Pruébalo si te gusta el banano con chispas de chocolate.',
  'mini-clowder-pizza-halloween':'Prueba el jamón Virginia y la mozzarella sobre masa delgada.',
  'empanada-queso':'Si te gusta el queso, empieza por este hojaldre horneado y crocante.',
  'empanada-pizza':'Prueba el hojaldre crocante con pomodoro, mozzarella y jamón.',
  'empanada-pollo':'Prueba el hojaldre con pollo y salsa de vegetales.',
  'empanada-capresse':'Prueba la mozzarella, el tomate y la albahaca con pesto.',
  'papas-fritas':'Prueba las papas con la mayonesa de la casa.',
  'jacks-o-lantern':'Prueba la dirty soda de Clowder si te provoca un sabor retro.',
  berrybloom:'Si te provoca algo cítrico, prueba el limón con fresa y miel.',
  'blue-lemon':'Prueba el limón con arándano y miel sobre hielo.'
};
const RESUMENES_SORPRESA = {
  affocato:'Helado con espresso', 'empanada-queso':'Hojaldre de queso',
  'empanada-pizza':'Hojaldre de pizza', 'empanada-pollo':'Hojaldre de pollo',
  'empanada-capresse':'Hojaldre con mozzarella y tomate', galleta:'Galletas de avena y almendra',
  'cake-cuadrito-limon':'Cake de limón', 'cupcake-banana':'Banano con chispas de chocolate'
};
// El orden de la maqueta se aplica a los productos conocidos; los demás salen de MENU.
const ORDEN_CARTA = [
  'vanilatte','milkishaki','ice-koffin','nara-sunset','nimbus','nekomatchalatte',
  'catpuccino','cozy-claws','moccatto','long-tail-intensity','doble-sippi','affocato',
  'cupcake-chocolate-blanco','mini-clowder-pizza-halloween','empanada','papas-fritas'
];
const NOMBRES_CORTOS = {
  nekomatchalatte: 'NekoMatcha', 'cupcake-chocolate-blanco': 'Cupcake',
  'mini-clowder-pizza-halloween': 'Mini Pizza',
  'empanada-queso': 'Empanada', 'empanada-pizza': 'Empanada',
  'empanada-capresse': 'Empanada', 'empanada-pollo': 'Empanada'
};
const ROTULOS_VARIANTES = {'milkishaki-nutella':'Chocolate + Brownie'};
const RESUMENES_CARTA = {
  affocato:'Con espresso', nekomatchalatte:'Matcha latte', 'cupcake-chocolate-blanco':'Chocolate blanco',
  'mini-clowder-pizza-halloween':'Jamón y queso', 'papas-fritas':'En freidora de aire'
};
const RECORTES_CARTA = {
  'milkishaki-fresa':['milkishaki',528,600,1], 'milkishaki-salted-caramel':['milkishaki-caramel',210,238,1],
  'cupcake-chocolate-blanco':['cupcake',538,542,.6], 'mini-clowder-pizza-halloween':['pizza',600,600,.74,true],
  'empanada-queso':['empanada',495,549,.74], 'empanada-pizza':['empanada',495,549,.74],
  'papas-fritas':['papas',560,560,.74,true], nekomatchalatte:[null,440,440,1],
  'doble-sippi':[null,440,440,.9], affocato:[null,440,440,.7]
};
const GRUPOS_CARTA = {milkishaki:'MilkiShaki', empanada:'Empanada de Hojaldre', 'pumpkin-spice-latte':'Pumpkin Spice Latte'};
const groupView = {empanada:'empanada-queso', milkishaki:'milkishaki-fresa', 'pumpkin-spice-latte':'pumpkin-spice-frio'};
const filasCarta = new Map();
const notasCarta = new Map();
const capasCarta = new Map();
const porId = id => document.getElementById(id);
const dineroCarta = price => '$' + price.toFixed(2);
let filtroCarta = FILTROS_CARTA[0][0];
let huellaCatalogo = '';
let fichaActiva = null;
let capasAbiertas = [];
let volviendo = false;
let cambioPendiente = null;
let movimientoGuardado;
try { movimientoGuardado = localStorage.getItem('clowder_movimiento'); } catch {}
// La carta se mueve por defecto en todos los equipos; solo la aquieta «Quitar movimiento».
const cartaQuieta = () => movimientoGuardado === '0';
const estadoCapas = () => ({...history.state, cartaCapas: capasAbiertas});

function iniciarHistorialCarta(){
  const desplazamientoPedido = history.state?.cartaDesdePagos;
  const restaurarPedido = performance.getEntriesByType('navigation')[0]?.type === 'back_forward'
    && Number.isFinite(desplazamientoPedido) && history.state.cartaCapas?.at(-1) === 'overlay';
  const destino = new URL(location.href);
  const abrirPedido = destino.searchParams.get('pedido') === '1';
  if(abrirPedido) destino.searchParams.delete('pedido');
  history.replaceState({...history.state, cartaDesdePagos:restaurarPedido ? desplazamientoPedido : null, cartaCapas:[]}, '', destino);
  addEventListener('popstate', event => {
    volviendo = false;
    const nuevas = (event.state?.cartaCapas || []).filter(id => capasCarta.has(id));
    while(capasAbiertas.length && !nuevas.includes(capasAbiertas.at(-1))){
      capasCarta.get(capasAbiertas.pop())?.cerrar();
    }
    for(const id of nuevas){
      if(capasAbiertas.includes(id)) continue;
      if(capasCarta.get(id).abrir() !== false) capasAbiertas.push(id);
    }
    const cambio = cambioPendiente;
    cambioPendiente = null;
    cambio?.();
  });
  document.addEventListener('keydown', event => {
    if(event.key === 'Escape' && !document.querySelector('dialog[open]') && fichaActiva){
      event.preventDefault();
      cerrarCapa(fichaActiva.clave);
    }
  });
  if(cartCount() && (restaurarPedido || abrirPedido)){
    openWindow('overlay', restaurarPedido);
    if(restaurarPedido) porId('overlay').scrollTop = desplazamientoPedido;
  }
}

function abrirCapa(id, abrir, cerrar, restaurar = false){
  if(volviendo){
    cambioPendiente = () => abrirCapa(id, abrir, cerrar, restaurar);
    return;
  }
  if(capasAbiertas.includes(id)) return;
  capasCarta.set(id, {abrir,cerrar});
  if(abrir() === false) return;
  capasAbiertas.push(id);
  if(restaurar) history.replaceState(estadoCapas(), '');
  else history.pushState(estadoCapas(), '');
}

function cerrarCapa(id){
  if(capasAbiertas.at(-1) !== id) return;
  capasAbiertas.pop();
  capasCarta.get(id)?.cerrar();
  volviendo = true;
  history.back();
}

function openWindow(id, restaurar = false){
  const dialog = porId(id);
  if(!dialog || dialog.open) return;
  const disparador = document.activeElement;
  const control = disparador?.getAttribute('aria-controls') === id
    ? disparador : document.querySelector('[aria-controls="' + id + '"]');
  dialog.oncancel = event => { event.preventDefault(); closeWindow(id); };
  dialog.onclick = event => {
    if(event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if(event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closeWindow(id);
  };
  abrirCapa(id, () => {
    dialog.showModal();
    dialog.classList.add('open');
    control?.setAttribute('aria-expanded','true');
  }, () => {
    dialog.close();
    dialog.classList.remove('open');
    control?.setAttribute('aria-expanded','false');
    if(disparador?.isConnected) disparador.focus({preventScroll:true});
    else if(id === 'overlay') porId('filtros').querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  }, restaurar);
}
function closeWindow(id){ cerrarCapa(id); }

function letrasCarta(texto){
  return texto.split(/(\s+)/).map(palabra => {
    if(!palabra.trim()) return escapeHtml(palabra);
    return '<span class="palabra">' + [...palabra].map(letra => '<span class="letra">' + escapeHtml(letra) + '</span>').join('') + '</span>';
  }).join('');
}
function etiquetasCarta(item){ return ETIQUETAS_CARTA[item.id] || ETIQUETAS_CATEGORIA[item.cat] || []; }
function coincideProductoCarta(item, filtro){
  return !filtro || (filtro === '3' ? item.price <= 3 : etiquetasCarta(item).includes(filtro));
}
function coincideCarta(fila, filtro){
  return fila.variantes.some(item => !item.soldOut && !item.comingSoon && coincideProductoCarta(item,filtro));
}
function datosImagenCarta(item, opciones = {}){
  const [recorte, width, height, escala, redonda] = RECORTES_CARTA[item.id] || [null,440,440,.86,false];
  const src = item.imgScoop && opciones.scoop ? item.imgScoop : recorte ? 'recortes/' + recorte + '.webp' : item.img;
  return {src,width,height,escala,redonda};
}
function imagenCarta(item, opciones, alt, diferida = false){
  const foto = datosImagenCarta(item, opciones);
  return foto.src ? `<img ${diferida ? 'data-src' : 'src'}="${escapeHtml(foto.src)}" width="${foto.width}" height="${foto.height}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async">` : '';
}
// El margen mantiene listas las fotos cercanas sin que el navegador anticipe toda la carta.
const imagenesCarta = new IntersectionObserver((entradas,observer) => {
  for(const {target,isIntersecting} of entradas){
    if(!isIntersecting) continue;
    target.src = target.dataset.src;
    observer.unobserve(target);
  }
},{rootMargin:'180px'});
function escogerVariante(fila){
  const disponibles = fila.variantes.filter(item => !item.soldOut && !item.comingSoon);
  return disponibles.find(item => item.id === groupView[fila.grupo]) || disponibles[0] || fila.variantes[0];
}
function columnaCarta(item){
  const etiquetas = etiquetasCarta(item);
  if(etiquetas.includes('comer')) return etiquetas.includes('dulce') ? 'filas-dulce' : 'filas-salado';
  if(['Bebidas Frías','Matcha'].includes(item.cat)) return 'carta-frias';
  if(item.cat === 'Bebidas Calientes') return 'carta-calientes';
  return etiquetas.includes('caliente') ? 'carta-calientes' : 'carta-frias';
}

function renderMenu(){
  refreshDrinksOnlyNotice();
  if(porId('sorpresaDialog').open && sorpresa.item && !isItemOrderable(sorpresa.item)) recomendarSorpresa();
  const grupos = new Map();
  const categorias = visibleCats();
  for(const item of MENU){
    if(!categorias.includes(item.cat) || !isAllowedToday(item) || HIDDEN_ITEM_IDS.includes(item.id) || !isWithinAvailability(item)) continue;
    const id = item.group || item.id;
    if(!grupos.has(id)) grupos.set(id, []);
    grupos.get(id).push(item);
  }
  const firma = JSON.stringify([...grupos].map(([id,items]) => [id,items]));
  if(firma === huellaCatalogo){ actualizarFilasCarta(); return; }
  huellaCatalogo = firma;
  const orden = id => ORDEN_CARTA.includes(id) ? ORDEN_CARTA.indexOf(id) : ORDEN_CARTA.length;
  for(const [id,fila] of filasCarta){
    if(grupos.has(id)) continue;
    if(fichaActiva === fila) cerrarCapa(fila.clave);
    fila.elemento.remove();
    filasCarta.delete(id);
  }
  const destinos = new Map();
  for(const [id,variantes] of [...grupos].sort(([a],[b]) => orden(a)-orden(b))){
    let fila = filasCarta.get(id);
    const pausada = variantes.every(item => item.soldOut || item.comingSoon);
    const firmaFila = JSON.stringify(variantes);
    if(!fila || fila.pausada !== pausada){
      if(fila === fichaActiva) cerrarCapa(fila.clave);
      fila?.elemento.remove();
      fila = crearFilaCarta(id, variantes, pausada);
      filasCarta.set(id, fila);
    } else if(firmaFila !== fila.firma){
      fila.variantes = variantes;
      fila.item = escogerVariante(fila);
      if(pausada) dibujarPausada(fila);
      else {
        actualizarFilaCarta(fila);
        if(fichaActiva === fila) dibujarFicha(fila);
      }
    }
    fila.firma = firmaFila;
    const destino = pausada ? 'carta-pausados' : columnaCarta(fila.item);
    if(!destinos.has(destino)) destinos.set(destino, []);
    destinos.get(destino).push(fila.elemento);
  }
  for(const [id,elementos] of destinos){
    const contenedor = porId(id);
    elementos.forEach((elemento, i) => {
      if(contenedor.children[i] !== elemento) contenedor.insertBefore(elemento, contenedor.children[i] || null);
    });
  }
  actualizarFiltrosCarta();
  actualizarFilasCarta();
}

function crearFilaCarta(id, variantes, pausada){
  const elemento = document.createElement('section');
  elemento.id = 'menu-group-' + id;
  elemento.dataset.category = variantes[0].cat;
  const fila = {elemento, variantes, pausada, grupo:variantes[0].group, clave:'ficha:' + id, cantidad:1};
  fila.item = escogerVariante(fila);
  elemento.style.setProperty('--c', catColor(fila.item.cat));
  if(pausada){
    elemento.className = 'fila-pausada';
    dibujarPausada(fila);
    return fila;
  }
  elemento.className = 'carta-fila item';
  const panelId = 'ficha-' + id;
  elemento.innerHTML = `<div class="fila-cabeza">
    <button type="button" class="fila-nombre" aria-expanded="false" aria-controls="${escapeHtml(panelId)}">
      <span class="fila-titulo" aria-hidden="true"></span><span class="fila-subtitulo" aria-hidden="true"><b></b><span></span></span>
    </button>
    <button type="button" class="fila-mas">+<span class="fila-cifra" hidden></span></button>
    <button type="button" class="fila-foto" aria-expanded="false" aria-controls="${escapeHtml(panelId)}"><span class="fila-vaso"></span></button>
  </div><div class="ficha" id="${escapeHtml(panelId)}" hidden></div>`;
  const buscar = selector => elemento.querySelector(selector);
  fila.nombre = buscar('.fila-nombre');
  fila.foto = buscar('.fila-foto');
  fila.vaso = buscar('.fila-vaso');
  fila.mas = buscar('.fila-mas');
  fila.panel = buscar('.ficha');
  fila.nombre.onclick = fila.foto.onclick = event => abrirFicha(fila, event.currentTarget);
  fila.mas.onclick = () => agregarCarta(fila, 1);
  elemento.addEventListener('pointerenter', event => {
    if(event.pointerType === 'mouse' && !fichaActiva && !document.querySelector('dialog[open]')) olaCarta(fila.nombre, 18);
  });
  return fila;
}

function dibujarPausada(fila){
  fila.elemento.innerHTML = fila.variantes.map(item => `<div>
    <h3>${escapeHtml(item.name)}</h3>
    <p>${escapeHtml(item.comingSoon ? item.comingSoonLabel || 'Próximamente' : 'Vuelve pronto')}</p>
    <p>${escapeHtml(item.soldOutNote || item.comingSoonNote || 'Estamos preparando su regreso.')}</p>
    ${item.cat === 'Snack Dulce' && item.soldOut ? '<button type="button" class="sweet-request">' + sweetReturnLabel(item.id) + '</button><p role="status"></p>' : ''}
  </div>`).join('');
  fila.variantes.forEach((item,i) => {
    const boton = fila.elemento.children[i].querySelector('button');
    if(boton) boton.onclick = () => requestSweetReturn(item.id, boton);
  });
}

function actualizarFilaCarta(fila){
  const {item} = fila;
  const opciones = productOptions(item.id);
  const nombre = NOMBRES_CORTOS[item.id] || GRUPOS_CARTA[item.group] || item.name;
  const resumen = RESUMENES_CARTA[item.id] || (item.group === 'empanada' ? 'De hojaldre' : item.classic || '');
  const titulo = fila.nombre.querySelector('.fila-titulo');
  if(fila.titulo !== nombre){ titulo.innerHTML = letrasCarta(nombre); fila.titulo = nombre; }
  const subtitulo = fila.nombre.querySelector('.fila-subtitulo');
  const precio = dineroCarta(unitPrice(item.id, opciones));
  subtitulo.querySelector('b').textContent = precio;
  subtitulo.querySelector('span').textContent = resumen;
  fila.nombre.setAttribute('aria-label', `${nombre}, ${precio}${resumen ? ', ' + resumen : ''}`);
  fila.foto.setAttribute('aria-label', (fichaActiva === fila ? 'Cerrar ficha de ' : 'Ver ficha de ') + nombre);
  const cantidad = Object.entries(cart).reduce((total,[id,linea]) => total + (fila.variantes.some(v => v.id === cartProductId(id)) ? linea.qty : 0), 0);
  const cifra = fila.mas.querySelector('.fila-cifra');
  cifra.textContent = cantidad;
  cifra.hidden = cantidad === 0;
  fila.mas.setAttribute('aria-label', `Agregar ${nombre}${cantidad ? ', ' + cantidad + ' en el pedido' : ''}`);
  fila.mas.classList.toggle('blocked-add', !isItemOrderable(item));
  const foto = datosImagenCarta(item, opciones);
  if(fila.src !== foto.src){
    const anterior = fila.vaso.querySelector('img');
    if(anterior) imagenesCarta.unobserve(anterior);
    fila.vaso.innerHTML = imagenCarta(item, opciones, '', true);
    const imagen = fila.vaso.querySelector('img');
    if(imagen) imagenesCarta.observe(imagen);
    fila.vaso.classList.toggle('foto-redonda', !!foto.redonda);
    fila.vaso.style.setProperty('--h', foto.escala);
    fila.src = foto.src;
  }
}
function actualizarFilasCarta(){
  for(const fila of filasCarta.values()){
    if(!fila.pausada) actualizarFilaCarta(fila);
  }
  if(fichaActiva) actualizarFicha(fichaActiva);
}

function actualizarFiltrosCarta(){
  porId('sorprendeme').parentElement.hidden = false;
  const filtros = porId('filtros');
  const activos = [...filasCarta.values()].filter(fila => !fila.pausada);
  const disponibles = FILTROS_CARTA.filter(([id]) => !id || activos.some(fila => coincideCarta(fila,id)));
  if(!disponibles.some(([id]) => id === filtroCarta)) filtroCarta = disponibles[0][0];
  for(const [id,texto] of FILTROS_CARTA){
    let boton = [...filtros.children].find(el => el.dataset.filter === id);
    if(!boton){
      boton = document.createElement('button');
      boton.type = 'button';
      boton.dataset.filter = id;
      boton.textContent = texto;
      boton.onclick = () => elegirFiltro(id);
      filtros.append(boton);
    }
    boton.hidden = !disponibles.some(([disponible]) => disponible === id);
    boton.setAttribute('aria-pressed', String(id === filtroCarta));
  }
  porId('menu').dataset.filter = filtroCarta;
  for(const fila of activos) fila.elemento.hidden = !coincideCarta(fila,filtroCarta);
  for(const grupo of ['salado','dulce']){
    const filas = porId('filas-' + grupo);
    filas.parentElement.hidden = ![...filas.children].some(fila => !fila.hidden);
    filas.previousElementSibling.hidden = filtroCarta !== '' && filtroCarta !== 'comer';
  }
  porId('carta-otros').hidden = porId('carta-salado').hidden && porId('carta-dulce').hidden;
  const pausados = [...filasCarta.values()].filter(fila => fila.pausada);
  porId('vuelvePronto').hidden = !pausados.length;
  porId('vuelvePronto').querySelector('summary').textContent = `Vuelve pronto (${pausados.reduce((n,fila) => n+fila.variantes.length,0)})`;
}
function elegirFiltro(id){
  if(filtroCarta === id) return;
  if(fichaActiva && !coincideCarta(fichaActiva,id)) cerrarCapa(fichaActiva.clave);
  filtroCarta = id;
  actualizarFiltrosCarta();
  const cartaY = porId('menu').getBoundingClientRect().top + scrollY - porId('filtros').offsetHeight;
  if(scrollY > cartaY) scrollTo(0, cartaY);
  if(!fichaActiva) lanzarCaida();
}
function openProduct(id){
  const producto = MENU.find(item => item.id === id || item.group === id);
  const fila = producto && filasCarta.get(producto.group || producto.id);
  if(!fila || fila.pausada) return;
  if(filtroCarta) elegirFiltro('');
  abrirFicha(fila, fila.nombre);
}
function cambiarDesdePedido(id){
  closeCart();
  if(volviendo) cambioPendiente = () => openProduct(id);
  else openProduct(id);
}

function elegirVarianteCarta(fila, id){
  if(fila.grupo) groupView[fila.grupo] = id;
  fila.item = escogerVariante(fila);
  fila.cantidad = Math.min(fila.cantidad,itemQuantityLimit(fila.item));
}

const sorpresa = {antojo:'', cafe:'', vistos:new Set(), item:null};
function reiniciarSorpresa(){
  sorpresa.antojo = '';
  sorpresa.cafe = '';
  sorpresa.vistos.clear();
  sorpresa.item = null;
  dibujarSorpresa('¿Qué se te antoja?', [
    ['Algo frío', () => elegirAntojoSorpresa('frio')],
    ['Algo caliente', () => elegirAntojoSorpresa('caliente')],
    ['Algo de comer', () => elegirAntojoSorpresa('comer')]
  ]);
}
function elegirAntojoSorpresa(antojo){
  sorpresa.antojo = antojo;
  if(antojo === 'comer') recomendarSorpresa();
  else preguntarCafeSorpresa();
}
function preguntarCafeSorpresa(){
  sorpresa.cafe = '';
  sorpresa.vistos.clear();
  sorpresa.item = null;
  dibujarSorpresa('¿Con café o sin café?', [
    ['Con café', () => recomendarSorpresa('cafe')],
    ['Sin café', () => recomendarSorpresa('sincafe')],
    ['Atrás', reiniciarSorpresa, 'sorpresa-enlace']
  ]);
}
function dibujarSorpresa(titulo, botones, contenido = ''){
  const dialogo = porId('sorpresaDialog');
  const encabezado = porId('sorpresaTitulo');
  const paso = porId('sorpresaPaso');
  encabezado.textContent = titulo;
  paso.innerHTML = contenido;
  const acciones = document.createElement('div');
  acciones.className = 'sorpresa-acciones';
  for(const [texto, accion, clase] of botones){
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.textContent = texto;
    if(clase) boton.className = clase;
    boton.onclick = accion;
    acciones.append(boton);
  }
  paso.append(acciones);
  if(dialogo.open){
    encabezado.focus({preventScroll:true});
    dialogo.scrollTop = 0;
  }
}
function perteneceSorpresa(item){
  const etiquetas = etiquetasCarta(item);
  return etiquetas.includes(sorpresa.antojo) && (!sorpresa.cafe || etiquetas.includes(sorpresa.cafe));
}
function opcionesSorpresa(){
  const primera = PRIMERAS_SORPRESAS[[sorpresa.antojo,sorpresa.cafe].filter(Boolean).join('-')];
  const candidatas = MENU.filter(item =>
    !sorpresa.vistos.has(item.name) && perteneceSorpresa(item) && isItemOrderable(item));
  return candidatas.find(item => item.id === primera) || candidatas[0];
}
function recomendarSorpresa(cafe = sorpresa.cafe){
  const volver = sorpresa.antojo === 'comer' ? reiniciarSorpresa : preguntarCafeSorpresa;
  sorpresa.cafe = cafe;
  const item = opcionesSorpresa();
  sorpresa.item = item;
  if(!item){
    dibujarSorpresa('Hoy no hay más opciones aquí', [['Elegir otro antojo', reiniciarSorpresa],
      ...(volver === reiniciarSorpresa ? [] : [['Atrás', volver, 'sorpresa-enlace']])]);
    return;
  }
  sorpresa.vistos.add(item.name);
  const foto = datosImagenCarta(item);
  const resumen = RESUMENES_SORPRESA[item.id] || item.classic || RESUMENES_CARTA[item.id];
  const motivo = FRASES_SORPRESA[item.id] || item.desc || '';
  const botones = [['Lo quiero', quererSorpresa, 'sorpresa-principal']];
  if(opcionesSorpresa()) botones.push(['Otra opción', () => recomendarSorpresa()]);
  if(volver !== reiniciarSorpresa) botones.push(['Atrás', volver, 'sorpresa-enlace']);
  botones.push(['Empezar de nuevo', reiniciarSorpresa, 'sorpresa-enlace']);
  dibujarSorpresa(item.name, botones, `
    ${foto.src ? `<div class="sorpresa-foto ${foto.redonda ? 'foto-redonda' : ''}" style="--c:${catColor(item.cat)}">
      ${imagenCarta(item, {}, item.name)}
    </div>` : ''}
    <div class="sorpresa-resumen">
      ${resumen ? `<p>${escapeHtml(resumen)}</p>` : ''}
      <strong>${dineroCarta(item.price)}</strong>
    </div>
    ${motivo ? `<p class="sorpresa-motivo">${escapeHtml(motivo)}</p>` : ''}`);
  const imagen = porId('sorpresaPaso').querySelector('img');
  imagen?.decode().then(() => {
    if(imagen.isConnected && porId('sorpresaDialog').open) caerCarta(imagen);
  }).catch(() => {});
}
function quererSorpresa(){
  const item = sorpresa.item;
  if(!isItemOrderable(item)){
    recomendarSorpresa();
    return;
  }
  renderMenu();
  const fila = filasCarta.get(item.group || item.id);
  if(!fila || fila.pausada){
    recomendarSorpresa();
    return;
  }
  closeWindow('sorpresaDialog');
  cambioPendiente = () => {
    if(!coincideProductoCarta(item,filtroCarta)){
      elegirFiltro(FILTROS_CARTA.find(([id]) => id && coincideProductoCarta(item,id))?.[0] ?? '');
    }
    elegirVarianteCarta(fila,item.id);
    if(fichaActiva === fila){
      dibujarFicha(fila);
      actualizarFilaCarta(fila);
      fila.nombre.focus();
    } else abrirFicha(fila,fila.nombre);
  };
}
porId('sorprendeme').onclick = () => {
  reiniciarSorpresa();
  openWindow('sorpresaDialog');
};

function abrirFicha(fila, disparador){
  if(fichaActiva === fila){ cerrarCapa(fila.clave); return; }
  const mostrar = () => {
    if(!fila.elemento.isConnected || fila.elemento.hidden) return false;
    const imagen = fila.vaso.querySelector('img');
    const origen = !cartaQuieta() && imagen?.getBoundingClientRect();
    fichaActiva = fila;
    fila.panel.hidden = false;
    fila.elemento.classList.add('abierta');
    for(const control of [fila.nombre,fila.foto]) control.setAttribute('aria-expanded','true');
    actualizarFilaCarta(fila);
    dibujarFicha(fila);
    const destino = fila.panel.querySelector('.ficha-foto img');
    if(origen && origen.width && destino){
      const r = destino.getBoundingClientRect();
      const escala = origen.height / Math.max(1,r.height);
      animarCarta(destino,[
        {transform:`translate(${origen.left+origen.width/2-r.left-r.width/2}px,${origen.bottom-r.bottom}px) scale(${escala})`},
        {transform:'scale(1.12,.88)',offset:.55},{transform:'scale(.96,1.06) rotate(-3deg)',offset:.75},{transform:'none'}
      ],{duration:620});
      olaCarta(fila.nombre);
    }
    disparador.focus({preventScroll:true});
    fila.elemento.scrollIntoView({block:'nearest',behavior:'auto'});
  };
  const ocultar = () => {
    fichaActiva = null;
    fila.panel.hidden = true;
    fila.elemento.classList.remove('abierta');
    for(const control of [fila.nombre,fila.foto]) control.setAttribute('aria-expanded','false');
    if(fila.elemento.isConnected) actualizarFilaCarta(fila);
    if(disparador.isConnected && !fila.elemento.hidden) disparador.focus({preventScroll:true});
    caerCarta(fila.vaso.querySelector('img'));
  };
  if(fichaActiva){
    // Otra ficha sustituye el nivel actual; Atrás vuelve directamente a la carta.
    capasCarta.get(capasAbiertas.pop())?.cerrar();
    capasCarta.set(fila.clave,{abrir:mostrar,cerrar:ocultar});
    if(mostrar() !== false) capasAbiertas.push(fila.clave);
    history.replaceState(estadoCapas(),'');
  } else abrirCapa(fila.clave,mostrar,ocultar);
}

// El foco que se mueve al redibujar una ficha conserva la modalidad de entrada.
document.addEventListener('pointerdown', () => document.documentElement.classList.add('foco-puntero'), true);
document.addEventListener('keydown', () => document.documentElement.classList.remove('foco-puntero'), true);

function botonesFicha(leyenda, tipo, valores){
  return '<fieldset><legend>' + escapeHtml(leyenda) + '</legend><div class="opciones opciones-' + tipo + '">' + valores.map(([valor,texto,nombreCompleto,agotado]) =>
    `<button type="button" class="opcion" data-option="${tipo}" data-value="${escapeHtml(valor)}" aria-pressed="false"
      ${nombreCompleto ? 'aria-label="' + escapeHtml(nombreCompleto + (agotado ? ' · Vuelve pronto' : '')) + '"' : ''}
      ${agotado ? 'disabled' : ''}>${escapeHtml(texto)}${agotado ? ' · Vuelve pronto' : ''}</button>`).join('') + '</div></fieldset>';
}
function variantesFicha(fila){
  if(fila.variantes.length < 2) return '';
  const leyenda = {empanada:'Sabor', milkishaki:'Sabor', 'long-tail-intensity':'Intensidad'};
  const valores = fila.variantes.map(v => {
    const textoCompleto = v.strengthLevel === 'muy-suave' ? 'Muy suave' : STRENGTH_LABELS[v.strengthLevel] || v.flavor || v.name;
    const rotulo = ROTULOS_VARIANTES[v.id];
    const agotada = Boolean(v.soldOut || v.comingSoon);
    return [v.id, rotulo || textoCompleto, rotulo ? textoCompleto : null, agotada];
  }).sort((a,b) => Number(a[3]) - Number(b[3]));
  return botonesFicha(leyenda[fila.grupo] || 'Variante','variante',valores);
}
function toqueFicha(valor){
  const nombre = SYRUP_LABELS[valor] || valor;
  return [valor, nombre.charAt(0).toUpperCase() + nombre.slice(1) + ' +$0.50', 'Toque de ' + nombre + ' (+$0.50)'];
}
function dibujarFicha(fila){
  const {item,panel} = fila;
  const opciones = productOptions(item.id);
  const foto = datosImagenCarta(item, opciones);
  const resumen = !foto.src ? ' sin-foto' : (item.desc?.length > 110 ? ' resumen-largo' : '');
  const claseFoto = foto.redonda ? ' foto-redonda' : (item.group === 'milkishaki' ? ' foto-milkishaki' : '');
  panel.innerHTML = `<div class="ficha-resumen${resumen}">
    ${foto.src ? `<button class="ficha-foto item-thumb${claseFoto}" type="button" aria-haspopup="dialog" aria-controls="productPhotoDialog" aria-expanded="false" aria-label="Ampliar foto de ${escapeHtml(item.name)}">${imagenCarta(item,opciones,item.name)}
      ${etiquetasCarta(item).includes('caliente') ? '<span class="vapor" aria-hidden="true"><i></i><i></i><i></i></span>' : ''}</button>` : ''}
    <div class="ficha-texto">${fila.titulo === item.name ? '' : '<p><strong class="ficha-nombre">' + escapeHtml(item.name) + '</strong></p>'}
    ${item.originalPrice ? '<p>Antes <s>' + dineroCarta(item.originalPrice) + '</s></p>' : ''}
    ${[item.desc,item.processTag,item.promoNote].filter(Boolean).map(t => '<p>' + escapeHtml(t) + '</p>').join('')}</div>
  </div><div class="ficha-opciones">
    ${variantesFicha(fila)}
    ${item.milk ? botonesFicha('Leche','milk', [['','Deslactosada','Leche deslactosada'],['almendra','Almendras +$0.50','Leche vegetal de almendras, casera (+$0.50)'],...(opciones.milk === 'avena' ? [['avena','Avena +$0.50','Leche vegetal (avena) (+$0.50)']] : [])]) : ''}
    ${item.scoop ? botonesFicha('Helado','scoop',[['','Sin bola de helado'],['si','Con helado +$0.75','Bola de helado de vainilla Madagascar (+$0.75)']]) : ''}
    ${item.syrupOption ? botonesFicha('Toque de sabor','syrup',[['','Sin toque'],...item.syrupOption.map(toqueFicha)]) : ''}
    <label class="etiqueta-nota">Nota del producto<textarea class="note-input" id="note-${escapeHtml(item.id)}" rows="2" maxlength="500" placeholder="Ej.: poco hielo"></textarea></label>
    <div class="cantidad-ficha">
      <div class="stepper" role="group" aria-label="Cantidad para agregar">
        <button type="button" data-cantidad="-1" aria-label="Reducir cantidad para agregar">−</button>
        <output aria-live="polite"></output><button type="button" data-cantidad="1" aria-label="Aumentar cantidad para agregar">+</button>
      </div>
      <div class="en-pedido" hidden><span aria-live="polite"></span><button type="button" class="restar-ficha">Restar del pedido</button></div>
    </div>
    <button type="button" class="agregar"></button>
  </div>`;
  const fotoBoton = panel.querySelector('.ficha-foto');
  if(fotoBoton) fotoBoton.onclick = () => openMenuPhoto(fotoBoton.querySelector('img'));
  panel.onclick = event => {
    const boton = event.target.closest('button');
    if(!boton || boton.disabled) return;
    if(boton.dataset.option) elegirOpcionCarta(fila,boton);
    if(boton.dataset.cantidad){
      fila.cantidad = Math.max(1,Math.min(itemQuantityLimit(fila.item), fila.cantidad + Number(boton.dataset.cantidad)));
      actualizarFicha(fila);
    }
    if(boton.matches('.agregar')) agregarCarta(fila,fila.cantidad);
    if(boton.matches('.restar-ficha')) changeQty(cartLineId(item.id, productOptions(item.id)), -1, true);
  };
  panel.querySelector('textarea').oninput = event => {
    const linea = cartLineId(fila.item.id,productOptions(fila.item.id));
    notasCarta.set(linea,event.target.value);
    if(cart[linea]){
      cart[linea].note = event.target.value.trim();
      updateBars();
    }
  };
  actualizarFicha(fila);
}
function actualizarFicha(fila){
  if(fila.panel.hidden) return;
  const {item,panel} = fila;
  const opciones = productOptions(item.id);
  const linea = cartLineId(item.id,opciones);
  const nota = panel.querySelector('textarea');
  const valorNota = notasCarta.get(linea) ?? cart[linea]?.note ?? '';
  if(nota.value !== valorNota) nota.value = valorNota;
  for(const boton of panel.querySelectorAll('[data-option]')){
    boton.setAttribute('aria-pressed', String(boton.dataset.value === (boton.dataset.option === 'variante' ? item.id : opciones[boton.dataset.option])));
  }
  const foto = datosImagenCarta(item,opciones);
  const img = panel.querySelector('.ficha-foto img');
  if(img && img.getAttribute('src') !== foto.src) img.src = foto.src;
  panel.querySelector('output').value = fila.cantidad;
  panel.querySelector('[data-cantidad="-1"]').disabled = fila.cantidad <= 1;
  panel.querySelector('[data-cantidad="1"]').disabled = fila.cantidad >= itemQuantityLimit(item);
  panel.querySelector('.agregar').textContent = 'Agregar ' + dineroCarta(unitPrice(item.id,opciones) * fila.cantidad);
  const pedidas = cart[linea]?.qty || 0;
  const estado = panel.querySelector('.en-pedido');
  estado.hidden = !pedidas;
  estado.querySelector('span').textContent = pedidas === 1 ? '1 en tu pedido' : pedidas + ' en tu pedido';
}
function elegirOpcionCarta(fila,boton){
  const {option,value} = boton.dataset;
  if(boton.getAttribute('aria-pressed') === 'true') return;
  if(option === 'variante'){
    elegirVarianteCarta(fila,value);
    dibujarFicha(fila);
    [...fila.panel.querySelectorAll('[data-option="variante"]')].find(el => el.dataset.value === value)?.focus({preventScroll:true});
    actualizarFilaCarta(fila);
  } else {
    const setters = {milk:setMilk,scoop:setScoop,syrup:setSyrup};
    setters[option](fila.item.id,value);
  }
  animarCarta(fila.panel.querySelector('.ficha-foto img'),[0,-9,8,-6,4,0].map(r => ({transform:`rotate(${r}deg)`})),{duration:480});
}
function agregarCarta(fila,cantidad){
  const id = fila.item.id;
  const linea = cartLineId(id,productOptions(id));
  const anterior = cart[linea]?.qty || 0;
  changeQty(id,cantidad);
  if((cart[linea]?.qty || 0) <= anterior) return;
  const nota = notasCarta.get(linea);
  if(nota !== undefined){
    cart[linea].note = nota.trim();
    updateBars();
  }
  const foto = fichaActiva === fila ? fila.panel.querySelector('.ficha-foto img') : fila.vaso.querySelector('img');
  premiarCarta(foto || fila.mas, fila);
}

function animarCarta(el, cuadros, tiempo){
  if(el && !cartaQuieta() && !document.hidden) return el.animate(cuadros, tiempo);
}
function caerCarta(el, i = 0){
  return animarCarta(el,[
    {transform:'translateY(-140%) rotate(-14deg)',easing:'cubic-bezier(.5,0,.9,.6)'},
    {transform:'scale(1.22,.72)',offset:.5},{transform:'translateY(-16%) rotate(5deg) scale(.94,1.08)',offset:.7},
    {transform:'scale(1.06,.94)',offset:.87},{transform:'none'}
  ],{duration:640,delay:i*60,fill:'backwards'});
}
function olaCarta(el, demora = 26){
  if(cartaQuieta()) return;
  el.querySelectorAll('.letra').forEach((letra,i) => animarCarta(letra,[
    {transform:'none'},{transform:`translateY(-24%) rotate(${i%2?6:-6}deg)`,offset:.4},
    {transform:'translateY(5%)',offset:.75},{transform:'none'}
  ],{duration:440,delay:i*demora}));
}
function saltarCarta(el, altura = 1){
  animarCarta(el,[{transform:'none'},{transform:'scale(1.12,.84)',offset:.2},
    {transform:`translateY(${-20*altura}%) rotate(${Math.random()<.5?-7:7}deg) scale(.95,1.07)`,offset:.5},
    {transform:'scale(1.09,.9)',offset:.8},{transform:'none'}],{duration:560,easing:'ease-out'});
}
function filasVisibles(){
  return [...filasCarta.values()].filter(fila => {
    if(fila.pausada || fila.elemento.hidden) return false;
    const r = fila.elemento.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight;
  });
}
function lanzarCaida(){
  if(cartaQuieta() || document.hidden || fichaActiva || document.querySelector('dialog[open]')) return;
  const visibles = filasVisibles();
  visibles.forEach((fila,i) => caerCarta(fila.vaso.querySelector('img'),i));
}
function premiarCarta(origen,fila){
  if(cartaQuieta() || document.hidden) return;
  if(origen instanceof HTMLImageElement && !origen.complete) return;
  const r = origen.getBoundingClientRect();
  const b = porId('cartbar').getBoundingClientRect();
  const destinoY = innerHeight - Math.max(12, parseFloat(getComputedStyle(porId('cartbar')).bottom)) - b.height/2;
  const destinoX = b.left + 30;
  if(origen instanceof HTMLImageElement){
    const vuelo = origen.cloneNode();
    vuelo.className = 'vuelo';
    vuelo.alt = '';
    vuelo.setAttribute('aria-hidden','true');
    vuelo.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
    document.body.append(vuelo);
    const a = animarCarta(vuelo,[
      {transform:'none',opacity:1},{transform:'translateY(-22px) rotate(-9deg) scale(.88)',offset:.25},
      {transform:`translate(${destinoX-r.left-r.width/2}px,${destinoY-r.top-r.height/2}px) rotate(16deg) scale(.16)`,opacity:0}
    ],{duration:620,easing:'cubic-bezier(.3,.7,.3,1)'});
    if(a) a.onfinish = a.oncancel = () => vuelo.remove();
    else vuelo.remove();
  }
  saltarCarta(origen);
  animarCarta(porId('cartCount'),[{transform:'none'},{transform:'scale(1.5) rotate(-12deg)'},{transform:'none'}],{duration:300,delay:560});
}
// En celular los vasos se inclinan con el teléfono, como si pesaran.
function iniciarGiroscopio(enPausa){
  if(!('DeviceOrientationEvent' in window) || !matchMedia('(pointer:coarse)').matches) return;
  const menu = porId('menu');
  let reposo = null, meta = 0, giro = 0, impulso = 0, cuadro = 0;
  const mover = () => {
    cuadro = 0;
    if(enPausa()){
      giro = impulso = 0;
      reposo = null;
      menu.style.removeProperty('--giro');
      return;
    }
    impulso = (impulso + (meta-giro)*.09)*.82;
    giro += impulso;
    menu.style.setProperty('--giro',giro.toFixed(2)+'deg');
    if(Math.abs(meta-giro) > .05 || Math.abs(impulso) > .05) cuadro = requestAnimationFrame(mover);
  };
  const alInclinar = event => {
    if(event.beta === null || event.gamma === null || enPausa()) return;
    // Gravedad proyectada en la pantalla: no salta con el teléfono vertical, como sí hace gamma.
    const rad = Math.PI/180, b = event.beta*rad, g = event.gamma*rad;
    const pantalla = (screen.orientation?.angle ?? window.orientation ?? 0)*rad;
    const lado = Math.cos(b)*Math.sin(g)*Math.cos(pantalla) - Math.sin(b)*Math.sin(pantalla);
    const grados = Math.asin(Math.max(-1,Math.min(1,lado)))/rad;
    // La postura en que se sostiene el teléfono pasa a ser el centro poco a poco.
    reposo = reposo === null ? grados : reposo + (grados-reposo)*.01;
    meta = Math.max(-16,Math.min(16,(grados-reposo)*.8));
    if(!cuadro && Math.abs(meta-giro) > .15) cuadro = requestAnimationFrame(mover);
  };
  const escuchar = () => {
    removeEventListener('deviceorientation',alInclinar);
    addEventListener('deviceorientation',alInclinar);
  };
  // Android entrega el giroscopio sin preguntar, aunque Chrome también tenga requestPermission.
  escuchar();
  if(typeof DeviceOrientationEvent.requestPermission !== 'function') return;
  // iPhone solo entrega el giroscopio con permiso, y solo deja pedirlo tras un toque.
  let respuesta;
  try { respuesta = localStorage.getItem('clowder_giroscopio'); } catch {}
  if(respuesta === 'denied') return;
  const pedir = () => {
    if(cartaQuieta()) return;
    document.removeEventListener('click',pedir,true);
    if(reposo !== null) return; // Ya llegan lecturas: no hace falta permiso.
    DeviceOrientationEvent.requestPermission().then(estado => {
      try { localStorage.setItem('clowder_giroscopio',estado); } catch {}
      if(estado === 'granted') escuchar();
    }).catch(() => {});
  };
  document.addEventListener('click',pedir,true);
}
function iniciarMovimiento(){
  const boton = porId('movimiento');
  const titulo = document.querySelector('.carta-cabecera h1');
  const texto = titulo.textContent;
  titulo.innerHTML = '<span aria-hidden="true">' + letrasCarta(texto) + '</span>';
  titulo.setAttribute('aria-label',texto);
  function actualizar(){
    const quieta = cartaQuieta();
    document.documentElement.classList.toggle('sin-movimiento',quieta);
    document.documentElement.classList.toggle('con-movimiento',!quieta);
    boton.textContent = quieta ? 'Activar movimiento' : 'Quitar movimiento';
    if(quieta){
      document.getAnimations().forEach(a => a.cancel());
      porId('menu').style.removeProperty('--lean');
      porId('menu').style.removeProperty('--giro');
      filasCarta.forEach(fila => fila.vaso?.style.removeProperty('--raton'));
    }
  }
  boton.onclick = () => {
    movimientoGuardado = cartaQuieta() ? '1' : '0';
    try { localStorage.setItem('clowder_movimiento',movimientoGuardado); } catch {}
    actualizar();
  };
  actualizar();
  if(!cartaQuieta()){
    const visibles = filasVisibles().map(fila => fila.vaso.querySelector('img')).filter(Boolean);
    for(const imagen of visibles){
      imagen.src = imagen.dataset.src;
      imagenesCarta.unobserve(imagen);
    }
    Promise.all(visibles.map(img => img.decode().catch(() => {}))).then(() => {
      lanzarCaida();
      olaCarta(titulo,38);
    });
  }
  const enPausa = () => cartaQuieta() || document.hidden || fichaActiva || document.querySelector('dialog[open]');
  let y = scrollY, v = 0, cuadro = 0;
  const inclinar = () => {
    const actual = scrollY, delta = actual-y;
    y = actual;
    v += (Math.max(-14,Math.min(14,delta*.5))-v)*.2;
    if(enPausa() || (Math.abs(v)<.05 && !delta)){
      cuadro = 0; v = 0;
      porId('menu').style.removeProperty('--lean');
      return;
    }
    porId('menu').style.setProperty('--lean',v.toFixed(2)+'deg');
    cuadro = requestAnimationFrame(inclinar);
  };
  addEventListener('scroll',() => {
    if(enPausa()){ y = scrollY; return; }
    if(!cuadro) cuadro = requestAnimationFrame(inclinar);
  },{passive:true});
  let puntero, raton = 0;
  addEventListener('pointermove',event => {
    if(event.pointerType !== 'mouse' || enPausa() || !matchMedia('(hover:hover)').matches) return;
    puntero = event;
    if(raton) return;
    raton = requestAnimationFrame(() => {
      raton = 0;
      if(enPausa()) return;
      const vasos = filasVisibles().map(fila => [fila.vaso,fila.vaso.getBoundingClientRect()]);
      vasos.forEach(([vaso,r]) => {
        const dx = r.left+r.width/2-puntero.clientX, dy = r.top+r.height/2-puntero.clientY;
        vaso.style.setProperty('--raton',(Math.sign(dx||1)*Math.max(0,1-Math.hypot(dx,dy)/260)*15).toFixed(1)+'deg');
      });
    });
  },{passive:true});
  document.addEventListener('pointerleave',() => filasCarta.forEach(fila => fila.vaso?.style.removeProperty('--raton')));
  iniciarGiroscopio(enPausa);
  setInterval(() => {
    if(enPausa() || cuadro) return;
    const filas = filasVisibles();
    if(filas.length) saltarCarta(filas[Math.floor(Math.random()*filas.length)].vaso.querySelector('img'),.7);
  },2600);
}
