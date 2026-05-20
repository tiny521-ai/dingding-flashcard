const DB_NAME = "dingdang-flashcard-db";
const DB_VERSION = 1;

interface CachedWords {
  wordListId: string;
  version: number;
  words: WordData[];
  syncedAt: number;
}

interface WordData {
  id: string;
  english: string;
  phoneticIpa?: string | null;
  definition?: string | null;
  cefrLevel?: string | null;
  audioUrl?: string | null;
}

interface QueueItem {
  id?: number;
  type: "checkin" | "testResult";
  payload: unknown;
  createdAt: number;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("wordCache")) {
        db.createObjectStore("wordCache", { keyPath: "wordListId" });
      }
      if (!db.objectStoreNames.contains("audioCache")) {
        db.createObjectStore("audioCache", { keyPath: "wordId" });
      }
      if (!db.objectStoreNames.contains("offlineQueue")) {
        db.createObjectStore("offlineQueue", { keyPath: "id", autoIncrement: true });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function promisify<T>(db: IDBDatabase, tx: IDBTransaction, req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => db.close();
    tx.onerror = () => { db.close(); reject(tx.error); };
    tx.onabort = () => { db.close(); reject(tx.error); };
  });
}

export async function getWords(wordListId: string): Promise<CachedWords | null> {
  const db = await openDB();
  const tx = db.transaction("wordCache", "readonly");
  const result = await promisify(db, tx, tx.objectStore("wordCache").get(wordListId));
  return result ?? null;
}

export async function setWords(wordListId: string, version: number, words: WordData[]): Promise<void> {
  const db = await openDB();
  const tx = db.transaction("wordCache", "readwrite");
  await promisify(db, tx, tx.objectStore("wordCache").put({ wordListId, version, words, syncedAt: Date.now() }));
}

export async function getAudio(wordId: string): Promise<Blob | null> {
  const db = await openDB();
  const tx = db.transaction("audioCache", "readonly");
  const result = await promisify(db, tx, tx.objectStore("audioCache").get(wordId));
  return result ? (result as { blob: Blob }).blob : null;
}

export async function setAudio(wordId: string, blob: Blob): Promise<void> {
  const db = await openDB();
  const tx = db.transaction("audioCache", "readwrite");
  await promisify(db, tx, tx.objectStore("audioCache").put({ wordId, blob }));
}

export async function enqueue(item: Omit<QueueItem, "id" | "createdAt">): Promise<void> {
  const db = await openDB();
  const tx = db.transaction("offlineQueue", "readwrite");
  tx.objectStore("offlineQueue").add({ ...item, createdAt: Date.now() });
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
    tx.onabort = () => { db.close(); reject(tx.error); };
  });
}

export async function dequeueAll(): Promise<QueueItem[]> {
  const db = await openDB();
  const tx = db.transaction("offlineQueue", "readwrite");
  const store = tx.objectStore("offlineQueue");
  const items: QueueItem[] = [];
  return new Promise((resolve, reject) => {
    const cursorReq = store.openCursor();
    cursorReq.onsuccess = () => {
      const cursor = cursorReq.result;
      if (cursor) {
        items.push(cursor.value as QueueItem);
        cursor.delete();
        cursor.continue();
      }
    };
    cursorReq.onerror = () => reject(cursorReq.error);
    tx.oncomplete = () => { db.close(); resolve(items); };
    tx.onerror = () => { db.close(); reject(tx.error); };
    tx.onabort = () => { db.close(); reject(tx.error); };
  });
}

export async function clearWordCache(): Promise<void> {
  const db = await openDB();
  const tx = db.transaction("wordCache", "readwrite");
  tx.objectStore("wordCache").clear();
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
    tx.onabort = () => { db.close(); reject(tx.error); };
  });
}
