// db.js — IndexedDB como única fuente de verdad.
const NOMBRE = 'travesia2027';
const VERSION = 1;

function abrir() {
  return new Promise((ok, mal) => {
    const req = indexedDB.open(NOMBRE, VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('estado')) db.createObjectStore('estado');
      if (!db.objectStoreNames.contains('instantaneas')) db.createObjectStore('instantaneas');
    };
    req.onsuccess = () => ok(req.result);
    req.onerror = () => mal(req.error);
  });
}

let dbPromesa = null;
const db = () => (dbPromesa ||= abrir());

async function op(store, modo, fn) {
  const d = await db();
  return new Promise((ok, mal) => {
    const tx = d.transaction(store, modo);
    const r = fn(tx.objectStore(store));
    tx.oncomplete = () => ok(r?.result);
    tx.onerror = () => mal(tx.error);
    tx.onabort = () => mal(tx.error);
  });
}

export const leerEstado = () => op('estado', 'readonly', s => s.get('principal'));
export const guardarEstado = estado => op('estado', 'readwrite', s => s.put(estado, 'principal'));
export const guardarInstantanea = estado => op('instantaneas', 'readwrite', s => s.put({ fecha: new Date().toISOString(), estado }, 'antesDeImportar'));
export const leerInstantanea = () => op('instantaneas', 'readonly', s => s.get('antesDeImportar'));

export async function pedirPersistencia() {
  try {
    if (navigator.storage?.persist) {
      if (await navigator.storage.persisted()) return true;
      return await navigator.storage.persist();
    }
  } catch { /* sin soporte */ }
  return false;
}
