/**
 * OfflineBanner Component
 * 
 * Shows a banner when the user is offline with:
 * - Offline status indicator
 * - Pending submissions count
 * - Auto-sync trigger when back online
 */

import { useState, useEffect } from "react";
import { useOnlineStatus, usePendingSync } from "@/hooks/useOffline";
import { WifiOff, Wifi, Cloud, CloudOff, RefreshCw, CheckCircle2 } from "lucide-react";

export function OfflineBanner() {
  const online = useOnlineStatus();
  const { pendingCount, syncing } = usePendingSync();
  const [showBanner, setShowBanner] = useState(false);
  const [justReconnected, setJustReconnected] = useState(false);
  const [wasOffline, setWasOffline] = useState(false);

  useEffect(() => {
    if (!online) {
      setShowBanner(true);
      setWasOffline(true);
    } else if (wasOffline) {
      setJustReconnected(true);
      setTimeout(() => {
        setJustReconnected(false);
        if (pendingCount === 0) {
          setShowBanner(false);
        }
      }, 3000);
      setWasOffline(false);
    }
  }, [online, wasOffline, pendingCount]);

  // Show banner if offline or has pending submissions
  if (!showBanner && pendingCount === 0) return null;

  return (
    <div
      className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-xl shadow-lg transition-all duration-300 max-w-md w-[calc(100%-2rem)] ${
        !online
          ? "bg-amber-50 border border-amber-200 text-amber-800"
          : justReconnected
          ? "bg-green-50 border border-green-200 text-green-800"
          : pendingCount > 0
          ? "bg-blue-50 border border-blue-200 text-blue-800"
          : "bg-green-50 border border-green-200 text-green-800"
      }`}
    >
      <div className="flex items-center gap-3">
        {/* Status Icon */}
        <div className={`p-2 rounded-full ${
          !online ? "bg-amber-100" : justReconnected ? "bg-green-100" : "bg-blue-100"
        }`}>
          {!online ? (
            <WifiOff className="w-4 h-4" />
          ) : justReconnected ? (
            <CheckCircle2 className="w-4 h-4" />
          ) : syncing ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : pendingCount > 0 ? (
            <CloudOff className="w-4 h-4" />
          ) : (
            <Cloud className="w-4 h-4" />
          )}
        </div>

        {/* Message */}
        <div className="flex-1 min-w-0">
          {!online ? (
            <>
              <p className="text-sm font-medium">ออฟไลน์ — ไม่มีการเชื่อมต่ออินเทอร์เน็ต</p>
              <p className="text-xs opacity-75">
                คุณยังสามารถกรอกฟอร์มได้ ข้อมูลจะถูกบันทึกอัตโนมัติ
                {pendingCount > 0 && ` (${pendingCount} รายการรอส่ง)`}
              </p>
            </>
          ) : justReconnected ? (
            <>
              <p className="text-sm font-medium">กลับมาออนไลน์แล้ว</p>
              <p className="text-xs opacity-75">กำลังซิงค์ข้อมูล...</p>
            </>
          ) : syncing ? (
            <>
              <p className="text-sm font-medium">กำลังซิงค์ข้อมูล...</p>
              <p className="text-xs opacity-75">{pendingCount} รายการที่รอส่ง</p>
            </>
          ) : pendingCount > 0 ? (
            <>
              <p className="text-sm font-medium">{pendingCount} รายการรอส่ง</p>
              <p className="text-xs opacity-75">จะส่งอัตโนมัติเมื่อเชื่อมต่ออินเทอร์เน็ต</p>
            </>
          ) : null}
        </div>

        {/* Close button */}
        {online && !syncing && pendingCount === 0 && (
          <button
            onClick={() => setShowBanner(false)}
            className="text-xs opacity-50 hover:opacity-100"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * OfflineIndicator - Small dot indicator for header
 */
export function OfflineIndicator() {
  const online = useOnlineStatus();
  const { pendingCount } = usePendingSync();

  return (
    <div className="flex items-center gap-1.5" title={online ? "ออนไลน์" : "ออฟไลน์"}>
      <div className={`w-2 h-2 rounded-full ${
        online ? "bg-green-500" : "bg-amber-500 animate-pulse"
      }`} />
      {!online && (
        <span className="text-xs text-amber-600 font-medium hidden sm:inline">
          ออฟไลน์
        </span>
      )}
      {pendingCount > 0 && (
        <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full font-medium">
          {pendingCount}
        </span>
      )}
    </div>
  );
}

/**
 * DraftsBadge - Shows number of saved drafts
 */
export function DraftsBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span className="inline-flex items-center gap-1 text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
      <CloudOff className="w-3 h-3" />
      {count} แบบร่าง
    </span>
  );
}
