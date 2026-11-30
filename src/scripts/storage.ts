/**
 * ذخیره‌سازی دائمی روی دستگاه (IndexedDB با پشتیبان localStorage)
 * اطلاعات هر آزمون مستقل از دیگری نگهداری می‌شود.
 */

export type Stage = "answering" | "review" | "comparing";

export interface ExamRecord {
  id: string;
  start: number;
  end: number;
  questions: number[];
  /** پاسخ اولیه کاربر در آزمون — فیلد مستقل */
  initial: Record<number, number | null>;
  /** پاسخ صحیح ثبت‌شده از روی پاسخ‌نامه — فیلد مستقل */
  key: Record<number, number | null>;
  stage: Stage;
  startedAt: number;
  updatedAt: number;
  finishedAt?: number;
}

const DB_NAME = "test-answer-sheet";
const DB_VERSION = 1;
const STORE = "exams";
export const CURRENT_ID = "current";

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDb(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      if (typeof indexedDB === "undefined") return resolve(null);
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE, { keyPath: "id" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
      // اگر مرورگر در چند ثانیه پاسخ نداد، از localStorage استفاده می‌کنیم
      setTimeout(() => resolve(req.readyState === "done" ? req.result : null), 4000);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

function lsGet(key: string): string | null {
  try {
    return localStorage.getItem(`tas:${key}`);
  } catch {
    return null;
  }
}
function lsSet(key: string, value: string) {
  try {
    localStorage.setItem(`tas:${key}`, value);
  } catch {
    /* ignore */
  }
}
function lsDel(key: string) {
  try {
    localStorage.removeItem(`tas:${key}`);
  } catch {
    /* ignore */
  }
}

function tx<T>(
  db: IDBDatabase,
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T | null> {
  return new Promise((resolve) => {
    try {
      const t = db.transaction(STORE, mode);
      const req = run(t.objectStore(STORE));
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => resolve(null);
      t.onabort = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function parseList(raw: string | null): ExamRecord[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function byNewest(a: ExamRecord, b: ExamRecord) {
  return (b.finishedAt ?? b.updatedAt) - (a.finishedAt ?? a.updatedAt);
}

/** درخواست ذخیره‌سازی ماندگار تا مرورگر/WebView داده‌ها را پاک نکند */
export async function requestPersistentStorage(): Promise<void> {
  try {
    if (typeof navigator !== "undefined" && navigator.storage?.persist) {
      await navigator.storage.persist();
    }
  } catch {
    /* ignore */
  }
}

/** خواندن آزمون در جریان (نیمه‌تمام یا در حال مقایسه) */
export async function loadCurrent(): Promise<ExamRecord | null> {
  const db = await openDb();
  if (db) {
    const rec = await tx<ExamRecord>(db, "readonly", (s) => s.get(CURRENT_ID));
    if (rec) return rec;
  }
  return parseList(lsGet("currentList"))[0] ?? null;
}

/** ذخیره فوری وضعیت آزمون در جریان */
export async function saveCurrent(rec: ExamRecord): Promise<void> {
  const db = await openDb();
  if (db) {
    await tx(db, "readwrite", (s) => s.put(rec));
    return;
  }
  lsSet("currentList", JSON.stringify([rec]));
}

/** پاک کردن آزمون در جریان (هنگام پایان یا کنار گذاشتن) */
export async function clearCurrent(): Promise<void> {
  const db = await openDb();
  if (db) {
    await tx(db, "readwrite", (s) => s.delete(CURRENT_ID));
  }
  // نسخه پشتیبان احتمالی در localStorage هم پاک شود تا آزمون تمام‌شده دوباره ظاهر نشود
  lsDel("currentList");
}

/**
 * فهرست آزمون‌های ثبت‌شده، جدیدترین اول.
 * سوابقی که در اجرای قبلی (در صورت در دسترس نبودن IndexedDB) در localStorage
 * ذخیره شده‌اند نیز ادغام می‌شوند تا هیچ سابقه‌ای گم نشود.
 */
export async function listHistory(): Promise<ExamRecord[]> {
  const merged = new Map<string, ExamRecord>();
  for (const r of parseList(lsGet("history"))) merged.set(r.id, r);
  const db = await openDb();
  if (db) {
    const all = await tx<ExamRecord[]>(db, "readonly", (s) => s.getAll());
    for (const r of all ?? []) if (r.id !== CURRENT_ID) merged.set(r.id, r);
  }
  return [...merged.values()].sort(byNewest);
}

/** ثبت آزمون تمام‌شده در سابقه‌ها — رکورد ذخیره‌شده (با شناسه نهایی) برگردانده می‌شود */
export async function addHistory(rec: ExamRecord): Promise<ExamRecord> {
  const stored: ExamRecord = { ...rec, id: `h-${rec.finishedAt ?? Date.now()}` };
  const db = await openDb();
  if (db) {
    await tx(db, "readwrite", (s) => s.put(stored));
    return stored;
  }
  const list = parseList(lsGet("history"));
  list.unshift(stored);
  lsSet("history", JSON.stringify(list));
  return stored;
}

export async function getHistory(id: string): Promise<ExamRecord | null> {
  const db = await openDb();
  if (db) {
    const rec = await tx<ExamRecord>(db, "readonly", (s) => s.get(id));
    if (rec) return rec;
  }
  return parseList(lsGet("history")).find((r) => r.id === id) ?? null;
}

/** حذف یک سابقه با تأیید کاربر */
export async function deleteHistory(id: string): Promise<void> {
  const db = await openDb();
  if (db) {
    await tx(db, "readwrite", (s) => s.delete(id));
  }
  const rest = parseList(lsGet("history")).filter((r) => r.id !== id);
  if (rest.length > 0) lsSet("history", JSON.stringify(rest));
  else lsDel("history");
}
