import { useState, useRef } from "react";
import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, FileText, Trash2, Loader2, File, Image, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { compressImage, isCompressibleImage, formatFileSize as formatCompressedSize } from "@/lib/imageCompression";

interface DocumentUploaderProps {
  applicationId: number;
  readOnly?: boolean;
}

const DOC_TYPES = [
  { value: "id_card", labelKey: "doc.idCard" },
  { value: "house_registration", labelKey: "doc.houseReg" },
  { value: "area_map", labelKey: "doc.map" },
  { value: "certificate", labelKey: "doc.certificate" },
  { value: "company_registration", labelKey: "doc.companyReg" },
  { value: "power_of_attorney", labelKey: "doc.powerOfAttorney" },
  { value: "environmental_report", labelKey: "doc.environmentalReport" },
  { value: "project_plan", labelKey: "doc.projectPlan" },
  { value: "other", labelKey: "doc.other" },
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/jpg"];

export default function DocumentUploader({ applicationId, readOnly = false }: DocumentUploaderProps) {
  const { t, language } = useI18n();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedType, setSelectedType] = useState<string>("");
  const [uploading, setUploading] = useState(false);

  const { data: documents, refetch } = trpc.document.list.useQuery({ applicationId });
  const uploadMutation = trpc.document.upload.useMutation({
    onSuccess: () => {
      refetch();
      setUploading(false);
      toast.success(language === "th" ? "อัปโหลดเอกสารสำเร็จ" : "Document uploaded successfully");
    },
    onError: (err) => {
      setUploading(false);
      toast.error(err.message || (language === "th" ? "อัปโหลดล้มเหลว" : "Upload failed"));
    },
  });

  const deleteMutation = trpc.document.delete.useMutation({
    onSuccess: () => {
      refetch();
      toast.success(language === "th" ? "ลบเอกสารสำเร็จ" : "Document deleted");
    },
  });

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error(language === "th" ? "รองรับเฉพาะไฟล์ PDF, JPG, PNG" : "Only PDF, JPG, PNG files are supported");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.error(language === "th" ? "ขนาดไฟล์เกิน 10MB" : "File size exceeds 10MB");
      return;
    }

    if (!selectedType) {
      toast.error(language === "th" ? "กรุณาเลือกประเภทเอกสาร" : "Please select document type");
      return;
    }

    setUploading(true);

    // Auto-compress images before upload
    let fileToUpload = file;
    if (isCompressibleImage(file)) {
      const compResult = await compressImage(file);
      if (compResult.compressed) {
        fileToUpload = compResult.file;
        toast.info(
          language === "th" ? "บีบอัดรูปภาพแล้ว" : "Image compressed",
          { description: `${formatCompressedSize(compResult.originalSize)} → ${formatCompressedSize(compResult.compressedSize)}` }
        );
      }
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(",")[1];
      uploadMutation.mutate({
        applicationId,
        documentType: selectedType,
        fileName: fileToUpload.name,
        fileBase64: base64,
        mimeType: fileToUpload.type,
      });
    };
    reader.readAsDataURL(fileToUpload);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const getFileIcon = (mimeType?: string | null) => {
    if (mimeType?.startsWith("image/")) return <Image className="h-4 w-4 text-blue-500" />;
    return <FileText className="h-4 w-4 text-red-500" />;
  };

  const formatFileSize = (bytes?: number | null) => {
    if (!bytes) return "-";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Upload className="h-5 w-5 text-green-600" />
          {t("doc.upload")}
        </CardTitle>
        <p className="text-xs text-gray-500">{t("doc.uploadDesc")}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Upload Form */}
        {!readOnly && (
          <div className="p-4 border-2 border-dashed border-green-200 rounded-xl bg-green-50/30 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger className="flex-1 bg-white">
                  <SelectValue placeholder={language === "th" ? "เลือกประเภทเอกสาร" : "Select document type"} />
                </SelectTrigger>
                <SelectContent>
                  {DOC_TYPES.map((dt) => (
                    <SelectItem key={dt.value} value={dt.value}>{t(dt.labelKey)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                className="border-green-300 text-green-700 hover:bg-green-50"
                disabled={uploading || !selectedType}
                onClick={() => fileInputRef.current?.click()}
              >
                {uploading ? (
                  <><Loader2 className="h-4 w-4 animate-spin mr-2" /> {language === "th" ? "กำลังอัปโหลด..." : "Uploading..."}</>
                ) : (
                  <><Upload className="h-4 w-4 mr-2" /> {language === "th" ? "เลือกไฟล์" : "Choose File"}</>
                )}
              </Button>
            </div>
            <input ref={fileInputRef} type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={handleFileSelect} />
            <div className="flex items-center gap-4 text-xs text-gray-400">
              <span className="flex items-center gap-1"><AlertCircle className="h-3 w-3" /> {t("doc.maxSize")}</span>
              <span>{t("doc.allowedTypes")}</span>
            </div>
          </div>
        )}

        {/* Document List */}
        {documents && documents.length > 0 ? (
          <div className="space-y-2">
            {documents.map((doc: any) => {
              const docTypeLabel = DOC_TYPES.find(d => d.value === doc.documentType);
              return (
                <div key={doc.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100 hover:bg-gray-100 transition-colors">
                  {getFileIcon(doc.mimeType)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-900 truncate">{doc.fileName}</span>
                      <CheckCircle2 className="h-3.5 w-3.5 text-green-500 shrink-0" />
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <span>{docTypeLabel ? t(docTypeLabel.labelKey) : doc.documentType}</span>
                      <span>·</span>
                      <span>{formatFileSize(doc.fileSize)}</span>
                      <span>·</span>
                      <span>{new Date(doc.createdAt).toLocaleDateString(language === "th" ? "th-TH" : "en-US")}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {doc.fileUrl && (
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0" asChild>
                        <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer">
                          <File className="h-3.5 w-3.5 text-blue-500" />
                        </a>
                      </Button>
                    )}
                    {!readOnly && (
                      <Button
                        size="sm" variant="ghost" className="h-8 w-8 p-0 text-red-400 hover:text-red-600"
                        onClick={() => {
                          if (confirm(t("doc.deleteConfirm"))) {
                            deleteMutation.mutate({ id: doc.id });
                          }
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-400">
            <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">{t("doc.noDocuments")}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
