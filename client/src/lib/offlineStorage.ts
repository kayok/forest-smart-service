/**
 * Offline Storage Module
 * 
 * Uses IndexedDB to store form drafts, pending submissions,
 * and cached data for offline-first experience.
 */

const DB_NAME = "forest-smart-service-offline";
const DB_VERSION = 2;

// Store names
const STORES = {
  FORM_DRAFTS: "formDrafts",
  PENDING_SUBMISSIONS: "pendingSubmissions",
  CACHED_DATA: "cachedData",
  ATTACHMENTS: "attachments",
} as const;

export interface FormDraft {
  id: string;
  serviceType: string;
  formData: Record<string, any>;
  step: number;
  updatedAt: number;
  createdAt: number;
  synced: boolean;
}

export interface PendingSubmission {
  id: string;
  serviceType: string;
  formData: Record<string, any>;
  documents: Array<{ name: string; type: string; size: number; dataUrl?: string }>;
  createdAt: number;
  retryCount: number;
  status: "pending" | "syncing" | "failed" | "synced";
  error?: string;
}

export interface CachedItem {
  key: string;
  data: any;
  expiresAt: number;
}

export interface OfflineAttachment {
  id: string;               // unique attachment ID
  draftId: string;           // linked to FormDraft or PendingSubmission
  fileName: string;
  mimeType: string;
  size: number;
  blob: Blob;                // actual file data
  createdAt: number;
  synced: boolean;
  syncedUrl?: string;        // S3 URL after upload
}

// ─── Database Initialization ───

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      
      // Form drafts store
      if (!db.objectStoreNames.contains(STORES.FORM_DRAFTS)) {
        const draftsStore = db.createObjectStore(STORES.FORM_DRAFTS, { keyPath: "id" });
        draftsStore.createIndex("serviceType", "serviceType", { unique: false });
        draftsStore.createIndex("updatedAt", "updatedAt", { unique: false });
      }
      
      // Pending submissions store
      if (!db.objectStoreNames.contains(STORES.PENDING_SUBMISSIONS)) {
        const submissionsStore = db.createObjectStore(STORES.PENDING_SUBMISSIONS, { keyPath: "id" });
        submissionsStore.createIndex("status", "status", { unique: false });
        submissionsStore.createIndex("createdAt", "createdAt", { unique: false });
      }
      
      // Cached data store
      if (!db.objectStoreNames.contains(STORES.CACHED_DATA)) {
        db.createObjectStore(STORES.CACHED_DATA, { keyPath: "key" });
      }

      // Attachments store (v2)
      if (!db.objectStoreNames.contains(STORES.ATTACHMENTS)) {
        const attachStore = db.createObjectStore(STORES.ATTACHMENTS, { keyPath: "id" });
        attachStore.createIndex("draftId", "draftId", { unique: false });
        attachStore.createIndex("synced", "synced", { unique: false });
      }
    };
  });
}

// ─── Generic CRUD Helpers ───

async function getFromStore<T>(storeName: string, key: string): Promise<T | undefined> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readonly");
    const store = tx.objectStore(storeName);
    const request = store.get(key);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function putToStore<T>(storeName: string, data: T): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readwrite");
    const store = tx.objectStore(storeName);
    const request = store.put(data);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

async function deleteFromStore(storeName: string, key: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readwrite");
    const store = tx.objectStore(storeName);
    const request = store.delete(key);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

async function getAllFromStore<T>(storeName: string): Promise<T[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readonly");
    const store = tx.objectStore(storeName);
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// ─── Form Drafts API ───

export async function saveDraft(draft: FormDraft): Promise<void> {
  await putToStore(STORES.FORM_DRAFTS, { ...draft, updatedAt: Date.now() });
}

export async function getDraft(id: string): Promise<FormDraft | undefined> {
  return getFromStore<FormDraft>(STORES.FORM_DRAFTS, id);
}

export async function getAllDrafts(): Promise<FormDraft[]> {
  const drafts = await getAllFromStore<FormDraft>(STORES.FORM_DRAFTS);
  return drafts.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function getDraftsByServiceType(serviceType: string): Promise<FormDraft[]> {
  const all = await getAllDrafts();
  return all.filter(d => d.serviceType === serviceType);
}

export async function deleteDraft(id: string): Promise<void> {
  await deleteFromStore(STORES.FORM_DRAFTS, id);
}

export async function clearAllDrafts(): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.FORM_DRAFTS, "readwrite");
    const store = tx.objectStore(STORES.FORM_DRAFTS);
    const request = store.clear();
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

// ─── Pending Submissions API ───

export async function savePendingSubmission(submission: PendingSubmission): Promise<void> {
  await putToStore(STORES.PENDING_SUBMISSIONS, submission);
}

export async function getPendingSubmission(id: string): Promise<PendingSubmission | undefined> {
  return getFromStore<PendingSubmission>(STORES.PENDING_SUBMISSIONS, id);
}

export async function getAllPendingSubmissions(): Promise<PendingSubmission[]> {
  const submissions = await getAllFromStore<PendingSubmission>(STORES.PENDING_SUBMISSIONS);
  return submissions.sort((a, b) => b.createdAt - a.createdAt);
}

export async function getPendingCount(): Promise<number> {
  const all = await getAllPendingSubmissions();
  return all.filter(s => s.status === "pending" || s.status === "failed").length;
}

export async function updateSubmissionStatus(
  id: string,
  status: PendingSubmission["status"],
  error?: string
): Promise<void> {
  const submission = await getPendingSubmission(id);
  if (submission) {
    submission.status = status;
    submission.error = error;
    if (status === "failed") submission.retryCount++;
    await putToStore(STORES.PENDING_SUBMISSIONS, submission);
  }
}

export async function deletePendingSubmission(id: string): Promise<void> {
  await deleteFromStore(STORES.PENDING_SUBMISSIONS, id);
}

// ─── Cache API ───

export async function cacheData(key: string, data: any, ttlMs: number = 3600000): Promise<void> {
  await putToStore(STORES.CACHED_DATA, {
    key,
    data,
    expiresAt: Date.now() + ttlMs,
  });
}

export async function getCachedData<T>(key: string): Promise<T | undefined> {
  const item = await getFromStore<CachedItem>(STORES.CACHED_DATA, key);
  if (!item) return undefined;
  if (Date.now() > item.expiresAt) {
    await deleteFromStore(STORES.CACHED_DATA, key);
    return undefined;
  }
  return item.data as T;
}

// ─── Online/Offline Detection ───

export function isOnline(): boolean {
  return navigator.onLine;
}

export function onOnlineStatusChange(callback: (online: boolean) => void): () => void {
  const handleOnline = () => callback(true);
  const handleOffline = () => callback(false);
  window.addEventListener("online", handleOnline);
  window.addEventListener("offline", handleOffline);
  return () => {
    window.removeEventListener("online", handleOnline);
    window.removeEventListener("offline", handleOffline);
  };
}

// ─── Sync Manager ───

export async function syncPendingSubmissions(
  submitFn: (submission: PendingSubmission) => Promise<boolean>
): Promise<{ synced: number; failed: number }> {
  const pending = await getAllPendingSubmissions();
  const toSync = pending.filter(s => s.status === "pending" || s.status === "failed");
  
  let synced = 0;
  let failed = 0;
  
  for (const submission of toSync) {
    try {
      await updateSubmissionStatus(submission.id, "syncing");
      const success = await submitFn(submission);
      if (success) {
        await updateSubmissionStatus(submission.id, "synced");
        synced++;
      } else {
        await updateSubmissionStatus(submission.id, "failed", "Submission rejected by server");
        failed++;
      }
    } catch (err: any) {
      await updateSubmissionStatus(submission.id, "failed", err.message);
      failed++;
    }
  }
  
  // Notify Service Worker of sync result for push notification
  if (synced > 0 || failed > 0) {
    try {
      const reg = await navigator.serviceWorker?.ready;
      reg?.active?.postMessage({
        type: "SYNC_RESULT",
        success: synced,
        failed,
        total: toSync.length,
      });
    } catch {
      // SW not available, skip
    }
  }

  return { synced, failed };
}

// ─── Storage Stats ───

export async function getStorageStats(): Promise<{
  drafts: number;
  pending: number;
  cached: number;
  attachments: number;
  attachmentSizeBytes: number;
}> {
  const drafts = await getAllDrafts();
  const pending = await getAllPendingSubmissions();
  const cached = await getAllFromStore(STORES.CACHED_DATA);
  const attachments = await getAllAttachments();
  const unsyncedAttachments = attachments.filter(a => !a.synced);
  const totalSize = unsyncedAttachments.reduce((sum, a) => sum + a.size, 0);
  return {
    drafts: drafts.length,
    pending: pending.filter(s => s.status !== "synced").length,
    cached: cached.length,
    attachments: unsyncedAttachments.length,
    attachmentSizeBytes: totalSize,
  };
}

// ─── Offline Attachment Storage ───

export async function saveAttachment(attachment: OfflineAttachment): Promise<void> {
  await putToStore(STORES.ATTACHMENTS, attachment);
}

export async function getAttachment(id: string): Promise<OfflineAttachment | undefined> {
  return getFromStore<OfflineAttachment>(STORES.ATTACHMENTS, id);
}

export async function getAttachmentsByDraftId(draftId: string): Promise<OfflineAttachment[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.ATTACHMENTS, "readonly");
    const store = tx.objectStore(STORES.ATTACHMENTS);
    const index = store.index("draftId");
    const request = index.getAll(draftId);
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

export async function getAllAttachments(): Promise<OfflineAttachment[]> {
  return getAllFromStore<OfflineAttachment>(STORES.ATTACHMENTS);
}

export async function deleteAttachment(id: string): Promise<void> {
  await deleteFromStore(STORES.ATTACHMENTS, id);
}

export async function deleteAttachmentsByDraftId(draftId: string): Promise<void> {
  const attachments = await getAttachmentsByDraftId(draftId);
  for (const att of attachments) {
    await deleteFromStore(STORES.ATTACHMENTS, att.id);
  }
}

export async function markAttachmentSynced(id: string, syncedUrl: string): Promise<void> {
  const att = await getAttachment(id);
  if (att) {
    att.synced = true;
    att.syncedUrl = syncedUrl;
    await putToStore(STORES.ATTACHMENTS, att);
  }
}

/**
 * Sync all unsynced attachments for a given draft/submission.
 * uploadFn should upload the blob and return the S3 URL.
 */
export async function syncAttachments(
  draftId: string,
  uploadFn: (attachment: OfflineAttachment) => Promise<string>
): Promise<{ synced: number; failed: number }> {
  const attachments = await getAttachmentsByDraftId(draftId);
  const unsynced = attachments.filter(a => !a.synced);
  let synced = 0;
  let failed = 0;

  for (const att of unsynced) {
    try {
      const url = await uploadFn(att);
      await markAttachmentSynced(att.id, url);
      synced++;
    } catch {
      failed++;
    }
  }

  return { synced, failed };
}

/**
 * Convert a File to an OfflineAttachment ready for IndexedDB storage
 */
export function fileToOfflineAttachment(
  file: File,
  draftId: string,
  attachmentId: string
): OfflineAttachment {
  return {
    id: attachmentId,
    draftId,
    fileName: file.name,
    mimeType: file.type,
    size: file.size,
    blob: file,
    createdAt: Date.now(),
    synced: false,
  };
}
