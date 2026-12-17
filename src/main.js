import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import './style.css';
import { HOTSPOTS } from './content.js';
import {
  createMaterials,
  setThemeMaterials,
  buildBuilding,
  buildRecepcion,
  buildAlmacen,
  buildMezcla,
  buildHidrolisis,
  buildSecador,
  buildTamizado,
  buildEnvasado,
  buildDespacho,
  buildOficina,
  buildRiles,
} from './models.js';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const host = document.getElementById('scene');
const hotspotLayer = document.getElementById('hotspots');
const card = document.getElementById('card');
const overlay = document.getElementById('screen-app');
const backBtn = document.getElementById('screen-back');
const themeBtn = document.getElementById('theme-toggle');
const pccFrame = document.getElementById('pcc-frame');
const PCC_URL = `${import.meta.env.BASE_URL}pcc.html`;

/* =========================================================
   Renderer, escena, cámara y controles
   ========================================================= */
const isSmall = Math.min(window.innerWidth, window.innerHeight) < 700;
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
host.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 400);
camera.position.set(38, 30, 42);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(1.5, 1.5, 2);
controls.enablePan = false;
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 14;
controls.maxDistance = 75;
controls.minPolarAngle = 0.3;
controls.maxPolarAngle = 1.36;
controls.minAzimuthAngle = -0.45;
controls.maxAzimuthAngle = 1.95;
controls.autoRotate = !reduceMotion;
controls.autoRotateSpeed = 0.45;
controls.update();

const hemi = new THREE.HemisphereLight(0xffffff, 0xb8c6c6, 0.7);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.position.set(22, 40, 24);
sun.castShadow = true;
sun.shadow.mapSize.set(isSmall ? 1024 : 2048, isSmall ? 1024 : 2048);
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.02;
Object.assign(sun.shadow.camera, { left: -36, right: 36, top: 30, bottom: -30, near: 5, far: 110 });
scene.add(sun);

/* =========================================================
   Modelo
   ========================================================= */
const m = createMaterials();
const office = buildOficina(m);
const groups = [
  buildBuilding(m),
  buildRecepcion(m),
  buildAlmacen(m),
  buildMezcla(m),
  buildHidrolisis(m),
  buildSecador(m),
  buildTamizado(m),
  buildEnvasado(m),
  buildDespacho(m),
  office.group,
  buildRiles(m),
];
groups.forEach((g) => scene.add(g));
scene.updateMatrixWorld(true);

const pickables = [];
const occluders = [];
scene.traverse((o) => {
  if (!o.isMesh) return;
  const st = o.userData.station;
  if (st && st !== 'edificio') pickables.push(o);
  if (o.userData.occluder) occluders.push(o);
});

/* ---------- Líneas animadas: flujo de proceso y registros ---------- */
function dashTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 4;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, 34, 4);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const flowLines = [];
function addFlow(points, color, radius, dashLen, speed, curveType = 'catmullrom') {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, curveType, 0.4);
  const tex = dashTexture();
  tex.repeat.x = curve.getLength() / dashLen;
  const mat = new THREE.MeshBasicMaterial({ color, map: tex, transparent: true, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 300, radius, 8, false), mat);
  mesh.renderOrder = 3;
  scene.add(mesh);
  flowLines.push({ tex, speed, mat });
  return mesh;
}

// Recorrido del producto, sobre el piso
addFlow(
  [
    [-21.5, 0.08, 7.5],
    [-16.5, 0.08, 5.5],
    [-15.2, 0.08, -2.5],
    [-12, 0.08, -5.8],
    [-8.5, 0.08, -5.4],
    [-6.4, 0.08, 0.5],
    [-4.5, 0.08, 1.6],
    [-1.5, 0.08, -1.3],
    [3, 0.08, -1.0],
    [6.2, 0.08, 1.2],
    [9.2, 0.08, 3.4],
    [12, 0.08, 5.8],
    [15.5, 0.08, 6.2],
    [18.2, 0.08, 9.6],
  ],
  0xe0a526,
  0.11,
  0.9,
  0.55,
);

// Registros que llegan a la oficina (controles PCC)
const officeIn = [17.4, 3.0, -9.0];
const arc = (from) => {
  const mid = [(from[0] + officeIn[0]) / 2, Math.max(from[1], officeIn[1]) + 4.5, (from[2] + officeIn[2]) / 2];
  return addFlow([from, mid, officeIn], 0x6a55a8, 0.035, 0.5, 0.9, 'centripetal');
};
arc([-10, 3.9, -8.5]);
arc([4.5, 3.0, -3.3]);
arc([11.3, 4.0, 4.2]);

/* ---------- App de Control PCC dentro del monitor ---------- */
function syncFrameTheme() {
  try {
    const doc = pccFrame.contentDocument;
    if (doc?.documentElement) doc.documentElement.dataset.theme = document.documentElement.dataset.theme;
  } catch {
    /* la app no está disponible todavía */
  }
}
pccFrame.addEventListener('load', () => {
  syncFrameTheme();
  try {
    // Esc dentro de la app también cierra la pantalla
    pccFrame.contentWindow.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeScreen();
    });
  } catch {
    /* sin acceso al documento */
  }
});

/* =========================================================
   Tema claro / oscuro
   ========================================================= */
function applyTheme(theme) {
  const dark = theme === 'dark';
  document.documentElement.dataset.theme = theme;
  setThemeMaterials(m, dark);
  hemi.intensity = dark ? 0.45 : 0.7;
  sun.intensity = dark ? 1.25 : 1.6;
  renderer.toneMappingExposure = dark ? 0.9 : 1.0;
  themeBtn.textContent = dark ? 'Tema claro' : 'Tema oscuro';
  syncFrameTheme();
  themeBtn.setAttribute('aria-pressed', String(dark));
  try {
    localStorage.setItem('inasec-theme', theme);
  } catch {
    /* sin almacenamiento */
  }
}
let savedTheme = null;
try {
  savedTheme = localStorage.getItem('inasec-theme');
} catch {
  /* sin almacenamiento */
}
applyTheme(savedTheme === 'dark' ? 'dark' : 'light');
themeBtn.addEventListener('click', () =>
  applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'),
);

/* =========================================================
   Hotspots y card
   ========================================================= */
const spots = HOTSPOTS.map((h) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'hotspot';
  btn.style.setProperty('--c', h.color);
  btn.setAttribute('aria-label', h.title);
  btn.setAttribute('aria-describedby', 'card');
  if (h.action) btn.setAttribute('aria-haspopup', 'dialog');
  btn.innerHTML = '<span class="hotspot-dot"></span>';
  hotspotLayer.appendChild(btn);
  return { ...h, btn, anchor: new THREE.Vector3(...h.anchor), x: 0, y: 0, visible: false, occluded: false };
});
const spotById = Object.fromEntries(spots.map((s) => [s.id, s]));

let hoverId = null;
let pinnedId = null;
let cardOver = false;
let hideTimer = 0;
let shownId = null;
let lastPointerType = 'mouse';

window.addEventListener('pointerdown', (e) => (lastPointerType = e.pointerType), { capture: true });

function renderCard(s) {
  card.style.setProperty('--c', s.color);
  card.innerHTML = `
    <p class="card-kicker">${s.kicker}</p>
    <h2 class="card-title">${s.title}</h2>
    <p class="card-text">${s.text}</p>
    ${s.action ? `<button type="button" class="card-action">${s.action}</button>` : ''}
  `;
  const act = card.querySelector('.card-action');
  if (act) act.addEventListener('click', openScreen);
}

function activeId() {
  return pinnedId ?? hoverId;
}

function updateCardContent() {
  const id = activeId();
  if (id === shownId) return;
  shownId = id;
  spots.forEach((s) => s.btn.classList.toggle('is-active', s.id === id));
  if (!id) {
    card.classList.remove('is-open');
    return;
  }
  renderCard(spotById[id]);
  card.classList.add('is-open');
}

function setHover(id) {
  clearTimeout(hideTimer);
  if (id) {
    hoverId = id;
    updateCardContent();
  } else {
    hideTimer = setTimeout(() => {
      if (!cardOver) {
        hoverId = null;
        updateCardContent();
      }
    }, 140);
  }
}

function setPinned(id) {
  pinnedId = id;
  updateCardContent();
}

function stopAutoRotate() {
  controls.autoRotate = false;
}

spots.forEach((s) => {
  s.btn.addEventListener('mouseenter', () => setHover(s.id));
  s.btn.addEventListener('mouseleave', () => setHover(null));
  s.btn.addEventListener('focus', () => {
    if (lastPointerType !== 'touch') setPinned(s.id);
  });
  s.btn.addEventListener('blur', () => {
    setTimeout(() => {
      if (!card.contains(document.activeElement) && pinnedId === s.id && lastPointerType !== 'touch') setPinned(null);
    }, 0);
  });
  s.btn.addEventListener('click', () => {
    stopAutoRotate();
    if (lastPointerType === 'touch') {
      if (pinnedId === s.id) {
        if (s.action) openScreen();
        else setPinned(null);
      } else setPinned(s.id);
      return;
    }
    if (s.action) openScreen();
    else setPinned(pinnedId === s.id ? null : s.id);
  });
});
card.addEventListener('mouseenter', () => {
  cardOver = true;
  clearTimeout(hideTimer);
});
card.addEventListener('mouseleave', () => {
  cardOver = false;
  setHover(null);
});

/* ---------- Hover y toque sobre las mallas ---------- */
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
let downAt = null;
let dragging = false;

function pickStation(clientX, clientY) {
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  raycaster.far = Infinity;
  const hit = raycaster.intersectObjects(pickables, false)[0];
  return hit ? hit.object.userData.station : null;
}

renderer.domElement.addEventListener('pointerdown', (e) => {
  downAt = { x: e.clientX, y: e.clientY };
  dragging = false;
  stopAutoRotate();
});
renderer.domElement.addEventListener('pointermove', (e) => {
  if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6) dragging = true;
  if (e.pointerType !== 'mouse' || downAt || focusState !== 'none') return;
  const id = pickStation(e.clientX, e.clientY);
  renderer.domElement.style.cursor = id ? 'pointer' : '';
  if (id && spotById[id]) setHover(id);
  else if (hoverId && !id) setHover(null);
});
renderer.domElement.addEventListener('pointerup', (e) => {
  const wasDrag = dragging;
  downAt = null;
  dragging = false;
  if (wasDrag || focusState !== 'none') return;
  const id = pickStation(e.clientX, e.clientY);
  if (e.pointerType === 'mouse') {
    if (id === 'oficina') openScreen();
    else if (!id) setPinned(null);
    return;
  }
  // Toque: primer toque muestra la card, segundo abre la pantalla
  if (!id || !spotById[id]) return setPinned(null);
  if (pinnedId === id && spotById[id].action) openScreen();
  else setPinned(id);
});
renderer.domElement.addEventListener('pointerleave', () => {
  if (hoverId && !cardOver) setHover(null);
});
controls.addEventListener('start', stopAutoRotate);

/* =========================================================
   Foco en la pantalla de la oficina: none → in → open → out
   ========================================================= */
let focusState = 'none';
const tween = { t: 0, dur: 1.4, fromPos: new THREE.Vector3(), toPos: new THREE.Vector3(), fromTgt: new THREE.Vector3(), toTgt: new THREE.Vector3() };
const saved = { pos: new THREE.Vector3(), tgt: new THREE.Vector3() };
const lookNow = new THREE.Vector3();
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function screenGoal(outPos, outTgt) {
  const center = new THREE.Vector3();
  office.screen.getWorldPosition(center);
  const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(office.screen.getWorldQuaternion(new THREE.Quaternion()));
  const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const margin = 1.14;
  const dH = (office.screenH * margin * camera.zoom) / (2 * tanHalf);
  const dW = (office.screenW * margin * camera.zoom) / (2 * tanHalf * camera.aspect);
  outTgt.copy(center);
  outPos.copy(center).addScaledVector(normal, Math.max(dH, dW));
}

function startTween(toPos, toTgt) {
  tween.t = 0;
  tween.fromPos.copy(camera.position);
  tween.fromTgt.copy(focusState === 'out' ? tween.toTgt : controls.target);
  tween.toPos.copy(toPos);
  tween.toTgt.copy(toTgt);
  tween.dur = reduceMotion ? 0 : 1.4;
}

function openScreen() {
  if (focusState !== 'none') return;
  stopAutoRotate();
  setPinned(null);
  hoverId = null;
  updateCardContent();
  saved.pos.copy(camera.position);
  saved.tgt.copy(controls.target);
  controls.enabled = false;
  document.body.classList.add('is-focusing');
  const pos = new THREE.Vector3();
  const tgt = new THREE.Vector3();
  screenGoal(pos, tgt);
  focusState = 'in';
  if (!pccFrame.getAttribute('src')) pccFrame.src = PCC_URL; // se carga mientras viaja la cámara
  startTween(pos, tgt);
}

function closeScreen() {
  if (focusState !== 'open') return;
  overlay.hidden = true;
  backBtn.hidden = true;
  focusState = 'out';
  startTween(saved.pos, saved.tgt);
}

function finishTween() {
  if (focusState === 'in') {
    focusState = 'open';
    overlay.hidden = false;
    backBtn.hidden = false;
    alignOverlay();
    pccFrame.focus({ preventScroll: true });
  } else if (focusState === 'out') {
    focusState = 'none';
    controls.enabled = true;
    controls.update();
    document.body.classList.remove('is-focusing');
    // No se devuelve el foco al hotspot para que la card no quede abierta.
    document.activeElement?.blur?.();
  }
}

const corner = new THREE.Vector3();
const APP_W = 1280;
function alignOverlay() {
  const w = office.screenW / 2;
  const h = office.screenH / 2;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  [[-w, -h], [w, -h], [w, h], [-w, h]].forEach(([x, y]) => {
    corner.set(x, y, 0);
    office.screen.localToWorld(corner);
    corner.project(camera);
    const px = (corner.x * 0.5 + 0.5) * window.innerWidth;
    const py = (-corner.y * 0.5 + 0.5) * window.innerHeight;
    minX = Math.min(minX, px);
    maxX = Math.max(maxX, px);
    minY = Math.min(minY, py);
    maxY = Math.max(maxY, py);
  });
  // La app se dibuja a 1280 × 800 y se escala al tamaño del monitor.
  // Si el monitor queda muy chico (celular), la app ocupa la pantalla completa.
  let L = minX;
  let T = minY;
  let W = maxX - minX;
  let H = maxY - minY;
  const compact = W < 720;
  overlay.classList.toggle('is-full', compact);
  if (compact) {
    L = 0;
    T = 64;
    W = window.innerWidth;
    H = window.innerHeight - 64;
    Object.assign(pccFrame.style, { width: '100%', height: '100%', transform: 'none' });
  } else {
    const scale = W / APP_W;
    Object.assign(pccFrame.style, { width: `${APP_W}px`, height: `${H / scale}px`, transform: `scale(${scale})` });
  }
  Object.assign(overlay.style, { left: `${L}px`, top: `${T}px`, width: `${W}px`, height: `${H}px` });
}

backBtn.addEventListener('click', closeScreen);
window.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (focusState === 'open') closeScreen();
  else if (pinnedId || hoverId) {
    pinnedId = null;
    hoverId = null;
    updateCardContent();
  }
});

/* =========================================================
   Proyección de hotspots y posición de la card
   ========================================================= */
const proj = new THREE.Vector3();
const camPos = new THREE.Vector3();
const dir = new THREE.Vector3();
let frame = 0;

function updateHotspots() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const doOcclusion = frame % 4 === 0;
  camera.getWorldPosition(camPos);

  spots.forEach((s) => {
    proj.copy(s.anchor).project(camera);
    s.x = (proj.x * 0.5 + 0.5) * vw;
    s.y = (-proj.y * 0.5 + 0.5) * vh;
    s.depth = proj.z;
    s.onScreen = proj.z < 1 && s.x > 8 && s.x < vw - 8 && s.y > 8 && s.y < vh - 8;
    if (doOcclusion) {
      dir.subVectors(s.anchor, camPos);
      const dist = dir.length();
      raycaster.set(camPos, dir.normalize());
      raycaster.far = dist - 0.25;
      const hit = raycaster.intersectObjects(occluders, false).find((h) => h.object.userData.station !== s.id);
      s.occluded = Boolean(hit);
    }
  });

  // Regla de separación: si dos puntos quedan a menos de 30 px, se oculta el más lejano.
  const order = spots.filter((s) => s.onScreen && !s.occluded).sort((a, b) => a.depth - b.depth);
  const shown = [];
  order.forEach((s) => {
    if (shown.every((o) => Math.hypot(o.x - s.x, o.y - s.y) >= 30)) shown.push(s);
  });
  spots.forEach((s) => {
    s.visible = shown.includes(s);
    s.btn.style.transform = `translate(${s.x}px, ${s.y}px)`;
    s.btn.classList.toggle('is-hidden', !s.visible);
    s.btn.tabIndex = s.visible ? 0 : -1;
  });

  // Card: arriba o abajo del punto, dentro de la pantalla
  const id = activeId();
  if (id && !spotById[id].visible && !card.contains(document.activeElement)) {
    pinnedId = null;
    hoverId = null;
    updateCardContent();
  }
  if (id && card.classList.contains('is-open')) {
    const s = spotById[id];
    const cw = card.offsetWidth;
    const ch = card.offsetHeight;
    const gap = 22;
    let x = Math.min(Math.max(s.x - cw / 2, 10), vw - cw - 10);
    let y = s.y - ch - gap;
    if (y < 64) y = s.y + gap;
    y = Math.min(Math.max(y, 10), vh - ch - 10);
    card.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }
}

/* =========================================================
   Tamaño y bucle
   ========================================================= */
function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // En pantallas angostas se aleja la cámara con zoom proporcional al aspecto.
  camera.zoom = camera.aspect < 1.25 ? THREE.MathUtils.clamp(camera.aspect * 1.05, 0.46, 1) : 1;
  camera.updateProjectionMatrix();
  if (focusState === 'open') {
    const pos = new THREE.Vector3();
    const tgt = new THREE.Vector3();
    screenGoal(pos, tgt);
    camera.position.copy(pos);
    camera.lookAt(tgt);
    tween.toPos.copy(pos);
    tween.toTgt.copy(tgt);
    camera.updateMatrixWorld();
    alignOverlay();
  }
}
// Vista inicial: en pantallas verticales se mira desde el costado para que la planta,
// que es más larga que ancha, quede a lo alto de la pantalla.
function initialView() {
  const portrait = window.innerWidth / window.innerHeight < 0.9;
  if (portrait) controls.target.set(3, 1.5, -0.5);
  const s = portrait ? new THREE.Spherical(66, 0.78, 1.08) : new THREE.Spherical(62, 1.0, 0.78);
  camera.position.setFromSpherical(s).add(controls.target);
  controls.update();
}
resize();
initialView();
window.addEventListener('resize', resize);

const clock = new THREE.Clock();
let first = true;
function loop() {
  const dt = Math.min(clock.getDelta(), 0.1);
  frame++;

  if (focusState === 'in' || focusState === 'out') {
    tween.t = tween.dur === 0 ? 1 : Math.min(tween.t + dt / tween.dur, 1);
    const e = easeInOutCubic(tween.t);
    camera.position.lerpVectors(tween.fromPos, tween.toPos, e);
    lookNow.lerpVectors(tween.fromTgt, tween.toTgt, e);
    camera.lookAt(lookNow);
    if (tween.t >= 1) finishTween();
  } else if (focusState === 'none') {
    // Auto-rotación de ida y vuelta dentro de los límites de azimut
    if (controls.autoRotate) {
      const az = controls.getAzimuthalAngle();
      if (az > controls.maxAzimuthAngle - 0.06) controls.autoRotateSpeed = Math.abs(controls.autoRotateSpeed);
      if (az < controls.minAzimuthAngle + 0.06) controls.autoRotateSpeed = -Math.abs(controls.autoRotateSpeed);
    }
    controls.update();
  }

  if (!reduceMotion) flowLines.forEach((f) => (f.tex.offset.x -= dt * f.speed));

  renderer.render(scene, camera);
  if (focusState === 'none') updateHotspots();
  else if (focusState === 'open') alignOverlay();

  if (first) {
    first = false;
    document.body.classList.add('is-ready');
  }
  requestAnimationFrame(loop);
}
loop();

// Exposición mínima para pruebas automatizadas
window.__tour = {
  spots: () => spots.map((s) => ({ id: s.id, x: s.x, y: s.y, visible: s.visible })),
  state: () => focusState,
};
