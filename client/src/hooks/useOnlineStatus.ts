import { useState, useEffect, useCallback } from "react";
import {
  getPendingItems,
  getFailedItems,
  getQueueCount,
  updateItemStatus,
  removeItem,
  type PendingInspectionResult,
} from "@/lib/offlineInspectionQueue";

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  return isOnline;
}

export function useOfflineQueue() {
  const isOnline = useOnlineStatus();
  const [pendingCount, setPendingCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);

  const refreshCount = useCallback(async () => {
    try {
      const count = await getQueueCount();
      setPendingCount(count);
    } catch {
      // IndexedDB not available
    }
  }, []);

  useEffect(() => {
    refreshCount();
  }, [refreshCount]);

  const syncQueue = useCallback(
    async (
      syncFn: (item: PendingInspectionResult) => Promise<void>
    ) => {
      if (isSyncing || !isOnline) return;
      setIsSyncing(true);
      try {
        const pending = await getPendingItems();
        const failed = await getFailedItems();
        const allToSync = [...pending, ...failed.filter(f => f.retryCount < 3)];

        for (const item of allToSync) {
          try {
            await updateItemStatus(item.id, "syncing");
            await syncFn(item);
            await removeItem(item.id);
          } catch (err: any) {
            await updateItemStatus(item.id, "failed", err?.message || "Unknown error");
          }
        }
        setLastSyncTime(new Date());
      } finally {
        setIsSyncing(false);
        await refreshCount();
      }
    },
    [isOnline, isSyncing, refreshCount]
  );

  return {
    isOnline,
    pendingCount,
    isSyncing,
    lastSyncTime,
    refreshCount,
    syncQueue,
  };
}
