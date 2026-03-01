/**
 * Offline Inspection Queue
 * Uses IndexedDB to store pending inspection results when offline.
 * Auto-syncs when back online.
 */

const DB_NAME = "forest-inspection-offline";
const DB_VERSION = 1;
const STORE_NAME = "pending_results";

export interface PendingInspectionResult {
  id: string;
  inspectionId: number;
  applicationId: number;
  result: string;
  findings: string;
  conditions?: string;
  recommendations?: string;
  gpsLat?: number;
  gpsLng?: number;
  photos: { base64: string; fileName: string; fileType: string; fileSize: number }[];
  signatureDataUrl?: string;
  signedByName?: string;
  createdAt: number;
  syncStatus: "pending" | "syncing" | "failed";
  retryCount: number;
  lastError?: string;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("syncStatus", "syncStatus", { unique: false });
        store.createIndex("inspectionId", "inspectionId", { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function addToQueue(item: Omit<PendingInspectionResult, "id" | "createdAt" | "syncStatus" | "retryCount">): Promise<string> {
  const db = await openDB();
  const id = `offline-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const record: PendingInspectionResult = {
    ...item,
    id,
    createdAt: Date.now(),
    syncStatus: "pending",
    retryCount: 0,
  };
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).add(record);
    tx.oncomplete = () => { db.close(); resolve(id); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

export async function getPendingItems(): Promise<PendingInspectionResult[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const request = tx.objectStore(STORE_NAME).index("syncStatus").getAll("pending");
    request.onsuccess = () => { db.close(); resolve(request.result); };
    request.onerror = () => { db.close(); reject(request.error); };
  });
}

export async function getFailedItems(): Promise<PendingInspectionResult[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const request = tx.objectStore(STORE_NAME).index("syncStatus").getAll("failed");
    request.onsuccess = () => { db.close(); resolve(request.result); };
    request.onerror = () => { db.close(); reject(request.error); };
  });
}

export async function getAllItems(): Promise<PendingInspectionResult[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const request = tx.objectStore(STORE_NAME).getAll();
    request.onsuccess = () => { db.close(); resolve(request.result); };
    request.onerror = () => { db.close(); reject(request.error); };
  });
}

export async function updateItemStatus(
  id: string,
  syncStatus: "pending" | "syncing" | "failed",
  lastError?: string
): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const getReq = store.get(id);
    getReq.onsuccess = () => {
      const item = getReq.result;
      if (item) {
        item.syncStatus = syncStatus;
        if (syncStatus === "failed") {
          item.retryCount = (item.retryCount || 0) + 1;
          item.lastError = lastError;
        }
        store.put(item);
      }
    };
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

export async function removeItem(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

export async function getQueueCount(): Promise<number> {
  const items = await getAllItems();
  return items.filter(i => i.syncStatus === "pending" || i.syncStatus === "failed").length;
}

export async function clearSynced(): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const request = store.getAll();
    request.onsuccess = () => {
      // We don't have a "synced" status, we just remove items after successful sync
      resolve();
    };
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}
