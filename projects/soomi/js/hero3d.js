/* =====================================================================
   SOOMI — Home hero 3D (ES module)
   Slowly rotating lipstick, mouse parallax, scroll-linked camera move.
   Falls back to a static image on low-power devices or if WebGL fails.
   ===================================================================== */

import { canUse3D, createStudio } from './three-scene.js';

const stage = document.querySelector('.hero__stage');
const holder = document.querySelector('.hero__canvas');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function fallback() { stage.classList.add('is-fallback'); }

/* Wait briefly for the brand serif so the SOOMI labels on the models use it */
if (document.fonts) {
  await Promise.race([document.fonts.load('500 64px "Cormorant Garamond"'), new Promise((r) => setTimeout(r, 1500))]).catch(() => {});
}

if (!stage || !holder || !canUse3D()) {
  fallback();
} else {
  try {
    const studio = createStudio(holder, { fov: 28, distance: 6.4, floorY: -1.35 });
    const { group, camera } = studio;
    const hero = window.SOOMI.products.find((p) => p.model === 'lipstick') || window.SOOMI.products[0];
    studio.setModel('lipstick', hero.shades ? hero.shades[0].hex : '#e48aa8');
    group.scale.setScalar(0.58);
    group.position.y = -0.15;
    group.rotation.y = -0.6;

    /* Mouse parallax (desktop only) */
    const target = { x: 0, y: 0 };
    if (window.matchMedia('(pointer: fine)').matches && !reduced) {
      window.addEventListener('pointermove', (e) => {
        target.x = (e.clientX / window.innerWidth - 0.5) * 2;
        target.y = (e.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });
    }

    /* Scroll-linked camera + model tilt */
    const scroll = { t: 0 };
    if (window.gsap && window.ScrollTrigger && !reduced) {
      gsap.registerPlugin(ScrollTrigger);
      gsap.to(scroll, { t: 1, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 } });
    }

    const base = { camY: 1.1, camZ: 6.4, rotX: 0 };
    let spin = group.rotation.y;
    studio.start((dt, time) => {
      if (!reduced) spin += dt * 0.35;
      const breathe = reduced ? 0 : Math.sin(time * 0.8) * 0.04;
      group.rotation.y += ((spin + target.x * 0.35) - group.rotation.y) * 0.06;
      group.rotation.x += ((base.rotX + target.y * 0.15 - scroll.t * 0.35) - group.rotation.x) * 0.06;
      group.position.y = -0.15 + breathe + scroll.t * 0.9;
      camera.position.z = base.camZ - scroll.t * 1.6;
      camera.position.y = base.camY + scroll.t * 0.6;
      camera.lookAt(0, 0.3, 0);
    });

    /* Entrance */
    if (window.gsap && !reduced) {
      gsap.from(group.scale, { x: 0.4, y: 0.4, z: 0.4, duration: 1.6, ease: 'expo.out', delay: 0.2 });
    }
    studio.renderer.domElement.addEventListener('webglcontextlost', fallback);
    stage.classList.remove('is-fallback'); // in case the slow-load fallback fired first
    studio.resize();
  } catch (err) {
    console.warn('Hero 3D unavailable, using fallback image.', err);
    fallback();
  }
}
