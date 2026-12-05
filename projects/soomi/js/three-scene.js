/* =====================================================================
   SOOMI — Three.js studio scene (ES module)
   ---------------------------------------------------------------------
   Exports:
     canUse3D()               → false on low-power devices / no WebGL
     createStudio(container)  → { scene, camera, renderer, group, setModel, setColor, start, stop, resize }
     buildModel(type, hex)    → THREE.Group for one of:
                                'lipstick' | 'compact' | 'pencil' | 'dropper' |
                                'bottle' (pump) | 'perfume' | 'spray' | 'jar'
     TONES, materials, labelTexture  → shared palette & helpers

   All geometry is procedural (no external assets), so it loads fast and
   recolours instantly. Swap buildModel() for a GLTFLoader call if you
   have real product scans.
   ===================================================================== */

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/* Brand material tones — black lacquer, pink metal, clear glass */
export const TONES = {
  black: 0x141113,
  pink: 0xf7b3cb,
  mirror: 0xf2e6ea,
  glass: 0xfff4f8,
  wood: 0xd8b896
};

/* ---------- Capability check ---------- */
export function canUse3D() {
  try {
    const nav = navigator;
    if (nav.connection && nav.connection.saveData) return false;
    if (nav.deviceMemory && nav.deviceMemory < 2) return false;
    if (nav.hardwareConcurrency && nav.hardwareConcurrency < 2) return false;
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch (e) {
    return false;
  }
}

/* ---------- Materials ---------- */
const metal = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, metalness: 0.9, roughness: 0.28, ...extra });
const pinkMetal = (extra = {}) => metal(TONES.pink, { metalness: 0.7, roughness: 0.26, ...extra });
const glossBlack = (extra = {}) => new THREE.MeshPhysicalMaterial({ color: TONES.black, metalness: 0.5, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.06, ...extra });
const softBlack = (extra = {}) => new THREE.MeshPhysicalMaterial({ color: 0x1b1719, metalness: 0, roughness: 0.6, sheen: 0.5, sheenColor: new THREE.Color(0x553342), ...extra });
const matte = (color, extra = {}) => new THREE.MeshPhysicalMaterial({ color, metalness: 0.05, roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.3, ...extra });
const glass = (color = TONES.glass) => new THREE.MeshPhysicalMaterial({ color, metalness: 0, roughness: 0.04, transmission: 0.9, thickness: 0.6, ior: 1.45, clearcoat: 1, transparent: true, opacity: 0.6 });
const cosmetic = (hex) => new THREE.MeshPhysicalMaterial({ color: new THREE.Color(hex), metalness: 0.05, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.2, sheen: 0.15, sheenColor: new THREE.Color(0xffffff) });
export const materials = { metal, pinkMetal, glossBlack, softBlack, matte, glass, cosmetic };

const mesh = (geo, mat, y = 0, name) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; if (name) m.name = name; return m; };

/* ---------- Brand label (canvas texture) ---------- */
export function labelTexture(text, { w = 512, h = 128, color = '#f4b3c8', weight = 500, size = 0.62, spacing = 0.32, font = '"Cormorant Garamond", Georgia, "Times New Roman", serif' } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const px = Math.round(h * size);
  ctx.font = `${weight} ${px}px ${font}`;
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  const chars = [...text];
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const gap = px * spacing;
  let x = (w - (widths.reduce((a, b) => a + b, 0) + gap * (chars.length - 1))) / 2;
  chars.forEach((ch, i) => { ctx.fillText(ch, x, h / 2); x += widths[i] + gap; });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
const labelMat = (tex) => new THREE.MeshStandardMaterial({ map: tex, transparent: true, metalness: 0.55, roughness: 0.3, polygonOffset: true, polygonOffsetFactor: -2 });

/* Curved label wrapped around the front of a cylinder (theta 0 faces +z) */
function wrapLabel(radius, height, y, text = 'SOOMI', arc = 0.55) {
  const len = Math.PI * arc;
  const geo = new THREE.CylinderGeometry(radius, radius, height, 48, 1, true, -len / 2, len);
  const w = 512, h = Math.max(32, Math.round(512 * height / (radius * len)));
  return mesh(geo, labelMat(labelTexture(text, { w, h })), y, 'label');
}
/* Flat label for boxy shapes */
function flatLabel(width, height, text = 'SOOMI') {
  const tex = labelTexture(text, { w: 512, h: Math.round(512 * height / width) });
  return mesh(new THREE.PlaneGeometry(width, height), labelMat(tex), 0, 'label');
}

/* ---------- Procedural models ---------- */
function lipstick(hex) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.7, 72), glossBlack(), -0.3));
  g.add(mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.1, 72), pinkMetal(), 0.58));
  g.add(mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.5, 72), glossBlack({ roughness: 0.35 }), 0.85));
  /* bullet with a classic angled cut */
  const geo = new THREE.CylinderGeometry(0.3, 0.3, 1.05, 72, 1, false);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    if (y > 0) pos.setY(i, y - (x + 0.3) * 0.75);
  }
  geo.computeVertexNormals();
  g.add(mesh(geo, cosmetic(hex), 1.6, 'colour'));
  g.add(wrapLabel(0.423, 0.16, -0.75));
  g.rotation.z = -0.08;
  return g;
}

function pencil(hex) {
  const g = new THREE.Group();
  const L = 2.5, r = 0.13;
  g.add(mesh(new THREE.CylinderGeometry(r, r, L, 6), glossBlack()));
  g.add(mesh(new THREE.CylinderGeometry(r * 1.05, r * 1.05, 0.07, 6), pinkMetal(), L / 2 - 0.1));
  g.add(mesh(new THREE.CylinderGeometry(r * 1.03, r * 1.03, 0.08, 6), cosmetic(hex), -L / 2 - 0.04, 'colour'));
  g.add(mesh(new THREE.CylinderGeometry(0.04, r, 0.46, 6), matte(TONES.wood, { clearcoat: 0 }), L / 2 + 0.23));
  g.add(mesh(new THREE.ConeGeometry(0.04, 0.13, 16), cosmetic(hex), L / 2 + 0.46 + 0.065, 'colour'));
  g.rotation.z = -0.12;
  return g;
}

function compact(hex) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.28, 96), glossBlack()));
  const rim = mesh(new THREE.TorusGeometry(1.05, 0.03, 16, 96), pinkMetal(), 0.14);
  rim.rotation.x = Math.PI / 2;
  g.add(rim);
  g.add(mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.1, 96), cosmetic(hex), 0.17, 'colour'));
  g.add(wrapLabel(1.053, 0.13, -0.02, 'SOOMI', 0.3));
  /* open lid, hinged at the back */
  const lid = new THREE.Group();
  lid.add(mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.14, 96), glossBlack()));
  lid.add(mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.02, 96), metal(TONES.mirror, { metalness: 1, roughness: 0.04 }), -0.08));
  const lidRim = mesh(new THREE.TorusGeometry(1.05, 0.03, 16, 96), pinkMetal(), -0.07);
  lidRim.rotation.x = Math.PI / 2;
  lid.add(lidRim);
  const pivot = new THREE.Group();
  pivot.add(lid);
  lid.position.set(0, 0, 1.05);
  pivot.position.set(0, 0.14, -1.05);
  pivot.rotation.x = -1.95;
  g.add(pivot);
  g.rotation.y = 0.4;
  return g;
}

function dropper(hex) {
  const g = new THREE.Group();
  const V = (pts) => pts.map(([x, y]) => new THREE.Vector2(x, y));
  g.add(mesh(new THREE.LatheGeometry(V([[0, -1], [0.5, -1], [0.56, -0.95], [0.58, -0.84], [0.58, 0.32], [0.55, 0.48], [0.42, 0.6], [0.26, 0.68], [0.22, 0.76], [0.22, 0.84]]), 72), glass()));
  g.add(mesh(new THREE.LatheGeometry(V([[0, -0.93], [0.5, -0.93], [0.53, -0.84], [0.53, 0.12], [0, 0.12]]), 72), cosmetic(hex), 0, 'colour'));
  g.add(mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.28, 64), pinkMetal(), 0.96));
  const ring = mesh(new THREE.TorusGeometry(0.27, 0.025, 12, 64), pinkMetal(), 0.84);
  ring.rotation.x = Math.PI / 2;
  g.add(ring);
  g.add(mesh(new THREE.CapsuleGeometry(0.21, 0.5, 8, 32), softBlack(), 1.1 + 0.46));
  g.add(wrapLabel(0.585, 0.17, -0.45));
  return g;
}

function bottle(hex) {
  /* pump bottle */
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.5, 0.52, 1.9, 72), glass(), -0.2));
  g.add(mesh(new THREE.CylinderGeometry(0.44, 0.46, 1.6, 72), cosmetic(hex), -0.3, 'colour'));
  g.add(mesh(new THREE.CylinderGeometry(0.28, 0.5, 0.25, 72), glass(), 0.87));
  g.add(mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.22, 64), pinkMetal(), 1.1));
  g.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.32, 24), glossBlack(), 1.35));
  g.add(mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.2, 48), glossBlack(), 1.6));
  const spout = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 24), glossBlack(), 1.62);
  spout.rotation.z = Math.PI / 2;
  spout.position.x = 0.36;
  g.add(spout);
  g.add(wrapLabel(0.525, 0.16, -0.55));
  g.rotation.y = -0.5;
  return g;
}

function perfume(hex) {
  const g = new THREE.Group();
  g.add(mesh(new RoundedBoxGeometry(1.35, 1.55, 0.75, 4, 0.12), glass()));
  g.add(mesh(new RoundedBoxGeometry(1.12, 1.18, 0.52, 4, 0.08), cosmetic(hex), -0.12, 'colour'));
  g.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.18, 48), pinkMetal(), 0.86));
  g.add(mesh(new RoundedBoxGeometry(0.62, 0.62, 0.62, 4, 0.08), glossBlack(), 1.26));
  g.add(mesh(new RoundedBoxGeometry(0.5, 0.03, 0.5, 2, 0.01), pinkMetal(), 1.585));
  const lab = flatLabel(0.9, 0.2);
  lab.position.set(0, 0.05, 0.381);
  g.add(lab);
  g.rotation.y = 0.35;
  return g;
}

function spray(hex) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.4, 0.4, 2.1, 72), glass(), -0.15));
  g.add(mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.8, 72), cosmetic(hex), -0.27, 'colour'));
  g.add(mesh(new THREE.CylinderGeometry(0.22, 0.4, 0.14, 64), glass(), 0.97));
  g.add(mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.2, 48), pinkMetal(), 1.12));
  g.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.32, 48), glossBlack(), 1.38));
  const nozzle = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.08, 16), pinkMetal(), 1.44);
  nozzle.rotation.x = Math.PI / 2;
  nozzle.position.z = 0.18;
  g.add(nozzle);
  g.add(wrapLabel(0.405, 0.15, -0.55));
  return g;
}

function jar(hex) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.85, 0.8, 1.1, 96), glass(), -0.3));
  g.add(mesh(new THREE.CylinderGeometry(0.78, 0.74, 0.95, 96), cosmetic(hex), -0.32, 'colour'));
  g.add(mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.42, 96), glossBlack({ roughness: 0.3 }), 0.47));
  g.add(mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.04, 96), pinkMetal(), 0.7));
  g.add(wrapLabel(0.884, 0.15, 0.47, 'SOOMI', 0.4));
  return g;
}

const BUILDERS = { lipstick, pencil, compact, dropper, bottle, perfume, spray, jar };
export function buildModel(type, hex) {
  const m = (BUILDERS[type] || lipstick)(hex || '#e48aa8');
  m.traverse((o) => { if (o.isMesh) { o.castShadow = o.name !== 'label'; o.receiveShadow = false; } });
  return m;
}

/* ---------- Studio ---------- */
export function createStudio(container, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(opts.pixelRatio || Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = opts.exposure || 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.append(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(opts.fov || 30, 1, 0.1, 100);
  camera.position.set(0, 1.1, opts.distance || 6.2);
  camera.lookAt(0, 0.4, 0);

  /* Studio lighting: soft ambient + white key + pink fill + two pink rims
     (the rims separate black lacquer from a dark background) */
  scene.add(new THREE.HemisphereLight(0xfff0f5, 0x2a1820, 0.6));
  const key = new THREE.DirectionalLight(0xfff3f6, 1.6);
  key.position.set(3, 5, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 6;
  key.shadow.bias = -0.0005;
  key.shadow.camera.near = 1; key.shadow.camera.far = 24;
  key.shadow.camera.left = key.shadow.camera.bottom = -7;
  key.shadow.camera.right = key.shadow.camera.top = 7;
  const fill = new THREE.DirectionalLight(0xffd6e4, 0.4);
  fill.position.set(-4, 2, 2);
  const rimA = new THREE.DirectionalLight(0xff86b3, 2.0);
  rimA.position.set(-3, 3, -5);
  const rimB = new THREE.DirectionalLight(0xffc2d6, 1.0);
  rimB.position.set(4, 2, -4);
  scene.add(key, fill, rimA, rimB);

  /* Soft contact shadow */
  let floor = null;
  if (opts.floor !== false) {
    floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.3 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = opts.floorY ?? -1.25;
    floor.receiveShadow = true;
    scene.add(floor);
  }

  /* Model holder */
  const group = new THREE.Group();
  scene.add(group);
  let model = null;

  const api = {
    THREE, scene, camera, renderer, group, floor, lights: { key, fill, rimA, rimB },
    setModel(type, hex) {
      if (model) group.remove(model);
      model = buildModel(type, hex);
      group.add(model);
      return model;
    },
    setColor(hex, animate = true) {
      if (!model) return;
      model.traverse((o) => {
        if (o.isMesh && o.name === 'colour') {
          const target = new THREE.Color(hex);
          if (animate && window.gsap) gsap.to(o.material.color, { r: target.r, g: target.g, b: target.b, duration: 0.6, ease: 'power2.out' });
          else o.material.color.copy(target);
        }
      });
    },
    /* Scale the current model to fit a target height/width, centre it on y = centerY and seat the shadow under it */
    fit(targetH = 2.25, targetW = 1.75, centerY = 0.3) {
      group.scale.setScalar(1);
      group.position.y = 0;
      const box = new THREE.Box3().setFromObject(group);
      const size = box.getSize(new THREE.Vector3());
      const k = Math.min(targetH / size.y, targetW / Math.max(size.x, size.z));
      group.scale.setScalar(k);
      const fitted = new THREE.Box3().setFromObject(group);
      group.position.y = centerY - fitted.getCenter(new THREE.Vector3()).y;
      if (floor) floor.position.y = fitted.min.y + group.position.y - 0.01;
      return k;
    },
    resize() {
      const w = container.clientWidth || 1, h = container.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    render() { renderer.render(scene, camera); },
    running: false,
    start(tick) {
      api.running = true;
      let last = performance.now();
      const loop = (now) => {
        if (!api.running) return;
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        if (tick) tick(dt, now / 1000);
        renderer.render(scene, camera);
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    },
    stop() { api.running = false; },
    dispose() { api.stop(); renderer.dispose(); pmrem.dispose(); }
  };

  api.resize();
  if (window.ResizeObserver) new ResizeObserver(api.resize).observe(container);
  else window.addEventListener('resize', api.resize);

  /* Pause rendering when off-screen — saves battery */
  if ('IntersectionObserver' in window && opts.autoPause !== false) {
    let paused = false;
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && paused) { paused = false; api.start(api._tick); }
      else if (!e.isIntersecting && api.running) { paused = true; api.stop(); }
    }, { threshold: 0 }).observe(container);
    const origStart = api.start;
    api.start = (tick) => { api._tick = tick || api._tick; origStart(api._tick); };
  }

  return api;
}
