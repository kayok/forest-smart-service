import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { useLocation, useParams } from "wouter";
import {
  ArrowLeft, FileText, Clock, MapPin, User, Loader2, CheckCircle2, XCircle,
  Download, File, Image, Shield, ExternalLink, Upload, X, AlertTriangle,
} from "lucide-react";
import { useState, useRef } from "react";
import { toast } from "sonner";

export default function ApplicationDetail() {
  const { t, language } = useI18n();
  const [, setLocation] = useLocation();
  const params = useParams<{ id: string }>();
  const appId = parseInt(params.id || "0");

  const { data: app, isLoading } = trpc.application.getById.useQuery({ id: appId }, { enabled: appId > 0 });
  const { data: workflow } = trpc.application.workflow.useQuery({ applicationId: appId }, { enabled: appId > 0 });
  const { data: docs, refetch: refetchDocs } = trpc.document.list.useQuery({ applicationId: appId }, { enabled: appId > 0 });

  const [verifying, setVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadDoc = trpc.document.upload.useMutation({
    onSuccess: () => {
      toast.success(language === "th" ? "อัปโหลดเอกสารสำเร็จ" : "Document uploaded successfully");
      refetchDocs();
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteDoc = trpc.document.delete.useMutation({
    onSuccess: () => {
      toast.success(language === "th" ? "ลบเอกสารสำเร็จ" : "Document deleted");
      refetchDocs();
    },
  });

  const verifyAll = trpc.verification.verifyAll.useMutation({
    onSuccess: (result) => {
      setVerificationResult(result);
      setVerifying(false);
      if (result.overallPassed) {
        toast.success(language === "th" ? "ผ่านการตรวจสอบคุณสมบัติ" : "Qualification verified");
      } else {
        toast.error(language === "th" ? "ไม่ผ่านการตรวจสอบคุณสมบัติ" : "Qualification check failed");
      }
    },
    onError: () => setVerifying(false),
  });

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || !app) return;
    for (const file of Array.from(files)) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error(language === "th" ? `ไฟล์ ${file.name} เกิน 10MB` : `File ${file.name} exceeds 10MB`);
        continue;
      }
      const base64 = await fileToBase64(file);
      uploadDoc.mutate({
        applicationId: app.id,
        documentType: "supplementary",
        fileName: file.name,
        fileBase64: base64,
        mimeType: file.type,
      });
    }
  };

  const handleVerify = () => {
    if (!app) return;
    setVerifying(true);
    verifyAll.mutate({
      applicationId: app.id,
      citizenId: (app.formData as any)?.citizenId || "1234567890123",
      fullName: app.applicantName || "",
      taxId: app.applicantType === "juristic" ? ((app.formData as any)?.citizenId || "1234567890123") : undefined,
      companyName: app.companyName || undefined,
    });
  };

  const formatFileSize = (bytes?: number | null) => {
    if (!bytes) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  if (isLoading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-green-600" /></div>;
  }

  if (!app) {
    return (
      <div className="text-center py-20">
        <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500">{t("common.noData")}</p>
        <Button variant="outline" onClick={() => setLocation("/applications")} className="mt-4">
          <ArrowLeft className="h-4 w-4 mr-2" /> {t("common.back")}
        </Button>
      </div>
    );
  }

  const existingVerification = app.qualificationResult as any;

  return (
    <div className="max-w-5xl mx-auto">
      <Button variant="ghost" onClick={() => setLocation("/applications")} className="mb-4 text-gray-600">
        <ArrowLeft className="h-4 w-4 mr-2" /> {t("common.back")}
      </Button>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{app.applicationNumber}</h1>
          <p className="text-sm text-gray-500 mt-1">{t(`service.${app.serviceType}`)}</p>
        </div>
        <StatusBadge status={app.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Applicant Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <User className="h-4 w-4 text-green-600" /> {t("form.applicantInfo")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-y-3 text-sm">
                <span className="text-gray-500">{t("form.fullName")}</span>
                <span className="font-medium">{app.applicantName || "-"}</span>
                <span className="text-gray-500">{t("form.applicantType")}</span>
                <span className="font-medium">{app.applicantType === "juristic" ? t("form.juristic") : t("form.individual")}</span>
                {app.companyName && (
                  <>
                    <span className="text-gray-500">{t("form.companyName")}</span>
                    <span className="font-medium">{app.companyName}</span>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Location Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <MapPin className="h-4 w-4 text-green-600" /> {t("form.locationInfo")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-y-3 text-sm">
                <span className="text-gray-500">{t("form.province")}</span>
                <span className="font-medium">{app.locationProvince || "-"}</span>
                <span className="text-gray-500">{t("form.district")}</span>
                <span className="font-medium">{app.locationDistrict || "-"}</span>
                <span className="text-gray-500">{t("form.forestArea")}</span>
                <span className="font-medium">{app.forestAreaName || "-"}</span>
                <span className="text-gray-500">{t("form.areaSize")}</span>
                <span className="font-medium">{app.areaSize ? `${app.areaSize} ${language === "th" ? "ไร่" : "Rai"}` : "-"}</span>
                <span className="text-gray-500">{t("form.purpose")}</span>
                <span className="font-medium">{app.purpose || "-"}</span>
                <span className="text-gray-500">{t("form.duration")}</span>
                <span className="font-medium">{app.permitDuration ? `${app.permitDuration} ${language === "th" ? "ปี" : "years"}` : "-"}</span>
              </div>
            </CardContent>
          </Card>

          {/* Documents */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="h-4 w-4 text-green-600" /> {t("form.attachments")}
                </CardTitle>
                <Button size="sm" variant="outline" className="border-green-300 text-green-700"
                  onClick={() => fileInputRef.current?.click()}>
                  <Upload className="h-3.5 w-3.5 mr-1" /> {t("common.upload")}
                </Button>
                <input ref={fileInputRef} type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" className="hidden"
                  onChange={e => handleFileUpload(e.target.files)} />
              </div>
            </CardHeader>
            <CardContent>
              {(!docs || docs.length === 0) ? (
                <div className="text-center py-8 text-gray-400">
                  <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">{language === "th" ? "ยังไม่มีเอกสารแนบ" : "No documents attached"}</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {docs.map((doc: any) => (
                    <div key={doc.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border">
                      {doc.mimeType?.startsWith("image/") ? <Image className="h-4 w-4 text-blue-500" /> : <File className="h-4 w-4 text-red-500" />}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{doc.fileName}</p>
                        <p className="text-xs text-gray-400">
                          {doc.documentType} · {formatFileSize(doc.fileSize)} · {new Date(doc.createdAt).toLocaleDateString(language === "th" ? "th-TH" : "en-US")}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0" asChild>
                          <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-3.5 w-3.5 text-gray-500" />
                          </a>
                        </Button>
                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-gray-400 hover:text-red-500"
                          onClick={() => deleteDoc.mutate({ id: doc.id })}>
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Qualification Verification */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Shield className="h-4 w-4 text-green-600" />
                  {language === "th" ? "ตรวจสอบคุณสมบัติผู้ยื่นคำขอ" : "Applicant Qualification Verification"}
                </CardTitle>
                {!existingVerification && !verificationResult && (
                  <Button size="sm" onClick={handleVerify} disabled={verifying}
                    className="bg-gradient-to-r from-green-600 to-emerald-700 text-white">
                    {verifying ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : <Shield className="h-3.5 w-3.5 mr-1" />}
                    {language === "th" ? "ตรวจสอบ" : "Verify"}
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {verifying ? (
                <div className="text-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-green-600 mx-auto mb-3" />
                  <p className="text-sm text-gray-500">{language === "th" ? "กำลังตรวจสอบข้อมูลจากหน่วยงานภายนอก..." : "Verifying with external agencies..."}</p>
                  <div className="flex justify-center gap-6 mt-4 text-xs text-gray-400">
                    <span>ThaID</span><span>DBD</span><span>{language === "th" ? "ศาลยุติธรรม" : "Court"}</span><span>{language === "th" ? "กรมบังคับคดี" : "Legal Exec."}</span>
                  </div>
                </div>
              ) : (existingVerification || verificationResult) ? (
                <VerificationResultView result={existingVerification || verificationResult} language={language} />
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <Shield className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">{language === "th" ? "ยังไม่ได้ตรวจสอบคุณสมบัติ" : "Not yet verified"}</p>
                  <p className="text-xs mt-1">{language === "th" ? "คลิก 'ตรวจสอบ' เพื่อตรวจสอบข้อมูลจาก ThaID, DBD, ศาลยุติธรรม, กรมบังคับคดี" : "Click 'Verify' to check ThaID, DBD, Court, Legal Execution"}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="h-4 w-4 text-green-600" /> {language === "th" ? "ไทม์ไลน์" : "Timeline"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  <div>
                    <p className="font-medium">{language === "th" ? "ยื่นคำขอ" : "Submitted"}</p>
                    <p className="text-xs text-gray-400">
                      {app.submittedAt ? new Date(app.submittedAt).toLocaleDateString(language === "th" ? "th-TH" : "en-US") : "-"}
                    </p>
                  </div>
                </div>
                {workflow?.map((w: any, i: number) => (
                  <div key={i} className="flex items-start gap-3 text-sm">
                    <div className="w-2 h-2 rounded-full bg-blue-400 mt-1.5" />
                    <div>
                      <p className="font-medium">{t(`status.${w.toStatus}`)}</p>
                      {w.comments && <p className="text-xs text-gray-500 mt-0.5">{w.comments}</p>}
                      <p className="text-xs text-gray-400">
                        {new Date(w.createdAt).toLocaleDateString(language === "th" ? "th-TH" : "en-US")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {app.slaDeadline && (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-amber-500" />
                  <span className="text-gray-500">SLA:</span>
                  <span className="font-medium">
                    {new Date(app.slaDeadline).toLocaleDateString(language === "th" ? "th-TH" : "en-US")}
                  </span>
                </div>
              </CardContent>
            </Card>
          )}

          {app.status === "payment_pending" && (
            <Button className="w-full bg-gradient-to-r from-green-600 to-emerald-700 text-white"
              onClick={() => setLocation(`/payments?app=${app.id}`)}>
              {t("payment.title")}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function VerificationResultView({ result, language }: { result: any; language: string }) {
  const checks = [
    { key: "thaID", label: "ThaID", icon: <User className="h-4 w-4" />, data: result.thaID },
    { key: "dbd", label: language === "th" ? "กรมพัฒนาธุรกิจการค้า (DBD)" : "Dept. of Business Development", icon: <FileText className="h-4 w-4" />, data: result.dbd },
    { key: "court", label: language === "th" ? "ศาลยุติธรรม" : "Court of Justice", icon: <Shield className="h-4 w-4" />, data: result.court },
    { key: "legalExecution", label: language === "th" ? "กรมบังคับคดี" : "Legal Execution Dept.", icon: <Shield className="h-4 w-4" />, data: result.legalExecution },
  ];

  return (
    <div className="space-y-4">
      {/* Overall Status */}
      <div className={`flex items-center gap-3 p-4 rounded-xl ${result.overallPassed ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"}`}>
        {result.overallPassed
          ? <CheckCircle2 className="h-6 w-6 text-green-600" />
          : <XCircle className="h-6 w-6 text-red-600" />
        }
        <div>
          <p className={`font-semibold ${result.overallPassed ? "text-green-800" : "text-red-800"}`}>
            {result.overallPassed
              ? (language === "th" ? "ผ่านการตรวจสอบคุณสมบัติ" : "Qualification Verified")
              : (language === "th" ? "ไม่ผ่านการตรวจสอบคุณสมบัติ" : "Qualification Check Failed")
            }
          </p>
          {result.verifiedAt && (
            <p className="text-xs text-gray-500 mt-0.5">
              {language === "th" ? "ตรวจสอบเมื่อ" : "Verified at"}: {new Date(result.verifiedAt).toLocaleString(language === "th" ? "th-TH" : "en-US")}
            </p>
          )}
        </div>
      </div>

      {/* Individual Checks */}
      <div className="space-y-2">
        {checks.map(check => {
          if (!check.data) return null;
          const passed = check.data.verified;
          return (
            <div key={check.key} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${passed ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"}`}>
                {check.icon}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">{check.label}</p>
                <p className="text-xs text-gray-500">{check.data.message}</p>
              </div>
              {passed
                ? <CheckCircle2 className="h-5 w-5 text-green-500" />
                : <XCircle className="h-5 w-5 text-red-500" />
              }
            </div>
          );
        })}
      </div>
    </div>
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
