// Live 3D Hairoin bottles, built entirely in code (no model files).
// Units: 1 = 10 mm.
import * as THREE from './three.module.min.js';

const PRODUCTS = [
  { id: 'restore',  name: 'RESTORE',  pos: [-4.7, 0.2, 0], rot: [0, 0.35, 0.30], phase: 0.0,
    ingredients: ['Minoxidil — 5%', 'Finasteride — 0.25%', 'Caffeine — 1%', 'Tretinoin — 0.01%', 'Biotin — 0.5%', 'Panthenol — 1%'],
    band: 'restore', nozzle: -1 },
  { id: 'advanced', name: 'ADVANCED', pos: [0, 0.9, -0.6], rot: [0, 0.0, 0.0], phase: 2.1,
    ingredients: ['Minoxidil — 8%', 'Finasteride — 0.25%', 'Caffeine — 1%', 'Biotin — 0.5%', 'Cetirizine — 0.5%', 'Tretinoin — 0.01%'],
    band: 'advanced', nozzle: 1 },
  { id: 'grace',    name: 'GRACE',    pos: [4.7, 0.2, 0], rot: [0, -0.35, -0.30], phase: 4.2,
    ingredients: ['Minoxidil — 5%', 'Saw Palmetto — 1%', 'Caffeine — 1%', 'Tretinoin — 0.01%', 'Melatonin — 0.1%', 'Panthenol — 1%'],
    band: 'grace', nozzle: 1 },
];

const BODY_R = 1.7, LABEL_Y0 = 0.9, LABEL_H = 8.0;

export async function mountBottles(container) {
  const canvas = document.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, /Mobi/.test(navigator.userAgent) ? 1.75 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 200);

  // ---------- studio environment (baked with PMREM) ----------
  const pmrem = new THREE.PMREMGenerator(renderer);
  const studio = new THREE.Scene();
  studio.add(new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.56, 0.55), side: THREE.BackSide })));
  const panel = (w, h, power, p) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(...p); m.lookAt(0, 0, 0); studio.add(m);
  };
  panel(22, 14, 3.4, [-22, 20, 20]);   // key softbox, off-axis
  panel(2.4, 34, 6, [30, 4, 12]);      // strip right
  panel(2.4, 34, 4, [-30, 4, 4]);      // strip left
  panel(30, 30, 1.6, [0, 40, 0]);      // top fill
  panel(30, 12, 1.4, [0, -6, 30]);     // front bounce
  scene.environment = pmrem.fromScene(studio, 0.03).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(-6, 10, 8); scene.add(key);

  // ---------- materials ----------
  const whitePlastic = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  const pumpPlastic = new THREE.MeshPhysicalMaterial({ color: 0xf6f6f4, roughness: 0.55 });
  const capGlass = new THREE.MeshPhysicalMaterial({
    color: 0xd9dfdb, roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02,
    transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.6 });
  const capRim = new THREE.MeshBasicMaterial({ color: 0x9aa39e, transparent: true, opacity: 0.16, side: THREE.BackSide, depthWrite: false });

  // ---------- shared geometry ----------
  const lathe = (pts, seg = 96) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
  const bodyGeo = lathe([[0, 0], [1.52, 0], [1.66, 0.05], [BODY_R, 0.2], [BODY_R, 9.3], [1.66, 9.62], [1.42, 9.95], [1.02, 10.15], [0.92, 10.3], [0.92, 10.5]]);
  const labelGeo = new THREE.CylinderGeometry(BODY_R + 0.004, BODY_R + 0.004, LABEL_H, 128, 1, true);
  const collarGeo = lathe([[0, 10.25], [1.06, 10.25], [1.1, 10.35], [1.1, 11.1], [1.04, 11.2], [0, 11.2]], 64);
  const stemGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.7, 24);
  const actGeo = lathe([[0, 0], [0.74, 0], [0.76, 0.08], [0.76, 1.0], [0.7, 1.14], [0.5, 1.2], [0, 1.22]], 64);
  const nozzleGeo = new THREE.CylinderGeometry(0.13, 0.15, 0.35, 16);
  const capGeo = lathe([[1.46, 10.05], [1.48, 10.15], [1.48, 13.95], [1.42, 14.28], [1.22, 14.44], [0.6, 14.5], [0, 14.52]], 96);

  await document.fonts.ready.catch(() => {});

  // ---------- bottles ----------
  const root = new THREE.Group(); scene.add(root);
  const bottles = [];
  const shadowTex = radialTexture('rgba(20,26,20,0.55)', 'rgba(20,26,20,0)');
  const FLOOR = -1.6;

  for (const p of PRODUCTS) {
    const g = new THREE.Group();
    const tilt = new THREE.Group(); g.add(tilt);
    tilt.add(new THREE.Mesh(bodyGeo, whitePlastic));
    const label = new THREE.Mesh(labelGeo, new THREE.MeshPhysicalMaterial({
      map: labelTexture(p, renderer), roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.15 }));
    label.position.y = LABEL_Y0 + LABEL_H / 2; label.rotation.y = Math.PI; tilt.add(label);
    tilt.add(new THREE.Mesh(collarGeo, pumpPlastic));
    const stem = new THREE.Mesh(stemGeo, pumpPlastic); stem.position.y = 11.5; tilt.add(stem);
    const act = new THREE.Group(); act.position.y = 11.7; tilt.add(act);
    act.add(new THREE.Mesh(actGeo, pumpPlastic));
    const nozzle = new THREE.Mesh(nozzleGeo, pumpPlastic);
    nozzle.rotation.z = Math.PI / 2; nozzle.position.set(0.86 * p.nozzle, 0.72, 0); act.add(nozzle);
    const tip = new THREE.Object3D(); tip.position.set(1.05 * p.nozzle, 0.72, 0); act.add(tip);
    const cap = new THREE.Mesh(capGeo, capGlass); cap.renderOrder = 2; tilt.add(cap);
    const rim = new THREE.Mesh(capGeo, capRim); rim.scale.setScalar(1.004); rim.renderOrder = 1; tilt.add(rim);

    tilt.position.y = -7.2; // pivot at bottle centre
    g.position.set(p.pos[0], p.pos[1] + 7.2 - 6.2, p.pos[2]);
    tilt.rotation.set(...p.rot);
    tilt.rotation.order = 'ZYX';

    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 2.2), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.set(p.pos[0], FLOOR - 6.2 + 0.0, p.pos[2]); root.add(shadow);

    root.add(g);
    g.traverse(o => { o.userData.bottle = bottles.length; });
    bottles.push({ p, g, tilt, act, tip, shadow, press: 0 });
  }

  // ---------- mist particles ----------
  const MAX = 900;
  const mistGeo = new THREE.BufferGeometry();
  const mPos = new Float32Array(MAX * 3), mAlpha = new Float32Array(MAX), mSize = new Float32Array(MAX);
  mistGeo.setAttribute('position', new THREE.BufferAttribute(mPos, 3));
  mistGeo.setAttribute('alpha', new THREE.BufferAttribute(mAlpha, 1));
  mistGeo.setAttribute('size', new THREE.BufferAttribute(mSize, 1));
  const mistMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { map: { value: radialTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)') }, scale: { value: 1 } },
    vertexShader: `attribute float alpha; attribute float size; varying float vA; uniform float scale;
      void main(){ vA = alpha; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = size * scale / -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform sampler2D map; varying float vA;
      void main(){ float a = texture2D(map, gl_PointCoord).a * vA; if (a < 0.003) discard; gl_FragColor = vec4(vec3(0.58,0.62,0.6), a); }`,
  });
  const mist = new THREE.Points(mistGeo, mistMat); mist.frustumCulled = false; scene.add(mist);
  const parts = Array.from({ length: MAX }, () => ({ life: 0, max: 1, v: new THREE.Vector3(), p: new THREE.Vector3(), s: 1 }));
  let cursor = 0;

  const tmpV = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), dir = new THREE.Vector3();
  function spray(i, sound = true) {
    const b = bottles[i]; b.press = 1; if (sound) hiss();
    b.tip.getWorldPosition(tmpV); scene.worldToLocal(tmpV);
    b.act.getWorldQuaternion(tmpQ);
    for (let k = 0; k < 280; k++) {
      const q = parts[cursor]; cursor = (cursor + 1) % MAX;
      dir.set(b.p.nozzle, 0.3 + (Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 0.7).normalize().applyQuaternion(tmpQ);
      q.p.copy(tmpV); q.v.copy(dir).multiplyScalar(7 + Math.random() * 9);
      q.max = q.life = 1.2 + Math.random() * 1.2; q.s = 0.5 + Math.random() * 1.2;
      q.delay = Math.random() * 0.18;
    }
  }

  // Web Audio "psst": filtered noise burst, no audio files.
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

  // ---------- interaction ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(-9, -9);
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let hovered = -1, userInteracted = false;
  const pick = () => {
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(bottles.map(b => b.g), true)[0];
    return hit ? hit.object.userData.bottle : -1;
  };
  canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    hovered = pick(); canvas.style.cursor = hovered >= 0 ? 'pointer' : 'default';
  });
  canvas.addEventListener('pointerleave', () => { hovered = -1; ndc.set(-9, -9); });
  canvas.addEventListener('click', () => { const i = pick(); if (i >= 0) { userInteracted = true; spray(i); } });
  window.addEventListener('pointermove', e => {
    pointer.tx = (e.clientX / innerWidth) * 2 - 1; pointer.ty = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });

  // ---------- layout: frame by size, not distance ----------
  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const half = THREE.MathUtils.degToRad(camera.fov / 2);
    const needH = 10.6, needW = 11.8; // half extents of the trio, in scene units
    const dist = Math.max(needH / Math.tan(half), needW / (Math.tan(half) * camera.aspect));
    camera.position.set(0, 2.2, dist);
    camera.lookAt(0, 0.4, 0);
    camera.updateProjectionMatrix();
    mistMat.uniforms.scale.value = h * renderer.getPixelRatio() * 0.9;
  }
  new ResizeObserver(resize).observe(container); resize();

  // ---------- loop: one clock drives everything ----------
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true, last = performance.now(), time = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(container);

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (!visible) return;
    time += reduce ? 0 : dt;

    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 4);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 4);
    root.rotation.y = pointer.x * 0.28;
    root.rotation.x = pointer.y * 0.06;
    scene.environmentRotation.set(pointer.y * 0.45, -pointer.x * 0.8, 0);

    bottles.forEach((b, i) => {
      const bob = Math.sin(time * 0.9 + b.p.phase) * 0.12;
      const lift = (hovered === i ? 0.35 : 0);
      b.g.userData.lift = THREE.MathUtils.damp(b.g.userData.lift || 0, lift, 8, dt);
      b.g.position.y = b.p.pos[1] + 1.0 + bob + b.g.userData.lift;
      b.tilt.rotation.y = b.p.rot[1] + Math.sin(time * 0.5 + b.p.phase) * 0.12;
      b.press = Math.max(0, b.press - dt * 4);
      b.act.position.y = 11.7 - Math.sin(b.press * Math.PI) * 0.22;
      const h = b.g.position.y - b.p.pos[1];
      b.shadow.material.opacity = 0.9 - h * 0.35;
      b.shadow.scale.setScalar(1 + h * 0.12);
    });

    for (let i = 0; i < MAX; i++) {
      const q = parts[i];
      if (q.life <= 0) { mAlpha[i] = 0; continue; }
      if (q.delay > 0) { q.delay -= dt; mAlpha[i] = 0; mPos.set([q.p.x, q.p.y, q.p.z], i * 3); continue; }
      q.life -= dt;
      q.v.multiplyScalar(Math.exp(-dt * 3.2)); q.v.y += dt * 0.25;
      q.p.addScaledVector(q.v, dt);
      const t = 1 - q.life / q.max;
      mPos[i * 3] = q.p.x; mPos[i * 3 + 1] = q.p.y; mPos[i * 3 + 2] = q.p.z;
      mAlpha[i] = Math.sin(Math.min(1, t * 6) * Math.PI / 2) * (1 - t) * 0.42;
      mSize[i] = (0.18 + t * 1.5) * q.s;
    }
    mistGeo.attributes.position.needsUpdate = true;
    mistGeo.attributes.alpha.needsUpdate = true;
    mistGeo.attributes.size.needsUpdate = true;

    renderer.render(scene, camera);
  }

  await renderer.compileAsync(scene, camera);
  container.appendChild(canvas);
  container.classList.add('is-live');
  requestAnimationFrame(frame);
  if (!reduce) {
    setTimeout(() => spray(1, false), 700);
    setTimeout(() => !userInteracted && spray(0, false), 1500);
    setTimeout(() => !userInteracted && spray(2, false), 2100);
  }
  return { spray };
}

// ---------- textures drawn in code ----------
function radialTexture(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, inner); g.addColorStop(1, outer); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function labelTexture(p, renderer) {
  const W = 2048, H = Math.round(W * LABEL_H / (2 * Math.PI * BODY_R)); // keep print proportions true to the cylinder
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const cx = W / 2, px = H / 80; // px per mm
  const serif = '"Newsreader", Georgia, serif', sans = '"DM Sans", Arial, sans-serif';
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#141414'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';

  // logo
  x.font = `600 ${7.5 * px}px ${serif}`; x.fillText('TR', cx, 9 * px);
  x.font = `600 ${1.9 * px}px ${sans}`; letter(x, 'TIRELS', cx, 11.6 * px, 0.25 * px);
  // name
  x.font = `600 ${7.2 * px}px ${serif}`; letter(x, 'HAIROIN', cx, 21.5 * px, 0.15 * px);
  // ingredients
  x.textAlign = 'left'; x.font = `500 ${1.85 * px}px ${sans}`;
  p.ingredients.forEach((t, i) => x.fillText(t, cx - 13.5 * px, (25.5 + i * 2.45) * px));
  // seal
  x.strokeStyle = '#1a1a1a'; x.lineWidth = 0.35 * px;
  x.beginPath(); x.arc(cx + 10.5 * px, 31 * px, 3.6 * px, 0, Math.PI * 2); x.stroke();
  x.beginPath(); x.arc(cx + 10.5 * px, 31 * px, 2.6 * px, 0, Math.PI * 2); x.stroke();
  x.fillStyle = '#1a1a1a'; x.beginPath(); x.arc(cx + 10.5 * px, 31 * px, 1.3 * px, 0, Math.PI * 2); x.fill();
  // product name
  x.textAlign = 'center'; x.fillStyle = '#141414';
  x.font = `700 ${3.6 * px}px ${sans}`; letter(x, p.name, cx, 43.5 * px, 0.1 * px);
  x.font = `400 ${2.6 * px}px ${serif}`; x.fillText('HAIR GROWTH', cx, 47.2 * px); x.fillText('SPRAY', cx, 50.2 * px);
  x.font = `400 ${1.4 * px}px ${sans}`; x.fillText('Stronger · Healthier · Fuller Hair', cx, 53 * px);

  // colour band
  const b0 = 55.5 * px, b1 = 74 * px;
  if (p.band === 'restore') {
    x.fillStyle = '#121212'; x.fillRect(0, b0, W, b1 - b0);
    follicle(x, cx, b0, b1, px, '#d9a441', '#c8692c', '#e7e2d6');
  } else if (p.band === 'advanced') {
    for (let y = b0; y < b1; y += 1.1 * px) for (let xx = (Math.round(y) % 2) * 0.55 * px; xx < W; xx += 1.1 * px) {
      const t = (y - b0) / (b1 - b0); x.fillStyle = '#5cb82e';
      x.beginPath(); x.arc(xx, y, Math.max(0.05, t * 0.62) * px, 0, Math.PI * 2); x.fill();
    }
    follicle(x, cx, b0, b1, px, '#2f8a1f', '#5cc23a', '#1a1a1a');
  } else {
    const g = x.createLinearGradient(0, b0, 0, b1); g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, '#f7b3d6'); g.addColorStop(1, '#df1f86');
    x.fillStyle = g; x.fillRect(0, b0, W, b1 - b0);
    x.fillStyle = 'rgba(255,255,255,0.55)'; x.beginPath(); x.moveTo(0, b0 + 9 * px);
    x.bezierCurveTo(W * 0.3, b0 + 4 * px, W * 0.6, b0 + 14 * px, W, b0 + 7 * px); x.lineTo(W, b0 + 9 * px);
    x.bezierCurveTo(W * 0.6, b0 + 16 * px, W * 0.3, b0 + 6 * px, 0, b0 + 11 * px); x.fill();
    follicle(x, cx, b0, b1, px, '#c2186f', '#ee5aa8', '#1a1a1a');
  }
  // base stripes
  x.fillStyle = '#141414';
  [75, 76.6, 78.2].forEach(y => x.fillRect(0, y * px, W, 0.55 * px));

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

// Simplified hair-follicle mark: skin line, bulb, hair strand and a leaf.
function follicle(x, cx, b0, b1, px, leaf, leafLight, ink) {
  const base = b1 - 4.5 * px;
  x.strokeStyle = ink; x.lineCap = 'round';
  x.lineWidth = 0.4 * px; x.beginPath(); x.moveTo(cx - 9 * px, base); x.quadraticCurveTo(cx, base + 1.6 * px, cx + 9 * px, base); x.stroke();
  x.fillStyle = ink; x.beginPath(); x.ellipse(cx, base + 0.3 * px, 1.2 * px, 1.5 * px, 0, 0, Math.PI * 2); x.fill();
  x.lineWidth = 0.55 * px; x.beginPath(); x.moveTo(cx, base);
  x.bezierCurveTo(cx - 0.5 * px, base - 5 * px, cx + 0.8 * px, base - 8 * px, cx + 1.2 * px, base - 10.5 * px); x.stroke();
  const lx = cx + 1.2 * px, ly = base - 10.5 * px;
  const g = x.createLinearGradient(lx, ly, lx + 4 * px, ly - 3 * px); g.addColorStop(0, leaf); g.addColorStop(1, leafLight);
  x.fillStyle = g; x.beginPath(); x.moveTo(lx, ly);
  x.quadraticCurveTo(lx + 0.6 * px, ly - 3.6 * px, lx + 4.2 * px, ly - 3.4 * px);
  x.quadraticCurveTo(lx + 3.4 * px, ly - 0.2 * px, lx, ly); x.fill();
}
