import * as THREE from 'three';

/* =========================================================
   Materiales. Los que dependen del tema se actualizan en setThemeMaterials().
   ========================================================= */
export function createMaterials() {
  const std = (color, metalness = 0.1, roughness = 0.7, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness, ...extra });
  return {
    steel: std(0xd6dbdd, 0.75, 0.3),
    steelDark: std(0x9fa9ad, 0.7, 0.4),
    frame: std(0x2a383d, 0.3, 0.6),
    box: std(0xc6ccce, 0.4, 0.5),
    motor: std(0x3b6f9c, 0.4, 0.45),
    floor: std(0xd5dddb, 0.05, 0.85),
    ground: std(0xb9c3c1, 0, 1),
    wall: std(0xe4e8e6, 0, 0.95),
    wallBand: std(0x2f6663, 0.1, 0.8),
    door: std(0x8f9a9c, 0.5, 0.5),
    yellow: std(0xe0a526, 0.1, 0.6),
    red: std(0xc2412d, 0.2, 0.5),
    wood: std(0xb08a5a, 0, 0.9),
    sack: std(0xe7dcc4, 0, 0.95),
    sackKraft: std(0xc9a77a, 0, 0.95),
    wrap: new THREE.MeshPhysicalMaterial({ color: 0xf2f5f5, roughness: 0.25, transparent: true, opacity: 0.82 }),
    rack: std(0x2f6a9e, 0.4, 0.5),
    rackBeam: std(0xe07a26, 0.3, 0.5),
    white: std(0xf1f3f2, 0.2, 0.5),
    water: std(0x3c7f8a, 0.2, 0.15),
    rubber: std(0x22292b, 0, 0.9),
    cab: std(0x2f6663, 0.3, 0.45),
    desk: std(0xe9e4da, 0, 0.8),
    screen: new THREE.MeshBasicMaterial({ color: 0x1a2c31 }),
    belt: std(0x3a4447, 0.1, 0.8),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x6c9b98,
      transparent: true,
      opacity: 0.28,
      roughness: 0.15,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    officeGlass: new THREE.MeshPhysicalMaterial({
      color: 0xa9c7c9,
      transparent: true,
      opacity: 0.22,
      roughness: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    edge: new THREE.LineBasicMaterial({ color: 0x4a7a77 }),
  };
}

export function setThemeMaterials(m, dark) {
  m.floor.color.set(dark ? 0x3a4649 : 0xd5dddb);
  m.ground.color.set(dark ? 0x253033 : 0xb9c3c1);
  m.wall.color.set(dark ? 0x4a5558 : 0xe4e8e6);
  m.desk.color.set(dark ? 0x6b6760 : 0xe9e4da);
  m.edge.color.set(dark ? 0x7fb5b0 : 0x4a7a77);
}

/* =========================================================
   Kit de primitivas. Cada malla queda marcada con la estación
   a la que pertenece (para hover y oclusión de hotspots).
   ========================================================= */
function kit(group, station) {
  const add = (mesh, { cast = true, occluder = true } = {}) => {
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    mesh.userData.station = station;
    mesh.userData.occluder = occluder;
    group.add(mesh);
    return mesh;
  };
  // Cilindro/cono vertical. y = base.
  const cyl = (rTop, rBot, h, x, y, z, mat, seg = 32, opts) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), mat);
    mesh.position.set(x, y + h / 2, z);
    return add(mesh, opts);
  };
  // Caja. y = base.
  const box = (w, h, d, x, y, z, mat, opts) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y + h / 2, z);
    return add(mesh, opts);
  };
  // Tubo recto entre dos puntos.
  const pipe = (a, b, r, mat, opts) => {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const dir = new THREE.Vector3().subVectors(vb, va);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, dir.length(), 12), mat);
    mesh.position.copy(va).addScaledVector(dir, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return add(mesh, opts);
  };
  // Ducto curvo por puntos.
  const duct = (pts, r, mat, opts) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.1);
    return add(new THREE.Mesh(new THREE.TubeGeometry(curve, 120, r, 16, false), mat), opts);
  };
  // Cilindro horizontal a lo largo de X o Z.
  const hcyl = (r, len, x, y, z, mat, axis = 'x', seg = 32, opts) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
    if (axis === 'x') mesh.rotation.z = Math.PI / 2;
    else mesh.rotation.x = Math.PI / 2;
    mesh.position.set(x, y, z);
    return add(mesh, opts);
  };
  return { add, cyl, box, pipe, duct, hcyl };
}

const station = (id, x = 0, z = 0) => {
  const g = new THREE.Group();
  g.name = id;
  g.position.set(x, 0, z);
  return g;
};

/* ---------- Pallets con carga ---------- */
function pallet(k, m, x, z, load = 'sacks', rows = 3) {
  k.box(1.2, 0.14, 1.0, x, 0, z, m.wood);
  if (load === 'sacks') {
    for (let r = 0; r < rows; r++) {
      const mat = r % 2 ? m.sackKraft : m.sack;
      k.box(0.56, 0.22, 0.95, x - 0.29, 0.14 + r * 0.23, z, mat);
      k.box(0.56, 0.22, 0.95, x + 0.29, 0.14 + r * 0.23, z, mat);
    }
  } else if (load === 'wrapped') {
    k.box(1.18, 1.1, 0.98, x, 0.14, z, m.wrap);
  } else if (load === 'ibc') {
    k.box(1.0, 1.0, 0.95, x, 0.14, z, m.white);
    // jaula
    [-0.5, 0.5].forEach((dx) => [-0.48, 0.48].forEach((dz) => k.box(0.04, 1.02, 0.04, x + dx, 0.14, z + dz, m.steelDark)));
    k.box(1.04, 0.04, 0.04, x, 0.64, z + 0.48, m.steelDark);
    k.box(1.04, 0.04, 0.04, x, 0.64, z - 0.48, m.steelDark);
  }
}

/* =========================================================
   Edificio: piso, muros en corte, puertas, ambientación
   ========================================================= */
export function buildBuilding(m) {
  const g = station('edificio');
  const k = kit(g, 'edificio');

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), m.ground);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.16;
  ground.receiveShadow = true;
  g.add(ground);

  const floor = k.box(48, 0.16, 28, 0, -0.16, 0, m.floor, { cast: false, occluder: false });
  floor.receiveShadow = true;

  // Muro trasero (z = -14) y muro izquierdo (x = -24), en corte a 7 m.
  k.box(48, 7, 0.3, 0, 0, -14.15, m.wall);
  k.box(0.3, 7, 28.3, -24.15, 0, 0, m.wall);
  k.box(48, 0.5, 0.32, 0, 5.6, -14.15, m.wallBand, { occluder: false });
  k.box(0.32, 0.5, 28.3, -24.15, 5.6, 0, m.wallBand, { occluder: false });

  // Pilares metálicos
  for (let x = -24; x <= 24; x += 8) k.box(0.35, 7.2, 0.35, x, 0, -13.85, m.frame);
  for (let z = -6; z <= 14; z += 8) k.box(0.35, 7.2, 0.35, -23.85, 0, z, m.frame);

  // Portón de recepción (muro izquierdo)
  k.box(0.1, 4.6, 5, -23.95, 0, 7.5, m.door, { occluder: false });
  for (let i = 0; i < 9; i++) k.box(0.12, 0.04, 5, -23.9, 0.5 + i * 0.5, 7.5, m.steelDark, { cast: false, occluder: false });
  k.box(0.12, 0.3, 5.4, -23.9, 4.6, 7.5, m.yellow, { cast: false, occluder: false });

  // Tableros eléctricos en muro trasero
  [-4.5, -3.6].forEach((x) => k.box(0.8, 2.0, 0.4, x - 14, 0, -13.75, m.box));

  // Extintores
  const ext = (x, z) => {
    k.cyl(0.12, 0.12, 0.55, x, 0.9, z, m.red, 12, { occluder: false });
    k.box(0.5, 0.04, 0.04, x, 1.55, z, m.red, { cast: false, occluder: false });
  };
  ext(-12, -13.75);
  ext(6, -13.75);
  ext(-23.75, -2);

  // Pasillos peatonales (líneas amarillas en el piso)
  const line = (w, d, x, z) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m.yellow);
    p.rotation.x = -Math.PI / 2;
    p.position.set(x, 0.012, z);
    p.receiveShadow = true;
    g.add(p);
  };
  line(44, 0.12, 0, 11.5);
  line(44, 0.12, 0, 13.0);
  line(0.12, 22, -15.5, 0);

  return g;
}

/* =========================================================
   Recepción: pallets de sacos e IBC junto al portón
   ========================================================= */
export function buildRecepcion(m) {
  const g = station('recepcion', -19.5, 7.5);
  const k = kit(g, 'recepcion');
  pallet(k, m, -1.5, -1.8, 'sacks', 4);
  pallet(k, m, 0, -1.8, 'sacks', 3);
  pallet(k, m, -1.5, 0.1, 'ibc');
  pallet(k, m, 0, 0.1, 'ibc');
  pallet(k, m, 1.5, 1.6, 'wrapped');
  // Báscula de piso
  k.box(1.6, 0.08, 1.6, 2.3, 0, -1.2, m.steelDark, { cast: false });
  k.box(0.1, 1.1, 0.1, 3.2, 0, -2.1, m.frame);
  k.box(0.4, 0.3, 0.12, 3.2, 1.1, -2.1, m.box);
  // Transpaleta
  k.box(0.55, 0.08, 1.2, 1.6, 0.05, -0.4, m.yellow);
  k.box(0.08, 1.0, 0.08, 1.6, 0.1, -1.05, m.frame);
  return g;
}

/* =========================================================
   Bodega de materias primas: racks selectivos
   ========================================================= */
export function buildAlmacen(m) {
  const g = station('almacen', -19, -8.5);
  const k = kit(g, 'almacen');
  const rack = (x0, z0) => {
    const len = 7.6;
    const levels = [0.15, 1.9, 3.65];
    for (let i = 0; i <= 3; i++) {
      const z = z0 - len / 2 + (i * len) / 3;
      k.box(0.09, 5.4, 0.09, x0 - 0.55, 0, z, m.rack);
      k.box(0.09, 5.4, 0.09, x0 + 0.55, 0, z, m.rack);
    }
    levels.slice(1).forEach((y) => {
      k.box(0.08, 0.12, len, x0 - 0.55, y - 0.12, z0, m.rackBeam);
      k.box(0.08, 0.12, len, x0 + 0.55, y - 0.12, z0, m.rackBeam);
    });
    levels.forEach((y, li) => {
      for (let b = 0; b < 3; b++) {
        if ((b + li + Math.round(x0)) % 4 === 3) continue; // huecos para que se vea real
        const z = z0 - len / 2 + (b + 0.5) * (len / 3);
        const gp = new THREE.Group();
        gp.position.set(0, y, 0);
        g.add(gp);
        const kk = kit(gp, 'almacen');
        const swap = (b + li) % 3;
        pallet(kk, m, x0, z, swap === 0 ? 'ibc' : 'sacks', 3);
      }
    });
  };
  rack(-2.6, 0);
  rack(1.4, 0);
  return g;
}

/* =========================================================
   Fraccionamiento y mezcla: mezcladora de cintas + báscula
   ========================================================= */
export function buildMezcla(m) {
  const g = station('mezcla', -10, -8.5);
  const k = kit(g, 'mezcla');
  // Estructura
  [-1.6, 1.6].forEach((x) => [-0.7, 0.7].forEach((z) => k.box(0.14, 1.6, 0.14, x, 0, z, m.frame)));
  k.box(3.6, 0.12, 1.7, 0, 1.6, 0, m.frame);
  // Artesa en U (cilindro horizontal + tapa)
  k.hcyl(0.85, 3.4, 0, 2.55, 0, m.steel, 'x', 40);
  k.box(3.4, 0.85, 1.7, 0, 2.55, 0, m.steel);
  k.box(3.5, 0.06, 1.8, 0, 3.4, 0, m.steelDark);
  // Boca de carga
  k.box(0.9, 0.35, 0.9, -0.7, 3.46, 0, m.steel);
  // Motorreductor
  k.box(0.7, 0.6, 0.6, 2.15, 2.25, 0, m.box);
  k.hcyl(0.26, 0.7, 2.85, 2.55, 0, m.motor, 'x');
  // Válvula de descarga
  k.cyl(0.18, 0.28, 0.5, 0, 1.2, 0, m.steelDark);
  // Mesa de fraccionamiento y báscula
  k.box(1.8, 0.9, 0.9, 0, 0, 2.3, m.steel);
  k.box(0.6, 0.06, 0.6, -0.4, 0.9, 2.3, m.steelDark);
  k.box(0.35, 0.25, 0.08, -0.4, 0.96, 1.92, m.box);
  k.box(0.5, 0.18, 0.4, 0.5, 0.9, 2.3, m.sack);
  pallet(k, m, -2.8, 2.0, 'sacks', 2);
  return g;
}

/* =========================================================
   Hidrólisis: reactor enchaquetado con agitador
   ========================================================= */
export function buildHidrolisis(m) {
  const g = station('hidrolisis', -9, 3);
  const k = kit(g, 'hidrolisis');
  // Patas
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    k.box(0.12, 1.2, 0.12, Math.cos(a) * 1.05, 0, Math.sin(a) * 1.05, m.steelDark);
  }
  // Cuerpo y camisa
  const bottom = new THREE.Mesh(new THREE.SphereGeometry(1.2, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), m.steel);
  bottom.scale.y = 0.45;
  bottom.position.set(0, 1.6, 0);
  k.add(bottom);
  k.cyl(1.2, 1.2, 2.2, 0, 1.6, 0, m.steel, 40);
  k.cyl(1.26, 1.26, 1.3, 0, 1.8, 0, m.steelDark, 40);
  const top = new THREE.Mesh(new THREE.SphereGeometry(1.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), m.steel);
  top.scale.y = 0.35;
  top.position.set(0, 3.8, 0);
  k.add(top);
  // Banda de advertencia
  k.cyl(1.27, 1.27, 0.12, 0, 3.25, 0, m.red, 40, { occluder: false });
  // Agitador
  k.cyl(0.22, 0.22, 0.4, 0, 4.15, 0, m.steelDark);
  k.cyl(0.3, 0.3, 0.6, 0, 4.55, 0, m.motor);
  // Bocas superiores
  k.cyl(0.12, 0.12, 0.35, 0.6, 4.0, 0.3, m.steelDark);
  k.cyl(0.16, 0.16, 0.25, -0.55, 4.0, -0.35, m.steelDark);
  // Descarga y bomba
  k.pipe([0, 1.1, 0], [0, 0.45, 0], 0.08, m.steelDark);
  k.pipe([0, 0.45, 0], [1.8, 0.45, 0], 0.07, m.steelDark);
  k.hcyl(0.22, 0.6, 2.1, 0.45, 0, m.motor, 'x');
  k.box(0.8, 0.12, 0.5, 2.1, 0, 0, m.frame);
  // Línea hacia el secador
  k.pipe([2.4, 0.45, 0], [5.4, 0.45, 0], 0.06, m.steelDark);
  k.pipe([5.4, 0.45, 0], [5.4, 0.45, -5.6], 0.06, m.steelDark);
  // Plataforma de servicio con escalera
  k.box(1.2, 0.08, 2.4, -2.1, 2.6, 0, m.frame);
  [-2.65, -1.55].forEach((x) => [-1.1, 1.1].forEach((z) => k.box(0.07, 2.6, 0.07, x, 0, z, m.frame)));
  k.box(0.05, 1.0, 2.4, -2.68, 2.68, 0, m.yellow, { occluder: false });
  for (let i = 0; i < 7; i++) k.box(0.9, 0.05, 0.24, -2.1, 0.35 * i + 0.2, 1.4 + i * 0.24, m.steelDark, { occluder: false });
  return g;
}

/* =========================================================
   Secador spray (basado en el render de referencia)
   ========================================================= */
export function buildSecador(m) {
  const g = station('secado', 0, -6);
  g.scale.setScalar(0.9);
  const k = kit(g, 'secado');

  // Plataformas de vidrio
  const W = 9.4;
  const D = 7.4;
  const cx = 1;
  const cz = 0.3;
  [3.2, 7.0, 11.2].forEach((y) => {
    const geo = new THREE.BoxGeometry(W, 0.05, D);
    const plate = new THREE.Mesh(geo, m.glass);
    plate.position.set(cx, y, cz);
    plate.renderOrder = 2;
    plate.userData.station = 'secado';
    g.add(plate);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), m.edge);
    edges.position.copy(plate.position);
    g.add(edges);
  });

  // Columnas
  const xs = [cx - W / 2 + 0.1, cx + W / 2 - 0.1];
  const zs = [cz - D / 2 + 0.1, cz + D / 2 - 0.1];
  xs.forEach((x) => zs.forEach((z) => k.box(0.14, 11.2, 0.14, x, 0, z, m.frame)));
  k.box(0.14, 11.2, 0.14, cx + 0.6, 0, zs[1], m.frame);
  k.box(0.14, 11.2, 0.14, cx + 0.6, 0, zs[0], m.frame);

  // Cámara de secado
  const C = [-0.8, 0, -0.4];
  k.cyl(2.3, 2.3, 3.9, C[0], 7.3, C[2], m.steel, 64);
  k.cyl(2.3, 0.38, 3.1, C[0], 4.2, C[2], m.steel, 64);
  k.cyl(0.38, 0.22, 1.0, C[0], 3.2, C[2], m.steelDark);
  k.cyl(0.22, 0.22, 1.2, C[0], 2.0, C[2], m.steelDark);
  k.cyl(1.3, 2.3, 0.5, C[0], 11.2, C[2], m.steel, 64);
  k.cyl(0.9, 0.9, 0.45, C[0], 11.7, C[2], m.steelDark);
  [8.6, 10.2].forEach((y) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.33, 0.035, 8, 96), m.steelDark);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(C[0], y, C[2]);
    g.add(ring);
  });

  // Chimeneas
  k.cyl(0.42, 0.42, 4.6, -1.9, 11.4, -1.2, m.steel);
  k.cyl(0.42, 0.42, 5.0, -0.7, 11.4, -1.8, m.steel);
  k.cyl(0.12, 0.12, 3.2, 0.5, 11.2, -1.9, m.steelDark);
  k.cyl(0.28, 0.12, 0.3, 0.5, 14.4, -1.9, m.steelDark);

  // Calentador de aire
  k.box(3.2, 1.4, 2.3, 2.3, 11.22, 0.1, m.box);
  k.hcyl(0.3, 0.4, 2.8, 11.7, 1.35, m.motor, 'z');
  k.box(1.2, 0.9, 1.0, 4.9, 11.22, -2.3, m.box);
  k.pipe([0.7, 12.3, 0.1], [-0.3, 12.3, -0.4], 0.12, m.steelDark);

  // Torre de filtro y chimenea derecha
  const F = [4.0, 0, -1.4];
  k.cyl(0.75, 0.75, 6.2, F[0], 4.6, F[2], m.steel);
  k.cyl(0.75, 0.2, 1.4, F[0], 3.2, F[2], m.steel);
  k.cyl(0.52, 0.52, 7.6, F[0], 10.8, F[2], m.steel);

  // Ciclón principal
  const Y = [2.3, 0, 1.3];
  k.cyl(0.95, 0.95, 1.7, Y[0], 5.3, Y[2], m.steel);
  k.cyl(0.62, 0.95, 0.35, Y[0], 7.0, Y[2], m.steel);
  k.cyl(0.62, 0.62, 0.9, Y[0], 7.35, Y[2], m.steel);
  k.cyl(0.95, 0.16, 2.8, Y[0], 2.5, Y[2], m.steel);
  k.cyl(0.16, 0.16, 1.1, Y[0], 1.4, Y[2], m.steelDark);

  // Ciclón secundario
  const Y2 = [0.7, 0, 2.3];
  k.cyl(0.55, 0.55, 1.2, Y2[0], 4.6, Y2[2], m.steel);
  k.cyl(0.55, 0.12, 1.8, Y2[0], 2.8, Y2[2], m.steel);
  k.cyl(0.12, 0.12, 1.2, Y2[0], 1.6, Y2[2], m.steelDark);

  // Ductos
  k.duct([[C[0] + 0.3, 4.6, C[2] + 0.5], [0.4, 5.3, 0.9], [1.3, 6.1, 1.2], [Y[0] - 0.9, 6.5, Y[2]]], 0.2, m.steelDark);
  k.duct(
    [[Y[0], 8.2, Y[2]], [Y[0], 8.9, Y[2]], [Y[0] + 0.5, 9.3, Y[2] + 0.1], [3.6, 8.9, Y[2] + 0.2], [3.7, 7.5, Y[2] + 0.2], [3.7, 2.0, Y[2] + 0.2], [3.7, 1.2, 0.8], [3.7, 1.0, 0.1]],
    0.3,
    m.steel,
  );
  k.duct([[Y2[0], 5.8, Y2[2]], [Y2[0], 6.3, Y2[2]], [1.3, 6.4, 1.8], [Y[0] - 0.6, 6.3, Y[2] + 0.3]], 0.14, m.steelDark);

  // Ventilador de extracción
  k.hcyl(1.0, 0.65, 3.7, 1.0, -0.3, m.steel, 'z', 40);
  k.hcyl(0.38, 0.8, 3.7, 1.0, -1.1, m.motor, 'z');
  k.box(0.7, 0.9, 0.55, 4.6, 1.2, -0.3, m.steel);
  k.box(1.4, 0.3, 1.6, 3.7, 0, -0.6, m.frame);

  // Estanques de alimentación
  const tank = (x, z, r, h, legH) => {
    k.cyl(r, r, h, x, legH + 0.3, z, m.steel);
    k.cyl(r, 0.08, 0.3, x, legH, z, m.steel);
    k.cyl(r * 0.85, r, 0.12, x, legH + 0.3 + h, z, m.steel);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      k.pipe([x + Math.cos(a) * r * 0.9, 0, z + Math.sin(a) * r * 0.9], [x + Math.cos(a) * r * 0.9, legH + 0.35, z + Math.sin(a) * r * 0.9], 0.04, m.steelDark);
    }
  };
  tank(5.0, 3.0, 0.7, 1.2, 0.6);
  k.cyl(0.2, 0.2, 0.3, 5.0, 2.2, 3.0, m.motor);
  tank(3.4, 3.2, 0.5, 0.8, 0.7);

  // Equipos en nivel intermedio
  k.box(1.4, 0.85, 0.9, -2.5, 3.23, 2.5, m.box);
  k.box(2.3, 0.9, 1.1, 0.9, 3.23, 2.9, m.box);

  // Bomba y tuberías de proceso
  k.hcyl(0.25, 0.9, -1.6, 0.55, 2.8, m.steelDark, 'x');
  k.pipe([-3.3, 0.55, 2.8], [4.3, 0.55, 2.8], 0.07, m.steelDark);
  k.pipe([-3.3, 1.9, -2.6], [-3.3, 1.9, 3.5], 0.06, m.steelDark);
  k.pipe([-3.3, 0.55, 2.8], [-3.3, 3.1, 2.8], 0.06, m.steelDark);
  k.pipe([-3.3, 4.2, -2.4], [3.2, 4.2, -2.4], 0.06, m.steelDark);
  k.pipe([C[0], 2.0, C[2]], [C[0], 0.6, C[2]], 0.18, m.steelDark);
  k.box(0.8, 0.5, 0.8, C[0], 0.1, C[2], m.box);
  return g;
}

/* =========================================================
   Tamizado: tamiz vibratorio circular sobre resortes
   ========================================================= */
export function buildTamizado(m) {
  const g = station('tamizado', 8, 1.5);
  const k = kit(g, 'tamizado');
  k.box(2.4, 0.5, 2.4, 0, 0, 0, m.frame);
  k.cyl(0.85, 0.95, 0.5, 0, 0.5, 0, m.steelDark, 40); // base con motor
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    for (let s = 0; s < 4; s++) {
      const spring = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 6, 16), m.yellow);
      spring.rotation.x = Math.PI / 2;
      spring.position.set(Math.cos(a) * 0.95, 1.05 + s * 0.06, Math.sin(a) * 0.95);
      k.add(spring, { occluder: false });
    }
  }
  k.cyl(1.15, 1.15, 0.12, 0, 1.3, 0, m.steelDark, 48);
  [0, 1, 2].forEach((i) => {
    k.cyl(1.1, 1.1, 0.32, 0, 1.42 + i * 0.36, 0, m.steel, 48);
    k.cyl(1.14, 1.14, 0.04, 0, 1.42 + i * 0.36 + 0.32, 0, m.steelDark, 48, { occluder: false });
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.1, 40, 12, 0, Math.PI * 2, 0, Math.PI / 2), m.steel);
  dome.scale.y = 0.28;
  dome.position.set(0, 2.5, 0);
  k.add(dome);
  k.cyl(0.18, 0.18, 0.4, 0, 2.7, 0, m.steelDark);
  // Salidas por tamaño
  [0, 1, 2].forEach((i) => {
    const a = -0.6 + i * 0.9;
    const y = 1.55 + i * 0.36;
    k.pipe([Math.cos(a) * 1.1, y, Math.sin(a) * 1.1], [Math.cos(a) * 1.7, y - 0.6, Math.sin(a) * 1.7], 0.1, m.steelDark);
  });
  // Tolva desde el secador
  k.pipe([0, 2.9, 0], [0, 4.2, 0], 0.12, m.steelDark);
  k.pipe([0, 4.2, 0], [-3.5, 4.2, -3.6], 0.12, m.steelDark);
  // Contenedores de recepción
  k.box(0.8, 0.7, 0.8, 1.6, 0, 0.9, m.white);
  k.box(0.8, 0.7, 0.8, 1.7, 0, -0.5, m.white);
  return g;
}

/* =========================================================
   Envasado: tolva, llenadora, cinta, cosedora y paletizado
   ========================================================= */
export function buildEnvasado(m) {
  const g = station('envasado', 13.5, 4.2);
  const k = kit(g, 'envasado');
  // Estructura de la tolva
  [-0.9, 0.9].forEach((x) => [-0.9, 0.9].forEach((z) => k.box(0.12, 3.0, 0.12, x - 2.2, 0, z, m.frame)));
  k.cyl(1.1, 0.25, 1.2, -2.2, 2.2, 0, m.steel, 4).rotation.y = Math.PI / 4; // tolva piramidal
  k.box(1.6, 0.5, 1.6, -2.2, 3.4, 0, m.steel);
  // Llenadora con sinfín y balanza
  k.cyl(0.2, 0.2, 0.9, -2.2, 1.3, 0, m.steelDark);
  k.box(0.9, 0.5, 0.7, -2.2, 0.8, 0.9, m.box);
  k.box(0.35, 0.3, 0.06, -2.2, 1.1, 1.27, m.screen, { occluder: false });
  // Saco en llenado
  k.box(0.5, 0.75, 0.32, -2.2, 0.5, 0, m.sackKraft);
  // Cinta transportadora
  k.box(5.2, 0.12, 0.8, 0.4, 0.62, 0, m.belt);
  for (let x = -2; x <= 2.8; x += 0.8) [-0.38, 0.38].forEach((z) => k.box(0.08, 0.62, 0.08, x, 0, z, m.frame, { occluder: false }));
  // Sacos sobre la cinta
  [-0.9, 0.3, 1.4].forEach((x) => k.box(0.75, 0.32, 0.48, x, 0.74, 0, m.sackKraft));
  // Cosedora / selladora
  k.box(0.6, 1.0, 1.1, 0.9, 0.74, -0.15, m.box);
  k.box(0.3, 0.3, 0.3, 0.9, 1.74, -0.6, m.motor);
  // Etiquetadora
  k.box(0.5, 0.5, 0.4, 2.0, 0.74, 0.65, m.white);
  // Paletizado
  pallet(k, m, 3.9, 0, 'sacks', 5);
  pallet(k, m, 3.9, -1.5, 'sacks', 2);
  return g;
}

/* =========================================================
   Producto terminado y despacho, con grúa horquilla y camión
   ========================================================= */
export function buildDespacho(m) {
  const g = station('despacho', 20, 10);
  const k = kit(g, 'despacho');
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) pallet(k, m, -3 + i * 1.4, -2.6 + j * 1.25, 'wrapped');
  // Grúa horquilla
  const fx = 0.6;
  const fz = 0.6;
  k.box(1.1, 0.7, 1.8, fx, 0.25, fz, m.yellow);
  k.box(1.1, 0.06, 1.0, fx, 1.9, fz + 0.2, m.frame);
  [-0.5, 0.5].forEach((dx) => k.box(0.06, 1.65, 0.06, fx + dx, 0.95, fz + 0.65, m.frame, { occluder: false }));
  [-0.5, 0.5].forEach((dx) => k.box(0.06, 1.65, 0.06, fx + dx, 0.95, fz - 0.25, m.frame, { occluder: false }));
  k.box(0.9, 1.9, 0.1, fx, 0.2, fz - 0.95, m.frame);
  [-0.25, 0.25].forEach((dx) => k.box(0.1, 0.05, 1.0, fx + dx, 0.15, fz - 1.45, m.frame));
  [-0.55, 0.55].forEach((dx) => [-0.5, 0.6].forEach((dz) => k.hcyl(0.22, 0.18, fx + dx, 0.22, fz + dz, m.rubber, 'x', 16)));
  // Camión fuera del galpón (lado derecho abierto)
  const tx = 8.5;
  const tz = -1;
  k.box(6.5, 2.6, 2.4, tx, 1.0, tz, m.white);
  k.box(6.6, 0.25, 2.45, tx, 0.75, tz, m.frame);
  k.box(1.9, 2.0, 2.3, tx + 4.3, 0.9, tz, m.cab);
  k.box(0.1, 0.8, 2.0, tx + 5.26, 1.9, tz, m.screen, { occluder: false });
  [tx - 2.2, tx - 1.2, tx + 4.4].forEach((x) => [-1.05, 1.05].forEach((dz) => k.hcyl(0.45, 0.3, x, 0.45, tz + dz, m.rubber, 'z', 20)));
  return g;
}

/* =========================================================
   Oficina del jefe de turno (pantalla interactiva)
   ========================================================= */
export function buildOficina(m) {
  const g = station('oficina', 18, -10.5);
  const k = kit(g, 'oficina');
  const H = 2.8;
  // Tabiques de vidrio (frente y costado), sin techo
  const glassWall = (w, d, x, z) => {
    const geo = new THREE.BoxGeometry(w, H, d);
    const mesh = new THREE.Mesh(geo, m.officeGlass);
    mesh.position.set(x, H / 2, z);
    mesh.renderOrder = 2;
    mesh.userData.station = 'oficina';
    g.add(mesh);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), m.edge);
    edges.position.copy(mesh.position);
    g.add(edges);
  };
  glassWall(6.4, 0.06, 0, 3.4);
  glassWall(0.06, 6.8, -3.2, 0);
  k.box(6.4, 0.12, 0.12, 0, H, 3.4, m.frame, { occluder: false });
  k.box(0.12, 0.12, 6.8, -3.2, H, 0, m.frame, { occluder: false });
  // Piso de oficina
  k.box(6.4, 0.03, 6.8, 0, 0, 0, m.desk, { cast: false, occluder: false });
  // Escritorio
  k.box(2.6, 0.06, 1.0, 0, 0.74, -1.9, m.desk);
  [-1.2, 1.2].forEach((x) => k.box(0.06, 0.74, 0.9, x, 0, -1.9, m.frame));
  // Monitor (la pantalla se crea aparte para poder enfocarla)
  k.box(0.1, 0.35, 0.1, 0, 0.8, -2.15, m.frame);
  k.box(0.4, 0.03, 0.25, 0, 0.8, -2.15, m.frame);
  k.box(1.12, 0.72, 0.05, 0, 1.08, -2.12, m.frame);
  const screenW = 1.04;
  const screenH = 0.64;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(screenW, screenH), m.screen);
  screen.position.set(0, 1.08 + 0.36, -2.09);
  screen.userData.station = 'oficina';
  screen.userData.isScreen = true;
  g.add(screen);
  // Teclado y silla
  k.box(0.55, 0.03, 0.18, 0, 0.77, -1.6, m.frame, { occluder: false });
  k.cyl(0.28, 0.28, 0.08, 0, 0.48, -0.9, m.rubber, 20);
  k.box(0.5, 0.55, 0.08, 0, 0.56, -0.62, m.rubber);
  k.cyl(0.04, 0.04, 0.44, 0, 0.04, -0.9, m.frame, 8);
  // Archivador y planta de procesos impresa en el muro
  k.box(0.6, 1.3, 0.5, 2.4, 0, -2.9, m.box);
  k.box(2.2, 1.2, 0.03, -0.6, 1.5, -3.25, m.white, { occluder: false });
  return { group: g, screen, screenW, screenH };
}

/* =========================================================
   Planta de tratamiento de RILes (exterior)
   ========================================================= */
export function buildRiles(m) {
  const g = station('riles', -14, 19);
  const k = kit(g, 'riles');
  k.box(10, 0.15, 6, 0, -0.15, 0, m.floor, { cast: false, occluder: false });
  const basin = (x, z, r) => {
    k.cyl(r, r, 1.3, x, 0, z, m.white, 48);
    const water = new THREE.Mesh(new THREE.CircleGeometry(r * 0.93, 40), m.water);
    water.rotation.x = -Math.PI / 2;
    water.position.set(x, 1.2, z);
    k.add(water, { cast: false, occluder: false });
    k.box(r * 2, 0.06, 0.12, x, 1.32, z, m.yellow, { occluder: false });
  };
  basin(-2.6, 0, 1.6);
  basin(1.2, -0.6, 1.3);
  // Estanque vertical y caseta
  k.cyl(0.7, 0.7, 2.6, 3.7, 0, 1.4, m.steel);
  k.box(1.6, 2.0, 1.4, 3.6, 0, -1.6, m.box);
  k.pipe([-1.0, 0.9, 0], [-0.1, 0.9, -0.4], 0.08, m.steelDark);
  k.pipe([2.5, 0.9, -0.6], [3.0, 0.9, 1.2], 0.08, m.steelDark);
  // Baranda
  for (let x = -4.6; x <= 4.6; x += 1.15) k.box(0.05, 1.0, 0.05, x, 0, 2.8, m.yellow, { occluder: false });
  k.box(9.3, 0.05, 0.05, 0, 1.0, 2.8, m.yellow, { occluder: false });
  return g;
}
