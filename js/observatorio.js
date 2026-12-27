// observatorio.js — el Atlas como cielo nocturno 3D (DISENO_JUEGO.md §30.2). Three.js (MIT).
// Cada bloque es una constelación; cada semana una estrella. Lo recorrido brilla; lo pendiente es apenas un punto.
import * as THREE from './vendor/three.module.min.js';

const RADIO = 60;

// Aleatorio determinista (mulberry32) para que el cielo sea siempre el mismo.
function azar(semilla) {
  let a = semilla >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hash = s => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

function enEsfera(az, el, r = RADIO) {
  return new THREE.Vector3(r * Math.cos(el) * Math.sin(az), r * Math.sin(el), -r * Math.cos(el) * Math.cos(az));
}

function texturaEstrella(color) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.18, color); gr.addColorStop(0.45, color + '55'); gr.addColorStop(1, color + '00');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function texturaTexto(txt, color) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 96;
  const g = c.getContext('2d');
  const t0 = txt.toUpperCase();
  let px = 40;
  do { g.font = `600 ${px}px "Share Tech Mono", ui-monospace, monospace`; px -= 2; } while (g.measureText(t0).width > 490 && px > 16);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = color; g.fillText(t0, 256, 48);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function crearObservatorio({ onEstrella, reducir = () => false }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  const canvas = renderer.domElement;
  canvas.className = 'lienzo-cielo';
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 500);
  let yaw = 0, pitch = 0.42, yawObj = null;

  // Cielo: esfera con degradado (horizonte azul petróleo, cénit casi negro).
  const cieloGeo = new THREE.SphereGeometry(200, 32, 16);
  const cols = [];
  const pos = cieloGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const t = Math.max(0, pos.getY(i) / 200);
    const c = new THREE.Color().lerpColors(new THREE.Color(0x14273a), new THREE.Color(0x03060b), Math.pow(t, 0.55));
    cols.push(c.r, c.g, c.b);
  }
  cieloGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  scene.add(new THREE.Mesh(cieloGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));

  // Estrellas de fondo.
  const rnd = azar(2027);
  const fondo = [];
  for (let i = 0; i < 700; i++) { const v = enEsfera(rnd() * Math.PI * 2, Math.asin(rnd() * 0.98 + 0.02), 150); fondo.push(v.x, v.y, v.z); }
  const fondoGeo = new THREE.BufferGeometry(); fondoGeo.setAttribute('position', new THREE.Float32BufferAttribute(fondo, 3));
  const fondoMat = new THREE.PointsMaterial({ color: 0x9fb4c8, size: 0.7, sizeAttenuation: true, transparent: true, opacity: 0.7 });
  scene.add(new THREE.Points(fondoGeo, fondoMat));

  // Silueta de cordillera en el horizonte.
  const cord = new THREE.Group();
  const rc = azar(77);
  const n = 90, picos = [];
  for (let i = 0; i <= n; i++) picos.push(2 + rc() * 7 + (i % 9 === 0 ? 6 * rc() : 0));
  for (let i = 0; i < n; i++) {
    const a1 = (i / n) * Math.PI * 2, a2 = ((i + 1) / n) * Math.PI * 2;
    const g = new THREE.BufferGeometry();
    const p1b = enEsfera(a1, -0.05, 90), p2b = enEsfera(a2, -0.05, 90);
    const p1 = enEsfera(a1, Math.atan(picos[i] / 90), 90), p2 = enEsfera(a2, Math.atan(picos[i + 1] / 90), 90);
    g.setAttribute('position', new THREE.Float32BufferAttribute([p1b.x, -12, p1b.z, p2b.x, -12, p2b.z, p1.x, p1.y, p1.z, p2b.x, -12, p2b.z, p2.x, p2.y, p2.z, p1.x, p1.y, p1.z], 3));
    cord.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x05080c, side: THREE.DoubleSide })));
  }
  // Nieve tenue en las cumbres más altas: una línea de cresta.
  const cresta = [];
  for (let i = 0; i <= n; i++) { const v = enEsfera((i / n) * Math.PI * 2, Math.atan(picos[i] / 90), 89.5); cresta.push(v.x, v.y, v.z); }
  const crestaGeo = new THREE.BufferGeometry(); crestaGeo.setAttribute('position', new THREE.Float32BufferAttribute(cresta, 3));
  cord.add(new THREE.Line(crestaGeo, new THREE.LineBasicMaterial({ color: 0x2b4a5e, transparent: true, opacity: 0.8 })));
  scene.add(cord);

  const grupo = new THREE.Group(); scene.add(grupo);
  const texVista = texturaEstrella('#ffd98a'), texActual = texturaEstrella('#b6ff3b'), texPend = texturaEstrella('#7f93a6');
  let sprites = [], actualSprite = null, firma = '';

  function limpiar() {
    for (const o of [...grupo.children]) { grupo.remove(o); o.geometry?.dispose?.(); if (o.material) { if (o.material.map && ![texVista, texActual, texPend].includes(o.material.map)) o.material.map.dispose(); o.material.dispose(); } }
    sprites = []; actualSprite = null;
  }

  function actualizar(d) {
    const f = JSON.stringify(d);
    if (f === firma) return;
    firma = f; limpiar();
    const total = d.constelaciones.length;
    d.constelaciones.forEach((con, ci) => {
      const r = azar(hash(con.id));
      const az0 = (ci / total) * Math.PI * 2 + (r() - 0.5) * 0.15;
      const el0 = 0.32 + (ci % 3) * 0.17 + r() * 0.06;
      let az = az0 - 0.12 * (con.estrellas.length - 1) / 2, el = el0;
      const pts = [];
      const empezada = con.estrellas.some(e => e.estado !== 'pendiente');
      con.estrellas.forEach((e, i) => {
        if (i) { az += 0.1 + r() * 0.06; el += (r() - 0.5) * 0.16; el = Math.min(1.05, Math.max(0.22, el)); }
        const p = enEsfera(az, el);
        pts.push(p);
        const tex = e.estado === 'vista' ? texVista : e.estado === 'actual' ? texActual : texPend;
        // Constelaciones sin empezar: sus estrellas se ven como el resto del cielo (no son deuda).
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: e.estado === 'pendiente' ? (empezada ? 0.4 : 0.22) : 1 }));
        const esc = e.estado === 'vista' ? 4.2 : e.estado === 'actual' ? 4.6 : empezada ? 1.4 : 1.0;
        sp.scale.set(esc, esc, 1); sp.position.copy(p);
        sp.userData = { id: e.id, base: esc, estado: e.estado, fase: r() * 6 };
        grupo.add(sp); sprites.push(sp);
        if (e.estado === 'actual') { actualSprite = sp; if (yawObj === null) yawObj = az; }
      });
      // Tu trazo: une lo recorrido en el orden en que lo recorriste (no en el orden del plan).
      const rec = con.estrellas.map((e, i) => ({ e, p: pts[i] })).filter(x => x.e.estado !== 'pendiente').sort((a, b) => (a.e.fecha || '9').localeCompare(b.e.fecha || '9'));
      for (let i = 1; i < rec.length; i++) {
        const g = new THREE.BufferGeometry().setFromPoints([rec[i - 1].p, rec[i].p]);
        grupo.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.85 })));
      }
      const hay = empezada;
      const centro = enEsfera(az0, Math.min(1.15, el0 + 0.2), RADIO - 1);
      const et = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaTexto(con.nombre, hay ? '#e8eef2' : '#6f8293'), transparent: true, depthWrite: false, opacity: hay ? 0.95 : 0.35 }));
      et.scale.set(16, 3, 1); et.position.copy(centro); grupo.add(et);
    });
    // conexiones entre semanas (etapa 3): líneas punteadas entre estrellas, aunque estén en constelaciones distintas
    const porId = new Map(sprites.map(s => [s.userData.id, s.position]));
    for (const [a, b] of d.hilos || []) {
      const pa = porId.get(a), pb = porId.get(b);
      if (!pa || !pb) continue;
      const curva = new THREE.QuadraticBezierCurve3(pa, pa.clone().add(pb).multiplyScalar(0.5).multiplyScalar(1.06), pb);
      const g = new THREE.BufferGeometry().setFromPoints(curva.getPoints(24));
      const l = new THREE.Line(g, new THREE.LineDashedMaterial({ color: 0xffe9a8, dashSize: 1.2, gapSize: 0.7, transparent: true, opacity: 0.9 }));
      l.computeLineDistances(); grupo.add(l);
    }
    if (yawObj !== null) { yaw = yawObj; }
    pedir();
  }

  // Interacción: arrastrar para girar; tocar una estrella para abrirla.
  let arr = null, movido = false;
  canvas.addEventListener('pointerdown', e => { arr = { x: e.clientX, y: e.clientY, yaw, pitch }; movido = false; canvas.setPointerCapture?.(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!arr) return;
    const dx = e.clientX - arr.x, dy = e.clientY - arr.y;
    if (Math.abs(dx) + Math.abs(dy) > 6) movido = true;
    yaw = arr.yaw - dx * 0.005; pitch = Math.min(0.95, Math.max(0.12, arr.pitch + dy * 0.004)); pedir();
  });
  const ray = new THREE.Raycaster();
  canvas.addEventListener('pointerup', e => {
    const fue = arr; arr = null;
    if (!fue || movido) return;
    const r = canvas.getBoundingClientRect();
    const v = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v, camera);
    // Tolerancia amplia para el dedo: la estrella más cercana al rayo dentro de un ángulo.
    let mejor = null, dmin = 0.06;
    for (const s of sprites) {
      const dir = s.position.clone().normalize();
      const d = 1 - dir.dot(ray.ray.direction);
      if (d < dmin) { dmin = d; mejor = s; }
    }
    if (mejor) onEstrella?.(mejor.userData.id);
  });

  let pend = false, contenedor = null, animarHasta = 0;
  const reducido = () => reducir() || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  function pedir(seg = 6) { animarHasta = Math.max(animarHasta, performance.now() + seg * 1000); if (!pend) { pend = true; requestAnimationFrame(cuadro); } }
  function cuadro(t) {
    pend = false;
    if (!canvas.isConnected) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (w && h && (canvas.width !== Math.floor(w * renderer.getPixelRatio()) || canvas.height !== Math.floor(h * renderer.getPixelRatio()))) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
    camera.position.set(0, 0, 0);
    camera.lookAt(Math.cos(pitch) * Math.sin(yaw), Math.sin(pitch), -Math.cos(pitch) * Math.cos(yaw));
    if (!reducido()) {
      const s = (t || 0) / 1000;
      for (const sp of sprites) {
        if (sp.userData.estado === 'vista') { const k = sp.userData.base * (1 + Math.sin(s * 1.3 + sp.userData.fase) * 0.06); sp.scale.set(k, k, 1); }
      }
      if (actualSprite) { const k = actualSprite.userData.base * (1 + Math.sin(s * 1.1) * 0.08); actualSprite.scale.set(k, k, 1); }
      fondoMat.opacity = 0.62 + Math.sin(s * 0.7) * 0.08;
    }
    renderer.render(scene, camera);
    if (!reducido() && performance.now() < animarHasta && !pend) { pend = true; requestAnimationFrame(cuadro); }
  }

  function montar(el) {
    contenedor = el;
    for (const c of [...el.children]) if (c !== canvas) c.remove();
    if (canvas.parentElement !== el) el.appendChild(canvas);
    pedir();
  }
  return { canvas, montar, actualizar };
}
