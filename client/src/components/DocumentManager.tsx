import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  FileText, Upload, X, ExternalLink, Image, File, Loader2,
  Download, Eye, Trash2, AlertCircle, CheckCircle2, FileImage,
  FileType, FolderOpen,
} from "lucide-react";
import { useState, useRef, useCallback } from "react";
import { toast } from "sonner";

const ALLOWED_TYPES: Record<string, string> = {
  "application/pdf": "PDF",
  "image/jpeg": "JPG",
  "image/jpg": "JPG",
  "image/png": "PNG",
  "application/msword": "DOC",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
};

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const DOC_TYPE_LABELS: Record<string, Record<string, string>> = {
  id_card: { th: "สำเนาบัตรประชาชน", en: "ID Card Copy" },
  house_registration: { th: "สำเนาทะเบียนบ้าน", en: "House Registration" },
  company_registration: { th: "หนังสือรับรองบริษัท", en: "Company Registration" },
  land_document: { th: "เอกสารที่ดิน", en: "Land Document" },
  map: { th: "แผนที่", en: "Map" },
  power_of_attorney: { th: "หนังสือมอบอำนาจ", en: "Power of Attorney" },
  environmental_report: { th: "รายงานผลกระทบสิ่งแวดล้อม", en: "Environmental Report" },
  supplementary: { th: "เอกสารเพิ่มเติม", en: "Supplementary Document" },
};

interface DocumentManagerProps {
  applicationId: number;
  readOnly?: boolean;
}

export function DocumentManager({ applicationId, readOnly = false }: DocumentManagerProps) {
  const { language } = useI18n();
  const { data: docs, isLoading, refetch } = trpc.document.list.useQuery(
    { applicationId },
    { enabled: applicationId > 0 }
  );

  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<any>(null);
  const [selectedType, setSelectedType] = useState("supplementary");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadDoc = trpc.document.upload.useMutation({
    onSuccess: () => {
      toast.success(language === "th" ? "อัปโหลดเอกสารสำเร็จ" : "Document uploaded successfully");
      refetch();
      setUploading(false);
    },
    onError: (err) => {
      toast.error(err.message);
      setUploading(false);
    },
  });

  const deleteDoc = trpc.document.delete.useMutation({
    onSuccess: () => {
      toast.success(language === "th" ? "ลบเอกสารสำเร็จ" : "Document deleted");
      refetch();
    },
  });

  const validateFile = useCallback((file: File): string | null => {
    if (!Object.keys(ALLOWED_TYPES).includes(file.type)) {
      return language === "th"
        ? `ไม่รองรับไฟล์ประเภท ${file.type || "ไม่ทราบ"} (รองรับ: PDF, JPG, PNG, DOC, DOCX)`
        : `Unsupported file type ${file.type || "unknown"} (Allowed: PDF, JPG, PNG, DOC, DOCX)`;
    }
    if (file.size > MAX_FILE_SIZE) {
      return language === "th"
        ? `ไฟล์ ${file.name} มีขนาดเกิน 10MB`
        : `File ${file.name} exceeds 10MB limit`;
    }
    return null;
  }, [language]);

  const processFiles = useCallback(async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    setUploading(true);
    let successCount = 0;
    let errorCount = 0;

    for (const file of fileArray) {
      const error = validateFile(file);
      if (error) {
        toast.error(error);
        errorCount++;
        continue;
      }

      try {
        const base64 = await fileToBase64(file);
        await uploadDoc.mutateAsync({
          applicationId,
          documentType: selectedType,
          fileName: file.name,
          fileBase64: base64,
          mimeType: file.type,
        });
        successCount++;
      } catch {
        errorCount++;
      }
    }

    if (successCount > 0 && errorCount === 0) {
      // Already toasted per file
    } else if (errorCount > 0) {
      toast.warning(
        language === "th"
          ? `อัปโหลดสำเร็จ ${successCount} ไฟล์, ล้มเหลว ${errorCount} ไฟล์`
          : `Uploaded ${successCount} files, ${errorCount} failed`
      );
    }
    setUploading(false);
  }, [applicationId, selectedType, uploadDoc, validateFile, language]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (readOnly) return;
    processFiles(e.dataTransfer.files);
  }, [readOnly, processFiles]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!readOnly) setDragOver(true);
  }, [readOnly]);

  const formatFileSize = (bytes?: number | null) => {
    if (!bytes) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (mimeType?: string | null) => {
    if (mimeType?.startsWith("image/")) return <FileImage className="h-5 w-5 text-blue-500" />;
    if (mimeType?.includes("pdf")) return <FileType className="h-5 w-5 text-red-500" />;
    return <File className="h-5 w-5 text-gray-500" />;
  };

  const getDocTypeLabel = (type: string) => {
    const labels = DOC_TYPE_LABELS[type];
    if (labels) return language === "th" ? labels.th : labels.en;
    return type;
  };

  const canPreview = (mimeType?: string | null) => {
    return mimeType?.startsWith("image/") || mimeType === "application/pdf";
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <FolderOpen className="h-4 w-4 text-green-600" />
            {language === "th" ? "จัดการเอกสาร" : "Document Management"}
            {docs && docs.length > 0 && (
              <Badge variant="secondary" className="ml-1 text-xs">
                {docs.length}
              </Badge>
            )}
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Upload Area */}
        {!readOnly && (
          <div className="space-y-3">
            {/* Document Type Selector */}
            <div className="flex flex-wrap gap-2">
              {Object.entries(DOC_TYPE_LABELS).map(([key, labels]) => (
                <button
                  key={key}
                  onClick={() => setSelectedType(key)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                    selectedType === key
                      ? "bg-green-50 border-green-300 text-green-700 font-medium"
                      : "bg-gray-50 border-gray-200 text-gray-500 hover:border-gray-300"
                  }`}
                >
                  {language === "th" ? labels.th : labels.en}
                </button>
              ))}
            </div>

            {/* Drop Zone */}
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={() => setDragOver(false)}
              onClick={() => fileInputRef.current?.click()}
              className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                dragOver
                  ? "border-green-400 bg-green-50/50"
                  : "border-gray-200 hover:border-green-300 hover:bg-green-50/30"
              }`}
            >
              {uploading ? (
                <div className="flex flex-col items-center gap-2">
                  <Loader2 className="h-8 w-8 animate-spin text-green-600" />
                  <p className="text-sm text-green-600 font-medium">
                    {language === "th" ? "กำลังอัปโหลด..." : "Uploading..."}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center">
                    <Upload className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">
                      {language === "th" ? "ลากไฟล์มาวางที่นี่ หรือคลิกเพื่อเลือกไฟล์" : "Drag files here or click to browse"}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      PDF, JPG, PNG, DOC, DOCX · {language === "th" ? "สูงสุด 10MB ต่อไฟล์" : "Max 10MB per file"}
                    </p>
                  </div>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files) processFiles(e.target.files);
                  e.target.value = "";
                }}
              />
            </div>
          </div>
        )}

        {/* Document List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-green-600" />
          </div>
        ) : !docs || docs.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <FileText className="h-10 w-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm font-medium">{language === "th" ? "ยังไม่มีเอกสารแนบ" : "No documents attached"}</p>
            <p className="text-xs mt-1">{language === "th" ? "อัปโหลดเอกสารประกอบคำขอ" : "Upload supporting documents"}</p>
          </div>
        ) : (
          <div className="space-y-2">
            {docs.map((doc: any) => (
              <div
                key={doc.id}
                className="group flex items-center gap-3 p-3 bg-gray-50/80 rounded-xl border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-all"
              >
                <div className="w-10 h-10 rounded-lg bg-white border flex items-center justify-center shrink-0">
                  {getFileIcon(doc.mimeType)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate text-gray-800">{doc.fileName}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Badge variant="outline" className="text-[10px] h-5 px-1.5 font-normal">
                      {getDocTypeLabel(doc.documentType)}
                    </Badge>
                    <span className="text-[10px] text-gray-400">{formatFileSize(doc.fileSize)}</span>
                    <span className="text-[10px] text-gray-400">
                      {new Date(doc.createdAt).toLocaleDateString(language === "th" ? "th-TH" : "en-US")}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {canPreview(doc.mimeType) && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 w-8 p-0 text-gray-400 hover:text-blue-600"
                      onClick={() => setPreviewDoc(doc)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  )}
                  <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-gray-400 hover:text-green-600" asChild>
                    <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" download>
                      <Download className="h-4 w-4" />
                    </a>
                  </Button>
                  {!readOnly && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 w-8 p-0 text-gray-400 hover:text-red-500"
                      onClick={() => {
                        if (confirm(language === "th" ? "ต้องการลบเอกสารนี้?" : "Delete this document?")) {
                          deleteDoc.mutate({ id: doc.id });
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Preview Dialog */}
        <Dialog open={!!previewDoc} onOpenChange={() => setPreviewDoc(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {getFileIcon(previewDoc?.mimeType)}
                {previewDoc?.fileName}
              </DialogTitle>
            </DialogHeader>
            <div className="flex-1 overflow-auto">
              {previewDoc?.mimeType?.startsWith("image/") ? (
                <img
                  src={previewDoc.fileUrl}
                  alt={previewDoc.fileName}
                  className="max-w-full h-auto rounded-lg"
                />
              ) : previewDoc?.mimeType === "application/pdf" ? (
                <iframe
                  src={previewDoc.fileUrl}
                  className="w-full h-[70vh] rounded-lg border"
                  title={previewDoc.fileName}
                />
              ) : null}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" asChild>
                <a href={previewDoc?.fileUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  {language === "th" ? "เปิดในแท็บใหม่" : "Open in new tab"}
                </a>
              </Button>
              <Button variant="outline" asChild>
                <a href={previewDoc?.fileUrl} download>
                  <Download className="h-4 w-4 mr-2" />
                  {language === "th" ? "ดาวน์โหลด" : "Download"}
                </a>
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}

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
