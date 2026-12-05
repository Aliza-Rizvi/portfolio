/* =====================================================================
   SOOMI — Product page 3D viewer (ES module)
   Drag to rotate (OrbitControls), auto-rotates when idle, recolours when a
   shade is selected (product.js calls window.SOOMI.viewer.setColor(hex)).
   ===================================================================== */

import { canUse3D, createStudio } from './three-scene.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const S = window.SOOMI;
const holder = document.querySelector('[data-viewer-3d]');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fallback = () => { if (S.viewerFallback) S.viewerFallback(); };

/* Wait briefly for the brand serif so the SOOMI labels on the models use it */
if (document.fonts) {
  await Promise.race([document.fonts.load('500 64px "Cormorant Garamond"'), new Promise((r) => setTimeout(r, 1500))]).catch(() => {});
}

if (!holder || !S.currentProduct || !canUse3D()) {
  fallback();
} else {
  try {
    const p = S.currentProduct;
    const studio = createStudio(holder, { fov: 30, distance: 6.2 });
    const { camera, renderer, group } = studio;
    const hex = p.shades ? p.shades[0].hex : (p.color || '#e48aa8');
    studio.setModel(p.model, hex);
    const k = studio.fit(2.25, 1.75, 0.3); // every model type gets the same framing

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.autoRotate = !reduced;
    controls.autoRotateSpeed = 1.2;
    controls.target.set(0, 0.3, 0);

    let idle;
    const pause = () => { controls.autoRotate = false; clearTimeout(idle); };
    const resume = () => { clearTimeout(idle); idle = setTimeout(() => { if (!reduced) controls.autoRotate = true; }, 2500); };
    controls.addEventListener('start', pause);
    controls.addEventListener('end', resume);

    studio.start(() => controls.update());
    S.viewer = { setColor: (h) => studio.setColor(h) };
    /* Make sure the 3D pane is showing (in case a slow load triggered the photo fallback) */
    holder.classList.add('is-active');
    ['.viewer__tabs', '[data-viewer-hint]'].forEach((s) => { const el = document.querySelector(s); if (el) el.hidden = false; });
    const photo = document.querySelector('[data-viewer-photo]');
    if (photo && document.querySelector('[data-view="3d"].is-active')) photo.classList.remove('is-active');

    if (window.gsap && !reduced) gsap.from(group.scale, { x: k * 0.6, y: k * 0.6, z: k * 0.6, duration: 1.4, ease: 'expo.out' });
    renderer.domElement.addEventListener('webglcontextlost', fallback);
  } catch (err) {
    console.warn('Product 3D unavailable, using photo.', err);
    fallback();
  }
}
