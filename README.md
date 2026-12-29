# Menú Clowder

Menú estático publicado en [GitHub Pages](https://clowder.cafe/). No requiere compilación.

## Dominio propio

El dominio previsto es `clowder.cafe`; `CNAME` configura GitHub Pages. Durante la migración, coordina su publicación con el DNS de Namecheap para que la redirección del enlace anterior no apunte a un dominio sin configurar.

En Namecheap → Domain List → Manage → Advanced DNS → Host Records, configura cuatro registros A para `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153` y `185.199.111.153`; añade un CNAME para `www` con destino `guzmandavila.github.io`. TTL: Automatic. Sustituye únicamente registros de estacionamiento o redirección que entren en conflicto con estos hosts; conserva correo y verificaciones.

En GitHub → Settings → Pages, el dominio personalizado debe ser `clowder.cafe`. Comprueba el DNS y la emisión del certificado antes de dar por terminada la migración; activa Enforce HTTPS cuando esté disponible. El servicio de pedidos debe permitir `https://clowder.cafe` y `https://www.clowder.cafe` en `CLOWDER_ORIGINS`, conservando `https://guzmandavila.github.io` para el panel.

## Cambiar el número, redes o pagos

Edita únicamente `menu-config.json` para estos datos:

- `whatsappNumber`: número internacional, entre comillas, sin `+`, espacios ni guiones. Por ejemplo, **0979864314 → `"593979864314"`**: se elimina el cero inicial y se añade `593`.
- `paymentsUrl`: enlace de pagos, actualmente `https://clowder.cafe/pagos/`. La página y sus cuentas se editan en `pagos/index.html`.
- `instagramUrl`: perfil de Instagram.
- `communityUrl`: invitación a la comunidad de WhatsApp.

Los enlaces deben empezar con `https://`. No copies el número dentro de `index.html`, `app.js` o `contact-config.js`: los botones y pedidos comparten esta configuración.

La versión actual revisa el contacto cada 60 segundos mientras está visible y tiene conexión; también al recuperar conexión, volver a la pestaña y antes de abrir WhatsApp. Actualiza el destino sin borrar el carrito ni recargar la página. Si no puede verificar el contacto al enviar, conserva el pedido y solicita reintentar.

Esto funciona en páginas que ya cargaron este código. Una página antigua que siga abierta con código previo puede necesitar una actualización para recibirlo; publicar en GitHub no reemplaza inmediatamente el código que ya está ejecutándose en todos los teléfonos.

## Cambiar precios, stock y productos

Edita `MENU` en `app.js`. Cambia `price` para actualizar un precio, usa `soldOut:true` para marcar un producto agotado y quita esa propiedad para volver a habilitarlo. Los productos nuevos con un `id` único aparecen en la carta al recargar con conexión, si su categoría y horario los permiten.

Para cambiar un precio basta editar `app.js` y recargar con conexión, también en un teléfono con el menú instalado. Lo mismo aplica al stock y a los productos nuevos. No cambies las versiones de los recursos ni del service worker. Si se borra por error el comentario de versión de la primera línea de `app.js`, los cambios se ven igual. Sin conexión se usa la última copia guardada y el borrador permanece en el dispositivo.

## Dónde editar el resto

| Cambio | Archivo o referencia |
| --- | --- |
| Productos, precios, categorías, fotos y opciones | `MENU`, al principio de `app.js`. Mantén identificadores `id` únicos y estables. Revisa también los ajustes de productos que aparecen inmediatamente después del catálogo. |
| Ocultar productos o categorías | `HIDDEN_ITEM_IDS` y `HIDDEN_CATS` en `app.js`. |
| Disponibilidad y horarios | Busca `KITCHEN_HOURS_ITEM_IDS`, `FULL_MENU_ORDERING_ENABLED`, `ALWAYS_OPEN_CATS`, `ALWAYS_OPEN_GROUPS`, `isMenuOpenNow` e `isDeliveryAvailableNow` en `app.js`. Si cambias horarios, actualiza también los textos visibles en `index.html`. |
| Banners | `CAT_BANNERS` en `app.js` y archivos de `banners/`. |
| Nombres cortos de las filas | `NOMBRES_CORTOS` en `carta.js`, por `id`. La ficha y el pedido muestran el nombre real. |
| Rótulos cortos de variantes en la ficha | `ROTULOS_VARIANTES` en `carta.js`, por `id`. El nombre accesible y los datos del pedido conservan el texto completo. |
| Filtros por antojo | `ETIQUETAS_CARTA` en `carta.js`, por `id`; los productos nuevos toman las etiquetas de `ETIQUETAS_CATEGORIA` por defecto. «Hasta $3» se calcula con el precio base. |
| Colores, tamaños y apariencia | `styles.css`. |
| Estructura, textos y ventanas informativas | `index.html`. |
| Imágenes | `assets/`, `miniaturas/` y `banners/`; usa rutas relativas, sin `/` inicial, para GitHub Pages. |
| Actualización del contacto y caché | `contact-config.js` y `sw.js`. No hace falta modificarlos para cambiar el número. |

## Envío, reinicio e historial de pedidos

Al continuar en WhatsApp, el menú espera primero la confirmación del servicio de pedidos. Si falla, conserva el carrito y permite reintentar; no abre un mensaje sin registro confirmado. Un reintento con los mismos datos conserva el código; cambiar el pedido genera otro. Los borradores de versiones anteriores conservan sus productos, pero reciben un código nuevo.

Después de confirmar el registro, guarda una copia del mensaje en «Mis pedidos anteriores» y limpia carrito, opciones, nombre, dirección, pago y código antes de abrir WhatsApp. Un aviso destacado al inicio permite ver el pedido completo y volver a abrir ese mismo mensaje sin registrar otro pedido. El aviso sobrevive a recargas y cierres; solo se oculta al pulsar «Ya envié el mensaje» (los demás pedidos sin confirmar siguen disponibles). La introducción no se reproduce si hay un mensaje pendiente de recuperar. Si no puede guardar la copia de recuperación, la app conserva el carrito para reintentar con el mismo código. La app no puede comprobar si el cliente pulsó Enviar en WhatsApp ni si pagó.

El historial conserva los últimos diez pedidos en ese dispositivo (no se sincroniza entre dispositivos). «Repetir como pedido nuevo» carga únicamente productos disponibles, con los precios actuales y sin recuperar el código ni los datos personales del formulario anterior. El historial contiene el texto original del pedido y se pierde si se borran los datos del navegador. Los pedidos reales y sus cobros permanecen en el servicio.

## Jornada de solo bebidas

El 30 de octubre de 2026 se muestran únicamente bebidas calientes, frías, matcha y bebida del mes, con un aviso de preparación para Halloween. La comida se oculta y se excluye de los pedidos y borradores restaurados sin modificar `soldOut`. La restricción y el aviso expiran automáticamente el 31 de octubre a las 00:00 de Ecuador, incluso si la página sigue abierta (al actualizar disponibilidad). El stock previo se conserva. Las fechas y categorías se definen en `DRINKS_ONLY_START`, `DRINKS_ONLY_END` y `DRINKS_ONLY_CATS` en `app.js`.

## Banners de video

La intro de temporada permite entrar directamente con «Ir al menú». No reproduce el video con movimiento reducido o ahorro de datos; si falla, revela el menú automáticamente. Sin JavaScript, la intro queda oculta.

En `CAT_BANNERS` de `app.js`, un banner puede usar `video` (ruta a un MP4), `poster` (foto mientras carga y alternativa si falla) y `alt` (descripción). Las fotos siguen usando `img`. Usa `hidden:true` para conservar un banner sin mostrarlo ni cargar su video.

El clip se reproduce en silencio y en bucle cuando está visible. Se pausa al salir de pantalla o al ocultar la pestaña; los controles permiten pausarlo manualmente. Con movimiento reducido o ahorro de datos no arranca automáticamente. Los videos conservan el marco 3:4 del banner; ajusta `object-position` en CSS si cambia el encuadre. Conviene exportar H.264, sin audio, a 720 píxeles de ancho con `faststart`.

## Comprobar antes de publicar

Necesitas Node.js 18 o posterior. La prueba del menú requiere Playwright y Google Chrome; inicia su propio servidor local. Instala Playwright si falta con `npm install --no-save --package-lock=false playwright`. En otro entorno puedes indicar `PLAYWRIGHT_PATH` (módulo) y `CHROME_PATH` (ejecutable), o configurar `NODE_PATH` si tus módulos están instalados fuera del proyecto.

```sh
node --check app.js
node --check contact-config.js
node --check sw.js
node scripts/check-service-worker.cjs
node scripts/check-menu.cjs
git diff --check
```

Las pruebas cubren carrito, importes, horarios, configuración del contacto y caché. La prueba del menú intercepta WhatsApp y servicios externos: no envía pedidos reales. `MENU_TEST_BASE_URL` permite ejecutarla contra otro servidor; la configuración del contacto también se simula en esas pruebas, así que comprueba además el número publicado.

La extracción de imágenes base64 es opcional: `python3 scripts/extract-inline-images.py --check` muestra el ahorro posible en `index.html`; sin `--check` extrae los archivos y sustituye las referencias. Conserva los bytes originales y puede ejecutarse de nuevo sin duplicarlos.

## Movimiento de la carta

La carta se mueve por defecto en todos los equipos, aunque el sistema pida reducir el movimiento; «Quitar movimiento» la aquieta y se recuerda en ese dispositivo. En computadora los vasos siguen el mouse; en celular siguen el giroscopio. Android lo entrega sin preguntar. iPhone exige un permiso, que se pide en el primer toque; si la persona lo niega, no se vuelve a pedir. Se comprueba con `node scripts/check-giroscopio.cjs`.

## Sorpréndeme

Cambia la primera recomendación de cada camino en `PRIMERAS_SORPRESAS` de `carta.js`, usando el ID de `MENU`.
Edita las frases por ID en `FRASES_SORPRESA` y marca las bebidas nuevas con o sin café en `ETIQUETAS_CARTA`.

## Publicar y verificar

Desde la rama `main`, revisa `git status --short` y `git diff`. Añade solo los archivos de tu cambio; para un cambio de contacto:

```sh
git add menu-config.json
git commit -m "Actualiza el contacto del menú"
git push origin main
```

Si cambias código o imágenes, incluye también esos archivos. Espera a que termine el despliegue de Pages en GitHub y verifica el [menú publicado](https://clowder.cafe/) y su [configuración publicada](https://clowder.cafe/menu-config.json). Comprueba los botones de contacto y el destino de un pedido de prueba sin enviarlo. Un `push` correcto por sí solo no confirma que Pages ya sirva la versión nueva.

## Mao Mao y backoffice

- `/maomao/`: acceso de Alessa, Fernanda y Ronald con sus PIN actuales, exclusivamente para tomar pedidos en el teléfono del personal. No carga datos ni controles de contabilidad. «Tomar un pedido» abre el menú del personal, guarda directamente en el servicio y muestra un ticket; el pedido queda pendiente de cobro e identifica quién lo tomó.
- `/backoffice/`: confirma cobros y conserva caja, reportes, entregas y contabilidad. Comparte los mismos pedidos y sesiones con Mao Mao. Esta separación organiza las pantallas; no cambia los permisos de las tres cuentas en el servicio.

## Registro de pedidos y cierre de cobros

El menú guarda cada pedido como pendiente al abrir WhatsApp. El cliente indica efectivo o el banco receptor. Confirma el cobro en https://clowder.cafe/backoffice/ para sumarlo al cierre.

El panel se publica desde `backoffice/` en este repositorio; las pantallas están en GitHub Pages y los datos en el servicio Sites/D1 configurado en `ordersApiUrl`. No se requiere iniciar sesión en ChatGPT. La clave administrativa se guarda solo como secreto del servicio, nunca en GitHub.

El pendiente para Fernanda excluye efectivo y cancelados. Las entregas reducen el pendiente acumulado. Los cobros de hoy previos a la activación y los pedidos tomados fuera del menú pueden registrarse desde el panel con «Registrar un cobro de hoy fuera del menú». No se importan cobros históricos automáticamente.

Más detalles de operación y publicación en [`cobros/DEPLOYMENT.md`](cobros/DEPLOYMENT.md). `cobros/server.py` es únicamente el prototipo local: el servicio de producción está en el checkout independiente `clowder-cobros-site`.

### Halloween · 31 de octubre de 2026

La Mini Clowder Pizza cuesta $3, mantiene los ingredientes de la original y es sin huevo. Reactivada el 1 de noviembre: el producto y su banner siguen disponibles sin fecha de vencimiento; únicamente el aviso de Halloween expira a medianoche. La pizza habitual se oculta durante esa jornada y conserva su precio y estado de agotado. La mini tiene ID y nombre propios para no consumir el lote antiguo de cinco pizzas del servicio de cobros; no se ha indicado un cupo para esta edición. Se destacan las bebidas existentes Jacks O’ Lantern y Pumpkin Spice Latte, sin añadir recetas ni precios nuevos.

Por indicación del usuario, el fondo del menú permanece negro a toda hora, sin cambio automático ni selector de tema. Se conservan Jacks O’ Lantern y Pumpkin Spice Latte y se añaden emojis de Halloween a los avisos y destacados.

Snack Dulce queda temporalmente agotado en todos sus productos, conservando las tarjetas visibles, precios y productos ya ocultos.
