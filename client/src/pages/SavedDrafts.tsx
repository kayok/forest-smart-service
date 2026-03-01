/**
 * SavedDrafts Page
 * 
 * Shows all saved form drafts from IndexedDB.
 * Allows users to resume, delete, or view drafts.
 */

import { useState, useEffect } from "react";
import { useDraftsList, usePendingSync, useOnlineStatus } from "@/hooks/useOffline";
import { getStorageStats } from "@/lib/offlineStorage";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { SubNavTabs } from "@/components/SubNavTabs";
import {
  FileText,
  Trash2,
  Clock,
  ArrowRight,
  CloudOff,
  Cloud,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  WifiOff,
  Paperclip,
  HardDrive,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

const SERVICE_LABELS: Record<string, string> = {
  section_4_1_bangkok: "มาตรา 4(1) กรุงเทพมหานคร",
  section_4_1_regional: "มาตรา 4(1) ภูมิภาค",
  section_13_1: "มาตรา 13/1",
  section_16: "มาตรา 16",
  section_17: "มาตรา 17",
  section_18: "มาตรา 18",
  section_20: "มาตรา 20",
};

function formatTimeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "เมื่อสักครู่";
  if (minutes < 60) return `${minutes} นาทีที่แล้ว`;
  if (hours < 24) return `${hours} ชั่วโมงที่แล้ว`;
  return `${days} วันที่แล้ว`;
}

export default function SavedDrafts() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { drafts, loading, remove } = useDraftsList();
  const { pendingCount, submissions, syncing, syncAll } = usePendingSync();
  const online = useOnlineStatus();
  const [attachStats, setAttachStats] = useState({ attachments: 0, attachmentSizeBytes: 0 });

  useEffect(() => {
    getStorageStats().then(stats => {
      setAttachStats({ attachments: stats.attachments, attachmentSizeBytes: stats.attachmentSizeBytes });
    });
  }, []);

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  if (!user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8">
        <CloudOff className="w-16 h-16 text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold mb-2">แบบร่างที่บันทึกไว้</h2>
        <p className="text-muted-foreground mb-4">กรุณาเข้าสู่ระบบเพื่อดูแบบร่างของคุณ</p>
        <Button asChild>
          <a href={getLoginUrl()}>เข้าสู่ระบบ</a>
        </Button>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl py-8">
      <SubNavTabs tabs={[
        { labelKey: "nav.myApplications", path: "/applications", icon: FileText },
        { labelKey: "nav.savedDrafts", path: "/saved-drafts", icon: CloudOff },
      ]} />
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">แบบร่างที่บันทึกไว้</h1>
          <p className="text-muted-foreground mt-1">
            ฟอร์มที่คุณกรอกค้างไว้จะถูกบันทึกอัตโนมัติ แม้ไม่มีอินเทอร์เน็ต
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm ${
            online ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"
          }`}>
            {online ? <Cloud className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
            {online ? "ออนไลน์" : "ออฟไลน์"}
          </div>
        </div>
      </div>

      {/* Pending Submissions Section */}
      {pendingCount > 0 && (
        <Card className="mb-6 border-blue-200 bg-blue-50/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2 text-blue-800">
              <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
              รายการรอส่ง ({pendingCount})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 mb-4">
              {submissions
                .filter(s => s.status !== "synced")
                .map(sub => (
                  <div key={sub.id} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${
                        sub.status === "pending" ? "bg-amber-500" :
                        sub.status === "syncing" ? "bg-blue-500 animate-pulse" :
                        sub.status === "failed" ? "bg-red-500" : "bg-green-500"
                      }`} />
                      <div>
                        <p className="text-sm font-medium">
                          {SERVICE_LABELS[sub.serviceType] || sub.serviceType}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatTimeAgo(sub.createdAt)}
                          {sub.status === "failed" && (
                            <span className="text-red-600 ml-2">
                              ส่งไม่สำเร็จ (ลองแล้ว {sub.retryCount} ครั้ง)
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {sub.status === "pending" && <AlertCircle className="w-4 h-4 text-amber-500" />}
                      {sub.status === "syncing" && <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />}
                      {sub.status === "failed" && <AlertCircle className="w-4 h-4 text-red-500" />}
                      {sub.status === "synced" && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                    </div>
                  </div>
                ))}
            </div>
            {online && (
              <Button
                size="sm"
                onClick={() => syncAll(async () => true)}
                disabled={syncing}
              >
                {syncing ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    กำลังซิงค์...
                  </>
                ) : (
                  <>
                    <Cloud className="w-4 h-4 mr-2" />
                    ซิงค์ทั้งหมด
                  </>
                )}
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Drafts Section */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-24 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      ) : drafts.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">ยังไม่มีแบบร่าง</h3>
            <p className="text-muted-foreground text-center max-w-sm">
              เมื่อคุณเริ่มกรอกฟอร์มคำขออนุญาต ข้อมูลจะถูกบันทึกอัตโนมัติที่นี่
              แม้ไม่มีอินเทอร์เน็ตก็ตาม
            </p>
            <Button className="mt-4" onClick={() => navigate("/")}>
              <ArrowRight className="w-4 h-4 mr-2" />
              เริ่มยื่นคำขอ
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {drafts.map(draft => (
            <Card key={draft.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="p-2.5 bg-teal-50 rounded-lg shrink-0">
                      <FileText className="w-5 h-5 text-teal-600" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-medium text-gray-900 truncate">
                        {SERVICE_LABELS[draft.serviceType] || draft.serviceType}
                      </h3>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatTimeAgo(draft.updatedAt)}
                        </span>
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                          ขั้นตอนที่ {draft.step + 1}
                        </span>
                        {!draft.synced && (
                          <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <CloudOff className="w-3 h-3" />
                            ยังไม่ซิงค์
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/apply/${draft.serviceType}?draft=${draft.id}`)}
                    >
                      <ArrowRight className="w-4 h-4 mr-1" />
                      ดำเนินการต่อ
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={async () => {
                        await remove(draft.id);
                        toast.success("ลบแบบร่างแล้ว");
                      }}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Attachment Stats */}
      {attachStats.attachments > 0 && (
        <Card className="mb-6 border-purple-200 bg-purple-50/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Paperclip className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="font-medium text-purple-800">
                    ไฟล์แนบที่ยังไม่ได้อัปโหลด
                  </p>
                  <p className="text-sm text-purple-600">
                    {attachStats.attachments} ไฟล์ ({formatBytes(attachStats.attachmentSizeBytes)})
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-purple-600">
                <HardDrive className="w-4 h-4" />
                <span>เก็บไว้ในเครื่อง</span>
              </div>
            </div>
            {online && (
              <p className="text-xs text-purple-500 mt-2">
                ไฟล์แนบจะถูกอัปโหลดอัตโนมัติเมื่อส่งคำขอ
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Info Section */}
      <Card className="mt-8 bg-gray-50 border-gray-200">
        <CardContent className="p-6">
          <h3 className="font-medium text-gray-900 mb-3">เกี่ยวกับโหมดออฟไลน์</h3>
          <div className="grid sm:grid-cols-2 gap-4 text-sm text-gray-600">
            <div className="flex gap-3">
              <CloudOff className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-gray-800">บันทึกอัตโนมัติ</p>
                <p>ข้อมูลที่กรอกจะถูกบันทึกลงเครื่องทุก 1 วินาที แม้ไม่มีอินเทอร์เน็ต</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Cloud className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-gray-800">ซิงค์อัตโนมัติ</p>
                <p>เมื่อกลับมาออนไลน์ ข้อมูลจะถูกส่งไปยังเซิร์ฟเวอร์อัตโนมัติ</p>
              </div>
            </div>
            <div className="flex gap-3">
              <FileText className="w-5 h-5 text-teal-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-gray-800">กรอกฟอร์มได้ทุกที่</p>
                <p>เริ่มกรอกฟอร์มที่บ้าน แล้วมาดำเนินการต่อที่สำนักงานได้</p>
              </div>
            </div>
            <div className="flex gap-3">
              <RefreshCw className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-gray-800">ลองส่งใหม่อัตโนมัติ</p>
                <p>หากส่งไม่สำเร็จ ระบบจะลองส่งใหม่เมื่อเชื่อมต่ออินเทอร์เน็ต</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
