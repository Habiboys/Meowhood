import { readSave, type Game } from "./game";
let connection: Promise<IDBDatabase> | undefined;
function database() {
  return (connection ??= new Promise<IDBDatabase>((resolve, reject) => {
    const r = indexedDB.open("meowhood", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("snapshots");
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  }));
}
export async function load(slot = "active"): Promise<Game | null> {
  const db = await database();
  return new Promise((res, rej) => {
    const r = db.transaction("snapshots").objectStore("snapshots").get(slot);
    r.onsuccess = () => {
      try {
        res(r.result === undefined ? null : readSave(r.result));
      } catch (e) {
        rej(e);
      }
    };
    r.onerror = () => rej(r.error);
  });
}
export async function save(state: Game) {
  const snapshot = readSave(state),
    db = await database();
  return new Promise<void>((res, rej) => {
    const tx = db.transaction("snapshots", "readwrite"),
      s = tx.objectStore("snapshots"),
      r = s.get("active");
    r.onsuccess = () => {
      if (r.result) {
        try {
          s.put(readSave(r.result), "backup");
        } catch {
          /* Keep the last readable backup. */
        }
      }
      s.put(snapshot, "active");
    };
    tx.oncomplete = () => res();
    tx.onabort = () => rej(tx.error);
    tx.onerror = () => rej(tx.error);
  });
}
