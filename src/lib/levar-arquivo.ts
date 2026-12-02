// Leva o arquivo solto na página inicial até a ferramenta escolhida.
// Fica só no navegador (IndexedDB) e é apagado assim que a ferramenta abre.
const DB = 'arquivo-livre';
const KEY = 'pendente';
const VALIDADE = 10 * 60 * 1000; // 10 minutos

function abrir(): Promise<IDBDatabase> {
  return new Promise((ok, falha) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(KEY);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => falha(r.error);
  });
}

function usar<T>(modo: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return abrir().then((db) => new Promise<T>((ok, falha) => {
    const req = fn(db.transaction(KEY, modo).objectStore(KEY));
    req.onsuccess = () => { ok(req.result); db.close(); };
    req.onerror = () => { falha(req.error); db.close(); };
  }));
}

export const guardar = (files: File[]) => usar('readwrite', (s) => s.put({ files, em: Date.now() }, KEY));

/** Devolve e apaga o arquivo guardado (vazio se não houver, se expirou ou se o navegador bloquear). */
export async function pegar(): Promise<File[]> {
  try {
    const v = await usar<{ files: File[]; em: number } | undefined>('readonly', (s) => s.get(KEY));
    if (!v) return [];
    await usar('readwrite', (s) => s.delete(KEY));
    return Date.now() - v.em < VALIDADE ? v.files : [];
  } catch {
    return [];
  }
}
