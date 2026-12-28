/* Carta 20261228-volver */
// El acceso del personal se verifica en el servidor antes de guardar un pedido.
const STAFF_MODE = new URLSearchParams(location.search).get('staff') === '1';
let staffSession = null;
try { staffSession = JSON.parse(sessionStorage.getItem('clowder_staff_session') || 'null'); } catch {}
const ORDER_DRAFT_KEY = STAFF_MODE ? 'clowder_staff_draft_' + (staffSession?.user || 'sin-sesion') : 'clowder_order_draft';
let draftStorage;
try { draftStorage = STAFF_MODE ? sessionStorage : localStorage; } catch {}
if(STAFF_MODE){
 const wrap=document.createElement('div'),label=document.createElement('label'),input=document.createElement('input');
 label.textContent='Teléfono del cliente (opcional)';label.htmlFor='staffCustomerPhone';input.id='staffCustomerPhone';input.type='tel';input.autocomplete='tel';input.placeholder='09XXXXXXXX o +593…';input.className='name-input';input.addEventListener('input',()=>{input.setCustomValidity('');persistOrderDraft();});
 wrap.append(label,input);document.getElementById('customerName').parentElement.after(wrap);
 document.querySelector('label[for="customerName"]').textContent='Nombre del cliente';
}
/* ============================================================
   EDITA AQUÍ TU MENÚ — cambia nombres, descripciones y precios.
   "cat" agrupa los productos por categoría.
   ============================================================ */
const MENU = [
  { id:'jacks-o-lantern', cat:'Bebidas Frías', name:'Jacks O’ Lantern', classic:'Dirty soda', classicTheme:'fresh', desc:'Dirty soda de Clowder con sabor retro. Los que saben, saben.', price:2.75, img:'assets/jacks-o-lantern.jpeg', featured:true, featuredTag:'SABOR RETRO', featuredIcon:'✨', accent:'#CC6425', order:-1 },
  { id:'combo-cafe-empanada-queso', soldOut:true, cat:'Combos', name:'Café + Empanada de queso', desc:'Un café de la casa y una empanada de queso. Disponible únicamente los lunes, todo el día.', price:3.25, originalPrice:3.75, img:'miniaturas/combo-cafe-empanada.jpg', featured:true, featuredTag:'COMBO DEL LUNES', accent:'#D8A24A', order:0, days:[1] },
  { id:'combo-bananacake-catpuccino', cat:'Combos', name:'Bananacake + Catpuccino', desc:'Bananacake con harina de almendras, panela y drizzle de vainilla, acompañado de un Catpuccino. Disponible solo los martes, todo el día.', price:4.60, originalPrice:5.20, img:'banners/cmb-banner-02.jpg', featured:true, featuredTag:'COMBO DEL MARTES', accent:'#D8A24A', order:1, days:[2] },
  { id:'pumpkin-spice-caliente', cat:'Bebida del Mes', name:'Pumpkin Spice Latte · Caliente', desc:'Jarabe pumpkin spice hecho artesanalmente en Clowder.', price:3.00, milk:true, img:'assets/pumpkin-spice-latte.jpg', featured:true, groupFeatured:true, featuredTag:'Bebida del mes', group:'pumpkin-spice-latte', flavor:'Caliente · $3.00', order:0 },
  { id:'pumpkin-spice-frio', cat:'Bebida del Mes', name:'Pumpkin Spice Latte · Frío', desc:'Jarabe pumpkin spice hecho artesanalmente en Clowder.', price:3.75, milk:true, img:'assets/pumpkin-spice-latte.jpg', featured:true, groupFeatured:true, featuredTag:'Bebida del mes', group:'pumpkin-spice-latte', flavor:'Frío · $3.75', order:0 },

  // ---- Bebidas Calientes ----
  { id:'strawberry-catpuccino', cat:'Bebidas Calientes', name:'Strawberry Catpuccino', classic:'Cappuccino de fresa', desc:'Espresso, fresa y leche espumada.', price:3.00, availableFrom:'2026-09-19T00:00:00-05:00', availableUntil:'2026-09-28T00:00:00-05:00', promoNote:'Disponible del 19 al 27 de septiembre, hasta las 23:59.', img:'banners/bc-strawberry-catpuccino.jpeg' },
  { id:'catpuccino', cat:'Bebidas Calientes', name:'Catpuccino', classic:'Cappuccino', syrupOption:['vainilla-francesa','caramelo-salado'], desc:'Espresso con leche y espuma suave.', price:2.50, milk:true, img:'recortes/catpuccino.webp' },
  { id:'cozy-claws', cat:'Bebidas Calientes', name:'Cozy Claws', classic:'Chocolate caliente', syrupOption:['vainilla-francesa','caramelo-salado'], desc:'Cacao con leche caliente.', price:2.75, milk:true, img:'recortes/cozy-claws.webp' },
  { id:'doble-sippi', cat:'Bebidas Calientes', name:'Doble Sippi', classic:'Espresso doble', syrupOption:['vainilla-francesa','caramelo-salado'], desc:'Doble shot, doble felicidad.', price:1.50, img:'recortes/doble-sippi.webp' },
  { id:'long-tail', cat:'Bebidas Calientes', name:'Long Tail', classic:'Americano', syrupOption:['vainilla-francesa','caramelo-salado'], group:'long-tail-intensity', flavor:'Intensidad: Estándar', strengthLevel:'estandar', desc:'Espresso + agua caliente, perfecto para charlas largas.', price:1.80, img:'recortes/long-tail.webp' },
  { id:'long-tail-suave', cat:'Bebidas Calientes', name:'Long Tail', classic:'Americano', syrupOption:['vainilla-francesa','caramelo-salado'], group:'long-tail-intensity', flavor:'Intensidad: Suave', strengthLevel:'suave', desc:'Espresso + agua caliente, perfecto para charlas largas.', price:1.80, img:'recortes/long-tail.webp' },
  { id:'long-tail-muy-suave', cat:'Bebidas Calientes', name:'Long Tail', classic:'Americano', syrupOption:['vainilla-francesa','caramelo-salado'], group:'long-tail-intensity', flavor:'Intensidad: Muy Suave', strengthLevel:'muy-suave', desc:'Espresso + agua caliente, perfecto para charlas largas.', price:1.80, img:'recortes/long-tail.webp' },
  { id:'moccatto', cat:'Bebidas Calientes', name:'Moccatto', classic:'Mocaccino', syrupOption:['vainilla-francesa','caramelo-salado'], desc:'Espresso, cacao y leche caliente.', price:3.0, milk:true, img:'recortes/moccatto.webp' },

  // ---- Bebidas Frías ----
  { id:'affocato', cat:'Bebidas Calientes', name:'AffoCato', desc:'Helado de vainilla Madagascar con espresso doble.', price:3.00, img:'recortes/affocato.webp' },
  { id:'berrybloom', soldOut:true, cat:'Bebidas Frías', name:'BerryBloom', classic:'Limonada de fresa', classicTheme:'fresh', order:6, desc:'Fresa, limón y miel sobre hielo.', price:2.75, img:'assets/image-45bed35fc31fb6b1.jpg' },
  { id:'blue-lemon', soldOut:true, cat:'Bebidas Frías', name:'Blue Lemon', classic:'Limonada de arándano', classicTheme:'fresh', order:6, desc:'Arándano, limón y miel sobre hielo.', price:2.95 },
  { id:'ice-koffin', cat:'Bebidas Frías', name:'Ice Koffin', classic:'Americano helado', classicTheme:'fresh', order:1, desc:'Espresso, agua y hielo.', price:2.00, img:'recortes/ice-koffin.webp' },
  { id:'nara-sunset', cat:'Bebidas Frías', name:'Nara Sunset', classic:'Naranja y café', classicTheme:'fresh', order:5, desc:'Naranja y café sobre hielo.', price:3.5, img:'recortes/nara-sunset.webp' },
  { id:'nimbus', cat:'Bebidas Frías', name:'Ice Moccatto', classic:'Mocaccino helado', classicTheme:'fresh', order:3, desc:'Espresso, leche y chocolate, bien fríos.', price:3.25, milk:true, img:'recortes/ice-moccatto.webp' },
  { id:'vanilatte', cat:'Bebidas Frías', name:'Ice Latte', classic:'Latte helado', classicTheme:'fresh', order:2, syrupOption:['vainilla-francesa','caramelo-salado'], desc:'Espresso, leche y hielo.', price:2.75, milk:true, img:'recortes/ice-latte.webp' },


  // ---- Matcha ----
  { id:'nekomatchalatte', cat:'Matcha', name:'NekoMatchaLatte', syrupOption:['caramelo','vainilla'], desc:'Matcha y leche bien fría. Verde, suave y cremoso. Se bebe despacio, si te acuerdas.', price:3.5, milk:true, img:'recortes/nekomatcha.webp' },
  { id:'sakuramatcha-latte', soldOut:true, cat:'Matcha', name:'SakuraMatcha Latte', desc:'Matcha, leche y puré real de fresa sobre hielo.', price:4.15, milk:true, img:'recortes/sakura.webp' },
  { id:'blueberry-matcha', soldOut:true, order:0, cat:'Matcha', name:'Blueberry Matcha', desc:'Matcha, leche y puré real de arándano sobre hielo.', price:4.45, milk:true, img:'assets/blueberry-matcha.jpeg' },

  // ---- Panadería ----
  { id:'cupcake-chocolate-blanco', cat:'Snack Dulce', name:'Cupcake con buttercream de chocolate blanco', desc:'Hecho con harina de almendra y avena, chispas de chocolate al 72%, endulzado con azúcar de coco y panela. Topping de buttercream de ganache de chocolate blanco.', price:2.75, img:'assets/cupcakes-chocolate-blanco.jpeg', featured:true, featuredTag:'ALERTA DE ANTOJO', featuredIcon:'🧁', accent:'#FFA6D2', order:-1 },
  { id:'boo-cupcake', soldOut:true, cat:'Snack Dulce', name:'Boo Cupcake', desc:'Cupcake con un toque de naranja, elaborado con harinas sin gluten y buttercream.', price:2.00, img:'assets/boo-cupcake.jpeg', featured:true, featuredTag:'NUEVO', featuredIcon:'🧁', order:0 },
  { id:'galleta', cat:'Snack Dulce', name:'oChips', desc:'Galletas de almendra y avena sin gluten, con chispas de chocolate y azúcar de coco. Crocantes por fuera y suaves por dentro.', price:2.00, img:'assets/ochips.jpeg' },
  { id:'mini-ochips', soldOut:true, cat:'Snack Dulce', name:'Mini oChips', desc:'5 galletas pequeñas con harinas de avena y almendra sin gluten.', price:1.80, img:'assets/mini-ochips.jpeg' },
  { id:'funbite', soldOut:true, cat:'Snack Dulce', name:'Funbite', desc:'Cupcake de mix de harinas sin gluten con chips de colores.', price:1.50, img:'assets/funbite.jpeg' },
  { id:'cake-cuadrito-limon', cat:'Snack Dulce', name:'Cake cuadrito de limón', desc:'Elaborado con un mix de harinas sin gluten.', price:2.25, img:'assets/cake-cuadrito-limon.jpeg', featured:true, featuredTag:'NUEVO', order:0 },
  { id:'cupcake-banana', cat:'Snack Dulce', name:'Cupcake de banano', desc:'Banano con chispas de chocolate, elaborado con un mix de harinas sin gluten.', price:1.75, img:'assets/cupcake-banano-chocolate.jpeg' },
  { id:'mini-cake-del-dia', cat:'Snack Dulce', name:'Apple Crumble Cake', desc:'Harina de almendra, harina de coco, ghee y manzana natural, cobertura de chocolate blanco.', price:2.6, scoop:true, accent:'#C8433B', img:'miniaturas/apple-crumble.jpg', imgScoop:'miniaturas/apple-crumble-helado.jpg' },

  { id:'brownie', cat:'Snack Dulce', name:'Brownie', desc:'Brownie intenso y húmedo, con cacao orgánico, endulzado con alulosa y panela.', price:3.0, scoop:true, img:'assets/image-6d3c530cc30feadd.jpg' },
  { id:'milkishaki-fresa', cat:'Bebidas Frías', name:'MilkiShaki - Fresa', classic:'Milkshake', classicTheme:'fresh', order:4, desc:'Fresa, leche y helado premium.', price:4.9, milk:true, groupFeatured:true, img:'assets/image-299c9fd9ebdf031a.jpg', group:'milkishaki', flavor:'Fresa'  },
  { id:'milkishaki-nutella', cat:'Bebidas Frías', name:'MilkiShaki - Chocolate de Clowder + Brownie Bites', classic:'Milkshake', classicTheme:'fresh', order:4, desc:'Chocolate de Clowder, leche, helado premium y bocados de brownie.', price:4.9, milk:true, groupFeatured:true, img:'assets/image-2b43f2fe510398fb.jpg', group:'milkishaki', flavor:'Chocolate de Clowder + Brownie Bites'  },
  { id:'milkishaki-salted-caramel', cat:'Bebidas Frías', name:'MilkiShaki - Salted Caramel', classic:'Milkshake', classicTheme:'fresh', order:4, desc:'Leche, helado premium y caramelo con un toque de sal.', price:4.9, milk:true, groupFeatured:true, img:'assets/image-861d6d271de84321.jpg', group:'milkishaki', flavor:'Salted Caramel'  },

  // ---- Snacks ----
  { id:'mini-clowder-pizza-halloween', cat:'Snack Sal', name:'Mini Clowder Pizza', desc:'Versión mini de nuestra pizza: masa artesanal delgada sin gluten, hecha por nosotros con aceite de oliva y sin huevo. Pomodoro artesanal, tomate fresco, queso mozzarella, un plus de parmesano y jamón Virginia de pura carne de cerdo, sin embutidos.', price:3.00, availableFrom:'2026-10-31T00:00:00-05:00', promoNote:'Versión mini · sin huevo.', img:'assets/mini-pizza-producto.jpeg', featured:true, featuredTag:'MINI PIZZA · $3', featuredIcon:'🍕', accent:'#CC6425', order:-1 },
  { id:'clowder-pizza', soldOut:true, soldOutManual:true, soldOutNote:'¡Gracias por todo su cariño! Vuelve pronto. ❤️', cat:'Snack Sal', name:'Clowder Pizza', desc:'Pizza redonda personal de masa artesanal delgada sin gluten, hecha por nosotros con aceite de oliva y sin huevo. Lleva pomodoro artesanal, tomate fresco, queso mozzarella, un plus de parmesano y jamón Virginia de pura carne de cerdo, sin embutidos.', price:5.50, promoNote:'Masa artesanal · sin huevo.', img:'assets/clowder-pizza-virginia.png', featured:true, featuredTag:'NUEVO', featuredIcon:'🆕', order:0 },
  { id:'tocipapa', cat:'Snack Sal', name:'Tocipapa', desc:'Papas corte recto con tocineta crocante y salsa de la casa. 120 g (20–25 g de tocineta).', price:2.5, soldOut:true, img:'assets/image-9fa7a5da9f5e3cb0.jpg' },
  { id:'papas-fritas', soldOut:false, cat:'Snack Sal', name:'Papas fritas', desc:'Papas fritas solas, acompañadas de mayonesa de la casa.', price:2.00, img:'assets/papas-fritas-stock.jpeg', processTag:'♨️ Freidora de aire', order:0 },
  { id:'wachipapa', soldOut:true, cat:'Snack Sal', name:'Wachipapa', desc:'Papas corte recto con chorizo argentino y salsa mayochurri de la casa. 120 g (35–40 g de chorizo).', price:3.0, img:'banners/snack-papas.jpg' },
  { id:'empanada-capresse', soldOut:true, cat:'Snack Sal', name:'Empanada de Hojaldre', desc:'Queso mozzarella de búfala, tomates frescos y albahaca cuidadosamente trabajada, en hojaldre horneado y crocante. Acompañada de nuestra salsa pesto.', price:1.8, order:0, img:'assets/empanada-capresse.jpeg', group:'empanada', flavor:'Capresse' },
  { id:'empanada-pollo', soldOut:true, cat:'Snack Sal', name:'Empanada de Hojaldre', desc:'Pechuga de pollo con nuestra salsa de vegetales. No te pierdas nuestro aderezo de mayonesa de la casa.', price:2.4, order:0, img:'assets/image-b46285ee20adcc24.jpg', group:'empanada', flavor:'Pollo' },
  { id:'empanada-queso', cat:'Snack Sal', name:'Empanada de Hojaldre', desc:'Hojaldre horneado y crocante, relleno de queso.', price:1.5, order:0, img:'assets/image-b46285ee20adcc24.jpg', group:'empanada', flavor:'Queso' },
  { id:'empanada-pizza', soldOut:false, cat:'Snack Sal', name:'Empanada de Hojaldre', desc:'Hojaldre horneado y crocante, relleno de pomodoro artesanal, tomate fresco, queso mozzarella, un plus de parmesano y jamón Virginia de pura carne de cerdo, sin embutidos.', price:2.40, img:'assets/image-b46285ee20adcc24.jpg', group:'empanada', flavor:'Pizza' },
  { id:'virginia-melt', cat:'Snack Sal', name:'Virginia Melt', desc:'Pan de masa madre tostado con ghee, jamón Virginia, mozzarella de búfala y salsa panini, con chips de papa.', price:3.5, soldOut:true, img:'assets/image-96afa6196cb83296.jpg' },
  { id:'leche-almendras', cat:'Congelados y Más', name:'Leche de Almendras Casera', desc:'Nuestra leche de almendras hecha en casa, en botella para llevar.', price:0, img:'assets/image-f54974e93c477710.jpg', comingSoon:true },
  // Yuki: pan de yuca artesanal, congelado. Se vende solo por paquete de 10 o 20,
  // por eso van como productos independientes (no variantes) con la cantidad en el nombre.
  { id:'yuki-10', cat:'Congelados y Más', name:'Yuki · 10 panes', desc:'Elaborado con queso de búfala y ghee. Suave por dentro, ligeramente crujiente por fuera y sin mantecas vegetales.', price:5.50, img:'miniaturas/cm-yuki.jpg' },
  { id:'yuki-20', cat:'Congelados y Más', name:'Yuki · 20 panes', desc:'Elaborado con queso de búfala y ghee. Suave por dentro, ligeramente crujiente por fuera y sin mantecas vegetales.', price:8.50, img:'miniaturas/cm-yuki.jpg' },
  { id:'cake-zanahoria', cat:'Congelados y Más', name:'Cake Grande', desc:'Cake grande completo, para compartir en casa.', price:0, group:'cake-grande', flavor:'Zanahoria', soldOut:true },
  { id:'cake-banana', cat:'Congelados y Más', name:'Cake Grande', desc:'Cake grande completo, para compartir en casa.', price:0, group:'cake-grande', flavor:'Banana', soldOut:true },
  { id:'cake-naranja', cat:'Congelados y Más', name:'Cake Grande', desc:'Cake grande completo, para compartir en casa.', price:0, group:'cake-grande', flavor:'Naranja', soldOut:true },
  { id:'merch-camiseta', cat:'Merch Clowder', name:'Camiseta Clowder', desc:'Camiseta de algodón con el logo de la casa.', price:0, comingSoon:true },
  { id:'merch-totebag', cat:'Merch Clowder', name:'Tote Bag', desc:'Bolsa de tela para el día a día.', price:0, comingSoon:true },
  { id:'merch-stickers', cat:'Merch Clowder', name:'Stickers', desc:'Set de stickers para tu laptop, termo o donde quieras.', price:0, comingSoon:true },
  { id:'merch-llavero', cat:'Merch Clowder', name:'Llavero', desc:'Llavero con la patita de Clowder.', price:0, comingSoon:true },
  { id:'merch-cuadro', cat:'Merch Clowder', name:'Cuadro', desc:'Ilustración de la casa, lista para colgar.', price:0, comingSoon:true },

  // ---- Extras ----
];

// Producto retirado: se excluye del menú activo sin tocar el resto del catálogo.
// Mantener este filtro separado hace sencillo revertirlo si vuelve a venderse.
for (let i = MENU.length - 1; i >= 0; i--) {
  if (MENU[i].name === 'Virginia Melt') MENU.splice(i, 1);
}
// Especial semanal: reemplaza el Apple Crumble por minicake de banano.
const miniCake = MENU.find(item => item.id === 'mini-cake-del-dia');
if (miniCake) {
  miniCake.name = 'Minicake de banano';
  miniCake.desc = 'Banano maduro, horneado hasta quedar suave y aromático.';
  miniCake.img = 'miniaturas/minipan.png';
  miniCake.imgScoop = '';
  miniCake.scoop = false;
  miniCake.accent = '#C98A3D';
  miniCake.featured = true;
  miniCake.featuredTag = 'MINICAKE DE LA SEMANA';
}
// Productos pausados en el menú; se pueden reactivar quitando su ID de esta lista.
const HIDDEN_ITEM_IDS = ['boo-cupcake', 'funbite', 'mini-cake-del-dia', 'brownie', 'tocipapa', 'banana-bread-latte', 'clowder-pizza', 'jacks-o-lantern'];
// Información de preparación visible en cada tarjeta.
['wachipapa','tocipapa'].forEach(id => {
  const item = MENU.find(product => product.id === id);
  if (item) item.processTag = '♨️ Freidora de aire · papas y proteína';
});
MENU.filter(item => item.group === 'empanada').forEach(item => {
  item.name = `Empanada de Hojaldre de ${item.flavor.toLowerCase()}`;
  item.processTag = '♨️ Horneada · sin sartén ni aceite' + (item.id === 'empanada-pollo' ? ' · Menos de 20 min' : '');
});
// Disponibilidad de las bebidas con helado.
const ICE_CREAM_AVAILABLE = true;
const ICE_CREAM_DRINK_IDS = ['milkishaki-nutella', 'milkishaki-fresa', 'milkishaki-salted-caramel', 'affocato'];
MENU.forEach(item => {
  if (ICE_CREAM_DRINK_IDS.includes(item.id)) item.soldOut = !ICE_CREAM_AVAILABLE || item.id === 'milkishaki-nutella';
  if (!ICE_CREAM_AVAILABLE && item.scoop) item.scoop = false;
});
// Bebidas temporalmente agotadas; se mantienen visibles en el menú.
const SOLD_OUT_DRINK_IDS = [];
MENU.forEach(item => {
  if (SOLD_OUT_DRINK_IDS.includes(item.id)) {
    item.soldOut = true;
    item.soldOutNote = 'Esta bebida del mes se agotó. ¡Pronto tendremos una nueva!';
    delete item.comingSoon;
  }
});
['brownie'].forEach(id => {
  const item = MENU.find(product => product.id === id);
  if (item) {
    delete item.comingSoon;
    delete item.soldOut;
  }
});

// Mantener pausados los dulces anteriores; el nuevo cupcake está disponible.
MENU.filter(item => item.cat === 'Snack Dulce' && item.id !== 'cupcake-chocolate-blanco').forEach(item => {
  item.soldOut = true;
  item.soldOutNote = 'Cuéntanos si lo extrañas y ayúdanos a elegir qué preparar después.';
});

/* Banners por categoría: usa img para fotos o video + poster para clips. */
const CAT_BANNERS = {
  'Matcha': [
    { productId:'blueberry-matcha', img:'banners/blueberry-matcha.jpeg', alt:'Blueberry Matcha de Clowder' },
    { img:'banners/mt-banner-01.jpg', alt:'Matcha Clowder' },
  ],
  'Bebidas Calientes': [
    { productId:'strawberry-catpuccino', img:'banners/bc-strawberry-catpuccino.jpeg', alt:'Strawberry Catpuccino — dulce, cremoso y hecho para consentirte' },
    { img:'banners/bc-banner-01.jpg', alt:'Tu mañana empieza aquí — tu dosis de energía lista para llevar' },
  ],
  'Snack Dulce': [
    { productId:'cake-cuadrito-limon', img:'assets/cake-cuadrito-limon.jpeg', alt:'Cake cuadrito de limón, elaborado con mix de harinas sin gluten, $2.25', title:'Cake cuadrito de limón', description:'Mix de harinas sin gluten', price:'$2.25' },
    { productId:'cupcake-banana', img:'assets/cupcake-banano-chocolate.jpeg', alt:'Cupcake de banano con chispas de chocolate y mix de harinas sin gluten' },
    { hidden:true, productId:'boo-cupcake', img:'assets/boo-cupcake.jpeg', alt:'Boo Cupcake — nuestro cupcake de naranja con harinas sin gluten, naranja y buttercream' },
    { productId:'galleta', img:'banners/ochips.jpeg', alt:'oChips — galletas de almendra y avena sin gluten, con chispas de chocolate y azúcar de coco' },
    { hidden:true, productId:'funbite', img:'assets/funbite.jpeg', alt:'Funbite — cupcake con cobertura cremosa y chips de colores' },
  ],
  'Snack Sal': [
    { productId:'mini-clowder-pizza-halloween', img:'banners/mini-pizza.jpeg', alt:'Mini Pizza de Clowder, masa sin huevo' },
    { hidden:true, img:'banners/empanadas-octubre.jpeg', alt:'Empanadas hojaldradas Clowder: Posho con pollo mechado y vegetales por $2,40; Pizza por $2,40; Capresse por $1,80. Pide por nuestra app.' },
    { productId:'clowder-pizza', img:'assets/clowder-pizza-banner-octubre.jpeg', alt:'Clowder Pizza redonda personal sin huevo con queso mozzarella y jamón Virginia de pura carne de cerdo' },
    { hidden:true, img:'banners/snack-papas.jpg', alt:'Papas y carne grillada en un vaso Clowder' },
    { hidden:true, video:'banners/snack-papas.mp4', poster:'banners/snack-papas-poster.jpg', alt:'Papas Clowder, recién preparadas' },
  ],
  'Bebidas Frías': [
    { productId:'jacks-o-lantern', img:'assets/jacks-o-lantern.jpeg', alt:'Jacks O’ Lantern — dirty soda de Clowder con sabor retro. Los que saben, saben.', priceBadge:'$2.75' },
    { hidden:true, img:'banners/bf-banner-02.jpg', alt:'Berry Bloom — limonada con salsa de fresa, refrescante y sin café' },
  ],
  'Bebida del Mes': [
    { img:'assets/pumpkin-spice-latte.jpg', alt:'Pumpkin Spice Latte de Clowder, frío y caliente' },
  ],
  'Combos': [
    { day:1, img:'banners/cmb-banner-01.jpg', alt:'Combo del lunes — café más empanada de queso' },
    { day:2, img:'banners/cmb-banner-02.jpg', alt:'Combo del martes — Bananacake más Catpuccino por $4,60' },
  ],
};
// Categorías ocultas temporalmente: sus productos siguen en MENU (por si se reactivan),
// pero no aparecen como pestaña hasta sacarlas de esta lista.
const HIDDEN_CATS = ['Merch Clowder', 'Congelados y Más', 'Combos', 'Bebida del Mes']; // categorías ocultas temporalmente
// Jornada especial: expira a medianoche en Ecuador sin cambiar el stock.
const DRINKS_ONLY_START = Date.parse('2026-10-30T00:00:00-05:00');
const DRINKS_ONLY_END = Date.parse('2026-10-31T00:00:00-05:00');
const DRINKS_ONLY_CATS = ['Bebidas Calientes', 'Bebidas Frías', 'Matcha', 'Bebida del Mes'];
function isDrinksOnlyDay(now = Date.now()){
  return now >= DRINKS_ONLY_START && now < DRINKS_ONLY_END;
}
const HALLOWEEN_START = Date.parse('2026-10-31T00:00:00-05:00');
const HALLOWEEN_END = Date.parse('2026-11-01T00:00:00-05:00');
function isHalloweenDay(now = Date.now()){
  return now >= HALLOWEEN_START && now < HALLOWEEN_END;
}
function isAllowedToday(item){
  if(isHalloweenDay() && item.id === 'clowder-pizza') return false;
  return !isDrinksOnlyDay() || DRINKS_ONLY_CATS.includes(item.cat);
}
function visibleCats(){
  return [...new Set(MENU.map(item => item.cat))].filter(cat => !HIDDEN_CATS.includes(cat) && (!isDrinksOnlyDay() || DRINKS_ONLY_CATS.includes(cat)));
}
function refreshDrinksOnlyNotice(){
  document.getElementById('drinksOnlyNotice').hidden = !isDrinksOnlyDay();
  document.getElementById('halloweenNotice').hidden = !isHalloweenDay();
  const jacksButton = document.getElementById('halloweenJacksButton');
  if(jacksButton) jacksButton.hidden = HIDDEN_ITEM_IDS.includes('jacks-o-lantern');
}

/* Colores secundarios de marca — uno por categoría de sabor */
const CAT_COLORS = {
  'Bebidas Calientes':  '#faef9a',
  'Bebidas Frías':      '#b6daea',
  'Matcha':             '#d5c8df',
  'Snack Dulce':        '#ffa6d2',
  'Snack Sal':          '#cc835a',
  'Congelados y Más':   '#b6daea',
  'Merch Clowder':      '#d5c8df',
  'Bebida del Mes':     '#ffa6d2',
  'Combos':             '#faef9a',
};
function catColor(c){ return CAT_COLORS[c] || '#d5c8df'; }
let cart = {}; // id -> {qty, note}
let pendingOptions = {}; // product id -> currently selected milk/scoop/syrup options
let mode = '';
let payMethod = '';
const PAYMENT_BANKS = ['Guayaquil','Pichincha','Bolivariano','Pacífico','Produbanco'];
let paymentBank = '';
let orderReceiptKey = '';
let lastAttemptFingerprint = '';
let deliveryLocationUrl = '';
let locationRequestVersion = 0;
const MAX_QTY = 10;
function itemQuantityLimit(item){ return Math.min(MAX_QTY, item?.maxQty ?? MAX_QTY); }
function escapeHtml(value){
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
const businessClock = new Intl.DateTimeFormat('en-US', {
  timeZone:'America/Guayaquil', weekday:'short', hour:'2-digit', minute:'2-digit', hourCycle:'h23'
});
function businessTime(now = new Date()){
  const parts = Object.fromEntries(businessClock.formatToParts(now).map(part => [part.type, part.value]));
  return { day:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(parts.weekday), hour:Number(parts.hour), minute:Number(parts.minute) };
}
// Evento único: 8 de septiembre de 2026, hora de Ecuador.
function birthdayState(now = new Date()){
  const date = new Intl.DateTimeFormat('en-CA', {timeZone:'America/Guayaquil',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
  const active = date === '2026-09-08';
  return {active, closed:active && businessTime(now).hour >= 19};
}
function refreshBirthday(){
  const state = birthdayState();
  document.getElementById('birthdayNotice').hidden = !state.active;
  document.getElementById('birthdayHours').textContent = state.closed
    ? 'Hoy cerramos a las 19h00 para salir a celebrar. Los pedidos ya están cerrados, pero puedes dejar un regalo solidario.'
    : 'Hoy atendemos hasta las 19h00: después saldremos a celebrar y cerraremos los pedidos.';
}
function openBirthdayGift(event){
  event.preventDefault();
  const input = document.getElementById('birthdayAmount');
  if(!birthdayState().active || !input.reportValidity()) return;
  const amount = Number(input.value);
  if(!Number.isFinite(amount) || amount < 1) return;
  const message = `🎂 ¡Feliz cumpleaños, gato mesero! Quiero aportar $${amount.toFixed(2)} como regalo solidario para los michis de la calle. Adjunto mi comprobante de transferencia para que puedan verificarlo.`;
  document.getElementById('birthdayReceipt').dataset.message = message;
  if(MenuContact.value) document.getElementById('birthdayReceipt').href = MenuContact.url(message);
  document.getElementById('birthdayGiftInstructions').hidden = false;
  openPayments();
}
function isWithinAvailability(item, now = Date.now()){
  return (!item.availableFrom || now >= Date.parse(item.availableFrom))
    && (!item.availableUntil || now < Date.parse(item.availableUntil));
}
function cartProductId(lineId){ return String(lineId).split('::')[0]; }
function cartLineId(productId, options = {}){
  const modifiers = [];
  if(options.milk) modifiers.push(`milk=${options.milk}`);
  if(options.scoop) modifiers.push(`scoop=${options.scoop}`);
  if(options.syrup) modifiers.push(`syrup=${options.syrup}`);
  return modifiers.length ? `${productId}::${modifiers.join('&')}` : productId;
}
function productForCartLine(lineId){
  const id = cartProductId(lineId);
  return MENU.find(product => product.id === id);
}
function productOptions(productId){
  const item = MENU.find(product => product.id === productId);
  const lines = Object.entries(cart).filter(([lineId]) => cartProductId(lineId) === productId);
  const saved = pendingOptions[productId] || (lines.length === 1 ? lines[0][1] : {});
  return {
    milk:item?.milk && ['almendra','avena'].includes(saved.milk) ? saved.milk : '',
    scoop:item?.scoop && saved.scoop === 'si' ? 'si' : '',
    syrup:item?.syrupOption?.includes(saved.syrup) ? saved.syrup : ''
  };
}
function sanitizeCart(value){
  const clean = {};
  if(!value || typeof value !== 'object' || Array.isArray(value)) return clean;
  for(const [storedLineId, entry] of Object.entries(value)){
    let productId = cartProductId(storedLineId);
    const legacyStrength = productId === 'long-tail' && ['estandar','suave','muy-suave'].includes(entry?.strength) ? entry.strength : '';
    if(legacyStrength) productId = MENU.find(product => product.group === 'long-tail-intensity' && product.strengthLevel === legacyStrength)?.id || productId;
    const item = MENU.find(product => product.id === productId);
    if(!item || !isAllowedToday(item) || !isWithinAvailability(item) || (item.soldOut && item.id !== 'clowder-pizza') || item.comingSoon || HIDDEN_CATS.includes(item.cat) || HIDDEN_ITEM_IDS.includes(item.id) || !entry || typeof entry !== 'object') continue;
    if(!Number.isInteger(entry.qty) || entry.qty < 1) continue;
    const options = {
      milk:item.milk && ['almendra','avena'].includes(entry.milk) ? entry.milk : '',
      scoop:item.scoop && entry.scoop === 'si' ? 'si' : '',
      syrup:item.syrupOption?.includes(entry.syrup) ? entry.syrup : ''
    };
    const lineId = cartLineId(productId, options);
    clean[lineId] = {
      qty:Math.min(itemQuantityLimit(item), entry.qty), note:typeof entry.note === 'string' ? entry.note.slice(0,500) : '',
      ...options
    };
  }
  return clean;
}
function sanitizePendingOptions(value){
  const clean = {};
  if(!value || typeof value !== 'object' || Array.isArray(value)) return clean;
  for(const [id, options] of Object.entries(value)){
    const item = MENU.find(product => product.id === id);
    if(!item || !options || typeof options !== 'object') continue;
    clean[id] = {
      milk:item.milk && ['almendra','avena'].includes(options.milk) ? options.milk : '',
      scoop:item.scoop && options.scoop === 'si' ? 'si' : '',
      syrup:item.syrupOption?.includes(options.syrup) ? options.syrup : ''
    };
  }
  return clean;
}

// Conserva el pedido si la persona actualiza o cierra accidentalmente la página.
try {
  const draft = JSON.parse(draftStorage.getItem(ORDER_DRAFT_KEY) || 'null');
  if(draft){
    cart = sanitizeCart(draft.cart);
    pendingOptions = sanitizePendingOptions(draft.pendingOptions);
    mode = ['mesa','llevar','delivery'].includes(draft.mode) ? draft.mode : '';
    payMethod = ['efectivo','transferencia'].includes(draft.payMethod) ? draft.payMethod : '';
    paymentBank = PAYMENT_BANKS.includes(draft.paymentBank) ? draft.paymentBank : '';
    lastAttemptFingerprint = typeof draft.attemptFingerprint === 'string' ? draft.attemptFingerprint : '';
    orderReceiptKey = lastAttemptFingerprint && /^[a-f0-9]{64}$/.test(draft.orderReceiptKey || '') ? draft.orderReceiptKey : '';
    deliveryLocationUrl = typeof draft.deliveryLocationUrl === 'string' && /^https:\/\/www\.google\.com\/maps\?q=-?[\d.]+,-?[\d.]+$/.test(draft.deliveryLocationUrl) ? draft.deliveryLocationUrl : '';
  }
} catch(e) {}

function persistOrderDraft(){
  try {
    draftStorage.setItem(ORDER_DRAFT_KEY, JSON.stringify({
      cart, pendingOptions, mode, payMethod, paymentBank, orderReceiptKey, deliveryLocationUrl, orderCode:currentOrderCode, attemptFingerprint:lastAttemptFingerprint,
          customerName: document.getElementById('customerName')?.value || '',
          customerPhone: document.getElementById('staffCustomerPhone')?.value || '',
          cashAmount: document.getElementById('cashAmount')?.value || '',
          deliveryManzana: document.getElementById('deliveryManzana')?.value || '',
      deliveryVilla: document.getElementById('deliveryVilla')?.value || ''
    }));
  } catch(e) {}
}

// El servidor confirma cada voto; los reintentos conservan la misma identidad.
function sweetReturnLabel(id){
  try { return localStorage.getItem('clowder_sweet_requested_'+id) ? '♥ Ya pediste que vuelva' : '♡ Lo extraño, ¡que vuelva!'; }
  catch { return '♡ Lo extraño, ¡que vuelva!'; }
}
const sweetRequestsPending = new Set();
async function requestSweetReturn(id, button){
  const item = MENU.find(item => item.id === id);
  if(!item || item.cat !== 'Snack Dulce' || !item.soldOut || sweetRequestsPending.has(id)) return;
  const status = button.nextElementSibling;
  if(sweetReturnLabel(id).startsWith('♥')){ status.textContent='Tu voto ya está registrado. ¡Gracias por contarnos!'; return; }
  sweetRequestsPending.add(id); button.disabled=true; status.textContent='Guardando tu antojo…';
  try {
    let visitor=localStorage.getItem('clowder_sweet_visitor');
    if(!visitor){ visitor=crypto.randomUUID(); localStorage.setItem('clowder_sweet_visitor',visitor); }
    const contact=await MenuContact.refresh();
    const response=await fetch(contact.ordersApiUrl.replace(/\/$/,'')+'/api/sweet-requests', {
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({productId:id,visitor}),signal:AbortSignal.timeout(10000)
    });
    if(!response.ok) throw new Error('request failed');
    localStorage.setItem('clowder_sweet_requested_'+id,'1');
    button.textContent=sweetReturnLabel(id);
    status.textContent='¡Anotado! Tu antojo nos ayuda a elegir qué vuelve. No es una reserva.';
  } catch { status.textContent='No pudimos guardar tu solicitud. Inténtalo de nuevo.'; }
  finally { sweetRequestsPending.delete(id); button.disabled=false; }
}
function unitPrice(id, options = cart[id]){
  const item = productForCartLine(id);
  let p = item.price;
  if(options?.milk) p += 0.5;
  if(options?.scoop) p += 0.75;
  if(options?.syrup) p += 0.50;
  return Math.round(p * 100) / 100;
}
function lineTotalCents(id){
  return Math.round(unitPrice(id) * 100) * cart[id].qty;
}
function productLabel(item){
  return item.name;
}
function validCash(total){
  const input = document.getElementById('cashAmount');
  return !!input && input.value.trim() !== '' && input.validity.valid && Number.isFinite(Number(input.value)) && Math.round(Number(input.value) * 100) >= Math.round(total * 100);
}
function canAddItem(id){
  const item = MENU.find(product => product.id === id);
  if(!item || !isWithinAvailability(item) || item.soldOut || item.comingSoon || HIDDEN_CATS.includes(item.cat)) return false;
  if(!isItemOrderable(item)){ showUnavailableNotice(id); return false; }
  return true;
}
function changeQty(id, delta, exactLine = false){
  const productId = cartProductId(id);
  if(delta > 0 && !canAddItem(productId)) return;
  const item = MENU.find(product => product.id === productId);
  const options = exactLine || id.includes('::')
    ? {milk:cart[id]?.milk || '', scoop:cart[id]?.scoop || '', syrup:cart[id]?.syrup || ''}
    : productOptions(productId);
  const lineId = exactLine || id.includes('::') ? id : cartLineId(productId, options);
  const current = cart[lineId]?.qty || 0;
  const limit = itemQuantityLimit(item);
  if(delta > 0 && current >= limit){
    if(limit < MAX_QTY) alert(`Solo quedan ${limit} unidades de este producto.`);
    else openBigOrder();
    return;
  }
  const next = Math.min(limit, Math.max(0, current + delta));
  if(next===0){ delete cart[lineId]; }
  else { cart[lineId] = { qty: next, note: cart[lineId]?.note || '', ...options }; }
  actualizarFilasCarta();
  updateBars();
}
function openBigOrder(){ openWindow('bigOrderOverlay'); }
function closeBigOrder(){ closeWindow('bigOrderOverlay'); }

function setMilk(id, value){
  if(!canAddItem(id)){ renderMenu(); return; }
  const item = MENU.find(product => product.id === id);
  if(!item?.milk || !['','almendra','avena'].includes(value)) return;
  setProductOption(id, 'milk', value);
}

// Nombres simples del sirope, para quien no sabe qué es "hazelnut" o "salted caramel"
const SYRUP_LABELS = {
  'vainilla-francesa': 'vainilla francesa',
  'avellana': 'avellana',
  'caramelo-salado': 'caramelo salado',
  'caramelo': 'caramelo',
  'vainilla': 'vainilla',
};
const STRENGTH_LABELS = { 'estandar':'Estándar', 'suave':'Suave', 'muy-suave':'Muy Suave' };
function setProductOption(id, key, value){
  const options = productOptions(id);
  options[key] = value;
  pendingOptions[id] = options;
  actualizarFilasCarta();
  updateBars();
}

function setSyrup(id, value){
  if(!canAddItem(id)){ renderMenu(); return; }
  const item = MENU.find(product => product.id === id);
  if(!item?.syrupOption || (value && !item.syrupOption.includes(value))) return;
  setProductOption(id, 'syrup', value);
}

function setScoop(id, value){
  const item = MENU.find(product => product.id === id);
  if(value && (!ICE_CREAM_AVAILABLE || !item?.scoop)) return;
  if(!canAddItem(id)){ renderMenu(); return; }
  if(!item?.scoop || (value && value !== 'si')) return;
  setProductOption(id, 'scoop', value);
}

function removeExtra(id, type){
  if(!cart[id]) return;
  const productId = cartProductId(id);
  const options = {milk:cart[id].milk || '', scoop:cart[id].scoop || '', syrup:cart[id].syrup || ''};
  if(!Object.hasOwn(options, type)) return;
  options[type] = '';
  const nextLineId = cartLineId(productId, options);
  const entry = {...cart[id], ...options};
  if(nextLineId !== id){
    if(cart[nextLineId]){
      const destination = cart[nextLineId];
      const mergedQty = destination.qty + entry.qty;
      if(mergedQty > itemQuantityLimit(productForCartLine(nextLineId))){
        alert('Al quitar este extra se supera el límite de unidades de la misma opción. Reduce la cantidad antes de continuar. Tu pedido no ha cambiado.');
        return;
      }
      // Distinct instructions cannot safely be assigned to the merged quantity.
      if((destination.note || '') !== (entry.note || '')){
        alert('Estas opciones tienen notas diferentes. Iguala o elimina sus notas antes de combinarlas. Tu pedido no ha cambiado.');
        return;
      }
      destination.qty = mergedQty;
    }
    else cart[nextLineId] = entry;
    delete cart[id];
  } else cart[id] = entry;
  pendingOptions[productId] = options;
  renderMenu();
  updateBars();
}

function cartCount(){ return Object.values(cart).reduce((a,c)=>a+c.qty,0); }
function cartTotal(){
  return Object.entries(cart).reduce((sum,[id,c])=>{
    return sum + lineTotalCents(id);
  },0) / 100;
}
const DRINK_CATS = ['Bebidas Calientes','Bebidas Frías','Matcha'];
const SNACK_CATS = ['Snack Sal','Snack Dulce'];
// Categorías de tienda: no se preparan, no llevan empaque de comida
const STORE_CATS = ['Congelados y Más','Merch Clowder'];
function isStoreCat(c){ return STORE_CATS.includes(c); }

// Wachi y Toci requieren el horario de cocina; el resto conserva su disponibilidad.
const KITCHEN_HOURS_ITEM_IDS = ['wachipapa', 'tocipapa', 'papas-fritas'];
const FULL_MENU_ORDERING_ENABLED = true; // Permite pedidos fuera del horario habitual.
const ALWAYS_OPEN_CATS = ['Bebidas Calientes', 'Congelados y Más', 'Combos'];
const ALWAYS_OPEN_GROUPS = ['empanada']; // se puede pedir a cualquier hora, sin importar su categoría
function isMenuOpenNow(){
  const now = businessTime();
  const day = now.day;
  const mins = now.hour*60 + now.minute;
  if(day === 0) return mins >= (18*60+30) && mins <= (22*60+30);
  return mins >= (19*60) && mins <= (23*60);
}
function isDeliveryAvailableNow(){
  return true; // Delivery habilitado permanentemente, sin restricciones de horario.
}
function validAddressField(el){
  return !!el && el.value.trim() !== '' && el.validity.valid && Number.isInteger(Number(el.value)) && Number(el.value) >= 0;
}
function deliveryAddressOk(){
  return ['deliveryManzana','deliveryVilla'].every(id => validAddressField(document.getElementById(id)));
}
function shareLocation(){
  const status = document.getElementById('locationStatus');
  if(!navigator.geolocation){
    if(status) status.textContent = 'Este navegador no permite compartir ubicación.';
    return;
  }
  const requestVersion = ++locationRequestVersion;
  if(status) status.textContent = 'Buscando tu ubicación…';
  navigator.geolocation.getCurrentPosition(pos => {
    if(requestVersion !== locationRequestVersion) return;
    const { latitude, longitude } = pos.coords;
    deliveryLocationUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;
    if(status) status.textContent = 'Ubicación lista. También puedes completar Manzana y Villa.';
    persistOrderDraft();
  }, () => {
    if(requestVersion !== locationRequestVersion) return;
    if(status) status.textContent = 'No pudimos obtenerla. Revisa el permiso o usa Manzana y Villa.';
  }, { enableHighAccuracy:true, timeout:10000, maximumAge:60000 });
}
function isItemOrderable(item){
  if(birthdayState().closed) return false;
  if(!isAllowedToday(item) || !isWithinAvailability(item) || item.soldOut || item.comingSoon || HIDDEN_CATS.includes(item.cat) || HIDDEN_ITEM_IDS.includes(item.id)) return false;
  if(item.days && !item.days.includes(businessTime().day)) return false;
  if(KITCHEN_HOURS_ITEM_IDS.includes(item.id)) return isMenuOpenNow();
  if(FULL_MENU_ORDERING_ENABLED) return true;
  if(ALWAYS_OPEN_CATS.includes(item.cat)) return true;
  if(ALWAYS_OPEN_GROUPS.includes(item.group || item.__group)) return true;
  return isMenuOpenNow();
}

const PREP_TIME = {
  'Bebida del Mes': [5, 10],
  'Bebidas Calientes': [5, 10],
  'Bebidas Frías': [5, 10],
  'Matcha': [5, 10],
  'Snack Dulce': [5, 10],
  'Snack Sal': [15, 25],
  'Combos': [8, 15],
};

function estimatedPrepTime(){
  const work = new Map();
  Object.entries(cart).forEach(([id, entry])=>{
    const item = productForCartLine(id);
    const range = item && (item.id === 'empanada-pollo' ? [10, 15] : PREP_TIME[item.cat]);
    if(!range) return;
    const current = work.get(item.cat) || {range, qty:0, empanadaQty:0};
    current.range = [Math.max(current.range[0], range[0]), Math.max(current.range[1], range[1])];
    if(item.group === 'empanada') current.empanadaQty += entry.qty;
    else current.qty += entry.qty;
    work.set(item.cat, current);
  });
  if(!work.size) return null;

  // Una sola persona prepara el pedido: las categorías distintas suman trabajo;
  // Hasta 4 empanadas comparten el tiempo base; desde la quinta se suman 5 minutos.
  // Los demás productos conservan su margen por unidades adicionales.
  const parts = [...work.values()].sort((a,b)=>b.range[1]-a.range[1]);
  let min = parts[0].range[0];
  let max = parts[0].range[1];
  parts.slice(1).forEach(({range})=>{
    min += range[0];
    max += range[1];
  });
  const extraUnits = [...work.values()].reduce((sum, part)=>sum + Math.max(0, part.qty - (part.empanadaQty ? 0 : 1)), 0);
  min += Math.min(10, extraUnits * 2);
  max += Math.min(15, extraUnits * 3);
  const empanadaQty = [...work.values()].reduce((sum, part)=>sum + part.empanadaQty, 0);
  if(empanadaQty >= 5){ min += 5; max += 5; }
  return [min, max];
}

function packagingReasons(){
  if(!['llevar','delivery'].includes(mode)) return [];
  const reasons = [];
  const sauceQty = Object.entries(cart).reduce((sum,[id,c])=>{
    const item = productForCartLine(id);
    const hasSauceCup = item && (item.group === 'empanada' || /papas?/i.test(`${item.id} ${item.name}`));
    return sum + (hasSauceCup ? c.qty : 0);
  },0);
  if(sauceQty) reasons.push({label:`envases para salsas (${sauceQty})`, fee:Math.round(sauceQty * 10) / 100});
  const drinkQty = Object.entries(cart).reduce((sum,[id,c])=>{
    const item = productForCartLine(id);
    return sum + (item && DRINK_CATS.includes(item.cat) ? c.qty : 0);
  },0);
  const carrierQty = Math.ceil(drinkQty / 2);
  if(carrierQty) reasons.push({label:`portavasos (${carrierQty}, hasta 2 bebidas c/u)`, fee:Math.round(carrierQty * 25) / 100});
  if(cartCount()) reasons.push({label:'bolsa grande', fee:0.15});
  return reasons;
}
function packagingFee(){ return packagingReasons().reduce((s,r)=>s+r.fee,0); }
function grandTotal(){ return Math.round((cartTotal() + packagingFee()) * 100) / 100; }

let checkoutAttempted = false;
let checkoutReady = false;
function updateBars(){
  if(mode === 'delivery' && !isDeliveryAvailableNow()) mode = '';
  [['btnMesa',mode === 'mesa'],['btnLlevar',mode === 'llevar'],['btnDelivery',mode === 'delivery'],
   ['btnEfectivo',payMethod === 'efectivo'],['btnTransfer',payMethod === 'transferencia']].forEach(([id,active]) => {
    const button = document.getElementById(id);
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  persistOrderDraft();
  const count = cartCount();
  document.getElementById('overlay').classList.toggle('pedido-vacio', count === 0);
  const total = grandTotal();
  document.getElementById('cartCount').textContent = count;
  document.getElementById('cartTotal').textContent = '$'+total.toFixed(2);
  document.getElementById('drawerTotal').textContent = '$'+total.toFixed(2);
  const cartbarEl = document.getElementById('cartbar');
  cartbarEl.classList.toggle('show', count>0);
  cartbarEl.tabIndex = count > 0 ? 0 : -1;
  cartbarEl.setAttribute('aria-hidden', String(count === 0));
  // Si el carrito es solo de Congelados/Merch (retiro o envío coordinado), "para servir/llevar"
  // no tiene sentido: se esconde el selector y no se exige para poder enviar el pedido.
  const cartIds = Object.keys(cart);
  const storeOnly = cartIds.length > 0 && cartIds.every(id => {
    const item = productForCartLine(id);
    return item && STORE_CATS.includes(item.cat);
  });
  document.getElementById('modeFieldWrap').style.display = storeOnly ? 'none' : '';
  const deliveryBtn = document.getElementById('btnDelivery');
  const deliveryHint = document.getElementById('deliveryHint');
  const deliveryFields = document.getElementById('deliveryFields');
  // Si quedó guardado un delivery de una sesión anterior y ya pasó el horario,
  // vuelve al estado neutro sin borrar el resto del pedido.
  if(mode === 'delivery' && !isDeliveryAvailableNow()) mode = '';
  const deliveryActive = mode === 'delivery';
  if(deliveryBtn){
    const unavailable = !isDeliveryAvailableNow();
    deliveryBtn.disabled = false;
    deliveryBtn.classList.toggle('unavailable', unavailable);
    deliveryBtn.setAttribute('aria-disabled', unavailable ? 'true' : 'false');
    deliveryBtn.title = unavailable ? 'Delivery no disponible.' : 'Delivery habilitado todos los días, sin restricción de horario.';
  }
  if(deliveryHint) deliveryHint.classList.toggle('open', deliveryActive);
  if(deliveryFields) deliveryFields.classList.toggle('open', deliveryActive);
  const manzanaEl = document.getElementById('deliveryManzana');
  const villaEl = document.getElementById('deliveryVilla');
  const deliveryValidation = document.getElementById('deliveryValidation');
  const manzanaOk = validAddressField(manzanaEl);
  const villaOk = validAddressField(villaEl);
  if(manzanaEl) manzanaEl.classList.toggle('field-missing', checkoutAttempted && deliveryActive && !manzanaOk);
  if(villaEl) villaEl.classList.toggle('field-missing', checkoutAttempted && deliveryActive && !villaOk);
  if(manzanaEl) manzanaEl.setAttribute('aria-invalid', checkoutAttempted && deliveryActive && !manzanaOk ? 'true' : 'false');
  if(villaEl) villaEl.setAttribute('aria-invalid', checkoutAttempted && deliveryActive && !villaOk ? 'true' : 'false');
  if(deliveryValidation) deliveryValidation.classList.toggle('open', checkoutAttempted && deliveryActive && (!manzanaOk || !villaOk));

  const cashAmountEl = document.getElementById('cashAmount');
  const cashActive = payMethod === 'efectivo';
  document.getElementById('bankField').hidden = payMethod !== 'transferencia';
  const cashOk = !cashActive || validCash(total);
  const cashChange = document.getElementById('cashChange');
  if(cashChange) cashChange.classList.toggle('open', cashActive);
  if(cashAmountEl) cashAmountEl.classList.toggle('field-missing', checkoutAttempted && cashActive && !cashOk);
  const cashChangeText = document.getElementById('cashChangeText');
  if(cashChangeText){
    const amount = Number(cashAmountEl?.value || 0);
    cashChangeText.textContent = cashActive && amount >= total
      ? `Cambio: $${(amount - total).toFixed(2)}`
      : (cashActive && amount > 0 ? `Debe cubrir $${total.toFixed(2)}` : '');
  }

  const nameOk = (document.getElementById('customerName')?.value || '').trim().length > 0;
  const nameField = document.getElementById('customerName');
  if(nameField) nameField.classList.toggle('field-missing', checkoutAttempted && !nameOk && count > 0);
  const modeOk = storeOnly || mode !== '';
  const addressOk = mode !== 'delivery' || deliveryAddressOk();
  const deliveryOk = mode !== 'delivery' || isDeliveryAvailableNow();
  const listo = count > 0 && nameOk && modeOk && addressOk && deliveryOk && payMethod !== '' && cashOk;
  ['btnMesa','btnLlevar'].forEach(id => {
    const el = document.getElementById(id);
    if(el) el.classList.toggle('option-missing', checkoutAttempted && count > 0 && !storeOnly && !modeOk);
  });
  ['btnEfectivo','btnTransfer'].forEach(id => {
    const el = document.getElementById(id);
    if(el) el.classList.toggle('option-missing', checkoutAttempted && count > 0 && payMethod === '');
  });
  checkoutReady = listo;
  const continueButton = document.getElementById('sendBtn');
  continueButton.disabled = count === 0 || birthdayState().closed || sendingOrder;
  if(!sendingOrder) continueButton.textContent = `${STAFF_MODE ? 'Guardar pedido' : 'Continuar en WhatsApp'} · $${total.toFixed(2)}`;
  const hint = document.getElementById('sendHint');
  if(hint){
    const faltan = [];
    if(count === 0) faltan.push('tu pedido');
    if(!nameOk) faltan.push('tu nombre');
    if(!modeOk) faltan.push('cómo recibes tu pedido');
    if(mode === 'delivery' && !deliveryOk) faltan.push('delivery disponible');
    if(mode === 'delivery' && deliveryOk && !addressOk) faltan.push('manzana y villa');
    if(payMethod === '') faltan.push('cómo pagas');
    if(cashActive && !cashOk) faltan.push('con cuánto pagas');
    if(count === 0){
      hint.textContent = 'Agrega un producto para continuar.';
    } else if(faltan.length){
      const lista = faltan.length === 1
        ? faltan[0]
        : faltan.slice(0,-1).join(', ') + ' y ' + faltan[faltan.length-1];
      hint.textContent = 'Para continuar, completa ' + lista + '.';
      hint.style.display = 'block';
    } else {
      hint.textContent = STAFF_MODE ? 'El pedido está listo para guardar.' : 'Tu pedido irá listo; solo tendrás que enviar el mensaje.';
      hint.style.display = 'block';
    }
  }

  const reasons = packagingReasons();
  const pkgLine = document.getElementById('packagingLine');
  if(reasons.length===0){
    pkgLine.style.display = 'none';
  } else {
    pkgLine.style.display = 'block';
    pkgLine.textContent = reasons.map(r => `+ $${r.fee.toFixed(2)} ${r.label}`).join(' · ');
  }

  const prepTime = estimatedPrepTime();
  const prepLine = document.getElementById('prepTimeLine');
  if(!prepTime){
    prepLine.style.display = 'none';
  } else {
    prepLine.style.display = 'flex';
    const deliveryExtra = mode === 'delivery' ? ` + <strong>5 min entrega</strong>` : '';
    prepLine.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 16 14"/></svg><span><strong>${prepTime[0]}–${prepTime[1]} min</strong> preparación${deliveryExtra}</span>`;
  }

  renderCartList();
}

function renderCartList(){
  const el = document.getElementById('cartList');
  const entries = Object.entries(cart);
  if(entries.length===0){
    if(el.firstElementChild?.classList.contains('empty-cart')) return;
    const devolverFoco = el.contains(document.activeElement);
    el.innerHTML = `<div class="empty-cart">
      Todavía no agregas nada
    </div>`;
    if(devolverFoco) document.querySelector('#overlay .drawer-head button').focus({preventScroll:true});
    return;
  }
  const firma = JSON.stringify(entries);
  if(el.dataset.firma === firma && el.firstElementChild?.classList.contains('cart-row')) return;
  const control = el.contains(document.activeElement) ? document.activeElement : null;
  const filaAnterior = control?.closest('.cart-row')?.dataset.line;
  const accion = control?.getAttribute('aria-label') || control?.textContent;
  el.dataset.firma = firma;
  el.innerHTML = entries.map(([id,c])=>{
    const item = productForCartLine(id);
    const baseTotal = Math.round(item.price * 100) * c.qty / 100;
    const extrasTotal = (unitPrice(id) - item.price) * c.qty;
    const modifierChips = [];
    if(item.milk) modifierChips.push(c.milk
      ? `<span class="modifier-chip milk-chip milk-chip-${c.milk}"><span>Leche vegetal (${c.milk === 'almendra' ? 'almendra' : 'avena'}) <strong>+$0.50</strong></span><button aria-label="Quitar leche vegetal" onclick="removeExtra('${id}','milk')">×</button></span>`
      : `<span class="modifier-chip milk-chip milk-chip-deslactosada">Leche deslactosada</span>`);
    if(c.scoop) modifierChips.push(`<span class="modifier-chip"><span>Bola de helado <strong>+$0.75</strong></span><button aria-label="Quitar bola de helado" onclick="removeExtra('${id}','scoop')">×</button></span>`);
    if(c.syrup) modifierChips.push(`<span class="modifier-chip"><span>Toque de ${SYRUP_LABELS[c.syrup]} <strong>+$0.50</strong></span><button aria-label="Quitar toque de sabor" onclick="removeExtra('${id}','syrup')">×</button></span>`);
    if(item.strengthLevel) modifierChips.push(`<span class="modifier-chip">${STRENGTH_LABELS[item.strengthLevel]}</span>`);
    const priceHtml = extrasTotal > 0.001
      ? `<div class="price-breakdown"><div><span>Precio base</span><b>$${baseTotal.toFixed(2)}</b></div><div><span>Extras</span><b>+$${extrasTotal.toFixed(2)}</b></div></div><strong class="price-total">Total $${(baseTotal + extrasTotal).toFixed(2)}</strong>`
      : `$${baseTotal.toFixed(2)}`;
    return `
    <div class="cart-row" data-line="${escapeHtml(id)}" style="--c:${catColor(item.cat)}">
      ${imagenCarta(item,c,'') || '<span></span>'}
      <div class="info">
        <div class="n">${c.qty}x ${escapeHtml(productLabel(item))}</div>
        ${c.qty === 1 ? '' : '<small>' + dineroCarta(unitPrice(id)) + ' por unidad</small>'}
      </div>
      <div class="price">${priceHtml}</div>
      ${modifierChips.length ? `<div class="cart-modifiers">${modifierChips.join('')}</div>` : ''}
      ${c.note ? `<div class="note">nota: ${escapeHtml(c.note)}</div>` : ''}
      <div class="cart-line-actions"><div class="cart-line-quantity" role="group" aria-label="Cantidad de ${escapeHtml(productLabel(item))}"><button type="button" aria-label="Restar una unidad" onclick="changeQty('${id}', -1, true)">−</button><span aria-live="polite">${c.qty}</span><button type="button" aria-label="Agregar una unidad con las mismas modificaciones" onclick="changeQty('${id}', 1, true)">+</button></div>
        <button type="button" class="rm" aria-label="Quitar ${escapeHtml(productLabel(item))} del pedido" title="Quitar producto" onclick="changeQty('${id}', -${c.qty}, true)"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/></svg></button></div>
        <button type="button" class="cart-other-version" onclick="cambiarDesdePedido('${item.id}')">Añadir con otra modificación</button>
    </div>`;
  }).join('');
  if(control){
    const continua = [...el.children].find(fila => fila.dataset.line === filaAnterior);
    const equivalente = continua && [...continua.querySelectorAll('button')].find(btn =>
      (btn.getAttribute('aria-label') || btn.textContent) === accion);
    (equivalente || el.querySelector('button'))?.focus({preventScroll:true});
  }
}

// Foto ampliada: el diálogo conserva el foco y permite cerrar con Escape.
const productPhotoDialog = document.createElement('dialog');
productPhotoDialog.className = 'product-photo-dialog';
productPhotoDialog.id = 'productPhotoDialog';
productPhotoDialog.setAttribute('aria-label', 'Imagen ampliada');
productPhotoDialog.innerHTML = '<button type="button" class="product-photo-close" aria-label="Cerrar foto">×</button><div class="product-photo-viewport" tabindex="0" role="region" aria-label="Imagen: pellizca o haz doble clic para ampliar; usa + y - con teclado"><img alt="" draggable="false"></div><p></p>';
document.body.append(productPhotoDialog);
productPhotoDialog.querySelector('.product-photo-close').addEventListener('click', () => closeWindow('productPhotoDialog'));
const photoViewport = productPhotoDialog.querySelector('.product-photo-viewport');
const photoPointers = new Map();
let photoScale = 1;
let photoPinchDistance = 0;
let photoLastTap = 0;
function setPhotoScale(value){
  photoScale = Math.max(1, Math.min(4, value));
  productPhotoDialog.classList.toggle('is-zoomed', photoScale > 1);
  productPhotoDialog.style.setProperty('--photo-scale', photoScale);
}
function photoPointerDistance(){
  const [a,b] = [...photoPointers.values()];
  return a && b ? Math.hypot(a.x-b.x, a.y-b.y) : 0;
}
photoViewport.addEventListener('dblclick', event => {
  if(event.pointerType === 'touch') return;
  event.preventDefault();
  setPhotoScale(photoScale > 1 ? 1 : 2);
});
photoViewport.addEventListener('keydown', event => {
  if(!['+', '=', '-', '0'].includes(event.key)) return;
  event.preventDefault();
  setPhotoScale(event.key === '0' ? 1 : photoScale + (event.key === '-' ? -.5 : .5));
});
photoViewport.addEventListener('pointerdown', event => {
  if(event.button !== 0) return;
  photoPointers.set(event.pointerId, {x:event.clientX, y:event.clientY, startX:event.clientX, startY:event.clientY, moved:false});
  photoViewport.setPointerCapture(event.pointerId);
  if(photoPointers.size > 1){
    photoPointers.forEach(point => { point.moved = true; });
    photoPinchDistance = photoPointerDistance();
  }
});
photoViewport.addEventListener('pointermove', event => {
  const previous = photoPointers.get(event.pointerId);
  if(!previous) return;
  const dx = event.clientX-previous.x, dy = event.clientY-previous.y;
  previous.moved ||= Math.hypot(event.clientX-previous.startX, event.clientY-previous.startY) > 5;
  previous.x = event.clientX; previous.y = event.clientY;
  if(photoPointers.size === 2){
    const distance = photoPointerDistance();
    if(photoPinchDistance > 0) setPhotoScale(photoScale * distance / photoPinchDistance);
    photoPinchDistance = distance;
  }else if(photoScale > 1){
    photoViewport.scrollLeft -= dx;
    photoViewport.scrollTop -= dy;
  }
});
function finishPhotoPointer(event){
  const point = photoPointers.get(event.pointerId);
  if(!point) return;
  if(event.type === 'pointerup' && event.pointerType === 'touch' && !point.moved){
    const now = Date.now();
    if(photoLastTap && now-photoLastTap < 300){ setPhotoScale(photoScale > 1 ? 1 : 2); photoLastTap = 0; }
    else photoLastTap = now;
  }
  photoPointers.delete(event.pointerId);
  photoPinchDistance = 0;
}
['pointerup','pointercancel','lostpointercapture'].forEach(type => photoViewport.addEventListener(type, finishPhotoPointer));
productPhotoDialog.addEventListener('close', () => {
  photoPointers.clear(); photoPinchDistance = 0; photoLastTap = 0;
});
function openMenuPhoto(thumb){
  if(productPhotoDialog.open || !thumb?.getAttribute('src')) return;
  const photo = productPhotoDialog.querySelector('img');
  photo.src = thumb.currentSrc || thumb.src;
  photo.alt = thumb.alt || 'Imagen de Clowder';
  productPhotoDialog.querySelector('p').textContent = photo.alt;
  setPhotoScale(1);
  openWindow('productPhotoDialog');
  photoViewport.scrollTop = photoViewport.scrollLeft = 0;
}
document.getElementById('cartbar').addEventListener('click', openCart);
function openCart(){ openWindow('overlay'); }
function closeCart(){ closeWindow('overlay'); }
const enlaceCuentas = document.querySelector('#bankField a');
if(STAFF_MODE) enlaceCuentas.setAttribute('href', './pagos/?staff=1');
enlaceCuentas.addEventListener('click', event => {
  if(event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  persistOrderDraft();
  history.replaceState({...history.state, cartaDesdePagos:document.getElementById('overlay').scrollTop}, '');
});

const BANKS = [
  { name: "Banco Pichincha",    number: "2202483405",  color: "#FAEF9A" },
  { name: "Banco Guayaquil",    number: "0017821771",  color: "#CC835A" },
  { name: "Produbanco",         number: "20000238765", color: "#3F854A" },
  { name: "Bolivariano",        number: "0841307487",  color: "#D5C8DF" },
  { name: "Banco del Pacífico", number: "1053591925",  color: "#B6DAEA" },
];
let currentAccountNumber = '';

function renderBanks(){
  const el = document.getElementById('banksList');
  el.innerHTML = BANKS.map((b,i) => `
    <button type="button" class="bank-row" onclick="selectBank(${i})" id="bankRow-${i}">
      <span class="bank-dot" style="background:${b.color}"></span>
      <span>${b.name}</span>
    </button>`).join('');
}
function selectBank(i){
  const bank = BANKS[i];
  document.querySelectorAll('.bank-row').forEach(el => el.classList.remove('active'));
  document.getElementById('bankRow-'+i).classList.add('active');
  document.getElementById('bankAccountNumber').textContent = bank.number;
  currentAccountNumber = bank.number;
  document.getElementById('bankDetails').classList.add('open');
  const btn = document.getElementById('copyAccountBtn');
  btn.textContent = 'Copiar número';
}
function copyAccountNumber(){
  if(!currentAccountNumber) return;
  const btn = document.getElementById('copyAccountBtn');
  const done = () => { btn.textContent = '¡Copiado!'; setTimeout(()=>{ btn.textContent = 'Copiar número'; }, 1800); };
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(currentAccountNumber).then(done).catch(() => { btn.textContent = 'No se pudo copiar. Selecciona el número.'; });
  } else {
    const ta = document.createElement('textarea');
    ta.value = currentAccountNumber;
    document.getElementById('paymentsOverlay').appendChild(ta);
    ta.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch(e) {}
    ta.remove();
    if(copied) done();
    else btn.textContent = 'No se pudo copiar. Selecciona el número.';
  }
}
function openPayments(){
  renderBanks();
  document.getElementById('bankDetails').classList.remove('open');
  openWindow('paymentsOverlay');
}
function closePayments(){ closeWindow('paymentsOverlay'); }

function openGuide(){ openWindow('guideOverlay'); }
function closeGuide(){
  closeWindow('guideOverlay');
}

const DEFAULT_HOURS_TITLE = 'Horarios de atención';
const DEFAULT_HOURS_NOTICE = 'Ahora estamos fuera del horario del menú completo. Puedes revisar los horarios y volver a pedir cuando esté disponible.';
function openHours(title = DEFAULT_HOURS_TITLE, notice = DEFAULT_HOURS_NOTICE){
  document.getElementById('hoursTitle').textContent = title;
  document.getElementById('hoursNotice').textContent = notice;
  openWindow('hoursOverlay');
}
function showClosedNotice(){ openHours(); }
function itemDayNotice(item){
  const dayNames = ['domingos', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados'];
  return 'Disponible solo los ' + item.days.map(day => dayNames[day]).join(' y ') + '.';
}
function showUnavailableNotice(id){
  if(birthdayState().closed){ openHours('🎂 Cerrado por cumpleaños', 'Hoy cerramos a las 19h00 para celebrar al gato mesero. Puedes dejar un regalo desde $1 para los michis de la calle en el aviso de cumpleaños.'); return; }
  const item = MENU.find(product => product.id === id);
  if(item && isDrinksOnlyDay() && !isAllowedToday(item)){
    openHours('Hoy solo bebidas', 'Estamos preparando Clowder para Halloween 🎃. Por hoy, elige entre nuestras bebidas.');
    return;
  }
  if(item && !isAllowedToday(item)){
    openHours('Pizza de Halloween', 'Hoy tenemos Mini Clowder Pizza por $3, con los mismos ingredientes y sin huevo.');
    return;
  }
  if(item && !isWithinAvailability(item)){
    openHours('Promoción por tiempo limitado', item.promoNote || 'Este producto ya no está disponible.');
    return;
  }
  if(item?.days && !item.days.includes(businessTime().day)){
    openHours('Combo del día', itemDayNotice(item));
    return;
  }
  if(item && KITCHEN_HOURS_ITEM_IDS.includes(item.id)){
    openHours('Horario de papas', 'Papas fritas, Wachipapas y Tocipapas: lunes a sábado de 19:00 a 23:00; domingos de 18:30 a 22:30.');
    return;
  }
  showClosedNotice();
}
function closeHours(){ closeWindow('hoursOverlay'); }


function setPay(p){
  payMethod = p;
  document.getElementById('btnEfectivo').classList.toggle('active', p==='efectivo');
  document.getElementById('btnTransfer').classList.toggle('active', p==='transferencia');
  updateBars();
}

function setExactCash(){
  const input = document.getElementById('cashAmount');
  if(!input) return;
  input.value = grandTotal().toFixed(2);
  updateBars();
}

function setMode(m){
  if(m === 'delivery' && !isDeliveryAvailableNow()){
    alert('Delivery no disponible. Puedes pedir para llevar o para servir.');
    return;
  }
  mode = m;
  document.getElementById('btnMesa').classList.toggle('active', m==='mesa');
  document.getElementById('btnLlevar').classList.toggle('active', m==='llevar');
  document.getElementById('btnDelivery').classList.toggle('active', m==='delivery');
  updateBars();
}

let sendingOrder = false;
let currentOrderCode = '';
try {
  currentOrderCode = JSON.parse(draftStorage.getItem(ORDER_DRAFT_KEY) || 'null')?.orderCode || '';
  if(!lastAttemptFingerprint || !/^CL-[A-Z0-9-]{10,60}$/.test(currentOrderCode)) currentOrderCode = '';
} catch(e) {}

// La parte aleatoria evita colisiones entre dispositivos en el mismo minuto.
function createOrderCode(now){
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone:'America/Guayaquil',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'
  }).formatToParts(now).map(part => [part.type, part.value]));
  const random = Array.from(crypto.getRandomValues(new Uint8Array(4)), byte => byte.toString(16).padStart(2,'0')).join('').toUpperCase();
  return `CL-${parts.year}${parts.month}${parts.day}-${parts.hour}${parts.minute}-${random}`;
}

async function registerSharedOrder(apiUrl, order){
  // No continuar a WhatsApp si falta el registro compartido.
  if(!apiUrl) throw new Error('No se encontró el servicio de pedidos.');
  const url = new URL(apiUrl);
  if(url.protocol !== 'https:' && !(['localhost','127.0.0.1'].includes(url.hostname) && url.protocol === 'http:')) throw new Error('La dirección del registro de pedidos no es válida.');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(url.href.replace(/\/$/, '') + '/api/orders', {
      method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(order), signal:controller.signal, keepalive:true
    });
    const result = await response.json();
    if(!response.ok) throw new Error(result.error || 'No pudimos registrar el pedido.');
  } finally { clearTimeout(timeout); }
}

async function sendOrder(){
  if(sendingOrder) return;

  if(birthdayState().closed){ showUnavailableNotice(); return; }
  const unavailable = Object.keys(cart).some(id => {
    const item = productForCartLine(id);
    return !item || !isItemOrderable(item);
  });
  if(unavailable){
    alert('Hay productos que ya no están disponibles en este horario. Retíralos del pedido para continuar.');
    renderMenu();
    return;
  }
  checkoutAttempted = true;
  updateBars();
  if(!checkoutReady || document.getElementById('sendBtn').disabled){
    const missing = document.querySelector('#overlay .field-missing, #overlay .option-missing');
    missing?.focus();
    missing?.scrollIntoView({block:'center', behavior:cartaQuieta() ? 'auto' : 'smooth'});
    return;
  }
  const name = document.getElementById('customerName').value.trim() || 'Sin nombre';
  const entries = Object.entries(cart);
  if(entries.length===0) return;
  if(mode === 'delivery'){
    if(!isDeliveryAvailableNow()){
      alert('Delivery no disponible.');
      return;
    }
    if(!deliveryAddressOk()){
      alert('Para delivery necesitamos tu Manzana y Villa dentro de Canaria.');
      return;
    }
  }
  const cashAmount = Number(document.getElementById('cashAmount')?.value || 0);
  if(payMethod === 'efectivo' && !validCash(grandTotal())){
    alert(`Escribe un monto igual o mayor al total ($${grandTotal().toFixed(2)}).`);
    document.getElementById('cashAmount')?.focus();
    return;
  }

  let customerPhone='';
  if(STAFF_MODE){try{customerPhone=ClowderTicket.phone(document.getElementById('staffCustomerPhone').value);}catch(error){const input=document.getElementById('staffCustomerPhone');input.setCustomValidity(error.message);input.reportValidity();return;}}
  const now = new Date();
  if(!currentOrderCode){
    currentOrderCode = createOrderCode(now);
    persistOrderDraft();
  }
  if(!orderReceiptKey){
    orderReceiptKey = Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2,'0')).join('');
    persistOrderDraft();
  }
  let orderCode = currentOrderCode;
  const totalItems = entries.reduce((s,[,c])=>s+c.qty,0);

  let msg = `\u{1F9FE} *Pedido Clowder* #${orderCode}\n`;
  msg += `👤 ${name}\n`;
  // Si el pedido es solo de Congelados/Merch, "para servir/llevar" no aplica: se reemplaza
  // por la línea de retiro/envío coordinado (misma lógica que en updateBars()).
  const storeOnlyOrder = entries.every(([id]) => {
    const item = productForCartLine(id);
    return item && STORE_CATS.includes(item.cat);
  });
  if(storeOnlyOrder){
    msg += `📦 *Retiro o envío a coordinar*\n`;
  } else if(mode === 'delivery') {
    const manzana = document.getElementById('deliveryManzana').value.trim();
    const villa = document.getElementById('deliveryVilla').value.trim();
    msg += `🚲 *Delivery gratis* · Canaria\n`;
    msg += `📍 Manzana ${manzana} · Villa ${villa}\n`;
    if(deliveryLocationUrl) msg += `🗺️ Ubicación: ${deliveryLocationUrl}\n`;
  } else {
    msg += mode==='mesa' ? `🍽️ *Para servir*` : `🥡 *Para llevar*`;
    msg += `\n`;
  }
  if(payMethod) msg += (payMethod === 'efectivo'
    ? `💵 *Efectivo: paga con $${cashAmount.toFixed(2)}*\n`
    : `🏦 *Pago: transferencia*\n`);
  msg += `\n*PRODUCTOS*\n`;
  entries.forEach(([id,c])=>{
    const item = productForCartLine(id);
    msg += `• ${c.qty}x *${productLabel(item)}* — $${(lineTotalCents(id)/100).toFixed(2)}\n`;
    if(item.milk) msg += `  + Leche ${c.milk ? `vegetal de ${c.milk}` : 'deslactosada'}\n`;
    if(c.scoop) msg += `  + Helado de vainilla\n`;
    if(c.syrup) msg += `  + Toque de ${SYRUP_LABELS[c.syrup]}\n`;
    if(item.strengthLevel) msg += `  + Intensidad: ${STRENGTH_LABELS[item.strengthLevel]}\n`;
    if(c.note) msg += `  + Nota: ${c.note}\n`;
  });
  const fees = packagingReasons();
  fees.forEach(r => { msg += `+ ${r.label}: $${r.fee.toFixed(2)}\n`; });
  msg += `\n🛒 *${totalItems} producto${totalItems===1?'':'s'} · TOTAL: $${grandTotal().toFixed(2)}*\n`;
  const prepTimeMsg = estimatedPrepTime();
  if(prepTimeMsg) msg += mode === 'delivery'
    ? `⏱ Preparación ${prepTimeMsg[0]}–${prepTimeMsg[1]} min + entrega 5 min\n`
    : `⏱ Listo en ${prepTimeMsg[0]}–${prepTimeMsg[1]} min\n`;
  // Los productos de Congelados y Más no se preparan al momento: son bajo stock/pedido,
  // así que en vez de un tiempo estimado avisamos que coordinamos la entrega aparte.
  const hasFrozenOrder = Object.keys(cart).some(id => {
    const item = productForCartLine(id);
    return item && item.cat === 'Congelados y Más';
  });
  if(hasFrozenOrder) msg += `📦 Producto bajo stock: coordinamos contigo la entrega o retiro.\n`;
  msg += `\n☕ *¡Gracias! Te esperamos en Clowder.*\n`;
  // Un reintento idéntico conserva su código; cualquier cambio crea otro.
  const fingerprint = JSON.stringify({name, customerPhone, method:payMethod, total:grandTotal(), details:msg.replace(orderCode, '<codigo>')});
  if(lastAttemptFingerprint && lastAttemptFingerprint !== fingerprint){
    const previousCode = orderCode;
    currentOrderCode = orderCode = createOrderCode(now);
    orderReceiptKey = Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2,'0')).join('');
    msg = msg.replace(previousCode, orderCode);
  }
  lastAttemptFingerprint = fingerprint;
  persistOrderDraft();
  const transfer = payMethod === 'transferencia';
  const sharedOrder = {code:orderCode, receiptKey:orderReceiptKey, name, method:payMethod, bank:'', totalCents:Math.round(grandTotal()*100), details:msg};
  if(STAFF_MODE){ await saveStaffOrder({...sharedOrder,customerPhone}); return; }
  // Build the complete order before the asynchronous contact check.
  const target = MenuContact.reserveWindow();
  sendingOrder = true;
  document.getElementById('contactError').hidden = true;
  document.getElementById('sendBtn').textContent = 'Conectando con WhatsApp…';
  updateBars();
  try {
    const contact = await MenuContact.refresh();
    // WhatsApp solo recibe pedidos cuyo registro fue confirmado.
    await registerSharedOrder(contact.ordersApiUrl, sharedOrder);
    refreshPizzaAvailability();
    if(transfer) msg += `🏦 Cuentas: ${contact.paymentsUrl}\n`;
    msg += `📸 Instagram: ${contact.instagramUrl}\n`;
    msg += `💬 Comunidad: ${contact.communityUrl}`;
    const destination = MenuContact.url(msg);
    rememberOrder(sharedOrder, msg);
    completeOrder();
    renderOrderHistory();
    renderWhatsAppRecovery();
    try {
      MenuContact.navigate(target, destination);
    } catch (_) {
      try { if(target) target.close(); } catch (_) {}
    }
  const confirmation = document.getElementById('orderComplete');
  confirmation.classList.add('open');
  setTimeout(() => confirmation.classList.remove('open'), 7000);
  } catch(error) {
    try { if(target) target.close(); } catch (_) {}
    const message = document.getElementById('contactError');
    message.textContent = (error.message && error.name !== 'AbortError' ? error.message + ' ' : '') + 'No pudimos completar el envío. Revisa tu conexión e inténtalo otra vez. Tu pedido sigue guardado.';
    message.hidden = false;
    refreshPizzaAvailability();
  } finally {
    sendingOrder = false;
    document.getElementById('sendBtn').textContent = `Continuar en WhatsApp · $${grandTotal().toFixed(2)}`;
    updateBars();
  }
}

// Mientras se confirma el registro, conservar intactos los datos enviados.
for(const eventName of ['click', 'keydown', 'input', 'change']) document.addEventListener(eventName, event => {
  if(sendingOrder && event.target.closest('#overlay, #menu, #orderHistory, #whatsappRecovery')){
    event.preventDefault(); event.stopImmediatePropagation();
  }
}, true);

function startNewOrder(){
  checkoutAttempted = false;
  if(sendingOrder) return;
  if(cartCount() && !confirm('¿Empezar un pedido nuevo? Se borrará el pedido guardado en este dispositivo.')) return;
  completeOrder();
}

function completeOrder(){
  // El mensaje se preparó en WhatsApp; su envío final ocurre allí.
  locationRequestVersion++;
  document.getElementById('locationStatus').textContent = '';
  try { draftStorage.removeItem(ORDER_DRAFT_KEY); } catch(e) {}
  try { sessionStorage.removeItem('clowder_active_order_code'); } catch(e) {}
  cart = {};
  pendingOptions = {};
  notasCarta.clear();
  lastAttemptFingerprint = '';
  checkoutAttempted = false;
  mode = '';
  payMethod = '';
  paymentBank = '';
  orderReceiptKey = '';
  deliveryLocationUrl = '';
  currentOrderCode = '';
  ['customerName','staffCustomerPhone','cashAmount','deliveryManzana','deliveryVilla'].forEach(id => {
    const el = document.getElementById(id);
    if(el) el.value = '';
  });
  document.getElementById('btnEfectivo')?.classList.remove('active');
  document.getElementById('btnTransfer')?.classList.remove('active');
  closeCart();
  renderMenu();
  updateBars();
  try { draftStorage.removeItem(ORDER_DRAFT_KEY); } catch(e) {}
  document.getElementById('orderComplete').classList.remove('open');
}

// Historial privado de este dispositivo; nunca reutiliza códigos ni credenciales.
const ORDER_HISTORY_KEY = STAFF_MODE ? ORDER_DRAFT_KEY + '_history' : 'clowder_order_history';
let orderHistory = [];
try {
  const saved = JSON.parse(draftStorage.getItem(ORDER_HISTORY_KEY) || '[]');
  if(Array.isArray(saved)) orderHistory = saved.filter(entry => entry && /^CL-[A-Z0-9-]{10,60}$/.test(entry.code) && typeof entry.message === 'string' && entry.message.length <= 20000 && Number.isFinite(entry.totalCents)).slice(0, 10);
} catch (_) {}
function rememberOrder(order, message){
  const entry = {code:order.code, message, totalCents:order.totalCents, preparedAt:new Date().toISOString(), needsRecovery:true, cart:JSON.parse(JSON.stringify(cart))};
  const nextHistory = [entry, ...orderHistory.filter(previous => previous.code !== entry.code)].slice(0, 10);
  // Si no se puede conservar la copia, mantener el carrito para reintentar.
  try { draftStorage.setItem(ORDER_HISTORY_KEY, JSON.stringify(nextHistory)); }
  catch (_) { throw new Error('No pudimos guardar la copia para recuperar tu pedido.'); }
  orderHistory = nextHistory;
}
function renderWhatsAppRecovery(){
  const entry = orderHistory.find(previous => previous.needsRecovery !== false);
  const section = document.getElementById('whatsappRecovery');
  section.hidden = !entry || STAFF_MODE;
  if(!entry) return;
  document.getElementById('whatsappRecoveryMessage').textContent = `${entry.code} · $${(entry.totalCents / 100).toFixed(2)} · Registrado en Clowder. Falta que envíes el mensaje en WhatsApp si aún no lo hiciste.`;
  document.getElementById('recoveryOrderDetails').textContent = entry.message;
  const link = document.getElementById('whatsappRecoveryLink');
  link.dataset.message = entry.message;
  link.href = MenuContact.value ? MenuContact.url(entry.message) : '#';
}
function acknowledgeWhatsAppMessage(){
  if(sendingOrder) return;
  const entry = orderHistory.find(previous => previous.needsRecovery !== false);
  if(!entry) return;
  const nextHistory = orderHistory.map(previous => previous.code === entry.code ? {...previous, needsRecovery:false} : previous);
  try { draftStorage.setItem(ORDER_HISTORY_KEY, JSON.stringify(nextHistory)); }
  catch (_) { alert('No pudimos guardar tu confirmación. El pedido sigue disponible aquí.'); return; }
  orderHistory = nextHistory;
  renderWhatsAppRecovery();
}
function renderOrderHistory(){
  renderWhatsAppRecovery();
  const section = document.getElementById('orderHistory');
  section.hidden = !orderHistory.length || STAFF_MODE;
  const list = document.getElementById('orderHistoryList');
  list.replaceChildren();
  for(const entry of orderHistory){
    const item = document.createElement('details');
    const title = document.createElement('summary');
    title.textContent = `${entry.code} · $${(entry.totalCents / 100).toFixed(2)}`;
    const message = document.createElement('pre'); message.textContent = entry.message;
    const recover = document.createElement('a'); recover.textContent = 'Volver a abrir este mensaje en WhatsApp';
    recover.href = '#'; recover.dataset.whatsapp = ''; recover.dataset.message = entry.message;
    const repeat = document.createElement('button'); repeat.type = 'button'; repeat.textContent = 'Repetir como pedido nuevo';
    repeat.onclick = () => repeatPreviousOrder(entry);
    item.append(title, message, recover, repeat); list.append(item);
  }
}
function repeatPreviousOrder(entry){
  if(sendingOrder) return;
  if(cartCount() && !confirm('¿Reemplazar el pedido que estás armando por este pedido anterior?')) return;
  completeOrder();
  cart = sanitizeCart(entry.cart);
  for(const lineId of Object.keys(cart)) if(!isItemOrderable(productForCartLine(lineId))) delete cart[lineId];
  renderMenu(); updateBars(); openCart();
  document.getElementById('sendHint').textContent = 'Se cargaron los productos disponibles con sus precios actuales. Revisa tu pedido y completa tus datos para continuar.';
}
// Recuperar de una interrupción entre guardar la copia y limpiar el borrador.
if(orderHistory.some(entry => entry.code === currentOrderCode)) completeOrder();
renderOrderHistory();

/* Contador de visitas (Abacus, gratis y sin cuenta).
   Cuenta 1 por sesión, no por cada vez que se toca algo.
   Si el servicio falla, la app sigue funcionando igual. */
(function contarVisita(){
  try{
    if(sessionStorage.getItem('clowder_visita_contada')) return;
    fetch('https://abacus.jasoncameron.dev/hit/clowder-menu-pide/visitas')
      .then(r => r.ok ? r.json() : null)
      .then(() => { try{ sessionStorage.setItem('clowder_visita_contada','1'); }catch(e){} })
      .catch(() => {});
  }catch(e){}
})();

try {
  const draft = JSON.parse(draftStorage.getItem(ORDER_DRAFT_KEY) || 'null');
  if(draft){
    if(document.getElementById('customerName')) document.getElementById('customerName').value = typeof draft.customerName === 'string' ? draft.customerName : '';
    if(document.getElementById('staffCustomerPhone')) document.getElementById('staffCustomerPhone').value = typeof draft.customerPhone === 'string' ? draft.customerPhone : '';
    if(document.getElementById('cashAmount')) document.getElementById('cashAmount').value = typeof draft.cashAmount === 'string' ? draft.cashAmount : '';
    if(document.getElementById('deliveryManzana')) document.getElementById('deliveryManzana').value = typeof draft.deliveryManzana === 'string' ? draft.deliveryManzana : '';
    if(document.getElementById('deliveryVilla')) document.getElementById('deliveryVilla').value = typeof draft.deliveryVilla === 'string' ? draft.deliveryVilla : '';
    if(deliveryLocationUrl && document.getElementById('locationStatus')) document.getElementById('locationStatus').textContent = 'Ubicación guardada.';
  }
} catch(e) {}
refreshBirthday();
let lastAvailability = availabilityKey();
function availabilityKey(){
  const time = businessTime();
  return `${isDrinksOnlyDay()}:${isHalloweenDay()}:${time.day}:${isMenuOpenNow()}:${JSON.stringify(birthdayState())}:${MENU.map(item => isWithinAvailability(item)).join()}`;
}
function refreshAvailability(){
  if(sendingOrder || document.visibilityState !== 'visible' || document.activeElement?.matches('input,textarea,select')) return;
  const key = availabilityKey();
  if(key === lastAvailability) return;
  lastAvailability = key;
  cart = sanitizeCart(cart);
  refreshBirthday();
  renderMenu();
  updateBars();
}
setInterval(refreshAvailability, 30000);
document.addEventListener('visibilitychange', refreshAvailability);
renderMenu();
updateBars();
iniciarHistorialCarta();
iniciarMovimiento();

// Instalación guiada: Android ofrece el aviso nativo; iPhone muestra los pasos de Safari.
let deferredInstallPrompt = null;
const installToggle = document.getElementById('installToggle');
const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
function showInstallButton(){
  if(installToggle && !isStandalone) installToggle.hidden = false;
}
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  deferredInstallPrompt = event;
  showInstallButton();
});
if(!isStandalone) showInstallButton();
async function installApp(){
  if(deferredInstallPrompt){
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    if(installToggle) installToggle.hidden = true;
    return;
  }
  if(isIOS){
    alert('Para instalar Clowder: toca Compartir y luego “Agregar a pantalla de inicio”.');
  } else {
    alert('Abre el menú del navegador y elige “Instalar” o “Agregar a pantalla de inicio”, si está disponible.');
  }
}
window.addEventListener('appinstalled', () => {
  if(installToggle) installToggle.hidden = true;
});

window.addEventListener('pagehide', persistOrderDraft);
window.addEventListener('clowder:contact-updated', () => { document.getElementById('contactError').hidden = true; });
if('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', event => {
  if(event.data?.type === 'MENU_UPDATE_AVAILABLE') MenuContact.refresh().catch(() => {});
});

// Habilita la experiencia instalable y el funcionamiento básico sin conexión.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' }).then(registration => {
      const checkForUpdate = () => {
        if (document.visibilityState === 'visible' && navigator.onLine) {
          registration.update().catch(() => {});
        }
      };
      checkForUpdate();
      setInterval(checkForUpdate, 60000);
      document.addEventListener('visibilitychange', checkForUpdate);
      window.addEventListener('online', checkForUpdate);
    }).catch(() => {});
  });
}

// Shared stock is verified on the server before any pizza order opens WhatsApp.
async function refreshPizzaAvailability(){
  const pizza = MENU.find(item => item.id === 'clowder-pizza');
  if(!pizza || pizza.soldOutManual) return;
  try {
    const contact = await MenuContact.refresh();
    if(!contact.ordersApiUrl) throw new Error('Sin servicio de existencias');
    const response = await fetch(contact.ordersApiUrl.replace(/\/$/, '') + '/api/availability', {cache:'no-store', signal:AbortSignal.timeout(10000)});
    if(!response.ok) throw new Error('Sin disponibilidad');
    const remaining = (await response.json())['clowder-pizza'];
    if(!Number.isInteger(remaining) || remaining < 0 || remaining > 5) throw new Error('Existencias inválidas');
    const soldOut = remaining === 0;
    const note = soldOut ? '¡Gracias por todo su cariño! La Clowder Pizza se agotó. ❤️' : '';
    if(pizza.soldOut !== soldOut || pizza.soldOutNote !== note){
      pizza.soldOut = soldOut;
      pizza.soldOutNote = note;
      renderMenu();
      updateBars();
    }
  }catch(error){
    // Keep a previously verified view; checkout always requires server confirmation.
  }
}
refreshPizzaAvailability();
setInterval(() => { if(document.visibilityState === 'visible') refreshPizzaAvailability(); }, 15000);
document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'visible') refreshPizzaAvailability(); });
window.addEventListener('online', refreshPizzaAvailability);

function showStaffTicket(order, trigger){
  const id = 'virtualTicket';
  abrirCapa(id, () => {
    ClowderTicket.show(order);
    const ticket = document.getElementById(id);
    ticket.setAttribute('aria-label','Ticket virtual');
    ticket.oncancel = event => { event.preventDefault(); cerrarCapa(id); };
    ticket.addEventListener('close', () => {
      if(document.getElementById(id) === ticket && capasAbiertas.at(-1) === id) cerrarCapa(id);
    });
  }, () => {
    document.getElementById(id)?.close();
    trigger.focus({preventScroll:true});
  });
}

async function saveStaffOrder(order){
 sendingOrder=true;
 const errorBox=document.getElementById('contactError');errorBox.hidden=true;
 document.getElementById('sendBtn').textContent='Guardando pedido…';updateBars();
 try{
  if(!staffSession?.token)throw new Error('Entra a Mao Mao con tu usuario y PIN antes de crear pedidos.');
  const contact=await MenuContact.refresh();
  if(!contact.ordersApiUrl)throw new Error('No se encontró el servicio de pedidos.');
  const response=await fetch(contact.ordersApiUrl.replace(/\/$/,'')+'/api/staff/orders',{
   method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+staffSession.token},body:JSON.stringify(order),signal:AbortSignal.timeout(15000)
  });
  const result=await response.json();
  if(!response.ok){if(response.status===401){sessionStorage.removeItem('clowder_staff_session');staffSession=null;}throw new Error(result.error||'No se pudo guardar el pedido.');}
  sendingOrder=false;completeOrder();
  const confirmation=document.getElementById('orderComplete');
  confirmation.replaceChildren(document.createTextNode('Pedido '+order.code+' guardado por '+result.createdBy+'. Pendiente de cobro. '));
  const link=document.createElement('a');link.href='./maomao/';link.textContent='Volver a Mao Mao';confirmation.append(link);confirmation.classList.add('open');
  const saved={payload:{...order,createdBy:result.createdBy},status:'pending',created_at:result.createdAt};
  const view=document.createElement('button');view.type='button';view.textContent='Ver ticket virtual';view.onclick=()=>showStaffTicket(saved,view);confirmation.append(view);
  showStaffTicket(saved,view);
 }catch(error){errorBox.textContent=(error.name==='TimeoutError'?'La conexión tardó demasiado. Puedes reintentar sin duplicar el pedido.':error.message)+' El pedido sigue guardado aquí.';errorBox.hidden=false;}
 finally{sendingOrder=false;updateBars();}
}
if(STAFF_MODE){
 const banner=document.createElement('aside');banner.className='staff-order-notice';banner.setAttribute('role','status');
 const label=document.createElement('strong');label.textContent='Verificando sesión…';
 const back=document.createElement('a');back.href='./maomao/';back.textContent='Volver a Mao Mao';banner.append(label,back);document.body.prepend(banner);
 const confirmation=document.getElementById('orderComplete');confirmation.replaceChildren();
 (async()=>{try{
  if(!staffSession?.token)throw new Error('Entra con tu usuario y PIN');
  const contact=await MenuContact.refresh();const response=await fetch(contact.ordersApiUrl.replace(/\/$/,'')+'/api/me',{headers:{Authorization:'Bearer '+staffSession.token},signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw new Error('Sesión vencida. Vuelve a entrar');const current=await response.json();
  if(current.user!==staffSession.user)throw new Error('Vuelve a entrar al panel');
  label.textContent='Nuevo pedido · '+current.user;
 }catch(error){label.textContent=error.message;}})();
}
