// Mini envoltorio de IndexedDB (sin librerías): una base "rt" con tres almacenes.
//  - flows: los flujos guardados (clave: id)
//  - inbox: archivos que la portada le pasa a una herramienta al abrirla (clave: nombre fijo)
// IndexedDB guarda Files y Blobs tal cual, que es lo que necesitamos para pasar archivos entre páginas.
const NAME = 'rt', VERSION = 1;

let dbPromise: Promise<IDBDatabase> | null = null;
function open(): Promise<IDBDatabase> {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(NAME, VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      db.createObjectStore('flows', { keyPath: 'id' });
      db.createObjectStore('inbox');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

type Store = 'flows' | 'inbox';
async function tx<T>(store: Store, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const req = fn(db.transaction(store, mode).objectStore(store));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
export const idbGet = <T>(store: Store, key: IDBValidKey) => tx<T | undefined>(store, 'readonly', (s) => s.get(key));
export const idbAll = <T>(store: Store) => tx<T[]>(store, 'readonly', (s) => s.getAll());
export const idbPut = (store: Store, value: unknown, key?: IDBValidKey) => tx(store, 'readwrite', (s) => s.put(value, key));
export const idbDelete = (store: Store, key: IDBValidKey) => tx(store, 'readwrite', (s) => s.delete(key));
