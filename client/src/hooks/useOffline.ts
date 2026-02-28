/**
 * useOffline Hook
 * 
 * Provides offline-first capabilities for React components:
 * - Online/offline status detection
 * - Auto-save form drafts to IndexedDB
 * - Pending submission queue with auto-sync
 * - Offline indicator banner
 */

import { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "sonner";
import {
  isOnline,
  onOnlineStatusChange,
  saveDraft,
  getDraft,
  getAllDrafts,
  deleteDraft,
  savePendingSubmission,
  getAllPendingSubmissions,
  getPendingCount,
  syncPendingSubmissions,
  getStorageStats,
  type FormDraft,
  type PendingSubmission,
} from "@/lib/offlineStorage";
import { nanoid } from "nanoid";

// ─── useOnlineStatus ───

export function useOnlineStatus() {
  const [online, setOnline] = useState(isOnline());

  useEffect(() => {
    const cleanup = onOnlineStatusChange(setOnline);
    return cleanup;
  }, []);

  return online;
}

// ─── useFormDraft ───

export function useFormDraft(serviceType: string, existingDraftId?: string) {
  const [draftId] = useState(() => existingDraftId || `draft-${nanoid(10)}`);
  const [draft, setDraftState] = useState<FormDraft | null>(null);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<number | null>(null);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Load existing draft
  useEffect(() => {
    getDraft(draftId).then(d => {
      if (d) setDraftState(d);
    });
  }, [draftId]);

  // Auto-save with debounce
  const saveFormDraft = useCallback(
    (formData: Record<string, any>, step: number) => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      
      saveTimeoutRef.current = setTimeout(async () => {
        setSaving(true);
        const draftData: FormDraft = {
          id: draftId,
          serviceType,
          formData,
          step,
          updatedAt: Date.now(),
          createdAt: draft?.createdAt || Date.now(),
          synced: false,
        };
        await saveDraft(draftData);
        setDraftState(draftData);
        setLastSaved(Date.now());
        setSaving(false);
      }, 1000); // 1 second debounce
    },
    [draftId, serviceType, draft?.createdAt]
  );

  // Manual save (immediate)
  const saveNow = useCallback(
    async (formData: Record<string, any>, step: number) => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      setSaving(true);
      const draftData: FormDraft = {
        id: draftId,
        serviceType,
        formData,
        step,
        updatedAt: Date.now(),
        createdAt: draft?.createdAt || Date.now(),
        synced: false,
      };
      await saveDraft(draftData);
      setDraftState(draftData);
      setLastSaved(Date.now());
      setSaving(false);
    },
    [draftId, serviceType, draft?.createdAt]
  );

  // Delete draft
  const removeDraft = useCallback(async () => {
    await deleteDraft(draftId);
    setDraftState(null);
  }, [draftId]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, []);

  return {
    draftId,
    draft,
    saving,
    lastSaved,
    saveFormDraft,
    saveNow,
    removeDraft,
  };
}

// ─── useDraftsList ───

export function useDraftsList() {
  const [drafts, setDrafts] = useState<FormDraft[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const all = await getAllDrafts();
    setDrafts(all);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const remove = useCallback(async (id: string) => {
    await deleteDraft(id);
    setDrafts(prev => prev.filter(d => d.id !== id));
  }, []);

  return { drafts, loading, refresh, remove };
}

// ─── usePendingSync ───

export function usePendingSync() {
  const online = useOnlineStatus();
  const [pendingCount, setPendingCount] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [submissions, setSubmissions] = useState<PendingSubmission[]>([]);

  const refresh = useCallback(async () => {
    const count = await getPendingCount();
    setPendingCount(count);
    const all = await getAllPendingSubmissions();
    setSubmissions(all);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Queue a submission for later sync
  const queueSubmission = useCallback(
    async (serviceType: string, formData: Record<string, any>, documents: PendingSubmission["documents"] = []) => {
      const submission: PendingSubmission = {
        id: `sub-${nanoid(10)}`,
        serviceType,
        formData,
        documents,
        createdAt: Date.now(),
        retryCount: 0,
        status: "pending",
      };
      await savePendingSubmission(submission);
      await refresh();
      return submission.id;
    },
    [refresh]
  );

  // Sync all pending submissions
  const syncAll = useCallback(
    async (submitFn: (submission: PendingSubmission) => Promise<boolean>) => {
      if (!online || syncing) return { synced: 0, failed: 0 };
      setSyncing(true);
      const result = await syncPendingSubmissions(submitFn);
      await refresh();
      setSyncing(false);
      // Show in-app toast notification
      if (result.synced > 0 && result.failed === 0) {
        toast.success(`ซิงค์สำเร็จ ${result.synced} รายการ`, { description: "คำขอที่บันทึกไว้ขณะออฟไลน์ถูกส่งเรียบร้อยแล้ว" });
      } else if (result.synced > 0 && result.failed > 0) {
        toast.warning(`ซิงค์บางส่วน: สำเร็จ ${result.synced}, ล้มเหลว ${result.failed}`);
      } else if (result.failed > 0) {
        toast.error(`ซิงค์ล้มเหลว ${result.failed} รายการ`, { description: "กรุณาลองใหม่ภายหลัง" });
      }
      return result;
    },
    [online, syncing, refresh]
  );

  return {
    online,
    pendingCount,
    syncing,
    submissions,
    queueSubmission,
    syncAll,
    refresh,
  };
}

// ─── useOfflineStats ───

export function useOfflineStats() {
  const [stats, setStats] = useState({ drafts: 0, pending: 0, cached: 0 });

  useEffect(() => {
    getStorageStats().then(setStats);
  }, []);

  return stats;
}
