import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { useLocation } from "wouter";
import {
  FileText, Upload, Loader2, AlertCircle, CheckCircle, X, File,
  ArrowLeft, Clock, FileUp, Paperclip
} from "lucide-react";
import { useState, useRef, useCallback, useMemo } from "react";
import { toast } from "sonner";

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(",")[1] || result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

interface PendingFile {
  id: string;
  file: File;
  name: string;
  size: number;
  status: "pending" | "uploading" | "done" | "error";
  error?: string;
}

export default function ContinueDocuments() {
  const { t, language } = useI18n();
  const isTh = language === "th";
  const [, setLocation] = useLocation();
  const { data: apps, isLoading } = trpc.application.myApplications.useQuery();
  const [selectedAppId, setSelectedAppId] = useState<number | null>(null);
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadDoc = trpc.document.upload.useMutation();
  const updateStatus = trpc.application.updateStatus.useMutation();
  const utils = trpc.useUtils();

  // Filter only applications that need additional documents
  const pendingDocApps = useMemo(() => {
    if (!apps) return [];
    return apps.filter((a: any) => a.status === "additional_docs_required" || a.status === "pending_documents");
  }, [apps]);

  const selectedApp = useMemo(() => {
    if (!selectedAppId || !apps) return null;
    return apps.find((a: any) => a.id === selectedAppId) || null;
  }, [selectedAppId, apps]);

  const { data: existingDocs } = trpc.document.list.useQuery(
    { applicationId: selectedAppId! },
    { enabled: !!selectedAppId }
  );

  const handleFiles = useCallback((files: FileList | File[]) => {
    const newFiles: PendingFile[] = Array.from(files).map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      file,
      name: file.name,
      size: file.size,
      status: "pending" as const,
    }));
    setPendingFiles((prev) => [...prev, ...newFiles]);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      if (e.dataTransfer.files.length > 0) {
        handleFiles(e.dataTransfer.files);
      }
    },
    [handleFiles]
  );

  const removeFile = (id: string) => {
    setPendingFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleSubmitDocuments = async () => {
    if (!selectedAppId || pendingFiles.length === 0) return;
    setIsSubmitting(true);

    let successCount = 0;
    for (const pf of pendingFiles) {
      if (pf.status === "done") { successCount++; continue; }
      try {
        setPendingFiles((prev) =>
          prev.map((f) => (f.id === pf.id ? { ...f, status: "uploading" as const } : f))
        );
        const base64 = await fileToBase64(pf.file);
        await uploadDoc.mutateAsync({
          applicationId: selectedAppId,
          documentType: "additional_document",
          fileName: pf.name,
          fileBase64: base64,
          mimeType: pf.file.type || "application/octet-stream",
        });
        setPendingFiles((prev) =>
          prev.map((f) => (f.id === pf.id ? { ...f, status: "done" as const } : f))
        );
        successCount++;
      } catch (err: any) {
        setPendingFiles((prev) =>
          prev.map((f) =>
            f.id === pf.id ? { ...f, status: "error" as const, error: err.message } : f
          )
        );
      }
    }

    if (successCount > 0) {
      // Update status back to submitted
      try {
        await updateStatus.mutateAsync({
          id: selectedAppId,
          status: "submitted",
          comments: isTh
            ? `ผู้ยื่นคำขอส่งเอกสารเพิ่มเติม ${successCount} ไฟล์`
            : `Applicant submitted ${successCount} additional document(s)`,
        });
        toast.success(
          isTh
            ? `อัปโหลดเอกสารสำเร็จ ${successCount} ไฟล์ และส่งกลับเข้าสู่ระบบแล้ว`
            : `${successCount} document(s) uploaded and application resubmitted`
        );
        utils.application.myApplications.invalidate();
        utils.document.list.invalidate();
        setPendingFiles([]);
        setSelectedAppId(null);
      } catch (err: any) {
        toast.error(
          isTh ? "อัปโหลดสำเร็จ แต่ไม่สามารถอัปเดตสถานะได้" : "Upload succeeded but status update failed"
        );
      }
    }
    setIsSubmitting(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shadow-sm">
          <FileUp className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isTh ? "ส่งเอกสารเพิ่มเติม" : "Submit Additional Documents"}
          </h1>
          <p className="text-sm text-gray-500">
            {isTh
              ? "อัปโหลดเอกสารที่เจ้าหน้าที่ร้องขอเพิ่มเติม"
              : "Upload documents requested by the officer"}
          </p>
        </div>
      </div>

      {!selectedAppId ? (
        /* ── Step 1: Select Application ── */
        <div>
          {pendingDocApps.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <CheckCircle className="h-12 w-12 text-green-300 mb-4" />
                <h3 className="font-semibold text-gray-700">
                  {isTh ? "ไม่มีคำขอที่ต้องส่งเอกสารเพิ่มเติม" : "No applications require additional documents"}
                </h3>
                <p className="text-sm text-gray-400 mt-1">
                  {isTh
                    ? "คำขอทั้งหมดของคุณอยู่ในสถานะปกติ"
                    : "All your applications are in normal status"}
                </p>
                <Button
                  variant="outline"
                  className="mt-4 border-green-300 text-green-700"
                  onClick={() => setLocation("/applications")}
                >
                  {isTh ? "ดูคำขอทั้งหมด" : "View All Applications"}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="h-4 w-4 text-orange-500" />
                <span className="text-sm font-medium text-orange-700">
                  {isTh
                    ? `มี ${pendingDocApps.length} คำขอที่ต้องส่งเอกสารเพิ่มเติม`
                    : `${pendingDocApps.length} application(s) require additional documents`}
                </span>
              </div>
              {pendingDocApps.map((app: any) => (
                <Card
                  key={app.id}
                  className="hover:shadow-md transition-all cursor-pointer group border-orange-200"
                  onClick={() => setSelectedAppId(app.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center shrink-0">
                          <FileText className="h-5 w-5 text-orange-600" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-sm">{app.applicationNumber}</span>
                            <StatusBadge status={app.status} />
                          </div>
                          <p className="text-xs text-gray-500 mt-1 truncate">
                            {t(`service.${app.serviceType}.short`)} • {app.locationProvince || "-"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="text-right hidden sm:block">
                          <div className="flex items-center gap-1 text-xs text-gray-400">
                            <Clock className="h-3 w-3" />
                            {new Date(app.createdAt).toLocaleDateString(isTh ? "th-TH" : "en-US")}
                          </div>
                        </div>
                        <Button variant="outline" size="sm" className="text-orange-700 border-orange-300">
                          <Upload className="h-3.5 w-3.5 mr-1" />
                          {isTh ? "ส่งเอกสาร" : "Upload"}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* ── Step 2: Upload Documents ── */
        <div className="space-y-5">
          {/* Back button + App info */}
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => { setSelectedAppId(null); setPendingFiles([]); }}>
              <ArrowLeft className="h-4 w-4 mr-1" /> {isTh ? "กลับ" : "Back"}
            </Button>
            {selectedApp && (
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm">{selectedApp.applicationNumber}</span>
                <StatusBadge status={selectedApp.status} />
              </div>
            )}
          </div>

          {/* Existing Documents */}
          {existingDocs && existingDocs.length > 0 && (
            <Card>
              <CardContent className="p-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-1.5">
                  <Paperclip className="h-3.5 w-3.5 text-gray-400" />
                  {isTh ? "เอกสารที่ส่งแล้ว" : "Previously Uploaded Documents"} ({existingDocs.length})
                </h3>
                <div className="space-y-2">
                  {existingDocs.map((doc: any) => (
                    <div key={doc.id} className="flex items-center gap-2 text-xs text-gray-600 bg-gray-50 rounded-lg px-3 py-2">
                      <File className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                      <span className="truncate flex-1">{doc.fileName}</span>
                      <span className="text-gray-400 shrink-0">
                        {doc.createdAt ? new Date(doc.createdAt).toLocaleDateString(isTh ? "th-TH" : "en-US") : ""}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Drop Zone */}
          <div
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
              isDragOver
                ? "border-orange-400 bg-orange-50"
                : "border-gray-300 hover:border-orange-300 hover:bg-orange-50/50"
            }`}
            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
              onChange={(e) => {
                if (e.target.files) handleFiles(e.target.files);
                e.target.value = "";
              }}
            />
            <Upload className="h-10 w-10 text-orange-400 mx-auto mb-3" />
            <p className="text-sm font-medium text-gray-700">
              {isTh ? "ลากไฟล์มาวางที่นี่ หรือคลิกเพื่อเลือกไฟล์" : "Drag files here or click to select"}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              PDF, JPG, PNG, DOC, DOCX, XLS, XLSX ({isTh ? "สูงสุด 10MB ต่อไฟล์" : "Max 10MB per file"})
            </p>
          </div>

          {/* Pending Files */}
          {pendingFiles.length > 0 && (
            <Card>
              <CardContent className="p-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">
                  {isTh ? "ไฟล์ที่เลือก" : "Selected Files"} ({pendingFiles.length})
                </h3>
                <div className="space-y-2">
                  {pendingFiles.map((pf) => (
                    <div
                      key={pf.id}
                      className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${
                        pf.status === "done"
                          ? "bg-green-50"
                          : pf.status === "error"
                          ? "bg-red-50"
                          : pf.status === "uploading"
                          ? "bg-blue-50"
                          : "bg-gray-50"
                      }`}
                    >
                      {pf.status === "uploading" ? (
                        <Loader2 className="h-4 w-4 animate-spin text-blue-500 shrink-0" />
                      ) : pf.status === "done" ? (
                        <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
                      ) : pf.status === "error" ? (
                        <AlertCircle className="h-4 w-4 text-red-500 shrink-0" />
                      ) : (
                        <File className="h-4 w-4 text-gray-400 shrink-0" />
                      )}
                      <span className="truncate flex-1">{pf.name}</span>
                      <span className="text-xs text-gray-400 shrink-0">{formatFileSize(pf.size)}</span>
                      {pf.status === "pending" && (
                        <button onClick={() => removeFile(pf.id)} className="text-gray-400 hover:text-red-500">
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex justify-end gap-3 mt-4 pt-3 border-t">
                  <Button
                    variant="outline"
                    onClick={() => { setSelectedAppId(null); setPendingFiles([]); }}
                    disabled={isSubmitting}
                  >
                    {isTh ? "ยกเลิก" : "Cancel"}
                  </Button>
                  <Button
                    className="bg-orange-600 hover:bg-orange-700 text-white"
                    onClick={handleSubmitDocuments}
                    disabled={isSubmitting || pendingFiles.filter((f) => f.status === "pending").length === 0}
                  >
                    {isSubmitting ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <Upload className="h-4 w-4 mr-2" />
                    )}
                    {isTh ? "ส่งเอกสารเพิ่มเติม" : "Submit Documents"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
