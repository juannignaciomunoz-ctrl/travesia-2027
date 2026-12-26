// escena3d.js — el tablero de la expedición en 3D low-poly (Three.js, MIT).
// Se crea una sola vez y su <canvas> se vuelve a montar en cada render de la app.
import * as THREE from './vendor/three.module.min.js';

export function soporta3D() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

const R = 1;                    // radio del hexágono
const W = Math.sqrt(3) * R;     // ancho
const DY = 1.5 * R;             // distancia entre filas

const ALTURA = { senda: 0.22, pedrero: 0.32, cresta: 0.85, nieve: 0.7, rio: 0.1, grieta: 0.16, roca: 1.25 };
const PALETA = {
  precordillera: { senda: 0xe4c88f, pedrero: 0x6f9a52, cresta: 0xa48b74, nieve: 0xf3f7fb, rio: 0x4aa3d8, grieta: 0x3b4348, roca: 0x77706a, cielo: 0x9fd3f0, montes: 0x8aa2a8 },
  valle:         { senda: 0xe1cf98, pedrero: 0x5c9a4e, cresta: 0x9c8a78, nieve: 0xf3f7fb, rio: 0x3e9ad6, grieta: 0x394147, roca: 0x6f6a66, cielo: 0xa7d8ef, montes: 0x7f9ca4 },
  alta:          { senda: 0xd8cfb6, pedrero: 0x4e7f55, cresta: 0x8f8a86, nieve: 0xffffff, rio: 0x5fb3e0, grieta: 0x2f363b, roca: 0x5f5c5c, cielo: 0xb6d6ea, montes: 0x9aa9b6 },
  estepa:        { senda: 0xe6d3a0, pedrero: 0x8a9a55, cresta: 0xb09878, nieve: 0xf6f8fa, rio: 0x4c9ccc, grieta: 0x3e4447, roca: 0x7c736a, cielo: 0xc3dceb, montes: 0xa79b86 },
};

export function crearEscena({ onCelda }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const canvas = renderer.domElement;
  canvas.className = 'canvas3d';
  canvas.style.touchAction = 'none';

  const scene = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x556644, 1.1);
  const sol = new THREE.DirectionalLight(0xffffff, 2.2);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 60 });
  scene.add(hemi, sol, sol.target);

  // ── geometrías y materiales compartidos ──
  const geoHex = new THREE.CylinderGeometry(R * 0.96, R * 0.96, 1, 6);
  geoHex.translate(0, 0.5, 0);
  const geoTronco = new THREE.CylinderGeometry(0.05, 0.07, 0.25, 5);
  const geoCopa = new THREE.ConeGeometry(0.24, 0.6, 6);
  const geoRoca = new THREE.DodecahedronGeometry(0.28, 0);
  const geoNube = new THREE.IcosahedronGeometry(0.42, 1);
  const geoAnillo = new THREE.RingGeometry(R * 0.72, R * 0.92, 6);
  geoAnillo.rotateX(-Math.PI / 2);
  const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.9, ...extra });
  const matTronco = mat(0x7a5232), matCopa = mat(0x2f6e3f), matCopaNieve = mat(0xe8f0f4), matRoca = mat(0x6e6a66);
  const matNube = new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true, roughness: 1, transparent: true, opacity: 0.92 });
  const matNiebla = mat(0xc9c6bd);
  const matRuta = new THREE.MeshBasicMaterial({ color: 0xe0892f, transparent: true, opacity: 0.95, side: THREE.DoubleSide });
  const matSel = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, side: THREE.DoubleSide });
  const matRiesgo = new THREE.MeshBasicMaterial({ color: 0xd8432f, transparent: true, opacity: 0.6, side: THREE.DoubleSide });
  const matConocida = new THREE.MeshBasicMaterial({ color: 0xa8743a, transparent: true, opacity: 0.55, side: THREE.DoubleSide });

  const COMPARTIDOS = new Set([geoHex, geoTronco, geoCopa, geoRoca, geoNube, geoAnillo, matTronco, matCopa, matCopaNieve, matRoca, matNube, matNiebla, matRuta, matSel, matRiesgo, matConocida]);

  // ── grupos ──
  const tablero = new THREE.Group(); scene.add(tablero);
  const marcas = new THREE.Group(); scene.add(marcas);
  const horizonte = new THREE.Group(); scene.add(horizonte);
  const clima = new THREE.Group(); scene.add(clima);
  let celdas = new Map(); // key → { terreno, base, deco, niebla, nubes[], centro }
  let firmaTablero = '';
  let fogata = null;
  const efectos = [];
  let datos = null;
  let centro = new THREE.Vector3();

  // ── montañista ──
  const yo = new THREE.Group();
  const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.5, 8), mat(0xd9452b));
  cuerpo.position.y = 0.45;
  const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), mat(0xf0c8a0));
  cabeza.position.y = 0.82;
  const gorro = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.18, 8), mat(0x2f6b55));
  gorro.position.y = 0.97;
  const mochila = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.16), mat(0xe0892f));
  mochila.position.set(0, 0.52, 0.18);
  const piernas = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.26, 8), mat(0x34495e));
  piernas.position.y = 0.13;
  for (const m of [cuerpo, cabeza, gorro, mochila, piernas]) { m.castShadow = true; yo.add(m); }
  yo.scale.setScalar(1.35);
  scene.add(yo);
  const yoDestino = new THREE.Vector3();
  let yoListo = false;

  // ── utilidades ──
  const posCelda = (c, r) => new THREE.Vector3(c * W + (r % 2 ? W / 2 : 0), 0, -r * DY);
  const dek = k => k.split(',').map(Number);

  function limpiar(grupo) {
    for (const h of [...grupo.children]) {
      grupo.remove(h);
      h.traverse?.(o => {
        if (o.geometry && !COMPARTIDOS.has(o.geometry)) o.geometry.dispose();
        if (o.material && !COMPARTIDOS.has(o.material)) { o.material.map?.dispose(); o.material.dispose(); }
      });
    }
  }

  function sprite(texto, color = '#e0892f') {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = color; g.beginPath(); g.arc(32, 32, 28, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff'; g.font = 'bold 34px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texto, 32, 34);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false }));
    s.scale.set(0.42, 0.42, 1);
    s.renderOrder = 10;
    return s;
  }

  function decoracion(terreno, alto, paleta, rnd) {
    const g = new THREE.Group();
    const azar = () => (rnd = (rnd * 9301 + 49297) % 233280) / 233280;
    if (terreno === 'pedrero') {
      for (let i = 0; i < 3; i++) {
        const t = new THREE.Group();
        const tr = new THREE.Mesh(geoTronco, matTronco); tr.position.y = 0.12;
        const cp = new THREE.Mesh(geoCopa, matCopa); cp.position.y = 0.5;
        tr.castShadow = cp.castShadow = true;
        t.add(tr, cp);
        const a = i * 2.1 + azar(); const d = 0.35 + azar() * 0.2;
        t.position.set(Math.cos(a) * d, alto, Math.sin(a) * d);
        t.scale.setScalar(0.8 + azar() * 0.5);
        t.userData.arbol = true;
        g.add(t);
      }
    } else if (terreno === 'roca' || terreno === 'cresta') {
      const n = terreno === 'roca' ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const m = new THREE.Mesh(geoRoca, terreno === 'roca' ? mat(0x5d5853) : matRoca);
        m.position.set((azar() - 0.5) * 0.9, alto + 0.12, (azar() - 0.5) * 0.9);
        m.scale.set(0.8 + azar(), 0.7 + azar() * 1.2, 0.8 + azar());
        m.rotation.set(azar() * 3, azar() * 3, azar() * 3);
        m.castShadow = true;
        g.add(m);
      }
    } else if (terreno === 'nieve') {
      for (let i = 0; i < 2; i++) {
        const m = new THREE.Mesh(geoNube, mat(0xffffff));
        m.position.set((azar() - 0.5) * 0.8, alto + 0.02, (azar() - 0.5) * 0.8);
        m.scale.set(0.7, 0.25, 0.7);
        g.add(m);
      }
    } else if (terreno === 'grieta') {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.05, 0.16), new THREE.MeshBasicMaterial({ color: 0x0b0d10 }));
      m.position.y = alto + 0.01; m.rotation.y = azar() * Math.PI;
      g.add(m);
    }
    return g;
  }

  function construir(d) {
    limpiar(tablero);
    celdas = new Map();
    const pal = PALETA[d.bioma] || PALETA.precordillera;
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    let semilla = 7;
    for (const [key, terreno] of Object.entries(d.celdas)) {
      const [c, r] = dek(key);
      const p = posCelda(c, r);
      minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z);
      const alto = ALTURA[terreno] ?? 0.2;
      const materialBase = terreno === 'rio' ? mat(pal.rio, { roughness: 0.3, metalness: 0.1 }) : mat(pal[terreno] ?? 0xcccccc);
      const base = new THREE.Mesh(geoHex, materialBase);
      base.scale.y = alto; base.position.copy(p); base.receiveShadow = true; base.castShadow = terreno === 'roca';
      base.userData.key = key;
      const deco = decoracion(terreno, alto, pal, (semilla += 131));
      deco.position.copy(p);
      const niebla = new THREE.Mesh(geoHex, matNiebla);
      niebla.scale.y = 0.14; niebla.position.copy(p); niebla.receiveShadow = true; niebla.userData.key = key;
      const nubes = [];
      for (let i = 0; i < 3; i++) {
        const n = new THREE.Mesh(geoNube, matNube);
        const a = i * 2.1 + c; n.userData.fase = c * 1.7 + r * 0.9 + i;
        n.position.set(p.x + Math.cos(a) * 0.32, 0.55, p.z + Math.sin(a) * 0.32);
        n.scale.set(1.1, 0.7, 1.1);
        n.userData.y0 = 0.5 + i * 0.08;
        nubes.push(n);
        tablero.add(n);
      }
      tablero.add(base, deco, niebla);
      celdas.set(key, { terreno, base, deco, niebla, nubes, centro: p, alto });
    }
    centro.set((minX + maxX) / 2, 0, (minZ + maxZ) / 2);
    construirHorizonte(pal);
    ajustarCamara();
  }

  function construirHorizonte(pal) {
    limpiar(horizonte);
    const matMonte = mat(pal.montes), matCima = mat(0xffffff);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const alto = 4 + ((i * 37) % 7);
      const m = new THREE.Mesh(new THREE.ConeGeometry(3 + (i % 3), alto, 5), matMonte);
      m.position.set(centro.x + Math.cos(a) * 26, alto / 2 - 0.5, centro.z + Math.sin(a) * 26);
      const cima = new THREE.Mesh(new THREE.ConeGeometry((3 + (i % 3)) * 0.35, alto * 0.35, 5), matCima);
      cima.position.set(m.position.x, alto - 0.5 - alto * 0.175 + 0.01, m.position.z);
      horizonte.add(m, cima);
    }
    const suelo = new THREE.Mesh(new THREE.CircleGeometry(40, 24), mat(pal.pedrero));
    suelo.rotation.x = -Math.PI / 2; suelo.position.set(centro.x, -0.02, centro.z); suelo.receiveShadow = true;
    horizonte.add(suelo);
  }

  // ── clima: lluvia, nieve, viento, niebla, estrellas ──
  let particulas = null, tipoParticulas = '', estrellas = null;
  function prepararClima(tipo, bioma, noche) {
    const quiere = tipo === 'tormenta' ? (bioma === 'alta' || bioma === 'estepa' ? 'nieve' : 'lluvia') : tipo === 'viento' ? 'viento' : '';
    if (quiere !== tipoParticulas) {
      if (particulas) { clima.remove(particulas); particulas.geometry.dispose(); particulas = null; }
      tipoParticulas = quiere;
      if (quiere) {
        const n = quiere === 'lluvia' ? 700 : quiere === 'nieve' ? 500 : 120;
        const pos = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { pos[i * 3] = centro.x + (Math.random() - 0.5) * 16; pos[i * 3 + 1] = Math.random() * 10; pos[i * 3 + 2] = centro.z + (Math.random() - 0.5) * 16; }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        const m = new THREE.PointsMaterial({ color: quiere === 'lluvia' ? 0x9fb8d0 : 0xffffff, size: quiere === 'lluvia' ? 0.06 : quiere === 'nieve' ? 0.12 : 0.05, transparent: true, opacity: quiere === 'viento' ? 0.5 : 0.85 });
        particulas = new THREE.Points(geo, m);
        clima.add(particulas);
      }
    }
    if (noche && !estrellas) {
      const n = 300, pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, e = Math.random() * 0.6 + 0.25; pos[i * 3] = centro.x + Math.cos(a) * 60 * Math.cos(e); pos[i * 3 + 1] = 60 * Math.sin(e); pos[i * 3 + 2] = centro.z + Math.sin(a) * 60 * Math.cos(e); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      estrellas = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.25, sizeAttenuation: true }));
      scene.add(estrellas);
    } else if (!noche && estrellas) { scene.remove(estrellas); estrellas.geometry.dispose(); estrellas = null; }
  }

  function luz(d) {
    const pal = PALETA[d.bioma] || PALETA.precordillera;
    const h = d.hora;
    const noche = h < 6.5 || h >= 20.5;
    const atardecer = !noche && (h < 8 || h >= 18.5);
    let cielo = new THREE.Color(pal.cielo);
    if (atardecer) cielo.lerp(new THREE.Color(0xf2a86b), 0.45);
    if (noche) cielo = new THREE.Color(0x101a2c);
    if (d.clima === 'tormenta') cielo.lerp(new THREE.Color(0x4a5563), 0.6);
    if (d.clima === 'niebla') cielo.lerp(new THREE.Color(0xd6d8d8), 0.6);
    scene.background = cielo;
    scene.fog = new THREE.Fog(cielo, d.clima === 'niebla' ? 8 : 18, d.clima === 'niebla' ? 22 : 48);
    hemi.color.set(noche ? 0xa9b8e8 : 0xffffff);
    hemi.intensity = noche ? 0.95 : d.clima === 'tormenta' ? 0.75 : 1.1;
    sol.color.set(noche ? 0xc4d2ff : atardecer ? 0xffc28a : 0xfff4e0);
    sol.intensity = noche ? 1.1 : d.clima === 'tormenta' ? 0.9 : 2.2;
    const ang = noche ? 0.9 : ((h - 6) / 14) * Math.PI;
    sol.position.set(centro.x + Math.cos(ang) * 14, 12 + Math.sin(ang) * 6, centro.z + 8);
    sol.target.position.copy(centro);
    prepararClima(d.clima, d.bioma, noche);
  }

  // ── cámara con arrastre y pellizco ──
  let azimut = 0, zoom = 1;
  const foco = new THREE.Vector3();
  let focoListo = false;
  function ajustarCamara() {
    const ancho = canvas.clientWidth || 360, alto = canvas.clientHeight || 420;
    camara.aspect = ancho / alto;
    const hfov = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camara.fov / 2)) * camara.aspect);
    const dist = (5.9 / Math.tan(hfov / 2)) * zoom;
    const polar = THREE.MathUtils.degToRad(38);
    if (!focoListo) { foco.copy(centro); focoListo = true; }
    camara.position.set(foco.x + Math.sin(azimut) * dist * Math.sin(polar), dist * Math.cos(polar), foco.z + Math.cos(azimut) * dist * Math.sin(polar));
    camara.lookAt(foco.x, 0, foco.z);
    camara.updateProjectionMatrix();
  }

  const punteros = new Map();
  let arrastre = null, distPellizco = 0;
  canvas.style.touchAction = 'pan-y'; // deslizar vertical baja la página; horizontal gira la cámara
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture(e.pointerId);
    punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (punteros.size === 1) arrastre = { x: e.clientX, y: e.clientY, az: azimut, movio: false };
    if (punteros.size === 2) { const [a, b] = [...punteros.values()]; distPellizco = Math.hypot(a.x - b.x, a.y - b.y); }
  });
  canvas.addEventListener('pointermove', e => {
    if (!punteros.has(e.pointerId)) return;
    punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (punteros.size === 2) {
      const [a, b] = [...punteros.values()]; const dd = Math.hypot(a.x - b.x, a.y - b.y);
      if (distPellizco) zoom = THREE.MathUtils.clamp(zoom * distPellizco / dd, 0.65, 1.35);
      distPellizco = dd; if (arrastre) arrastre.movio = true; ajustarCamara(); return;
    }
    if (arrastre) {
      const dx = e.clientX - arrastre.x, dy = e.clientY - arrastre.y;
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) arrastre.movio = true;
      if (arrastre.movio) { azimut = THREE.MathUtils.clamp(arrastre.az - dx * 0.006, -0.7, 0.7); ajustarCamara(); }
    }
  });
  const rayo = new THREE.Raycaster(), ptr = new THREE.Vector2();
  canvas.addEventListener('pointerup', e => {
    const fue = arrastre;
    punteros.delete(e.pointerId);
    if (punteros.size === 0) arrastre = null;
    if (!fue || fue.movio) return;
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    rayo.setFromCamera(ptr, camara);
    const objetivos = [...celdas.values()].map(c => (c.base.visible ? c.base : c.niebla));
    const hit = rayo.intersectObjects(objetivos, false)[0];
    if (hit?.object.userData.key) onCelda(hit.object.userData.key);
  });
  canvas.addEventListener('pointercancel', e => { punteros.delete(e.pointerId); arrastre = null; });

  // ── actualizar con los datos del juego ──
  function actualizar(d) {
    datos = d;
    const firma = JSON.stringify(d.celdas) + d.bioma;
    if (firma !== firmaTablero) { firmaTablero = firma; construir(d); yoListo = false; focoListo = false; }
    const vistas = new Set(d.vistas), conocidas = new Set(d.conocidas), ruta = d.ruta || [];
    for (const [key, cel] of celdas) {
      const visto = vistas.has(key);
      cel.base.visible = visto; cel.deco.visible = visto; cel.niebla.visible = !visto;
      for (const n of cel.nubes) n.visible = !visto;
    }
    limpiar(marcas);
    const alturaDe = key => (vistas.has(key) ? celdas.get(key)?.alto ?? 0.2 : 0.14);
    const ponerEn = (obj, key, extra = 0) => { const c = celdas.get(key); if (!c) return; obj.position.set(c.centro.x, alturaDe(key) + extra, c.centro.z); marcas.add(obj); };
    // sendero conocido
    for (const key of conocidas) if (vistas.has(key)) { const m = new THREE.Mesh(geoAnillo, matConocida); ponerEn(m, key, 0.02); }
    // riesgo con tormenta
    for (const key of d.riesgo || []) { const m = new THREE.Mesh(geoAnillo, matRiesgo); m.userData.pulso = true; ponerEn(m, key, 0.03); }
    // ruta y números
    ruta.forEach((key, i) => { const m = new THREE.Mesh(geoAnillo, matRuta); ponerEn(m, key, 0.04); const s = sprite(String(i + 1)); ponerEn(s, key, 0.75); });
    if (d.seleccion) { const m = new THREE.Mesh(geoAnillo, matSel); ponerEn(m, d.seleccion, 0.05); }
    // refugios, meta, inicio y fragmentos
    for (const key of d.refugios) {
      if (!vistas.has(key) && !d.brujula) continue;
      const g = new THREE.Group();
      const casa = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.38, 0.45), mat(0x8b5a2b)); casa.position.y = 0.19; casa.castShadow = true;
      const techo = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.32, 4), mat(d.activos.includes(key) ? 0x2f8a63 : 0xb03a2e)); techo.position.y = 0.54; techo.rotation.y = Math.PI / 4; techo.castShadow = true;
      g.add(casa, techo);
      if (!vistas.has(key)) g.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.45; } });
      ponerEn(g, key);
    }
    {
      const g = new THREE.Group();
      if (d.cumbre) {
        const mastil = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 5), mat(0xdddddd)); mastil.position.y = 0.45;
        const bandera = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.25), new THREE.MeshStandardMaterial({ color: 0xe0892f, side: THREE.DoubleSide })); bandera.position.set(0.2, 0.78, 0);
        bandera.userData.ondea = true; g.add(mastil, bandera);
      } else {
        const carpa = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.55, 4), mat(0xe0892f)); carpa.position.y = 0.27; carpa.rotation.y = Math.PI / 4; carpa.castShadow = true;
        g.add(carpa);
      }
      ponerEn(g, d.meta);
    }
    for (const key of d.fragmentos) {
      if (!vistas.has(key) && !d.brujula) continue;
      const f = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), new THREE.MeshStandardMaterial({ color: 0xffd34d, emissive: 0xffa500, emissiveIntensity: 0.6, flatShading: true }));
      f.userData.gira = true; ponerEn(f, key, 0.55);
    }
    // vivac armado: carpa con linterna encendida adentro (sin fogata: en Chile están prohibidas en parques)
    fogata = null;
    if (d.vivac && celdas.get(d.vivac)) {
      const g = new THREE.Group();
      const carpa = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.42, 4), mat(0x3f8f5f)); carpa.position.set(-0.5, 0.21, 0.28); carpa.rotation.y = Math.PI / 4; carpa.castShadow = true;
      const brillo = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.36, 4), new THREE.MeshBasicMaterial({ color: 0xffc46b, transparent: true, opacity: 0.35 }));
      brillo.position.copy(carpa.position); brillo.position.y = 0.19; brillo.rotation.y = Math.PI / 4;
      const llama = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd27a }));
      llama.position.set(-0.5, 0.14, 0.42);
      const olla = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.09, 8), mat(0x8a8f96)); olla.position.set(0.12, 0.05, 0.25);
      const luzFogata = new THREE.PointLight(0xffb45a, 1.2, 3.5, 2); luzFogata.position.set(-0.5, 0.4, 0.28);
      g.add(carpa, brillo, llama, olla, luzFogata);
      g.scale.setScalar(1.3);
      ponerEn(g, d.vivac);
      fogata = { llama, luz: luzFogata };
    }
    // montañista
    const pc = celdas.get(d.pos);
    if (pc) {
      yoDestino.set(pc.centro.x, alturaDe(d.pos), pc.centro.z);
      if (!yoListo) { yo.position.copy(yoDestino); yoListo = true; }
    }
    luz(d);
    pedirCuadro();
  }

  // ── bucle de animación (se detiene si el canvas no está en pantalla) ──
  let corriendo = false, t0 = performance.now(), relampago = 0;
  function pedirCuadro() { if (!corriendo && canvas.isConnected) { corriendo = true; requestAnimationFrame(cuadro); } }
  function cuadro(ahora) {
    if (!canvas.isConnected || document.hidden) { corriendo = false; return; }
    const t = (ahora - t0) / 1000;
    // caminar suave hacia el destino
    const dif = yoDestino.clone().sub(yo.position);
    const moviendo = dif.length() > 0.01;
    if (moviendo) { yo.position.add(dif.multiplyScalar(0.16)); yo.rotation.y = Math.atan2(-dif.x, -dif.z) || yo.rotation.y; }
    cuerpo.position.y = 0.45 + (moviendo ? Math.abs(Math.sin(t * 14)) * 0.05 : Math.sin(t * 2) * 0.01);
    // la cámara sigue al montañista para que quede en la parte media-alta del lienzo
    const zMin = centro.z - 3.2, zMax = centro.z + 3.2;
    const objetivoZ = THREE.MathUtils.clamp(yo.position.z + 1.6, zMin, zMax);
    if (Math.abs(foco.z - objetivoZ) > 0.01 || Math.abs(foco.x - centro.x) > 0.01) { foco.x += (centro.x - foco.x) * 0.08; foco.z += (objetivoZ - foco.z) * 0.08; ajustarCamara(); }
    // nubes de niebla, árboles con viento, fragmentos y riesgo
    for (const cel of celdas.values()) {
      if (cel.nubes[0].visible) for (const n of cel.nubes) n.position.y = n.userData.y0 + Math.sin(t * 0.8 + n.userData.fase) * 0.06;
      if (cel.deco.visible && cel.terreno === 'pedrero') for (const a of cel.deco.children) a.rotation.z = Math.sin(t * (datos?.clima === 'viento' ? 3 : 1) + cel.centro.x) * (datos?.clima === 'viento' ? 0.12 : 0.03);
      if (cel.terreno === 'rio' && cel.base.visible) cel.base.material.emissive?.setHSL(0.56, 0.6, 0.08 + Math.sin(t * 2 + cel.centro.x) * 0.04);
    }
    for (const m of marcas.children) {
      if (m.userData.gira) { m.rotation.y = t * 1.5; m.position.y += Math.sin(t * 2) * 0.002; }
      if (m.userData.pulso) m.material.opacity = 0.35 + Math.abs(Math.sin(t * 3)) * 0.4;
      m.traverse?.(o => { if (o.userData.ondea) o.rotation.y = Math.sin(t * 4) * 0.3; });
    }
    // partículas de clima
    if (particulas) {
      const p = particulas.geometry.attributes.position;
      const vel = tipoParticulas === 'lluvia' ? 0.25 : tipoParticulas === 'nieve' ? 0.03 : 0;
      for (let i = 0; i < p.count; i++) {
        let y = p.getY(i) - vel, x = p.getX(i);
        if (tipoParticulas === 'nieve') x += Math.sin(t + i) * 0.01;
        if (tipoParticulas === 'viento') { x += 0.12; if (x > centro.x + 8) x = centro.x - 8; y = 1 + (i % 10) * 0.35 + Math.sin(t * 2 + i) * 0.1; }
        if (y < 0) y = 10;
        p.setXY(i, x, y);
      }
      p.needsUpdate = true;
    }
    // efectos flotantes
    for (let i = efectos.length - 1; i >= 0; i--) {
      const e = efectos[i]; e.t += 1 / 60;
      if (e.tipo === 'icono') { e.obj.position.y += 0.012; e.obj.material.opacity = Math.max(0, 1 - e.t / 1.4); }
      else { const p = e.obj.geometry.attributes.position; for (let j = 0; j < p.count; j++) { p.setXYZ(j, p.getX(j) + e.vel[j][0], p.getY(j) + e.vel[j][1] - e.t * 0.02, p.getZ(j) + e.vel[j][2]); } p.needsUpdate = true; e.obj.material.opacity = Math.max(0, 1 - e.t / 1.3); }
      if (e.t > 1.4) { scene.remove(e.obj); e.obj.geometry?.dispose?.(); e.obj.material.map?.dispose(); e.obj.material.dispose(); efectos.splice(i, 1); }
    }
    if (fogata) { fogata.luz.intensity = 1.1 + Math.sin(t * 2.2) * 0.15; }
    // relámpagos con tormenta
    if (datos?.clima === 'tormenta') {
      if (relampago <= 0 && Math.random() < 0.004) relampago = 1;
      if (relampago > 0) { hemi.intensity = 0.7 + relampago * 2; relampago -= 0.08; if (relampago <= 0) hemi.intensity = 0.7; }
    }
    renderer.render(scene, camara);
    requestAnimationFrame(cuadro);
  }

  function efecto(key, emoji) {
    const c = celdas.get(key); if (!c) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    if (emoji === 'estallido') {
      const n = 40, pos = new Float32Array(n * 3), vel = [];
      for (let i = 0; i < n; i++) { pos[i * 3] = c.centro.x; pos[i * 3 + 1] = c.alto + 0.4; pos[i * 3 + 2] = c.centro.z; vel.push([(Math.random() - 0.5) * 0.08, 0.04 + Math.random() * 0.06, (Math.random() - 0.5) * 0.08]); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const p = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffd34d, size: 0.14, transparent: true, opacity: 1 }));
      scene.add(p); efectos.push({ tipo: 'estallido', obj: p, vel, t: 0 });
    } else {
      const cv = document.createElement('canvas'); cv.width = cv.height = 96;
      const g = cv.getContext('2d'); g.font = '72px system-ui, "Segoe UI Emoji", "Apple Color Emoji", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(emoji, 48, 54);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthTest: false, transparent: true }));
      sp.scale.set(0.7, 0.7, 1); sp.position.set(c.centro.x, c.alto + 1.1, c.centro.z); sp.renderOrder = 20;
      scene.add(sp); efectos.push({ tipo: 'icono', obj: sp, t: 0 });
    }
    pedirCuadro();
  }

  function montar(contenedor) {
    for (const h of [...contenedor.children]) if (h !== canvas) h.remove();
    if (canvas.parentElement !== contenedor) contenedor.appendChild(canvas);
    const ancho = contenedor.clientWidth || 360;
    const alto = Math.round(Math.min(window.innerHeight * 0.64, ancho * 1.3));
    renderer.setSize(ancho, alto, false);
    canvas.style.width = '100%'; canvas.style.height = alto + 'px';
    ajustarCamara();
    pedirCuadro();
  }

  window.addEventListener('resize', () => { if (canvas.isConnected) montar(canvas.parentElement); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) pedirCuadro(); });

  return { canvas, montar, actualizar, efecto };
}
