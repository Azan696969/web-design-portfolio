// Live 3D Hairoin bottles, built entirely in code (no model files).
// Units: 1 = 10 mm. Two scenes share one bottle builder:
//   mountHero(el)      the trio in the hero, tilt with the cursor, tap to spray
//   mountExplorer(el)  one large bottle that spins and swaps its label per formula
import * as THREE from './three.module.min.js';

export const PRODUCTS = {
  restore: {
    name: 'RESTORE', band: 'restore', nozzle: -1,
    ingredients: ['Minoxidil — 5%', 'Finasteride — 0.25%', 'Caffeine — 1%', 'Tretinoin — 0.01%', 'Biotin — 0.5%', 'Panthenol — 1%'],
  },
  advanced: {
    name: 'ADVANCED', band: 'advanced', nozzle: 1,
    ingredients: ['Minoxidil — 8%', 'Finasteride — 0.25%', 'Caffeine — 1%', 'Biotin — 0.5%', 'Cetirizine — 0.5%', 'Tretinoin — 0.01%', 'Zinc — 0.1%'],
  },
  grace: {
    name: 'GRACE', band: 'grace', nozzle: 1,
    ingredients: ['Minoxidil — 5%', 'Saw Palmetto — 1%', 'Caffeine — 1%', 'Tretinoin — 0.01%', 'Melatonin — 0.1%', 'Panthenol — 1%'],
  },
};

const BODY_R = 1.7, LABEL_Y0 = 0.9, LABEL_H = 8.0, CENTER = 7.2;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------------------------------------------------------------- shared setup
function makeRenderer() {
  const canvas = document.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, /Mobi/.test(navigator.userAgent) ? 1.75 : 2));
  // Neutral tone mapping keeps label colours true (ACES washed them out).
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  return renderer;
}

function studioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const studio = new THREE.Scene();
  studio.add(new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.78, 0.79, 0.78), side: THREE.BackSide })));
  const panel = (w, h, power, p) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(...p); m.lookAt(0, 0, 0); studio.add(m);
  };
  panel(22, 14, 4.5, [-22, 20, 20]);  // key softbox
  panel(2.4, 34, 8, [30, 4, 12]);     // strip right
  panel(2.4, 34, 6, [-30, 4, 4]);     // strip left
  panel(30, 30, 2.4, [0, 40, 0]);     // top fill
  panel(34, 14, 2.2, [0, -4, 30]);    // front bounce
  const tex = pmrem.fromScene(studio, 0.03).texture;
  pmrem.dispose();
  return tex;
}

function addLights(scene) {
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-6, 10, 9); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 0.8); rim.position.set(8, 6, -6); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xdfe6dc, 0.6));
}

const materials = () => ({
  white: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.12 }),
  pump: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.45, clearcoat: 0.3 }),
  cap: new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.02,
    transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 2 }),
  rim: fresnelGlass(0x8f9a94, 0.55),
});

// Clear plastic: almost invisible facing the camera, visible at the edges.
function fresnelGlass(hex, strength) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { tint: { value: new THREE.Color(hex) }, k: { value: strength } },
    vertexShader: `varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 tint; uniform float k; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.5); gl_FragColor = vec4(tint, 0.02 + f * k); }`,
  });
}

const lathe = (pts, seg = 96) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
let GEO;
function geometry() {
  return GEO ??= {
    body: lathe([[0, 0], [1.52, 0], [1.66, 0.05], [BODY_R, 0.2], [BODY_R, 9.3], [1.66, 9.62], [1.42, 9.95], [1.02, 10.15], [0.92, 10.3], [0.92, 10.5]]),
    label: new THREE.CylinderGeometry(BODY_R + 0.004, BODY_R + 0.004, LABEL_H, 128, 1, true),
    collar: lathe([[0, 10.25], [1.06, 10.25], [1.1, 10.35], [1.1, 11.1], [1.04, 11.2], [0, 11.2]], 64),
    stem: new THREE.CylinderGeometry(0.22, 0.22, 0.7, 24),
    act: lathe([[0, 0], [0.74, 0], [0.76, 0.08], [0.76, 1.0], [0.7, 1.14], [0.5, 1.2], [0, 1.22]], 64),
    nozzle: new THREE.CylinderGeometry(0.13, 0.15, 0.35, 16),
    cap: lathe([[1.46, 10.05], [1.48, 10.15], [1.48, 13.95], [1.42, 14.28], [1.22, 14.44], [0.6, 14.5], [0, 14.52]], 96),
  };
}

// One bottle, centred on its own middle so it tilts and spins in place.
function buildBottle(product, labelTex, mats) {
  const G = geometry();
  const g = new THREE.Group(), tilt = new THREE.Group(), spin = new THREE.Group();
  g.add(tilt); tilt.add(spin); spin.position.y = -CENTER;
  spin.add(new THREE.Mesh(G.body, mats.white));
  const labelMat = new THREE.MeshPhysicalMaterial({ map: labelTex, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.1 });
  const label = new THREE.Mesh(G.label, labelMat);
  label.position.y = LABEL_Y0 + LABEL_H / 2; label.rotation.y = Math.PI; spin.add(label);
  spin.add(new THREE.Mesh(G.collar, mats.pump));
  const stem = new THREE.Mesh(G.stem, mats.pump); stem.position.y = 11.5; spin.add(stem);
  const act = new THREE.Group(); act.position.y = 11.7; spin.add(act);
  act.add(new THREE.Mesh(G.act, mats.pump));
  const nozzle = new THREE.Mesh(G.nozzle, mats.pump);
  nozzle.rotation.z = Math.PI / 2; nozzle.position.set(0.86 * product.nozzle, 0.72, 0); act.add(nozzle);
  const tip = new THREE.Object3D(); tip.position.set(1.05 * product.nozzle, 0.72, 0); act.add(tip);
  const cap = new THREE.Mesh(G.cap, mats.cap); cap.renderOrder = 2; spin.add(cap);
  const rim = new THREE.Mesh(G.cap, mats.rim); rim.renderOrder = 3; spin.add(rim);
  return { g, tilt, spin, act, tip, labelMat, nozzle, press: 0, product };
}

// Floating mist puffs, simulated per frame.
class Mist {
  constructor(scene, rgb, opts = {}) {
    this.opts = opts;
    this.MAX = 900; this.cursor = 0;
    const geo = this.geo = new THREE.BufferGeometry();
    this.pos = new Float32Array(this.MAX * 3); this.alpha = new Float32Array(this.MAX); this.size = new Float32Array(this.MAX);
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    geo.setAttribute('alpha', new THREE.BufferAttribute(this.alpha, 1));
    geo.setAttribute('size', new THREE.BufferAttribute(this.size, 1));
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { map: { value: radialTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)') }, scale: { value: 1 }, tint: { value: new THREE.Vector3(...rgb) } },
      vertexShader: `attribute float alpha; attribute float size; varying float vA; uniform float scale;
        void main(){ vA = alpha; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = size * scale / -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D map; uniform vec3 tint; varying float vA;
        void main(){ float a = texture2D(map, gl_PointCoord).a * vA; if (a < 0.003) discard; gl_FragColor = vec4(tint, a); }`,
    });
    const pts = new THREE.Points(geo, this.mat); pts.frustumCulled = false; scene.add(pts);
    this.parts = Array.from({ length: this.MAX }, () => ({ life: 0, max: 1, delay: 0, v: new THREE.Vector3(), p: new THREE.Vector3(), s: 1 }));
    this.scene = scene;
  }
  emit(b, speed = 1) {
    const at = new THREE.Vector3(), q = new THREE.Quaternion(), dir = new THREE.Vector3();
    b.tip.getWorldPosition(at); this.scene.worldToLocal(at); b.act.getWorldQuaternion(q);
    for (let k = 0; k < 280; k++) {
      const m = this.parts[this.cursor]; this.cursor = (this.cursor + 1) % this.MAX;
      dir.set(b.product.nozzle, 0.3 + (Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 0.7).normalize().applyQuaternion(q);
      m.p.copy(at); m.v.copy(dir).multiplyScalar((7 + Math.random() * 9) * speed);
      m.max = m.life = 1.2 + Math.random() * 1.2; m.s = 0.5 + Math.random() * 1.2; m.delay = Math.random() * 0.18; m.hit = false;
    }
  }
  update(dt) {
    for (let i = 0; i < this.MAX; i++) {
      const m = this.parts[i];
      if (m.life <= 0) { this.alpha[i] = 0; continue; }
      if (m.delay > 0) { m.delay -= dt; this.alpha[i] = 0; continue; }
      m.life -= dt; m.v.multiplyScalar(Math.exp(-dt * (this.opts.drag ?? 3.2))); m.v.y += dt * (this.opts.gravity != null ? -this.opts.gravity : 0.25); m.p.addScaledVector(m.v, dt);
      const o = this.opts;
      if (o.floorY != null && !m.hit && m.p.y <= o.floorY && Math.abs(m.p.x) < o.halfW && Math.abs(m.p.z) < o.halfD) {
        m.hit = true; m.p.y = o.floorY + 0.02; m.v.set(m.v.x * 0.2, 0, m.v.z * 0.2); m.life = Math.min(m.life, 0.5); o.onHit?.(m.p);
      }
      const t = 1 - m.life / m.max;
      this.pos[i * 3] = m.p.x; this.pos[i * 3 + 1] = m.p.y; this.pos[i * 3 + 2] = m.p.z;
      this.alpha[i] = Math.sin(Math.min(1, t * 6) * Math.PI / 2) * (1 - t) * 0.45;
      this.size[i] = (0.18 + t * 1.5) * m.s;
    }
    for (const k of ['position', 'alpha', 'size']) this.geo.attributes[k].needsUpdate = true;
  }
}

// Web Audio "psst": filtered noise, no audio files. Only after a real tap.
let actx;
function hiss() {
  try {
    actx ??= new (window.AudioContext || window.webkitAudioContext)();
    const len = actx.sampleRate * 0.35, buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
    const src = actx.createBufferSource(); src.buffer = buf;
    const f = actx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 3200;
    const gn = actx.createGain(); gn.gain.value = 0.12;
    src.connect(f).connect(gn).connect(actx.destination); src.start();
  } catch {}
}

// Common loop: resize to the container, pause offscreen, one clock.
function runLoop(container, renderer, camera, frame, fit) {
  const resize = () => {
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; fit(w, h); camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(container); resize();
  let visible = true, last = performance.now();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(container);
  const tick = now => {
    requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (visible) frame(dt);
  };
  requestAnimationFrame(tick);
}

function frameBySize(camera, halfW, halfH, lookY = 0, lift = 2) {
  const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const dist = Math.max(halfH / t, halfW / (t * camera.aspect));
  camera.position.set(0, lift, dist); camera.lookAt(0, lookY, 0);
}

function pointerTracker() {
  const p = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', e => { p.tx = (e.clientX / innerWidth) * 2 - 1; p.ty = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
  p.step = dt => { const k = Math.min(1, dt * 4); p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k; };
  return p;
}

// ---------------------------------------------------------------- hero trio
export async function mountHero(container, { onPick } = {}) {
  await document.fonts.ready.catch(() => {});
  const renderer = makeRenderer(), canvas = renderer.domElement;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, 0.1, 200);
  scene.environment = studioEnvironment(renderer); addLights(scene);
  const mats = materials();
  // On the dark hero a clear cap must stay nearly invisible, with a bright edge.
  mats.cap.opacity = 0.04; mats.rim.uniforms.tint.value.set(0xeef4ef); mats.rim.uniforms.k.value = 0.5;
  const layout = [
    { id: 'restore', pos: [-4.7, 0.2, 0], rot: [0, 0.35, 0.30], phase: 0 },
    { id: 'advanced', pos: [0, 0.9, -0.6], rot: [0, 0, 0], phase: 2.1 },
    { id: 'grace', pos: [4.7, 0.2, 0], rot: [0, -0.35, -0.30], phase: 4.2 },
  ];
  const root = new THREE.Group(); scene.add(root);
  const shadowTex = radialTexture('rgba(0,0,0,0.6)', 'rgba(0,0,0,0)');
  const bottles = layout.map((L, i) => {
    const b = buildBottle(PRODUCTS[L.id], labelTexture(PRODUCTS[L.id], renderer), mats);
    b.L = L; b.lift = 0;
    b.g.position.set(...L.pos); b.tilt.rotation.order = 'ZYX'; b.tilt.rotation.set(...L.rot);
    b.g.traverse(o => { o.userData.bottle = i; });
    b.shadow = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 2.2), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
    b.shadow.rotation.x = -Math.PI / 2; b.shadow.position.set(L.pos[0], -8.6, L.pos[2]);
    root.add(b.g, b.shadow);
    return b;
  });
  const mist = new Mist(scene, [0.92, 0.95, 0.92]);
  const spray = (i, sound = true) => { bottles[i].press = 1; if (sound) hiss(); mist.emit(bottles[i]); };

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(-9, -9);
  let hovered = -1, forced = -1, touched = false;
  const pick = () => { ray.setFromCamera(ndc, camera); const h = ray.intersectObjects(bottles.map(b => b.g), true)[0]; return h ? h.object.userData.bottle : -1; };
  canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    hovered = pick(); canvas.style.cursor = hovered >= 0 ? 'pointer' : 'default';
  });
  canvas.addEventListener('pointerleave', () => { hovered = -1; ndc.set(-9, -9); });
  canvas.addEventListener('click', () => { const i = pick(); if (i >= 0) { touched = true; spray(i); onPick?.(layout[i].id); } });

  const pointer = pointerTracker();
  let time = 0;
  await renderer.compileAsync(scene, camera);
  container.appendChild(canvas); container.classList.add('is-live');
  runLoop(container, renderer, camera, dt => {
    time += reduceMotion ? 0 : dt; pointer.step(dt);
    root.rotation.y = pointer.x * 0.28; root.rotation.x = pointer.y * 0.06;
    scene.environmentRotation.set(pointer.y * 0.45, -pointer.x * 0.8, 0);
    bottles.forEach((b, i) => {
      b.lift = THREE.MathUtils.damp(b.lift, (hovered === i || forced === i) ? 0.45 : 0, 8, dt);
      const bob = Math.sin(time * 0.9 + b.L.phase) * 0.12;
      b.g.position.y = b.L.pos[1] + bob + b.lift;
      b.spin.rotation.y = Math.sin(time * 0.5 + b.L.phase) * 0.14;
      b.press = Math.max(0, b.press - dt * 4); b.act.position.y = 11.7 - Math.sin(b.press * Math.PI) * 0.22;
      const h = b.g.position.y - b.L.pos[1] + 0.2;
      b.shadow.material.opacity = 0.85 - h * 0.4; b.shadow.scale.setScalar(1 + h * 0.15);
    });
    mist.update(dt);
    renderer.render(scene, camera);
  }, (w, h) => {
    frameBySize(camera, 11.8, 10.6, 0.4, 2.2);
    mist.mat.uniforms.scale.value = h * renderer.getPixelRatio() * 0.9;
  });
  if (!reduceMotion) [[1, 700], [0, 1500], [2, 2100]].forEach(([i, t]) => setTimeout(() => !touched && spray(i, false), t));
  return {
    highlight: id => { forced = layout.findIndex(l => l.id === id); },
    spray: id => spray(layout.findIndex(l => l.id === id)),
  };
}

// ---------------------------------------------------------------- explorer
export async function mountExplorer(container, start = 'restore', { dark = false } = {}) {
  await document.fonts.ready.catch(() => {});
  const renderer = makeRenderer(), canvas = renderer.domElement;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, 0.1, 200);
  scene.environment = studioEnvironment(renderer); addLights(scene);
  const mats = materials();
  if (dark) { mats.cap.opacity = 0.04; mats.rim.uniforms.tint.value.set(0xeef4ef); mats.rim.uniforms.k.value = 0.5; }
  const textures = Object.fromEntries(Object.entries(PRODUCTS).map(([k, p]) => [k, labelTexture(p, renderer)]));
  const b = buildBottle({ ...PRODUCTS[start] }, textures[start], mats);
  scene.add(b.g);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.4),
    new THREE.MeshBasicMaterial({ map: radialTexture(dark ? 'rgba(0,0,0,0.6)' : 'rgba(20,30,20,0.45)', 'rgba(0,0,0,0)'), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -8.2; scene.add(shadow);
  const mist = new Mist(scene, dark ? [0.92, 0.95, 0.92] : [0.55, 0.6, 0.57]);

  let current = start, pending = null, spinT = 1, spinBase = 0, idle = 0;
  const setNozzle = dir => { b.product.nozzle = dir; b.nozzle.position.x = 0.86 * dir; b.tip.position.x = 1.05 * dir; };
  function show(id) {
    if (id === current && !pending) return;
    pending = id; spinT = reduceMotion ? 0.999 : 0; spinBase = b.spin.rotation.y;
  }
  canvas.addEventListener('click', () => { b.press = 1; hiss(); mist.emit(b, 0.8); });
  canvas.style.cursor = 'pointer';

  const pointer = pointerTracker();
  await renderer.compileAsync(scene, camera);
  container.appendChild(canvas); container.classList.add('is-live');
  runLoop(container, renderer, camera, dt => {
    pointer.step(dt);
    if (!reduceMotion) idle += dt;
    if (spinT < 1) {
      spinT = Math.min(1, spinT + dt / 1.1);
      const e = 1 - Math.pow(1 - spinT, 3);
      b.spin.rotation.y = spinBase + e * Math.PI * 2;
      if (pending && spinT >= 0.45) {
        b.labelMat.map = textures[pending]; b.labelMat.needsUpdate = true;
        setNozzle(PRODUCTS[pending].nozzle); current = pending; pending = null;
      }
    } else {
      b.spin.rotation.y = spinBase + Math.PI * 2 + Math.sin(idle * 0.4) * 0.35;
    }
    b.tilt.rotation.set(pointer.y * 0.08, pointer.x * 0.35, Math.sin(idle * 0.7) * 0.03);
    b.g.position.y = Math.sin(idle * 0.9) * 0.12;
    scene.environmentRotation.set(pointer.y * 0.4, -pointer.x * 0.7, 0);
    b.press = Math.max(0, b.press - dt * 4); b.act.position.y = 11.7 - Math.sin(b.press * Math.PI) * 0.22;
    mist.update(dt);
    renderer.render(scene, camera);
  }, (w, h) => {
    frameBySize(camera, 5.2, 8.9, 0, 1.6);
    mist.mat.uniforms.scale.value = h * renderer.getPixelRatio() * 0.9;
  });
  return { show };
}

// ---------------------------------------------------------------- textures drawn in code
function radialTexture(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, inner); g.addColorStop(1, outer); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function labelTexture(p, renderer) {
  const W = 2048, H = Math.round(W * LABEL_H / (2 * Math.PI * BODY_R));
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const cx = W / 2, px = H / 80;
  const serif = '"Newsreader", Georgia, serif', sans = '"DM Sans", Arial, sans-serif';
  const ink = '#0d0d0d';
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H);
  x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'alphabetic';

  x.font = `600 ${8 * px}px ${serif}`; x.fillText('TR', cx, 9.4 * px);
  x.font = `700 ${2 * px}px ${sans}`; letter(x, 'TIRELS', cx, 12 * px, 0.3 * px);
  x.font = `700 ${7.6 * px}px ${serif}`; letter(x, 'HAIROIN', cx, 22 * px, 0.15 * px);
  x.textAlign = 'left'; x.font = `600 ${2.05 * px}px ${sans}`;
  const n = p.ingredients.length, step = n > 6 ? 2.2 : 2.5;
  p.ingredients.forEach((t, i) => x.fillText(t, cx - 14 * px, (25.8 + i * step) * px));
  x.strokeStyle = ink; x.lineWidth = 0.4 * px;
  x.beginPath(); x.arc(cx + 10.5 * px, 31 * px, 3.6 * px, 0, Math.PI * 2); x.stroke();
  x.beginPath(); x.arc(cx + 10.5 * px, 31 * px, 2.6 * px, 0, Math.PI * 2); x.stroke();
  x.beginPath(); x.arc(cx + 10.5 * px, 31 * px, 1.3 * px, 0, Math.PI * 2); x.fill();
  x.textAlign = 'center';
  x.font = `800 ${3.8 * px}px ${sans}`; letter(x, p.name, cx, 43.8 * px, 0.12 * px);
  x.font = `500 ${2.7 * px}px ${serif}`; x.fillText('HAIR GROWTH', cx, 47.5 * px); x.fillText('SPRAY', cx, 50.5 * px);
  x.font = `500 ${1.5 * px}px ${sans}`; x.fillText('Stronger · Healthier · Fuller Hair', cx, 53.3 * px);

  const b0 = 55.5 * px, b1 = 74 * px;
  if (p.band === 'restore') {
    const g = x.createLinearGradient(0, b0, 0, b1); g.addColorStop(0, '#1a1a1a'); g.addColorStop(1, '#050505');
    x.fillStyle = g; x.fillRect(0, b0, W, b1 - b0);
    follicle(x, cx, b0, b1, px, '#f2a516', '#ffcf5c', '#f4efe2');
  } else if (p.band === 'advanced') {
    for (let y = b0; y < b1 + px; y += 1.05 * px) for (let xx = (Math.round(y / px) % 2) * 0.52 * px; xx < W; xx += 1.05 * px) {
      const t = (y - b0) / (b1 - b0); x.fillStyle = t > 0.55 ? '#2fb515' : '#44c626';
      x.beginPath(); x.arc(xx, y, Math.max(0.06, Math.pow(t, 0.8) * 0.7) * px, 0, Math.PI * 2); x.fill();
    }
    follicle(x, cx, b0, b1, px, '#1e9a0c', '#5fe03a', '#0d0d0d');
  } else {
    const g = x.createLinearGradient(0, b0, 0, b1); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#ff9fd0'); g.addColorStop(1, '#ff0f86');
    x.fillStyle = g; x.fillRect(0, b0, W, b1 - b0);
    x.fillStyle = 'rgba(255,255,255,0.7)'; x.beginPath(); x.moveTo(0, b0 + 9 * px);
    x.bezierCurveTo(W * 0.3, b0 + 4 * px, W * 0.6, b0 + 14 * px, W, b0 + 7 * px); x.lineTo(W, b0 + 9 * px);
    x.bezierCurveTo(W * 0.6, b0 + 16 * px, W * 0.3, b0 + 6 * px, 0, b0 + 11 * px); x.fill();
    follicle(x, cx, b0, b1, px, '#d10a70', '#ff4fa6', '#0d0d0d');
  }
  x.fillStyle = ink; [75, 76.6, 78.2].forEach(y => x.fillRect(0, y * px, W, 0.6 * px));

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}

function letter(x, text, cx, y, track) {
  const w = [...text].reduce((s, ch) => s + x.measureText(ch).width + track, -track);
  let xx = cx - w / 2; const align = x.textAlign; x.textAlign = 'left';
  for (const ch of text) { x.fillText(ch, xx, y); xx += x.measureText(ch).width + track; }
  x.textAlign = align;
}

function follicle(x, cx, b0, b1, px, leaf, leafLight, ink) {
  const base = b1 - 4.5 * px;
  x.strokeStyle = ink; x.lineCap = 'round';
  x.lineWidth = 0.45 * px; x.beginPath(); x.moveTo(cx - 9 * px, base); x.quadraticCurveTo(cx, base + 1.6 * px, cx + 9 * px, base); x.stroke();
  x.fillStyle = ink; x.beginPath(); x.ellipse(cx, base + 0.3 * px, 1.2 * px, 1.5 * px, 0, 0, Math.PI * 2); x.fill();
  x.lineWidth = 0.6 * px; x.beginPath(); x.moveTo(cx, base);
  x.bezierCurveTo(cx - 0.5 * px, base - 5 * px, cx + 0.8 * px, base - 8 * px, cx + 1.2 * px, base - 10.5 * px); x.stroke();
  const lx = cx + 1.2 * px, ly = base - 10.5 * px;
  const g = x.createLinearGradient(lx, ly, lx + 4 * px, ly - 3 * px); g.addColorStop(0, leaf); g.addColorStop(1, leafLight);
  x.fillStyle = g; x.beginPath(); x.moveTo(lx, ly);
  x.quadraticCurveTo(lx + 0.6 * px, ly - 3.6 * px, lx + 4.2 * px, ly - 3.4 * px);
  x.quadraticCurveTo(lx + 3.4 * px, ly - 0.2 * px, lx, ly); x.fill();
}

// ---------------------------------------------------------------- "Start at the root" hero
// A cutaway of scalp with follicles. One bottle sprays; where the mist lands,
// dormant follicles wake and grow. An illustration of the idea, not a result.
export async function mountGrow(container, { start = 'advanced', onCount } = {}) {
  await document.fonts.ready.catch(() => {});
  const renderer = makeRenderer(), canvas = renderer.domElement;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 300);
  scene.environment = studioEnvironment(renderer); addLights(scene);
  const W = 16, D = 7, H = 3.2;            // scalp block, top surface at y = 0

  // follicle layout: rows from back to front, the front row is drawn in the cutaway
  const ROWS = 6, COLS = 15, follicles = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const front = r === ROWS - 1;
    const x = -W / 2 + 0.7 + (c + (front ? 0.5 : Math.random() * 0.6 + 0.2)) * ((W - 1.4) / COLS);
    const z = front ? D / 2 - 0.35 : -D / 2 + 0.5 + r * ((D - 1.2) / (ROWS - 1)) + (Math.random() - 0.5) * 0.5;
    const seeded = Math.random() < 0.22;
    follicles.push({ x, z, front, g: seeded ? 0.35 + Math.random() * 0.3 : 0.04, target: 0,
      len: 2.6 + Math.random() * 1.6, rx: (Math.random() - 0.5) * 0.5, rz: (Math.random() - 0.5) * 0.5, ph: Math.random() * 6.28 });
  }
  follicles.forEach(f => { f.target = f.g; });

  // block: textured cutaway front, skin top, plain sides
  const skin = new THREE.MeshPhysicalMaterial({ map: skinTexture(), roughness: 0.62, clearcoat: 0.25, clearcoatRoughness: 0.5, color: 0xffffff });
  const side = new THREE.MeshPhysicalMaterial({ color: 0xe2b29a, roughness: 0.7 });
  const front = new THREE.MeshPhysicalMaterial({ map: cutawayTexture(follicles.filter(f => f.front), W), roughness: 0.75 });
  const block = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), [side, side, skin, side, front, side]);
  block.position.y = -H / 2;
  const stage = new THREE.Group(); stage.add(block); scene.add(stage);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.7, D * 2.6),
    new THREE.MeshBasicMaterial({ map: radialTexture('rgba(0,0,0,0.55)', 'rgba(0,0,0,0)'), transparent: true, depthWrite: false }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -H - 0.02; stage.add(ground);

  // strands: one instanced, tapered cylinder per follicle, grown by scale
  const strandGeo = new THREE.CylinderGeometry(0.018, 0.05, 1, 8, 1); strandGeo.translate(0, 0.5, 0);
  const strandMat = new THREE.MeshPhysicalMaterial({ color: 0x241a14, roughness: 0.35, sheen: 1, sheenColor: new THREE.Color(0x8a6a50), sheenRoughness: 0.4 });
  const strands = new THREE.InstancedMesh(strandGeo, strandMat, follicles.length);
  stage.add(strands);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3();

  // the bottle, aimed down at the scalp
  const mats = materials(); mats.cap.opacity = 0.04; mats.rim.uniforms.tint.value.set(0xeef4ef); mats.rim.uniforms.k.value = 0.5;
  const textures = Object.fromEntries(Object.entries(PRODUCTS).map(([k, v]) => [k, labelTexture(v, renderer)]));
  const b = buildBottle({ ...PRODUCTS[start], nozzle: 1 }, textures[start], mats);
  b.g.scale.setScalar(0.62); b.g.position.set(-5.2, 8.2, 0.6);
  b.tilt.rotation.order = 'ZYX'; b.tilt.rotation.set(0, 0.25, -1.05);
  scene.add(b.g);
  let current = start, pending = null, spinT = 1, spinBase = 0;

  const awake = () => follicles.filter(f => f.target >= 0.5).length;
  const report = () => onCount?.(awake(), follicles.length);
  const mist = new Mist(scene, [0.94, 0.97, 0.94], {
    gravity: 5.5, drag: 1.6, floorY: 0, halfW: W / 2, halfD: D / 2,
    onHit: at => {
      let changed = false;
      for (const f of follicles) {
        const d = Math.hypot(f.x - at.x, f.z - at.z);
        if (d < 1.4) { const before = f.target >= 0.5; f.target = Math.min(1, f.target + 0.05 * (1 - d / 1.4)); if (!before && f.target >= 0.5) changed = true; }
      }
      if (changed) report();
    },
  });
  // The bottle's nozzle points outward; give the mist a downward push onto the scalp.
  const spray = (sound = true) => {
    b.press = 1; if (sound) hiss();
    mist.emit(b, 0.78);
  };
  canvas.addEventListener('click', () => { touched = true; spray(); });
  canvas.style.cursor = 'pointer';
  let touched = false;

  const pointer = pointerTracker();
  let time = 0;
  await renderer.compileAsync(scene, camera);
  container.appendChild(canvas); container.classList.add('is-live');
  report();
  runLoop(container, renderer, camera, dt => {
    time += reduceMotion ? 0 : dt; pointer.step(dt);
    stage.rotation.y = -0.32 + pointer.x * 0.18; stage.rotation.x = 0.04 + pointer.y * 0.04;
    scene.environmentRotation.set(pointer.y * 0.4, -pointer.x * 0.7, 0);
    follicles.forEach((f, i) => {
      f.g = THREE.MathUtils.damp(f.g, f.target, 1.6, dt);
      const sway = Math.sin(time * 1.3 + f.ph) * 0.05 * f.g;
      p.set(f.x, 0, f.z); e.set(f.rx * f.g + sway, 0, f.rz * f.g + sway * 0.6); q.setFromEuler(e);
      s.set(0.8 + f.g * 0.9, Math.max(0.06, f.g * f.len), 0.8 + f.g * 0.9);
      strands.setMatrixAt(i, m4.compose(p, q, s));
    });
    strands.instanceMatrix.needsUpdate = true;
    // bottle: hover, press, label swap
    b.g.position.y = 8.2 + Math.sin(time * 0.9) * 0.15;
    if (spinT < 1) {
      spinT = Math.min(1, spinT + dt / 1.1); const k = 1 - Math.pow(1 - spinT, 3);
      b.spin.rotation.y = spinBase + k * Math.PI * 2;
      if (pending && spinT >= 0.45) { b.labelMat.map = textures[pending]; b.labelMat.needsUpdate = true; current = pending; pending = null; }
    }
    b.press = Math.max(0, b.press - dt * 4); b.act.position.y = 11.7 - Math.sin(b.press * Math.PI) * 0.22;
    mist.update(dt);
    renderer.render(scene, camera);
  }, (w, h) => {
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = Math.max(8.6 / t, 10.2 / (t * camera.aspect));
    camera.position.set(0, dist * 0.42, dist); camera.lookAt(0, 2.6, 0);
    mist.mat.uniforms.scale.value = h * renderer.getPixelRatio() * 0.9;
  });
  if (!reduceMotion) { setTimeout(() => !touched && spray(false), 900); setTimeout(() => !touched && spray(false), 2000); }
  return {
    spray: () => { touched = true; spray(); },
    use: id => { if (id === current && !pending) return; pending = id; spinT = reduceMotion ? 0.999 : 0; spinBase = b.spin.rotation.y; },
    reset: () => { follicles.forEach(f => { f.target = Math.random() < 0.22 ? 0.4 : 0.04; }); report(); },
  };
}

function skinTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const x = c.getContext('2d');
  x.fillStyle = '#eac3a0'; x.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 2600; i++) {
    x.fillStyle = `rgba(${150 + Math.random() * 40},${95 + Math.random() * 30},${70},${0.05 + Math.random() * 0.08})`;
    x.beginPath(); x.arc(Math.random() * 1024, Math.random() * 512, 0.6 + Math.random() * 2.2, 0, Math.PI * 2); x.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// The cut face: skin layers, fat cells and the front row of follicles, drawn as an illustration.
function cutawayTexture(frontRow, W) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 410;
  const x = c.getContext('2d'), Hc = c.height, sx = c.width / W;
  const g = x.createLinearGradient(0, 0, 0, Hc);
  g.addColorStop(0, '#f1cfb0'); g.addColorStop(0.07, '#f1cfb0'); g.addColorStop(0.075, '#e8ad94');
  g.addColorStop(0.58, '#df9f86'); g.addColorStop(0.6, '#f5e2c1'); g.addColorStop(1, '#f0d7ae');
  x.fillStyle = g; x.fillRect(0, 0, c.width, Hc);
  // fat cells
  x.strokeStyle = 'rgba(196,150,100,0.45)'; x.lineWidth = 2;
  for (let i = 0; i < 260; i++) { const cx = Math.random() * c.width, cy = Hc * (0.63 + Math.random() * 0.35), r = 10 + Math.random() * 14;
    x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.stroke(); }
  // dermis fibres
  x.strokeStyle = 'rgba(200,120,100,0.25)'; x.lineWidth = 1.5;
  for (let i = 0; i < 140; i++) { const y = Hc * (0.12 + Math.random() * 0.42), x0 = Math.random() * c.width;
    x.beginPath(); x.moveTo(x0, y); x.bezierCurveTo(x0 + 40, y - 8, x0 + 80, y + 8, x0 + 130, y); x.stroke(); }
  // follicles
  for (const f of frontRow) {
    const fx = (f.x + W / 2) * sx, deep = Hc * 0.66;
    x.fillStyle = '#f6d3bf'; x.strokeStyle = '#c47e66'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(fx - 14, 0); x.bezierCurveTo(fx - 16, deep * 0.5, fx - 22, deep * 0.85, fx, deep);
    x.bezierCurveTo(fx + 22, deep * 0.85, fx + 16, deep * 0.5, fx + 14, 0); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = '#3a2a20'; x.lineWidth = 5; x.beginPath(); x.moveTo(fx, 0); x.lineTo(fx, deep - 22); x.stroke();
    x.fillStyle = '#5b3a2a'; x.beginPath(); x.ellipse(fx, deep - 14, 15, 18, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#f0a98f'; x.beginPath(); x.ellipse(fx, deep - 6, 6, 8, 0, 0, Math.PI * 2); x.fill();
  }
  // epidermis edge line
  x.fillStyle = 'rgba(160,100,70,0.35)'; x.fillRect(0, Hc * 0.07, c.width, 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
