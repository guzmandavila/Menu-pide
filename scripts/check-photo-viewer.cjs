// Node 22+ and jsdom: npm install --no-save --package-lock=false jsdom@26
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {JSDOM} = require('jsdom');
const source = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
const dom = new JSDOM('<body><button id="ficha"><img src="banner.jpg" alt="Banner"></button><img id="logo" src="logo.png" alt="Clowder"><img id="sin-foto" alt=""></body>', {url:'https://example.test/', runScripts:'outside-only'});
const {window} = dom;
window.HTMLDialogElement.prototype.showModal = function(){this.open = true;};
window.HTMLDialogElement.prototype.close = function(){this.open = false;};
window.HTMLElement.prototype.setPointerCapture = function(){};
// carta.js abre y cierra las ventanas; aquí basta con el diálogo.
window.openWindow = id => window.document.getElementById(id).showModal();
window.closeWindow = id => window.document.getElementById(id).close();
const start = source.indexOf('const productPhotoDialog =');
const end = source.indexOf("document.getElementById('cartbar').addEventListener", start);
assert.ok(start >= 0 && end > start);
window.eval(source.slice(start, end) + '\nwindow.openMenuPhoto = openMenuPhoto;');
const doc = window.document;
const viewer = doc.querySelector('dialog');
const photo = viewer.querySelector('img');
async function main(){
  window.openMenuPhoto(doc.getElementById('sin-foto'));
  assert.ok(!viewer.open, 'An image without a source must not open the viewer');
  const banner = doc.querySelector('#ficha img');
  window.openMenuPhoto(banner);
  assert.equal(viewer.open, true);
  assert.equal(photo.getAttribute('src'), 'https://example.test/banner.jpg');
  assert.equal(photo.alt, 'Banner');
  assert.equal(viewer.querySelector('.product-photo-zoom'), null, 'No visible zoom button');
  const viewport = viewer.querySelector('.product-photo-viewport');
  viewport.dispatchEvent(new window.MouseEvent('dblclick', {bubbles:true, cancelable:true}));
  assert.ok(viewer.classList.contains('is-zoomed'));
  viewport.dispatchEvent(new window.MouseEvent('dblclick', {bubbles:true, cancelable:true}));
  assert.equal(viewer.classList.contains('is-zoomed'), false);
  function pointer(type, id, x, y){
    const event = new window.Event(type, {bubbles:true, cancelable:true});
    Object.assign(event, {pointerId:id, pointerType:'touch', button:0, clientX:x, clientY:y});
    viewport.dispatchEvent(event);
  }
  pointer('pointerdown', 1, 0, 0);
  pointer('pointerdown', 2, 100, 0);
  pointer('pointermove', 2, 200, 0);
  assert.equal(viewer.style.getPropertyValue('--photo-scale'), '2', 'Pinch outward enlarges');
  pointer('pointermove', 2, 100, 0);
  assert.equal(viewer.style.getPropertyValue('--photo-scale'), '1', 'Pinch inward restores fit');
  pointer('pointerup', 2, 100, 0);
  pointer('pointerup', 1, 0, 0);
  for(let i=0;i<2;i++) { pointer('pointerdown', 1, 50, 50); pointer('pointerup', 1, 50, 50); }
  assert.equal(viewer.style.getPropertyValue('--photo-scale'), '2', 'Double tap enlarges');
  pointer('pointerdown', 1, 50, 50);
  pointer('pointermove', 1, 25, 25);
  assert.equal(viewport.scrollLeft, 25, 'Drag pans enlarged image');
  pointer('pointerup', 1, 25, 25);
  viewport.dispatchEvent(new window.KeyboardEvent('keydown', {key:'0', bubbles:true, cancelable:true}));
  assert.equal(viewer.style.getPropertyValue('--photo-scale'), '1');
  viewer.querySelector('.product-photo-close').click();
  assert.equal(viewer.open, false);
  viewport.dispatchEvent(new window.KeyboardEvent('keydown', {key:'+', bubbles:true, cancelable:true}));
  assert.ok(viewer.classList.contains('is-zoomed'));
  window.openMenuPhoto(doc.getElementById('logo'));
  assert.equal(viewer.open, true);
  assert.equal(photo.alt, 'Clowder');
  assert.equal(viewer.classList.contains('is-zoomed'), false, 'Reset zoom for the next photo');
  console.log('Photo viewer checks passed: pinch, double tap/click, pan, keyboard, close and zoom reset.');
}
main().catch(error => {console.error(error);process.exitCode = 1;}).finally(() => window.close());
