// On-device storage. Preferences live in their own store and are kept
// permanently; manuscripts and history (from later stages) will live in a
// separate one, so clearing temporary data can never touch preferences.
//
// Preview links get their own storage names, so testing a proposed change
// can't touch the real preferences.

import { validatePreferences, type Preferences, type ValidationResult } from '../engine/prefs';

const PREFS_STORE = 'preferences';
const SESSION_STORE = 'session';
const PREFS_KEY = 'current';

/** '' for the live app, '-preview-12' for the preview of pull request 12. */
export function storageNamespace(pathname: string): string {
  const match = /\/pr-preview\/pr-(\d+)\//.exec(pathname);
  return match ? `-preview-${match[1]}` : '';
}

export function databaseName(pathname: string): string {
  return `manuscript-tool${storageNamespace(pathname)}`;
}

function openDatabase(name: string): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available'));
      return;
    }
    const request = indexedDB.open(name, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(PREFS_STORE)) db.createObjectStore(PREFS_STORE);
      if (!db.objectStoreNames.contains(SESSION_STORE)) db.createObjectStore(SESSION_STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Could not open storage'));
    request.onblocked = () => reject(new Error('Storage is busy in another tab'));
  });
}

function run<T>(db: IDBDatabase, store: string, mode: IDBTransactionMode, action: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, mode);
    const request = action(tx.objectStore(store));
    tx.oncomplete = () => resolve(request.result);
    tx.onerror = () => reject(tx.error ?? new Error('Storage failed'));
    tx.onabort = () => reject(tx.error ?? new Error('Storage failed'));
  });
}

export interface PreferenceStore {
  load(): Promise<ValidationResult>;
  save(preferences: Preferences): Promise<void>;
  /** Where preferences are kept, for the settings screen. */
  readonly kind: 'indexeddb' | 'local-storage' | 'memory';
}

export async function openPreferenceStore(pathname = location.pathname, language = navigator.language): Promise<PreferenceStore> {
  const name = databaseName(pathname);
  try {
    const db = await openDatabase(name);
    return {
      kind: 'indexeddb',
      async load() {
        const stored = await run(db, PREFS_STORE, 'readonly', (s) => s.get(PREFS_KEY));
        if (stored === undefined) return { preferences: validatePreferences(undefined, language).preferences, warnings: [] };
        return validatePreferences(stored, language);
      },
      async save(preferences) {
        await run(db, PREFS_STORE, 'readwrite', (s) => s.put(structuredClone(preferences), PREFS_KEY));
      },
    };
  } catch {
    // Private browsing in some browsers blocks IndexedDB. Fall back quietly.
  }
  try {
    const key = `${name}:preferences`;
    localStorage.setItem(`${name}:probe`, '1');
    localStorage.removeItem(`${name}:probe`);
    return {
      kind: 'local-storage',
      async load() {
        const text = localStorage.getItem(key);
        if (!text) return { preferences: validatePreferences(undefined, language).preferences, warnings: [] };
        try {
          return validatePreferences(JSON.parse(text), language);
        } catch {
          return validatePreferences(undefined, language);
        }
      },
      async save(preferences) {
        localStorage.setItem(key, JSON.stringify(preferences));
      },
    };
  } catch {
    // No storage at all: preferences last until the page closes.
  }
  let memory: Preferences | null = null;
  return {
    kind: 'memory',
    async load() {
      return memory ? { preferences: memory, warnings: [] } : { preferences: validatePreferences(undefined, language).preferences, warnings: [] };
    },
    async save(preferences) {
      memory = structuredClone(preferences);
    },
  };
}

/** Asks the browser to keep this site's data. Safari may say no; export is the safety net. */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (navigator.storage?.persisted && (await navigator.storage.persisted())) return true;
    return (await navigator.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}

// ---------- The temporary store: manuscripts and review progress ----------

export interface TemporaryStore {
  get<T>(key: string): Promise<T | undefined>;
  put(key: string, value: unknown): Promise<void>;
  /** Removes every saved manuscript and its history. Preferences live elsewhere and are never touched. */
  clear(): Promise<void>;
}

let temporary: Promise<TemporaryStore | null> | null = null;

/** Opens the temporary store, or gives null when the browser won't allow storage (then nothing is saved). */
export function openTemporaryStore(pathname = location.pathname): Promise<TemporaryStore | null> {
  temporary ??= openDatabase(databaseName(pathname))
    .then<TemporaryStore>((db) => ({
      get: <T>(key: string) => run<T>(db, SESSION_STORE, 'readonly', (s) => s.get(key) as IDBRequest<T>),
      put: async (key, value) => {
        await run(db, SESSION_STORE, 'readwrite', (s) => s.put(value, key));
      },
      clear: async () => {
        await run(db, SESSION_STORE, 'readwrite', (s) => s.clear());
      },
    }))
    .catch(() => null);
  return temporary;
}

/** For tests: forget the cached connection. */
export function resetTemporaryStore(): void {
  temporary = null;
}
