/**
 * OfflineSyncBanner
 * 
 * Shows online/offline status and pending sync queue for field inspections.
 * Auto-syncs when connection is restored.
 */
import { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import {
  Wifi, WifiOff, RefreshCw, CloudUpload, CheckCircle2, AlertTriangle,
  Clock, Trash2, Loader2, ChevronDown, ChevronUp,
} from "lucide-react";
import { useOfflineQueue } from "@/hooks/useOnlineStatus";
import {
  getAllItems,
  removeItem,
  type PendingInspectionResult,
} from "@/lib/offlineInspectionQueue";

interface OfflineSyncBannerProps {
  /** Called after successful sync to refresh data */
  onSyncComplete?: () => void;
  /** Show compact version (just status icon) */
  compact?: boolean;
}

export default function OfflineSyncBanner({ onSyncComplete, compact }: OfflineSyncBannerProps) {
  const { isOnline, pendingCount, isSyncing, lastSyncTime, refreshCount, syncQueue } = useOfflineQueue();
  const [showDetails, setShowDetails] = useState(false);
  const [pendingItems, setPendingItems] = useState<PendingInspectionResult[]>([]);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const autoSyncTriggered = useRef(false);

  const syncOfflineMut = trpc.inspection.syncOfflineResult.useMutation();

  // Load pending items when details are shown
  const loadPendingItems = useCallback(async () => {
    try {
      const items = await getAllItems();
      setPendingItems(items);
    } catch {
      // IndexedDB not available
    }
  }, []);

  useEffect(() => {
    if (showDetails) loadPendingItems();
  }, [showDetails, loadPendingItems, pendingCount]);

  // Refresh count periodically
  useEffect(() => {
    refreshCount();
    const interval = setInterval(refreshCount, 30000); // Every 30 seconds
    return () => clearInterval(interval);
  }, [refreshCount]);

  // Auto-sync when coming back online
  useEffect(() => {
    if (isOnline && pendingCount > 0 && !isSyncing && !autoSyncTriggered.current) {
      autoSyncTriggered.current = true;
      handleSync();
    }
    if (!isOnline) {
      autoSyncTriggered.current = false;
    }
  }, [isOnline, pendingCount]);

  const handleSync = useCallback(async () => {
    await syncQueue(async (item: PendingInspectionResult) => {
      await syncOfflineMut.mutateAsync({
        inspectionId: item.inspectionId,
        result: item.result,
        resultNotes: item.findings + 
          (item.conditions ? `\nเงื่อนไข: ${item.conditions}` : "") +
          (item.recommendations ? `\nข้อเสนอแนะ: ${item.recommendations}` : ""),
        locationLat: item.gpsLat,
        locationLng: item.gpsLng,
        signatureBase64: item.signatureDataUrl,
        signedByName: item.signedByName,
        photos: item.photos.map(p => ({
          fileName: p.fileName,
          fileBase64: p.base64,
          fileType: p.fileType,
          fileSize: p.fileSize,
        })),
        offlineId: item.id,
        offlineCreatedAt: item.createdAt,
      });
    });
    await loadPendingItems();
    onSyncComplete?.();
    toast.success("ซิงค์ข้อมูลออฟไลน์สำเร็จ", {
      description: "ผลการตรวจสอบที่บันทึกขณะออฟไลน์ถูกส่งเรียบร้อยแล้ว",
    });
  }, [syncQueue, syncOfflineMut, loadPendingItems, onSyncComplete]);

  const handleDeleteItem = useCallback(async (id: string) => {
    try {
      await removeItem(id);
      await refreshCount();
      await loadPendingItems();
      setConfirmDelete(null);
      toast.success("ลบรายการสำเร็จ");
    } catch {
      toast.error("ไม่สามารถลบรายการได้");
    }
  }, [refreshCount, loadPendingItems]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending": return <Clock className="h-3.5 w-3.5 text-amber-500" />;
      case "syncing": return <Loader2 className="h-3.5 w-3.5 text-blue-500 animate-spin" />;
      case "failed": return <AlertTriangle className="h-3.5 w-3.5 text-red-500" />;
      default: return <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "pending": return "รอซิงค์";
      case "syncing": return "กำลังซิงค์...";
      case "failed": return "ซิงค์ล้มเหลว";
      default: return "สำเร็จ";
    }
  };

  const getResultLabel = (result: string) => {
    switch (result) {
      case "passed": return "ผ่าน";
      case "failed": return "ไม่ผ่าน";
      case "conditional": return "มีเงื่อนไข";
      default: return result;
    }
  };

  // Compact mode: just show a small indicator
  if (compact) {
    return (
      <div className="flex items-center gap-2">
        {isOnline ? (
          <Wifi className="h-4 w-4 text-green-500" />
        ) : (
          <WifiOff className="h-4 w-4 text-red-500" />
        )}
        {pendingCount > 0 && (
          <Badge variant="secondary" className="text-xs cursor-pointer" onClick={() => setShowDetails(true)}>
            <CloudUpload className="h-3 w-3 mr-1" />
            {pendingCount} รอซิงค์
          </Badge>
        )}
      </div>
    );
  }

  // No pending items and online: show minimal status
  if (pendingCount === 0 && isOnline) {
    return null;
  }

  return (
    <>
      {/* Offline Banner */}
      {!isOnline && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-center gap-3">
          <WifiOff className="h-5 w-5 text-amber-600 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-amber-800">ออฟไลน์ - ไม่มีการเชื่อมต่ออินเทอร์เน็ต</p>
            <p className="text-xs text-amber-600">
              คุณยังสามารถบันทึกผลการตรวจสอบได้ ข้อมูลจะถูกซิงค์อัตโนมัติเมื่อกลับมาออนไลน์
            </p>
          </div>
        </div>
      )}

      {/* Pending Sync Banner */}
      {pendingCount > 0 && (
        <div className={`${isOnline ? "bg-blue-50 border-blue-200" : "bg-amber-50 border-amber-200"} border rounded-lg p-3`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CloudUpload className={`h-4 w-4 ${isOnline ? "text-blue-600" : "text-amber-600"}`} />
              <span className="text-sm font-medium">
                {pendingCount} รายการรอซิงค์
              </span>
              {lastSyncTime && (
                <span className="text-xs text-muted-foreground">
                  ซิงค์ล่าสุด: {lastSyncTime.toLocaleTimeString("th-TH")}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {isOnline && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleSync}
                  disabled={isSyncing}
                  className="gap-1 text-xs"
                >
                  {isSyncing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5" />
                  )}
                  {isSyncing ? "กำลังซิงค์..." : "ซิงค์เดี๋ยวนี้"}
                </Button>
              )}
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowDetails(!showDetails)}
                className="gap-1 text-xs"
              >
                {showDetails ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                รายละเอียด
              </Button>
            </div>
          </div>

          {/* Expanded details */}
          {showDetails && (
            <div className="mt-3 space-y-2">
              {pendingItems.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-2">ไม่มีรายการ</p>
              )}
              {pendingItems.map((item) => (
                <Card key={item.id} className="bg-white/80">
                  <CardContent className="p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(item.syncStatus)}
                          <span className="text-xs font-medium">{getStatusLabel(item.syncStatus)}</span>
                          <Badge variant="secondary" className="text-[10px]">
                            ตรวจสอบ #{item.inspectionId}
                          </Badge>
                          <Badge variant={item.result === "passed" ? "default" : item.result === "failed" ? "destructive" : "secondary"} className="text-[10px]">
                            {getResultLabel(item.result)}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                          {item.findings}
                        </p>
                        <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                          <span>บันทึกเมื่อ: {new Date(item.createdAt).toLocaleString("th-TH")}</span>
                          {item.photos.length > 0 && <span>📷 {item.photos.length} รูป</span>}
                          {item.signatureDataUrl && <span>✍️ มีลายเซ็น</span>}
                          {item.gpsLat && <span>📍 GPS</span>}
                        </div>
                        {item.lastError && (
                          <p className="text-[10px] text-red-500">ข้อผิดพลาด: {item.lastError}</p>
                        )}
                        {item.retryCount > 0 && (
                          <p className="text-[10px] text-amber-500">ลองใหม่แล้ว {item.retryCount} ครั้ง</p>
                        )}
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0 text-muted-foreground hover:text-red-500"
                        onClick={() => setConfirmDelete(item.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!confirmDelete} onOpenChange={() => setConfirmDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ยืนยันการลบ</DialogTitle>
            <DialogDescription>
              คุณต้องการลบรายการนี้ออกจากคิวซิงค์หรือไม่? ข้อมูลที่บันทึกไว้จะถูกลบถาวร
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDelete(null)}>ยกเลิก</Button>
            <Button variant="destructive" onClick={() => confirmDelete && handleDeleteItem(confirmDelete)}>
              ลบรายการ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
