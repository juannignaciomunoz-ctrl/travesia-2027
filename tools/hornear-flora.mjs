// hornear-flora.mjs — toma modelos CC0 de Quaternius (Stylized Nature MegaKit) desde modelos-originales/
// y los guarda en un formato compacto propio (assets/flora/flora.json + flora.bin) para la app sin conexión.
// Uso: node tools/hornear-flora.mjs
import fs from 'node:fs';
import path from 'node:path';
const KIT = 'modelos-originales/kit/glTF';
const MODELOS = ['Bush_Common', 'Bush_Common_Flowers', 'Grass_Common_Short', 'Grass_Wispy_Short', 'Rock_Medium_1', 'Rock_Medium_2', 'Rock_Medium_3', 'Pebble_Round_1', 'Pebble_Round_3', 'Fern_1', 'Plant_1'];
const TIPOS = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const COMP = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const partes = []; let offset = 0; const salida = { modelos: {} };
function leer(g, bin, i) {
  const a = g.accessors[i], v = g.bufferViews[a.bufferView], T = TIPOS[a.componentType], n = COMP[a.type];
  const ini = (v.byteOffset || 0) + (a.byteOffset || 0);
  const stride = v.byteStride || n * T.BYTES_PER_ELEMENT;
  const out = new T(a.count * n);
  const dv = new DataView(bin.buffer, bin.byteOffset + ini);
  for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) {
    const o = k * stride + c * T.BYTES_PER_ELEMENT;
    out[k * n + c] = T === Float32Array ? dv.getFloat32(o, true) : T === Uint16Array ? dv.getUint16(o, true) : T === Uint32Array ? dv.getUint32(o, true) : dv.getUint8(o);
  }
  return out;
}
function guardar(arr) { const buf = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength); const pad = (4 - (buf.length % 4)) % 4; partes.push(buf, Buffer.alloc(pad)); const r = { o: offset, n: arr.length, t: arr instanceof Uint32Array ? 'u32' : arr instanceof Uint16Array ? 'u16' : 'f32' }; offset += buf.length + pad; return r; }
for (const m of MODELOS) {
  const g = JSON.parse(fs.readFileSync(path.join(KIT, m + '.gltf')));
  const bin = fs.readFileSync(path.join(KIT, g.buffers[0].uri));
  const prims = [];
  for (const me of g.meshes) for (const p of me.primitives) {
    const mat = g.materials?.[p.material]?.name || 'x';
    const idx = leer(g, bin, p.indices);
    prims.push({ mat, pos: guardar(leer(g, bin, p.attributes.POSITION)), nor: guardar(leer(g, bin, p.attributes.NORMAL)), uv: p.attributes.TEXCOORD_0 !== undefined ? guardar(leer(g, bin, p.attributes.TEXCOORD_0)) : null, idx: guardar(idx.length > 65535 || idx instanceof Uint32Array ? Uint32Array.from(idx) : Uint16Array.from(idx)) });
  }
  salida.modelos[m] = prims;
}
fs.mkdirSync('assets/flora', { recursive: true });
fs.writeFileSync('assets/flora/flora.bin', Buffer.concat(partes));
fs.writeFileSync('assets/flora/flora.json', JSON.stringify(salida));
console.log('flora.bin', offset, 'bytes ·', MODELOS.length, 'modelos');
