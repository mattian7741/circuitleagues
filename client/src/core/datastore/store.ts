/**
 * Local datastore: IndexedDB-backed persistence for session, matches.
 * Enables offline operation; architecture supports ledger-only future.
 */

import type { StoredMatch, StoredSession } from './types';

const DB_NAME = 'circuit-leagues-db';
const DB_VERSION = 1;
const STORE_SESSION = 'session';
const STORE_MATCHES = 'matches';
const SESSION_KEY = 'current';

let db: IDBDatabase | null = null;

export function getDb(): IDBDatabase | null {
  return db;
}

export function init(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (db) {
      resolve();
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      db = req.result;
      resolve();
    };
    req.onupgradeneeded = (e) => {
      const database = (e.target as IDBOpenDBRequest).result;
      if (!database.objectStoreNames.contains(STORE_SESSION)) {
        database.createObjectStore(STORE_SESSION);
      }
      if (!database.objectStoreNames.contains(STORE_MATCHES)) {
        database.createObjectStore(STORE_MATCHES, { keyPath: 'matchId' });
      }
    };
  });
}

export function putSession(session: StoredSession): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!db) {
      reject(new Error('Datastore not initialized'));
      return;
    }
    const tx = db.transaction(STORE_SESSION, 'readwrite');
    const store = tx.objectStore(STORE_SESSION);
    const req = store.put(session, SESSION_KEY);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve();
  });
}

export function getSession(): Promise<StoredSession | null> {
  return new Promise((resolve, reject) => {
    if (!db) {
      reject(new Error('Datastore not initialized'));
      return;
    }
    const tx = db.transaction(STORE_SESSION, 'readonly');
    const store = tx.objectStore(STORE_SESSION);
    const req = store.get(SESSION_KEY);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve((req.result as StoredSession) ?? null);
  });
}

export function clearSession(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!db) {
      reject(new Error('Datastore not initialized'));
      return;
    }
    const tx = db.transaction(STORE_SESSION, 'readwrite');
    const store = tx.objectStore(STORE_SESSION);
    const req = store.delete(SESSION_KEY);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve();
  });
}

export function putMatch(match: StoredMatch): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!db) {
      reject(new Error('Datastore not initialized'));
      return;
    }
    const tx = db.transaction(STORE_MATCHES, 'readwrite');
    const store = tx.objectStore(STORE_MATCHES);
    const req = store.put(match);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve();
  });
}

export function getMatches(): Promise<StoredMatch[]> {
  return new Promise((resolve, reject) => {
    if (!db) {
      reject(new Error('Datastore not initialized'));
      return;
    }
    const tx = db.transaction(STORE_MATCHES, 'readonly');
    const store = tx.objectStore(STORE_MATCHES);
    const req = store.getAll();
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve((req.result as StoredMatch[]) ?? []);
  });
}

export function getPendingMatches(): Promise<StoredMatch[]> {
  return getMatches().then((ms) => ms.filter((m) => m.syncStatus === 'pending'));
}

export function deleteMatch(matchId: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!db) {
      reject(new Error('Datastore not initialized'));
      return;
    }
    const tx = db.transaction(STORE_MATCHES, 'readwrite');
    const store = tx.objectStore(STORE_MATCHES);
    const req = store.delete(matchId);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve();
  });
}
