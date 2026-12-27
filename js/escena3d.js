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
  const camara = new THREE.PerspectiveCamera(38, 1, 0.1, 800);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x556644, 1.1);
  const sol = new THREE.DirectionalLight(0xffffff, 2.2);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 70 });
  sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.02;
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
  // ══════════ Escena «Cordillera» (DISENO_JUEGO.md §32, Fase 1: cámara y luz) ══════════
  // Paleta limitada por momento del día, tomada de las fotos de referencia (valle de montaña de día,
  // cordillera encendida al atardecer, noche azul) y bruma por capas: lo lejano se aclara hacia el horizonte.
  const MOMENTOS = {
    dia:       { cenit: 0x2f78c8, horizonte: 0xc9e0ee, sol: 0xfff0d8, solI: 2.6, elev: 36, hemiCielo: 0xdcecff, hemiSuelo: 0x7d6b4f, hemiI: 0.85, suelo: 0x8c9658, roca: 0x5e5a5a, nieve: 0xffffff, disco: 0xfff6d8, az: 2.4, brumaCerca: 26, amb: 0.55, dif: 0.6 },
    atardecer: { cenit: 0x3a2f5c, horizonte: 0xff8a3a, sol: 0xff9a4a, solI: 3.2, elev: 9, hemiCielo: 0x9c8eb2, hemiSuelo: 0x4a3640, hemiI: 0.82, suelo: 0x5f5a36, roca: 0x3a2c34, nieve: 0xffb98a, disco: 0xffc06a, az: -2.3, brumaCerca: 30, amb: 0.22, dif: 1.25 },
    noche:     { cenit: 0x02060f, horizonte: 0x1a2a46, sol: 0xaec2ff, solI: 0.95, elev: 40, hemiCielo: 0x6f88c8, hemiSuelo: 0x1a2232, hemiI: 0.9, suelo: 0x2f3c3c, roca: 0x3a4252, nieve: 0xc2d0ea, disco: 0xeef2ff, az: -0.6, brumaCerca: 26, amb: 0.32, dif: 0.45 },
    tormenta:  { cenit: 0x2c343d, horizonte: 0x76808a, sol: 0xc9d2dc, solI: 0.85, elev: 50, hemiCielo: 0xaab4be, hemiSuelo: 0x3b3f3a, hemiI: 0.85, suelo: 0x5a6548, roca: 0x5a5d60, nieve: 0xd6dde3, disco: 0xd9e0e6, az: 2.4, brumaCerca: 14, amb: 0.55, dif: 0.25 },
  };
  let estilo = 'cordillera', momento = null;
  const geoCielo = new THREE.SphereGeometry(320, 32, 16);
  geoCielo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(geoCielo.attributes.position.count * 3), 3));
  const cieloMesh = new THREE.Mesh(geoCielo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false }));
  cieloMesh.renderOrder = -10;
  const texDisco = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.22, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  })();
  const disco = new THREE.Sprite(new THREE.SpriteMaterial({ map: texDisco, fog: false, depthWrite: false, transparent: true }));
  disco.renderOrder = -9;
  const cordillera = new THREE.Group();
  const capas = []; // { mesh, k, alturas }
  let sueloLejano = null;
  const dirSol = new THREE.Vector3();

  // Cresta procedural: suma de ondas con picos, determinista por capa.
  function cresta(i, n, semilla, amp) {
    const a = (i / n) * Math.PI * 2;
    let h = 0;
    const filo = (f, s) => 1 - Math.abs(Math.sin(a * f + semilla * s));
    h = filo(2.5, 1) * 0.42 + filo(6, 2.1) * 0.28 + filo(14, 0.7) * 0.18 + filo(31, 3.3) * 0.12;
    return amp * (0.18 + Math.pow(Math.max(0, h), 2.2) * 1.25);
  }

  function construirCordillera() {
    limpiar(cordillera);
    capas.length = 0;
    const def = [ // radio, altura máxima, cuánta bruma (0 = nada, 1 = color del horizonte)
      { r: 36, amp: 3.6, k: 0.06, semilla: 1.3, nieve: 9 },
      { r: 64, amp: 14, k: 0.16, semilla: 4.1, nieve: 0.62 },
      { r: 115, amp: 56, k: 0.26, semilla: 7.7, nieve: 0.29 },
    ];
    for (const c of def) {
      const n = 260, pos = [], alt = [];
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2;
        const h = cresta(i, n, c.semilla, c.amp);
        const cx = Math.sin(a), cz = -Math.cos(a);
        // tres anillos: pie (más cerca), ladera y cresta: así las laderas reciben luz y sombra
        pos.push(centro.x + cx * (c.r - c.amp * 0.9), -1.5, centro.z + cz * (c.r - c.amp * 0.9));
        pos.push(centro.x + cx * (c.r - c.amp * 0.35), h * 0.55, centro.z + cz * (c.r - c.amp * 0.35));
        pos.push(centro.x + cx * c.r, h, centro.z + cz * c.r);
        alt.push(-1.5 / c.amp, 0.55 * h / c.amp, h / c.amp);
      }
      const idx = [];
      for (let i = 0; i < n; i++) for (let f = 0; f < 2; f++) { const a = i * 3 + f, b = (i + 1) * 3 + f; idx.push(a, b, a + 1, b, b + 1, a + 1); }
      let geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setIndex(idx);
      geo = geo.toNonIndexed(); // caras planas, estilo low-poly
      geo.computeVertexNormals();
      // altura relativa por vértice (para nieve) tras desindexar
      const p = geo.attributes.position, rel = new Float32Array(p.count);
      for (let v = 0; v < p.count; v++) rel[v] = Math.max(0, p.getY(v)) / c.amp;
      geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(p.count * 3), 3));
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false })); // sombreado propio (ver pintarCordillera)
      m.renderOrder = -5;
      cordillera.add(m);
      capas.push({ mesh: m, k: c.k, rel, nieve: c.nieve });
    }
    sueloLejano = new THREE.Mesh(new THREE.CircleGeometry(140, 48), new THREE.MeshLambertMaterial({ color: 0x8a9a5a }));
    sueloLejano.rotation.x = -Math.PI / 2; sueloLejano.position.set(centro.x, -0.05, centro.z); sueloLejano.receiveShadow = true;
    cordillera.add(sueloLejano);
  }

  // Sombreado propio por cara: luz ambiente + luz directa según la orientación respecto del sol,
  // y bruma por capa (mezcla con el color del horizonte). Así la nieve brilla y la roca no se lava.
  function pintarCordillera(M) {
    const horiz = new THREE.Color(M.horizonte), roca = new THREE.Color(M.roca), nieve = new THREE.Color(M.nieve), tmp = new THREE.Color(), n = new THREE.Vector3();
    for (const c of capas) {
      const geo = c.mesh.geometry, col = geo.attributes.color, nor = geo.attributes.normal;
      const umbral = c.nieve; // solo la cordillera alta lleva nieve; las lomas cercanas, nunca
      for (let v = 0; v < col.count; v++) {
        const t = THREE.MathUtils.smoothstep(c.rel[v], umbral - 0.06, umbral + 0.04);
        n.set(nor.getX(v), nor.getY(v), nor.getZ(v));
        const luz = M.amb + M.dif * Math.max(0, n.dot(dirSol));
        tmp.copy(roca).lerp(nieve, t).multiplyScalar(luz);
        tmp.lerp(horiz, c.k * (1 - t * 0.6)); // bruma por capa; la nieve la resiste
        col.setXYZ(v, tmp.r, tmp.g, tmp.b);
      }
      col.needsUpdate = true;
    }
    if (sueloLejano) sueloLejano.material.color.set(M.suelo);
  }

  function pintarCielo(M) {
    const p = geoCielo.attributes.position, col = geoCielo.attributes.color;
    const cen = new THREE.Color(M.cenit), hor = new THREE.Color(M.horizonte), tmp = new THREE.Color();
    for (let v = 0; v < p.count; v++) {
      const y = p.getY(v) / 320;
      const t = y <= 0 ? 0 : Math.pow(y, 0.3);
      tmp.copy(hor).lerp(cen, t);
      col.setXYZ(v, tmp.r, tmp.g, tmp.b);
    }
    col.needsUpdate = true;
  }

  function momentoDe(d) {
    const h = d.hora;
    if (d.clima === 'tormenta') return 'tormenta';
    if (h < 6.5 || h >= 20.5) return 'noche';
    if (h < 8 || h >= 18.5) return 'atardecer';
    return 'dia';
  }

  function luzCordillera(d) {
    const nombre = momentoDe(d);
    const M = { ...MOMENTOS[nombre] };
    if (d.clima === 'niebla') { M.horizonte = 0xd5d9d8; M.cenit = 0xaab6bd; M.solI *= 0.6; }
    // sol bajo al atardecer (sombras largas), alto de día; viene del poniente (izquierda) al atardecer
    // de día el sol viene por detrás y de lado (cerros iluminados de frente, sombras largas hacia adelante);
    // al atardecer, bajo desde el poniente, enciende la nieve como en la foto de la cordillera
    const az = nombre === 'atardecer' ? (d.hora < 12 ? -M.az : M.az) : M.az;
    const el = THREE.MathUtils.degToRad(M.elev);
    dirSol.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();
    if (momento !== nombre + d.clima) { momento = nombre + d.clima; pintarCielo(M); pintarCordillera(M); pintarAgua(M); }
    scene.background = null;
    if (!cieloMesh.parent) scene.add(cieloMesh, disco, cordillera);
    for (const o of [terreno, agua, flora]) if (o) o.visible = true;
    horizonte.visible = false;
    const bruma = new THREE.Color(M.horizonte);
    scene.fog = d.clima === 'niebla' ? new THREE.Fog(bruma, 6, 26) : new THREE.Fog(bruma, M.brumaCerca, nombre === 'tormenta' ? 44 : 80);
    hemi.color.set(M.hemiCielo); hemi.groundColor.set(M.hemiSuelo); hemi.intensity = M.hemiI;
    sol.color.set(M.sol); sol.intensity = M.solI;
    disco.material.color.set(M.disco);
    disco.material.opacity = nombre === 'tormenta' ? 0 : 1;
    const esc = nombre === 'noche' ? 16 : nombre === 'atardecer' ? 44 : 30;
    disco.scale.set(esc, esc, 1);
    renderer.toneMappingExposure = nombre === 'noche' ? 1.45 : 1;
    colocarSol();
    prepararClima(d.clima, d.bioma, nombre === 'noche');
  }

  function colocarSol() {
    if (estilo !== 'cordillera') return;
    sol.position.copy(foco).addScaledVector(dirSol, 30);
    sol.target.position.copy(foco);
    // el disco vive lejos, en la dirección del sol (más bajo que la luz real para que se vea sobre la cordillera)
    const vis = dirSol.clone();
    if (momento?.startsWith('atardecer')) vis.y = 0.05; // sol a ras de la cordillera
    if (momento?.startsWith('noche')) { vis.set(-0.5, 0.34, -0.8); } // luna visible sobre la cordillera
    disco.position.copy(camara.position).addScaledVector(vis.normalize(), 280);
    cieloMesh.position.copy(camara.position);
  }

  // ── calidad automática y contador de cuadros ──
  let calidad = 2, fpsMedido = 60, fpsEl = null, verFps = false;
  const muestras = [];
  function aplicarCalidad() {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, [1, 1.3, 1.75][calidad]));
    renderer.shadowMap.enabled = calidad > 0;
    sol.shadow.mapSize.set(calidad === 2 ? 2048 : 1024, calidad === 2 ? 2048 : 1024);
    if (sol.shadow.map) { sol.shadow.map.dispose(); sol.shadow.map = null; }
    if (canvas.parentElement) { const w = canvas.parentElement.clientWidth || 360; renderer.setSize(w, canvas.clientHeight || 420, false); }
  }
  function medir(ahora) {
    muestras.push(ahora);
    while (muestras.length && ahora - muestras[0] > 2000) muestras.shift();
    if (muestras.length < 10) return;
    fpsMedido = (muestras.length - 1) / ((muestras[muestras.length - 1] - muestras[0]) / 1000);
    if (fpsEl) fpsEl.textContent = `${Math.round(fpsMedido)} cps · calidad ${['baja', 'media', 'alta'][calidad]}`;
    // baja la calidad sola si no alcanza 30 cuadros por segundo de forma sostenida
    if (fpsMedido < 27 && calidad > 0 && ahora - (medir.ultimo || 0) > 4000) { calidad--; medir.ultimo = ahora; muestras.length = 0; aplicarCalidad(); }
  }

  // ══════════ Fase 2: terreno continuo, agua y bruma (DISENO_JUEGO.md §32.2) ══════════
  // Altura y color de cada casilla en la escena Cordillera. Lo que aún no ves es "desconocido":
  // el terreno no revela ríos ni rocas bajo la bruma.
  const ALTO_T = { senda: 0.12, pedrero: 0.26, cresta: 0.95, nieve: 0.75, rio: -0.55, grieta: 0.16, roca: 1.45, desconocido: 0.24 };
  const COLOR_T = { senda: 0xc6a066, pedrero: 0x6f8742, cresta: 0x9a8876, nieve: 0xf2f4f6, rio: 0x3c5a66, grieta: 0x4a4440, roca: 0x6c645d, desconocido: 0xa9ae94 };
  const LADERA = { pasto: 0xae9a5c, roca: 0x857a70 };
  const matInvisible = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  COMPARTIDOS.add(matInvisible);
  let terreno = null, agua = null, lineasHex = null, firmaVistas = '', limites = null;
  const brumas = []; // sprites de bruma por casilla
  const texBruma = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  })();
  const ruido = (x, z) => Math.sin(x * 1.7 + z * 0.9) * 0.5 + Math.sin(x * 3.1 - z * 2.3) * 0.3 + Math.sin(x * 7.3 + z * 5.9) * 0.2;

  // Altura y color en un punto: mezcla suave (gaussiana) de las casillas cercanas; fuera del tablero, laderas.
  function muestra(x, z, vistas, out) {
    const rf = -z / DY;
    const r0 = Math.floor(rf);
    let sw = 0, sh = 0, sr = 0, sg = 0, sb = 0, sDes = 0;
    const tmp = muestra.tmp || (muestra.tmp = new THREE.Color());
    for (let r = r0 - 1; r <= r0 + 2; r++) {
      const off = r % 2 ? W / 2 : 0;
      const c0 = Math.floor((x - off) / W);
      for (let c = c0 - 1; c <= c0 + 2; c++) {
        const key = c + ',' + r;
        const cel = celdas.get(key);
        if (!cel) continue;
        const cx = c * W + off, cz = -r * DY;
        const d2 = (x - cx) ** 2 + (z - cz) ** 2;
        const w = Math.exp(-d2 / 0.55);
        if (w < 0.002) continue;
        const tipo = vistas.has(key) ? cel.terreno : 'desconocido';
        sw += w; sh += w * ALTO_T[tipo]; if (tipo === 'desconocido') sDes += w;
        tmp.setHex(COLOR_T[tipo]); sr += w * tmp.r; sg += w * tmp.g; sb += w * tmp.b;
      }
    }
    // laderas del valle: suben fuera del tablero
    const dx = Math.max(0, limites.minX - 0.9 - x, x - limites.maxX - 0.9);
    const dz = Math.max(0, z - limites.maxZ - 0.9, limites.minZ - 0.9 - z);
    const fuera = Math.hypot(dx, dz);
    const subida = Math.pow(THREE.MathUtils.smoothstep(fuera, 0, 10), 1.5) * 3.2 + fuera * 0.05;
    const n = ruido(x * 0.35, z * 0.35);
    const pesoTablero = Math.min(1, sw * 1.6);
    let h, col = out;
    if (sw > 0) { h = sh / sw; col.setRGB(sr / sw, sg / sw, sb / sw); } else { h = 0.24; col.setHex(COLOR_T.desconocido); }
    const hLadera = 0.24 + subida + n * (0.08 + fuera * 0.025);
    h = h * pesoTablero + hLadera * (1 - pesoTablero) + n * 0.035 * pesoTablero + (sw > 0 ? n * 0.22 * (sDes / sw) * pesoTablero : 0);
    // color de ladera: pasto seco que pasa a roca con la altura
    const cl = tmp.setHex(LADERA.pasto).lerp(muestra.roca || (muestra.roca = new THREE.Color(LADERA.roca)), THREE.MathUtils.smoothstep(subida, 1.4, 3.6));
    col.lerp(cl, 1 - pesoTablero);
    // variación sutil para que no se vea plano
    col.multiplyScalar(0.94 + n * 0.06);
    return h;
  }

  function construirTerreno() {
    for (const o of [terreno, agua, lineasHex]) if (o) { scene.remove(o); o.geometry.dispose(); o.material.dispose(); }
    for (const b of brumas) { scene.remove(b); b.material.dispose(); }
    brumas.length = 0; firmaVistas = '';
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const c of celdas.values()) { minX = Math.min(minX, c.centro.x); maxX = Math.max(maxX, c.centro.x); minZ = Math.min(minZ, c.centro.z); maxZ = Math.max(maxZ, c.centro.z); }
    limites = { minX, maxX, minZ, maxZ };
    const x0 = minX - 11, x1 = maxX + 11, z0 = minZ - 16, z1 = maxZ + 12;
    const paso = [0.5, 0.42, 0.34][calidad];
    const sx = Math.ceil((x1 - x0) / paso), sz = Math.ceil((z1 - z0) / paso);
    const geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0, sx, sz);
    geo.rotateX(-Math.PI / 2);
    geo.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count * 3), 3));
    terreno = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true })); // laderas suaves, como en Alfinia
    terreno.receiveShadow = true;
    scene.add(terreno);
    // agua: un plano ondulado bajo el nivel del suelo; solo asoma donde el terreno baja (los ríos)
    const ga = new THREE.PlaneGeometry(maxX - minX + 3, maxZ - minZ + 3, Math.ceil((maxX - minX + 3) / 0.3), Math.ceil((maxZ - minZ + 3) / 0.3));
    ga.rotateX(-Math.PI / 2); ga.translate((minX + maxX) / 2, 0.02, (minZ + maxZ) / 2);
    ga.userData.y0 = Float32Array.from({ length: ga.attributes.position.count }, (_, i) => ga.attributes.position.getY(i));
    agua = new THREE.Mesh(ga, new THREE.MeshStandardMaterial({ color: 0x4a9ccc, roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.88 }));
    scene.add(agua);
    // bruma: tres velos suaves por casilla
    for (const [key, c] of celdas) {
      for (let i = 0; i < 3; i++) {
        // i = 0: velo bajo y ancho pegado al suelo; i = 1, 2: lomos de niebla con volumen (base gris, cima clara)
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: i ? texPuffs[(i + Math.round(c.centro.x * 3 + c.centro.z)) % 3 + (((i + Math.round(c.centro.x * 3 + c.centro.z)) % 3) < 0 ? 3 : 0)] : texBruma, transparent: true, depthWrite: false, opacity: 0.5, color: 0xe6ebee }));
        const a = i * 2.1 + c.centro.x + c.centro.z;
        const off = i ? 0.42 : 0.1;
        const varia = ((Math.round(c.centro.x * 7 + c.centro.z * 13) % 9) + 9) % 9 / 8; // 0..1, distinto en cada casilla
        s.userData = { key, fase: c.centro.x * 1.3 + c.centro.z * 0.7 + i, x0: c.centro.x + Math.cos(a) * off, z0: c.centro.z + Math.sin(a) * off, y0: i ? 0.45 + varia * 0.55 + (i - 1) * 0.25 : 0.18, op: i === 1 ? 0.5 : i === 2 ? 0.22 + varia * 0.18 : 0.26 };
        if (i) s.scale.set(2.1 + varia * 0.9, 1.55 + varia * 0.6, 1); else s.scale.set(3.2, 0.6, 1);
        s.position.set(s.userData.x0, s.userData.y0, s.userData.z0);
        s.renderOrder = 4;
        scene.add(s); brumas.push(s);
      }
    }
  }

  // Recalcula alturas y colores según lo que ya viste; reubica decoración, bruma y la altura de cada casilla.
  function actualizarTerreno(vistas) {
    const firma = [...vistas].sort().join('|');
    if (firma === firmaVistas) return;
    firmaVistas = firma;
    const p = terreno.geometry.attributes.position, col = terreno.geometry.attributes.color, c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const h = muestra(p.getX(i), p.getZ(i), vistas, c);
      p.setY(i, h); col.setXYZ(i, c.r, c.g, c.b);
    }
    p.needsUpdate = true; col.needsUpdate = true;
    terreno.geometry.computeVertexNormals();
    terreno.geometry.computeBoundingSphere();
    for (const [key, cel] of celdas) {
      const h = muestra(cel.centro.x, cel.centro.z, vistas, c);
      cel.alto = cel.terreno === 'rio' && vistas.has(key) ? 0.06 : h; // en el río, las marcas flotan sobre el agua
      cel.deco.position.y = h - (ALTURA[cel.terreno] ?? 0.2);
    }
    for (const b of brumas) b.visible = !vistas.has(b.userData.key);
    construirLineas(vistas);
    if (variantes.length) repartirFlora(vistas);
  }

  // Hexágonos como línea tenue (solo se muestran al planificar la ruta).
  function construirLineas(vistas) {
    if (lineasHex) { scene.remove(lineasHex); lineasHex.geometry.dispose(); lineasHex.material.dispose(); }
    const pts = [];
    for (const [key, cel] of celdas) {
      if (!vistas.has(key)) continue;
      const y = cel.alto + 0.05;
      for (let i = 0; i < 6; i++) {
        const a1 = Math.PI / 6 + (i * Math.PI) / 3, a2 = Math.PI / 6 + ((i + 1) * Math.PI) / 3;
        pts.push(cel.centro.x + Math.cos(a1) * R * 0.98, y, cel.centro.z + Math.sin(a1) * R * 0.98, cel.centro.x + Math.cos(a2) * R * 0.98, y, cel.centro.z + Math.sin(a2) * R * 0.98);
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    lineasHex = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.32, depthWrite: false }));
    lineasHex.visible = false;
    scene.add(lineasHex);
  }

  // Color de la bruma y reflejo del agua según el momento del día.
  function pintarAgua(M) {
    if (!agua) return;
    const cielo = new THREE.Color(M.horizonte).lerp(new THREE.Color(M.cenit), 0.35);
    const noche = momento?.startsWith('noche'), tarde = momento?.startsWith('atardecer');
    agua.material.color.set(noche ? 0x12304a : tarde ? 0x2a4a66 : 0x2f7fae).lerp(cielo, noche ? 0.15 : 0.28); // agua oscura que refleja el cielo, nunca barro
    agua.material.emissive = agua.material.emissive || new THREE.Color();
    agua.material.emissive.copy(cielo).multiplyScalar(noche ? 0.06 : 0.14);
    const tono = new THREE.Color(M.horizonte).lerp(new THREE.Color(0xffffff), momento?.startsWith('noche') ? 0.1 : 0.32); // bruma del color del aire, no blanco puro
    for (const b of brumas) b.material.color.copy(tono);
  }

  function animarTerreno(t) {
    if (agua) {
      const p = agua.geometry.attributes.position, y0 = agua.geometry.userData.y0;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, y0[i] + Math.sin(x * 2.2 + t * 1.6) * 0.025 + Math.sin(z * 2.9 - t * 1.2) * 0.02); }
      p.needsUpdate = true;
      agua.geometry.computeVertexNormals();
    }
    for (const b of brumas) {
      if (!b.visible) continue;
      const u = b.userData;
      b.position.set(u.x0 + Math.sin(t * 0.25 + u.fase) * 0.18, u.y0 + Math.sin(t * 0.5 + u.fase) * 0.05, u.z0 + Math.cos(t * 0.2 + u.fase) * 0.12);
      b.material.opacity = u.op + Math.sin(t * 0.6 + u.fase) * 0.06;
    }
  }

  // ══════════ Fase 3: flora nativa, domo y bruma con volumen (DISENO_JUEGO.md §32.3) ══════════
  // Árboles propios con la silueta de las fotos (quillay, litre, espino; 3 variantes cada uno) y hojas
  // con texturas del kit CC0 de Quaternius. Arbustos, pasto y rocas del kit. Todo con InstancedMesh.
  const cargador = new THREE.TextureLoader();
  const texturas = {};
  const tex = nombre => texturas[nombre] || (texturas[nombre] = (() => { const t = cargador.load('assets/flora/' + nombre, () => pedirCuadro()); t.colorSpace = THREE.SRGBColorSpace; return t; })());
  const matHoja = (color, nombre = 'Hojas_Mascara.png') => new THREE.MeshLambertMaterial({ color, map: tex(nombre), alphaTest: 0.45, side: THREE.DoubleSide });
  const matTroncoNativo = new THREE.MeshLambertMaterial({ color: 0x6e5038, flatShading: true });
  const matTroncoClaro = new THREE.MeshLambertMaterial({ color: 0x8a6a4e, flatShading: true });

  // Une varias geometrías (sin índice) en una sola, conservando posición, normal y uv.
  function unir(geos) {
    const partes = geos.map(g => (g.index ? g.toNonIndexed() : g));
    const total = partes.reduce((s, g) => s + g.attributes.position.count, 0);
    const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), uv = new Float32Array(total * 2);
    let o = 0;
    for (const g of partes) {
      pos.set(g.attributes.position.array, o * 3);
      if (!g.attributes.normal) g.computeVertexNormals();
      nor.set(g.attributes.normal.array, o * 3);
      if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2);
      o += g.attributes.position.count;
    }
    const r = new THREE.BufferGeometry();
    r.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    r.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    r.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    return r;
  }
  // Rama o tronco: cilindro de base a punta.
  function rama(a, b, r0, r1) {
    const largo = a.distanceTo(b);
    const g = new THREE.CylinderGeometry(r1, r0, largo, 5, 1);
    g.translate(0, largo / 2, 0);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    g.applyQuaternion(q); g.translate(a.x, a.y, a.z);
    return g;
  }
  // Mata de hojas: tres planos cruzados con la textura de hojas (volumen barato).
  function mata(c, tam, aplanar = 1) {
    const gs = [];
    for (let i = 0; i < 3; i++) {
      const p = new THREE.PlaneGeometry(tam, tam * aplanar);
      p.rotateY((i * Math.PI) / 3);
      if (i === 2) { p.rotateX(Math.PI / 2); }
      p.translate(c.x, c.y, c.z);
      gs.push(p);
    }
    return gs;
  }
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  function generadorAzar(s) { return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }

  // Quillay: tronco grueso y nudoso, ramas abiertas hacia arriba, copa alta, irregular y con huecos.
  function quillay(semilla) {
    const az = generadorAzar(semilla), tr = [], ho = [];
    const base = V(0, 0, 0), cruz = V((az() - 0.5) * 0.12, 0.55, (az() - 0.5) * 0.12);
    tr.push(rama(base, cruz, 0.13, 0.1));
    const nR = 4 + Math.floor(az() * 2);
    for (let i = 0; i < nR; i++) {
      const a = (i / nR) * Math.PI * 2 + az() * 0.6, abre = 0.35 + az() * 0.35;
      const punta = V(Math.cos(a) * abre, 1.2 + az() * 0.7, Math.sin(a) * abre);
      tr.push(rama(cruz, punta, 0.07, 0.03));
      for (let k = 0; k < 2; k++) ho.push(...mata(punta.clone().add(V((az() - 0.5) * 0.35, (az() - 0.2) * 0.3, (az() - 0.5) * 0.35)), 0.75 + az() * 0.35));
    }
    ho.push(...mata(V(0, 1.75 + az() * 0.3, 0), 0.9));
    return { tronco: unir(tr), hojas: unir(ho), alto: 2.3 };
  }
  // Litre: copa redonda, densa y compacta, casi un arbusto gigante.
  function litre(semilla) {
    const az = generadorAzar(semilla), tr = [], ho = [];
    tr.push(rama(V(0, 0, 0), V(0, 0.35, 0), 0.08, 0.06));
    const n = 11 + Math.floor(az() * 4);
    for (let i = 0; i < n; i++) {
      const t = az() * Math.PI * 2, f = Math.acos(1 - az() * 1.2); // casquete
      const r = 0.55 + az() * 0.15;
      ho.push(...mata(V(Math.sin(f) * Math.cos(t) * r, 0.65 + Math.cos(f) * r * 0.75, Math.sin(f) * Math.sin(t) * r), 0.6 + az() * 0.2));
    }
    return { tronco: unir(tr), hojas: unir(ho), alto: 1.45 };
  }
  // Espino: varios troncos finos desde la base y copa ancha y plana, como paraguas.
  function espino(semilla) {
    const az = generadorAzar(semilla), tr = [], ho = [];
    const nT = 3 + Math.floor(az() * 2);
    for (let i = 0; i < nT; i++) {
      const a = (i / nT) * Math.PI * 2 + az() * 0.5;
      const medio = V(Math.cos(a) * 0.12, 0.45, Math.sin(a) * 0.12), punta = V(Math.cos(a) * (0.45 + az() * 0.25), 0.95 + az() * 0.12, Math.sin(a) * (0.45 + az() * 0.25));
      tr.push(rama(V(0, 0, 0), medio, 0.045, 0.035), rama(medio, punta, 0.035, 0.015));
    }
    const n = 9 + Math.floor(az() * 4);
    for (let i = 0; i < n; i++) {
      const a = az() * Math.PI * 2, r = Math.sqrt(az()) * 0.75;
      ho.push(...mata(V(Math.cos(a) * r, 1.02 + az() * 0.12, Math.sin(a) * r), 0.55 + az() * 0.2, 0.5));
    }
    return { tronco: unir(tr), hojas: unir(ho), alto: 1.2 };
  }

  const ESPECIES = {
    quillay: { gen: quillay, hoja: 0x86935e, tronco: matTroncoNativo, textura: 'Leaves_NormalTree_C.png' },
    litre: { gen: litre, hoja: 0x4d703c, tronco: matTroncoNativo, textura: 'Hojas_Mascara.png' },
    espino: { gen: espino, hoja: 0x8c9a46, tronco: matTroncoClaro, textura: 'Hojas_Mascara.png' },
  };
  const flora = new THREE.Group();
  const variantes = []; // { especie, tronco: InstancedMesh, hojas: InstancedMesh }
  const MAX_ARBOLES = 160;
  function crearVariantes() {
    for (const [nombre, e] of Object.entries(ESPECIES)) for (let v = 0; v < 3; v++) {
      const g = e.gen(97 + v * 131 + nombre.length * 17);
      const color = nombre === 'espino' && v === 2 ? 0xd9a520 : e.hoja; // un espino florecido, como en la foto
      const t = new THREE.InstancedMesh(g.tronco, e.tronco, MAX_ARBOLES), h = new THREE.InstancedMesh(g.hojas, matHoja(color, e.textura), MAX_ARBOLES);
      t.castShadow = h.castShadow = true; t.receiveShadow = h.receiveShadow = true;
      t.count = h.count = 0; t.frustumCulled = h.frustumCulled = false;
      flora.add(t, h);
      variantes.push({ especie: nombre, tronco: t, hojas: h });
    }
  }

  // Modelos del kit (arbustos, pasto, rocas) desde assets/flora/flora.bin
  const kit = {}; let kitListo = false;
  const MAT_KIT = { Leaves_TwistedTree: () => matHoja(0x6f8650), Leaves_NormalTree: () => matHoja(0xffffff, 'Leaves_NormalTree_C.png'), Flowers: () => new THREE.MeshLambertMaterial({ map: tex('Flowers.png'), alphaTest: 0.4, side: THREE.DoubleSide }), Grass: () => new THREE.MeshLambertMaterial({ map: tex('Grass.png'), alphaTest: 0.4, side: THREE.DoubleSide, color: 0xc9c28a }), Rocks: () => new THREE.MeshLambertMaterial({ map: tex('Rocks_Diffuse.png'), color: 0xe0d6c8 }), PathRocks: () => new THREE.MeshLambertMaterial({ map: tex('PathRocks_Diffuse.png') }), Leaves: () => matHoja(0x5d7a3c, 'Leaves.png') };
  const MAX_KIT = { Bush_Common: 140, Bush_Common_Flowers: 40, Grass_Common_Short: 600, Grass_Wispy_Short: 260, Rock_Medium_1: 80, Rock_Medium_2: 80, Rock_Medium_3: 50, Pebble_Round_1: 120, Pebble_Round_3: 120, Fern_1: 60, Plant_1: 60 };
  const ALTO_KIT = { Bush_Common: 0.42, Bush_Common_Flowers: 0.4, Grass_Common_Short: 0.16, Grass_Wispy_Short: 0.2, Rock_Medium_1: 0.32, Rock_Medium_2: 0.36, Rock_Medium_3: 0.42, Pebble_Round_1: 0.07, Pebble_Round_3: 0.06, Fern_1: 0.22, Plant_1: 0.2 };
  async function cargarKit() {
    try {
      const [j, b] = await Promise.all([fetch('assets/flora/flora.json').then(r => r.json()), fetch('assets/flora/flora.bin').then(r => r.arrayBuffer())]);
      const arr = d => (d.t === 'f32' ? new Float32Array(b, d.o, d.n) : d.t === 'u32' ? new Uint32Array(b, d.o, d.n) : new Uint16Array(b, d.o, d.n));
      for (const [nombre, prims] of Object.entries(j.modelos)) {
        const mallas = [];
        let caja = new THREE.Box3();
        for (const p of prims) {
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.BufferAttribute(arr(p.pos), 3));
          g.setAttribute('normal', new THREE.BufferAttribute(arr(p.nor), 3));
          if (p.uv) g.setAttribute('uv', new THREE.BufferAttribute(arr(p.uv), 2));
          g.setIndex(new THREE.BufferAttribute(arr(p.idx), 1));
          g.computeBoundingBox(); caja.union(g.boundingBox);
          mallas.push({ g, mat: (MAT_KIT[p.mat] || MAT_KIT.Rocks)() });
        }
        const esc = (ALTO_KIT[nombre] || 0.3) / Math.max(0.001, caja.max.y - caja.min.y);
        kit[nombre] = mallas.map(({ g, mat }) => {
          g.translate(0, -caja.min.y, 0); g.scale(esc, esc, esc);
          const m = new THREE.InstancedMesh(g, mat, MAX_KIT[nombre] || 50);
          m.count = 0; m.castShadow = !nombre.startsWith('Grass') && !nombre.startsWith('Pebble'); m.receiveShadow = true; m.frustumCulled = false;
          flora.add(m); return m;
        });
      }
      kitListo = true; firmaVistas = ''; // fuerza a repartir la flora con el kit ya cargado
      if (datos) actualizar(datos);
    } catch (err) { console.warn('Flora del kit no disponible', err); }
  }

  // Reparte la flora según lo descubierto: bosque nativo en las casillas de bosque, matorral y pasto
  // en el resto, rocas en crestas y rocas, y laderas pobladas fuera del tablero.
  function repartirFlora(vistas) {
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color();
    const cuentas = new Map();
    const poner = (malla, x, z, escala, giro = R() * 6.28, hundir = 0.02) => {
      const n = cuentas.get(malla) || 0;
      if (n >= malla.instanceMatrix.count) return;
      const y = muestra(x, z, vistas, col) - hundir;
      q.setFromAxisAngle(V(0, 1, 0), giro); s.set(escala, escala * (0.85 + R() * 0.3), escala); p.set(x, y, z);
      m4.compose(p, q, s); malla.setMatrixAt(n, m4); cuentas.set(malla, n + 1);
    };
    const ponerKit = (nombre, x, z, escala, hundir) => { for (const m of kit[nombre] || []) poner(m, x, z, escala, undefined, hundir); };
    const arbol = (especie, x, z, escala) => {
      const opciones = variantes.filter(v => v.especie === especie);
      const v = opciones[Math.floor(R() * opciones.length)];
      const giro = R() * 6.28;
      poner(v.tronco, x, z, escala, giro, 0.05); poner(v.hojas, x, z, escala, giro, 0.05);
    };
    let semilla = 12345;
    const R = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647); // azar fijo: la flora no salta entre redibujos
    {
      for (const [key, cel] of celdas) {
        if (!vistas.has(key)) continue;
        const { x, z } = cel.centro, t = cel.terreno;
        const al = () => [x + (R() - 0.5) * 1.5, z + (R() - 0.5) * 1.3];
        if (t === 'pedrero') { // bosque esclerófilo: mezcla de las tres especies
          const n = 3 + Math.floor(R() * 2);
          for (let i = 0; i < n; i++) { const [ax, az] = al(); arbol(['litre', 'quillay', 'espino', 'litre'][i % 4], ax, az, 0.62 + R() * 0.22); }
          for (let i = 0; i < 2; i++) { const [ax, az] = al(); ponerKit('Bush_Common', ax, az, 1); }
          for (let i = 0; i < 4; i++) { const [ax, az] = al(); ponerKit('Grass_Wispy_Short', ax, az, 1); }
        } else if (t === 'senda') {
          for (let i = 0; i < 3; i++) { const a = R() * 6.28, r = 0.55 + R() * 0.3; ponerKit(i ? 'Grass_Common_Short' : 'Pebble_Round_1', x + Math.cos(a) * r, z + Math.sin(a) * r, 1); }
          if (R() < 0.35) { const a = R() * 6.28; ponerKit('Bush_Common', x + Math.cos(a) * 0.75, z + Math.sin(a) * 0.75, 0.8); }
        } else if (t === 'cresta' || t === 'roca') {
          for (let i = 0; i < (t === 'roca' ? 4 : 3); i++) { const [ax, az] = al(); ponerKit(['Rock_Medium_1', 'Rock_Medium_2', 'Rock_Medium_3'][i % 3], ax, az, t === 'roca' ? 1.5 + R() : 0.8 + R() * 0.5, 0.06); }
          for (let i = 0; i < 3; i++) { const [ax, az] = al(); ponerKit('Pebble_Round_3', ax, az, 1.3); }
        } else if (t === 'rio') {
          for (let i = 0; i < 3; i++) { const [ax, az] = al(); ponerKit('Pebble_Round_1', ax, az, 1.6, 0.02); }
        } else if (t === 'nieve') {
          if (R() < 0.5) { const [ax, az] = al(); ponerKit('Rock_Medium_2', ax, az, 0.8, 0.08); }
        }
      }
      // laderas del valle: matorral, árboles sueltos y rocas (densidad que baja con la altura)
      const L = limites;
      for (let i = 0; i < 520; i++) {
        const x = L.minX - 10 + R() * (L.maxX - L.minX + 20), z = L.minZ - 14 + R() * (L.maxZ - L.minZ + 24);
        const dx = Math.max(0, L.minX - 1 - x, x - L.maxX - 1), dz = Math.max(0, z - L.maxZ - 1, L.minZ - 1 - z);
        const fuera = Math.hypot(dx, dz);
        if (fuera < 0.4) continue;
        const r = R();
        if (fuera > 7.5 && r < 0.22) { ponerKit('Rock_Medium_' + (1 + (i % 3)), x, z, 1 + R() * 1.2, 0.12); continue; }
        if (fuera > 7.5) { if (r < 0.5) ponerKit('Grass_Wispy_Short', x, z, 1.4); continue; }
        if (r < 0.2 && fuera < 6) arbol(['espino', 'quillay', 'litre', 'espino'][i % 4], x, z, 0.58 + R() * 0.25);
        else if (r < 0.38) ponerKit('Bush_Common', x, z, 0.8 + R() * 0.5);
        else if (r < 0.55) ponerKit('Bush_Common_Flowers', x, z, 0.9);
        else if (r < 0.62) ponerKit('Rock_Medium_' + (1 + (i % 3)), x, z, 0.7 + R(), 0.06);
        else ponerKit(r < 0.85 ? 'Grass_Common_Short' : 'Grass_Wispy_Short', x, z, 1.2);
      }
    }
    for (const m of flora.children) { m.count = cuentas.get(m) || 0; m.instanceMatrix.needsUpdate = true; }
  }

  // Domo geodésico como el de la foto: paneles grises con triángulos amarillos y naranjos, base de piedras.
  const geoDomo = (() => {
    const ico = new THREE.IcosahedronGeometry(0.46, 1).toNonIndexed();
    const p = ico.attributes.position, pos = [], cols = [];
    const gris = new THREE.Color(0x8e9497), amarillo = new THREE.Color(0xe3ac3c), naranjo = new THREE.Color(0xd2772e);
    for (let f = 0; f < p.count; f += 3) {
      const cy = (p.getY(f) + p.getY(f + 1) + p.getY(f + 2)) / 3;
      if (cy < -0.02) continue; // media esfera
      const h = (f * 7919) % 11;
      const c = h === 0 || h === 5 ? amarillo : h === 3 ? naranjo : gris;
      for (let k = 0; k < 3; k++) { pos.push(p.getX(f + k), Math.max(0, p.getY(f + k)) * 0.95, p.getZ(f + k)); cols.push(c.r, c.g, c.b); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    g.computeVertexNormals();
    return g;
  })();
  const matDomo = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  COMPARTIDOS.add(geoDomo); COMPARTIDOS.add(matDomo);
  function domo(activo) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.54, 0.08, 10), mat(0x7a5f45)); base.position.y = 0.04;
    const d = new THREE.Mesh(geoDomo, matDomo); d.position.y = 0.07; d.castShadow = true; d.receiveShadow = true;
    const puerta = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, 0.04), mat(0x6b7174)); puerta.position.set(0, 0.2, 0.42); puerta.rotation.x = -0.15;
    g.add(base, d, puerta);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; const r = new THREE.Mesh(geoRoca, matRoca); r.scale.setScalar(0.28 + (i % 3) * 0.08); r.position.set(Math.cos(a) * 0.56, 0.03, Math.sin(a) * 0.56); r.rotation.set(i, i * 2, 0); g.add(r); }
    const asta = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 4), mat(0xdddddd)); asta.position.set(0.32, 0.55, -0.2);
    const bandera = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.12), new THREE.MeshLambertMaterial({ color: activo ? 0x2f8a63 : 0xd0452e, side: THREE.DoubleSide })); bandera.position.set(0.42, 0.74, -0.2); bandera.userData.ondea = true;
    g.add(asta, bandera);
    ponerHumo(g);
    g.scale.setScalar(1.15);
    return g;
  }

  // Bruma con volumen: textura de nubecillas con base más gris (como lomos de niebla iluminados desde arriba).
  const texPuffs = [0, 1, 2].map(v => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d'); const az = generadorAzar(31 + v * 77);
    for (let i = 0; i < 16; i++) {
      const x = 50 + az() * 156, y = 110 + az() * 90 - (Math.abs(x - 128) < 50 ? az() * 50 : 0), r = 28 + az() * 46;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(255,255,255,0.85)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    g.globalCompositeOperation = 'source-atop';
    const sombra = g.createLinearGradient(0, 60, 0, 230);
    sombra.addColorStop(0, 'rgba(255,255,255,0)'); sombra.addColorStop(0.45, 'rgba(160,172,184,0.45)'); sombra.addColorStop(1, 'rgba(70,82,96,0.85)');
    g.fillStyle = sombra; g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  });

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
  for (const m of [cuerpo, cabeza, gorro, mochila]) { m.castShadow = true; yo.add(m); }
  yo.scale.setScalar(1.35);
  scene.add(yo);
  const yoDestino = new THREE.Vector3();
  let yoListo = false;
  // ══════════ Fase 4: vida (DISENO_JUEGO.md §35.1) ══════════
  let reducir = false;
  const reducido = () => reducir || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  // Montañista articulado: piernas y brazos que oscilan desde la cadera y el hombro.
  function extremidad(largo, grosor, color) {
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(grosor, grosor * 0.85, largo, 6), mat(color));
    m.position.y = -largo / 2; m.castShadow = true;
    g.add(m);
    return g;
  }
  const piernaI = extremidad(0.28, 0.06, 0x34495e), piernaD = extremidad(0.28, 0.06, 0x34495e);
  piernaI.position.set(-0.075, 0.28, 0); piernaD.position.set(0.075, 0.28, 0);
  const brazoI = extremidad(0.3, 0.045, 0xd9452b), brazoD = extremidad(0.3, 0.045, 0xd9452b);
  brazoI.position.set(-0.2, 0.66, 0); brazoD.position.set(0.2, 0.66, 0);
  const bota = () => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.14), mat(0x3a2a1e)); b.position.set(0, -0.29, -0.02); return b; };
  piernaI.add(bota()); piernaD.add(bota());
  const baston = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 4), mat(0x9aa3a8)); baston.position.set(0, -0.28, -0.05); brazoD.add(baston);
  function animarMontanista(t, moviendo) {
    const s = moviendo ? Math.sin(t * 11) : 0;
    piernaI.rotation.x = s * 0.6; piernaD.rotation.x = -s * 0.6;
    brazoI.rotation.x = -s * 0.5; brazoD.rotation.x = s * 0.5;
    brazoI.rotation.z = 0.12; brazoD.rotation.z = -0.12;
  }

  // Humo del domo: bocanadas suaves que suben y se deshacen.
  const texHumo = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 2, 32, 32, 32);
    gr.addColorStop(0, 'rgba(235,235,235,0.75)'); gr.addColorStop(1, 'rgba(235,235,235,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
  })();
  const humos = []; // { grupo, sprites[] }
  function ponerHumo(grupoDomo) {
    const chimenea = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.22, 6), mat(0x55595c));
    chimenea.position.set(-0.18, 0.5, -0.1); grupoDomo.add(chimenea);
    const sprites = [];
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHumo, transparent: true, depthWrite: false, opacity: 0 }));
      sp.userData.fase = i / 6; sp.position.set(-0.18, 0.62, -0.1); grupoDomo.add(sp); sprites.push(sp);
    }
    humos.push({ grupo: grupoDomo, sprites });
  }
  function animarHumo(t) {
    for (let k = humos.length - 1; k >= 0; k--) {
      const h = humos[k];
      if (!h.grupo.parent) { humos.splice(k, 1); continue; }
      for (const sp of h.sprites) {
        const f = (t * 0.18 + sp.userData.fase) % 1;
        sp.position.set(-0.18 + Math.sin(f * 5 + sp.userData.fase * 9) * 0.05 + f * 0.15, 0.62 + f * 0.9, -0.1);
        const e = 0.16 + f * 0.55; sp.scale.set(e, e, 1);
        sp.material.opacity = reducido() || calidad === 0 ? 0 : Math.sin(f * Math.PI) * 0.8;
      }
    }
  }

  // Cóndor: cuerpo oscuro con collar blanco y alas largas con "dedos"; planea en círculos.
  const condor = (() => {
    const g = new THREE.Group();
    const negro = mat(0x1d1d1f), blanco = mat(0xf2f2f2);
    const cuerpo = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.6, 6), negro); cuerpo.rotation.x = Math.PI / 2; g.add(cuerpo);
    const collar = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 4), blanco); collar.position.z = -0.22; g.add(collar);
    const ala = lado => {
      const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(lado * 1.1, -0.06); s.lineTo(lado * 1.25, 0.08); s.lineTo(lado * 0.2, 0.16); s.lineTo(0, 0.1);
      const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshLambertMaterial({ color: 0x232325, side: THREE.DoubleSide }));
      m.rotation.x = -Math.PI / 2; const piv = new THREE.Group(); piv.add(m); return piv;
    };
    const ai = ala(-1), ad = ala(1); g.add(ai, ad);
    g.userData = { ai, ad };
    g.scale.setScalar(3);
    return g;
  })();
  function animarCondor(t) {
    const visible = estilo === 'cordillera' && calidad > 0 && momento && (momento.startsWith('dia') || momento.startsWith('atardecer')) && !reducido();
    condor.visible = !!visible;
    if (!visible) return;
    if (!condor.parent) scene.add(condor);
    const r = 10, a = t * 0.08;
    condor.position.set(foco.x + Math.cos(a) * r, 10.5 + Math.sin(t * 0.3) * 0.8, foco.z - 13 + Math.sin(a) * r * 0.5); // alto sobre el valle: se ve desde abajo, como silueta
    condor.rotation.y = -a + Math.PI; condor.rotation.z = Math.sin(t * 0.5) * 0.25;
    const aleteo = Math.sin(t * 6) > 0.97 ? Math.sin(t * 30) * 0.3 : 0; // casi siempre planea
    condor.userData.ai.rotation.z = 0.08 + aleteo; condor.userData.ad.rotation.z = -0.08 - aleteo;
  }

  // Toma de cámara al llegar a la meta: gira alrededor por unos segundos; se salta tocando.
  let toma = null;
  function tomaMeta(key, ms = 2200) {
    const c = celdas.get(key);
    if (!c || reducido() || estilo !== 'cordillera') return Promise.resolve();
    return new Promise(res => {
      toma = { centro: c.centro.clone(), alto: c.alto, t0: performance.now(), ms, fin: () => { toma = null; ajustarCamara(); res(); } };
      pedirCuadro();
    });
  }
  function animarToma(ahora) {
    if (!toma) return false;
    const f = (ahora - toma.t0) / toma.ms;
    if (f >= 1) { toma.fin(); return false; }
    const a = f * 0.8 - 0.4, d = 6 - f * 1.2; // arco suave, sin giro completo
    camara.position.set(toma.centro.x + Math.sin(a) * d, toma.alto + 2.4 - f * 0.6, toma.centro.z + Math.cos(a) * d);
    camara.lookAt(toma.centro.x, toma.alto + 0.6, toma.centro.z);
    return true;
  }

  // Sonido ambiente sintetizado: viento (ruido grave con ráfagas) y río (ruido filtrado), sin archivos.
  let audio = null, sonidoOn = false;
  function crearAudio() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    const ctx = new Ctx();
    const largo = ctx.sampleRate * 2, buf = ctx.createBuffer(1, largo, ctx.sampleRate), d = buf.getChannelData(0);
    let ult = 0;
    for (let i = 0; i < largo; i++) { const blanco = Math.random() * 2 - 1; ult = (ult + 0.02 * blanco) / 1.02; d[i] = ult * 3.5; } // ruido café
    const fuente = () => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(); return s; };
    const vientoF = ctx.createBiquadFilter(); vientoF.type = 'lowpass'; vientoF.frequency.value = 500;
    const vientoG = ctx.createGain(); vientoG.gain.value = 0;
    fuente().connect(vientoF).connect(vientoG).connect(ctx.destination);
    const rioF = ctx.createBiquadFilter(); rioF.type = 'bandpass'; rioF.frequency.value = 1400; rioF.Q.value = 0.6;
    const rioG = ctx.createGain(); rioG.gain.value = 0;
    const blancoBuf = ctx.createBuffer(1, largo, ctx.sampleRate), b = blancoBuf.getChannelData(0);
    for (let i = 0; i < largo; i++) b[i] = Math.random() * 2 - 1;
    const sr = ctx.createBufferSource(); sr.buffer = blancoBuf; sr.loop = true; sr.start();
    sr.connect(rioF).connect(rioG).connect(ctx.destination);
    return { ctx, vientoG, vientoF, rioG };
  }
  function ponerSonido(on) {
    sonidoOn = on;
    if (on && !audio) audio = crearAudio();
    if (!audio) return;
    if (on && !document.hidden) audio.ctx.resume(); else audio.ctx.suspend();
  }
  document.addEventListener('visibilitychange', () => { if (audio) { if (document.hidden || !sonidoOn) audio.ctx.suspend(); else audio.ctx.resume(); } });
  let ultimoSonido = 0;
  function actualizarSonido(t) {
    if (!audio || !sonidoOn || t - ultimoSonido < 0.25) return;
    ultimoSonido = t;
    const viento = datos?.clima === 'viento' ? 0.32 : datos?.clima === 'tormenta' ? 0.38 : 0.12;
    const rafaga = 0.6 + Math.sin(t * 0.4) * 0.25 + Math.sin(t * 1.3) * 0.15;
    audio.vientoG.gain.setTargetAtTime(viento * rafaga, audio.ctx.currentTime, 0.4);
    audio.vientoF.frequency.setTargetAtTime(380 + rafaga * 300, audio.ctx.currentTime, 0.5);
    // río: según la distancia a la casilla de río descubierta más cercana
    let dmin = 99;
    const vistas = new Set(datos?.vistas || []);
    for (const [k, c] of celdas) if (c.terreno === 'rio' && vistas.has(k)) dmin = Math.min(dmin, c.centro.distanceTo(yo.position));
    audio.rioG.gain.setTargetAtTime(dmin < 6 ? 0.16 * (1 - dmin / 6) : 0, audio.ctx.currentTime, 0.5);
  }

  yo.add(piernaI, piernaD, brazoI, brazoD);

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
    if (estilo === 'cordillera') {
      // el terreno continuo reemplaza los prismas: las casillas quedan invisibles pero siguen recibiendo los toques
      for (const cel of celdas.values()) { cel.base.material = matInvisible; cel.niebla.material = matInvisible; for (const n of cel.nubes) n.visible = false; }
      construirTerreno(); construirCordillera(); momento = null;
      if (!variantes.length) crearVariantes();
      if (!flora.parent) scene.add(flora);
      if (!cargarKit.iniciado) { cargarKit.iniciado = true; cargarKit(); }
    }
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
      const n = estilo === 'cordillera' ? 900 : 300, pos = new Float32Array(n * 3);
      const RE = estilo === 'cordillera' ? 250 : 60;
      for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, e = estilo === 'cordillera' ? Math.asin(Math.random() * 0.75 + 0.06) : Math.random() * 0.6 + 0.25; pos[i * 3] = centro.x + Math.cos(a) * RE * Math.cos(e); pos[i * 3 + 1] = RE * Math.sin(e); pos[i * 3 + 2] = centro.z + Math.sin(a) * RE * Math.cos(e); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      estrellas = new THREE.Points(geo, estilo === 'cordillera' ? new THREE.PointsMaterial({ color: 0xf2f6ff, size: 3.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.95, depthWrite: false }) : new THREE.PointsMaterial({ color: 0xffffff, size: 0.25, sizeAttenuation: true }));
      scene.add(estrellas);
    } else if (!noche && estrellas) { scene.remove(estrellas); estrellas.geometry.dispose(); estrellas = null; }
  }

  function luz(d) {
    if (estilo === 'cordillera') return luzCordillera(d);
    if (cieloMesh.parent) scene.remove(cieloMesh, disco, cordillera);
    for (const o of [terreno, agua, lineasHex, flora, ...brumas]) if (o) o.visible = false;
    horizonte.visible = true; renderer.toneMappingExposure = 1;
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
  const CAM = { fov: 54, polar: 64, dist: 13.5, mira: 3.4, adelante: 3.4 };
  let mirarZ = null, posAnterior = null, panZ = 0;
  const completa = () => document.body.classList.contains('mapa-completo');
  const foco = new THREE.Vector3();
  let focoListo = false;
  function ajustarCamara() {
    const ancho = canvas.clientWidth || 360, alto = canvas.clientHeight || 420;
    camara.aspect = ancho / alto;
    if (estilo === 'cordillera') {
      // cámara baja: se ve la cordillera, el cielo y las estrellas; el montañista queda en el tercio inferior
      camara.fov = camara.aspect > 1.2 ? 38 : CAM.fov; // en horizontal, menos campo vertical (sin deformar la cordillera)
      if (!focoListo) { foco.copy(centro); focoListo = true; }
      // al acercar, la cámara baja y queda detrás del hombro del montañista (tercera persona)
      const cerca = THREE.MathUtils.clamp((1 - zoom) / 0.6, 0, 1);
      const dist = Math.max(9, CAM.dist * zoom), polar = THREE.MathUtils.degToRad(CAM.polar + cerca * 8);
      camara.position.set(foco.x + Math.sin(azimut) * dist * Math.sin(polar), dist * Math.cos(polar), foco.z + Math.cos(azimut) * dist * Math.sin(polar));
      camara.lookAt(foco.x, CAM.mira * (1 - cerca * 0.5), foco.z);
      camara.updateProjectionMatrix();
      colocarSol();
      return;
    }
    camara.fov = 38;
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
    if (toma) { toma.fin(); return; } // tocar salta la toma de la meta
    if (audio && sonidoOn && audio.ctx.state === 'suspended') audio.ctx.resume();
    canvas.setPointerCapture(e.pointerId);
    punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (punteros.size === 1) arrastre = { x: e.clientX, y: e.clientY, az: azimut, pan: panZ, movio: false };
    if (punteros.size === 2) { const [a, b] = [...punteros.values()]; distPellizco = Math.hypot(a.x - b.x, a.y - b.y); }
  });
  canvas.addEventListener('pointermove', e => {
    if (!punteros.has(e.pointerId)) return;
    punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (punteros.size === 2) {
      const [a, b] = [...punteros.values()]; const dd = Math.hypot(a.x - b.x, a.y - b.y);
      if (distPellizco) zoom = THREE.MathUtils.clamp(zoom * distPellizco / dd, estilo === 'cordillera' ? 0.5 : 0.65, 1.35);
      distPellizco = dd; if (arrastre) arrastre.movio = true; ajustarCamara(); return;
    }
    if (arrastre) {
      const dx = e.clientX - arrastre.x, dy = e.clientY - arrastre.y;
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) arrastre.movio = true;
      if (arrastre.movio) {
        azimut = THREE.MathUtils.clamp(arrastre.az - dx * 0.006, -0.9, 0.9);
        // en pantalla completa, arrastrar hacia arriba o abajo mira más adelante o atrás en el sendero
        if (completa() && estilo === 'cordillera') panZ = THREE.MathUtils.clamp(arrastre.pan + dy * 0.035, -4, 12);
        ajustarCamara();
      }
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
    if (hit?.object.userData.key) {
      const key = hit.object.userData.key, c = celdas.get(key);
      onCelda(key);
    }
  });
  canvas.addEventListener('pointercancel', e => { punteros.delete(e.pointerId); arrastre = null; });

  // ── actualizar con los datos del juego ──
  function actualizar(d) {
    datos = d;
    if (d.pos !== posAnterior) { mirarZ = null; panZ = 0; posAnterior = d.pos; } // al caminar, la cámara vuelve a seguir al montañista
    reducir = !!d.reducir;
    if (!!d.sonido !== sonidoOn) ponerSonido(!!d.sonido);
    const nuevoEstilo = d.estilo || 'cordillera';
    if (nuevoEstilo !== estilo) { estilo = nuevoEstilo; firmaTablero = ''; momento = null; if (estrellas) { scene.remove(estrellas); estrellas.geometry.dispose(); estrellas = null; } }
    verFps = !!d.verFps;
    if (verFps && !fpsEl) { fpsEl = document.createElement('div'); fpsEl.className = 'fps3d'; fpsEl.textContent = '… cps'; }
    if (verFps && fpsEl && canvas.parentElement && !fpsEl.isConnected) canvas.parentElement.appendChild(fpsEl);
    if (!verFps && fpsEl) { fpsEl.remove(); fpsEl = null; }
    const firma = JSON.stringify(d.celdas) + d.bioma;
    if (firma !== firmaTablero) { firmaTablero = firma; construir(d); yoListo = false; focoListo = false; }
    const vistas = new Set(d.vistas), conocidas = new Set(d.conocidas), ruta = d.ruta || [];
    for (const [key, cel] of celdas) {
      const visto = vistas.has(key);
      cel.base.visible = visto; cel.deco.visible = visto && (estilo !== 'cordillera' || cel.terreno === 'grieta'); cel.niebla.visible = !visto;
      for (const n of cel.nubes) n.visible = !visto && estilo !== 'cordillera';
    }
    if (estilo === 'cordillera' && terreno) { actualizarTerreno(vistas); lineasHex.visible = ruta.length > 0 || !!d.seleccion; }
    limpiar(marcas);
    const alturaDe = key => (estilo === 'cordillera' ? celdas.get(key)?.alto ?? 0.24 : vistas.has(key) ? celdas.get(key)?.alto ?? 0.2 : 0.14);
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
      const g = estilo === 'cordillera' ? domo(d.activos.includes(key)) : new THREE.Group();
      if (estilo !== 'cordillera') {
        const casa = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.38, 0.45), mat(0x8b5a2b)); casa.position.y = 0.19; casa.castShadow = true;
        const techo = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.32, 4), mat(d.activos.includes(key) ? 0x2f8a63 : 0xb03a2e)); techo.position.y = 0.54; techo.rotation.y = Math.PI / 4; techo.castShadow = true;
        g.add(casa, techo);
      }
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
    if (!canvas.isConnected || document.hidden) { corriendo = false; if (audio && audio.ctx.state === 'running') audio.ctx.suspend(); return; }
    if (audio && sonidoOn && audio.ctx.state === 'suspended' && !document.hidden) audio.ctx.resume();
    const t = (ahora - t0) / 1000;
    // caminar suave hacia el destino
    const dif = yoDestino.clone().sub(yo.position);
    const moviendo = dif.length() > 0.01;
    if (moviendo) { yo.position.add(dif.multiplyScalar(0.16)); yo.rotation.y = Math.atan2(-dif.x, -dif.z) || yo.rotation.y; }
    cuerpo.position.y = 0.45 + (moviendo ? Math.abs(Math.sin(t * 11)) * 0.03 : Math.sin(t * 2) * 0.008);
    animarMontanista(t, moviendo); animarHumo(t); animarCondor(t); actualizarSonido(t);
    // la cámara sigue al montañista para que quede en la parte media-alta del lienzo
    const cord = estilo === 'cordillera';
    const zMin = centro.z - (cord ? 7 : 3.2), zMax = centro.z + (cord ? 5.5 : 3.2);
    const cercaF = cord ? THREE.MathUtils.clamp((1 - zoom) / 0.6, 0, 1) : 0;
    const apaisado = camara.aspect > 1.2; // en horizontal el montañista queda más arriba en el cuadro
    const objetivoZ = THREE.MathUtils.clamp(yo.position.z + (cord ? -CAM.adelante * (1 - cercaF * 0.45) * (apaisado ? 0.25 : 1) - panZ : 1.6), zMin - (cord ? 4 : 0), zMax);
    const objetivoX = centro.x + (yo.position.x - centro.x) * cercaF;
    if (cord) clima.position.set(foco.x - centro.x, 0, foco.z - centro.z);
    if (Math.abs(foco.z - objetivoZ) > 0.01 || Math.abs(foco.x - objetivoX) > 0.01) { foco.x += (objetivoX - foco.x) * 0.08; foco.z += (objetivoZ - foco.z) * 0.08; ajustarCamara(); }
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
    if (estilo === 'cordillera') animarTerreno(t);
    animarToma(ahora);
    if (estrellas && estilo === 'cordillera') estrellas.material.opacity = 0.75 + Math.sin(t * 0.9) * 0.15;
    renderer.render(scene, camara);
    medir(ahora);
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
    if (fpsEl) contenedor.appendChild(fpsEl);
    const full = completa();
    canvas.style.touchAction = full ? 'none' : 'pan-y';
    const ancho = full ? window.innerWidth : contenedor.clientWidth || 360;
    const alto = full ? window.innerHeight : Math.round(Math.min(window.innerHeight * 0.64, ancho * 1.3));
    renderer.setSize(ancho, alto, false);
    canvas.style.width = '100%'; canvas.style.height = alto + 'px';
    ajustarCamara();
    pedirCuadro();
  }

  window.addEventListener('resize', () => { if (canvas.isConnected) montar(canvas.parentElement); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) pedirCuadro(); });

  if (typeof window !== 'undefined' && new URLSearchParams(location.search).has('debug')) window.__cam = { CAM, capas, rehacer: () => { ajustarCamara(); pedirCuadro(); }, zoom: v => { zoom = v; ajustarCamara(); pedirCuadro(); } };
  return { canvas, montar, actualizar, efecto, toma: tomaMeta, sonido: ponerSonido };
}
