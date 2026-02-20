import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useLocation, useParams } from "wouter";
import {
  ArrowLeft, FileText, Clock, MapPin, User, Loader2, CheckCircle2, XCircle,
  Shield, Eye, ClipboardCheck, ChevronDown, ChevronUp, Upload,
} from "lucide-react";
import { useState } from "react";
import { ActivityTimeline } from "@/components/ActivityTimeline";
import { DocumentManager } from "@/components/DocumentManager";
import { VerificationChecklist } from "@/components/VerificationChecklist";
import { useAuth } from "@/_core/hooks/useAuth";
import { isOfficerRole } from "@shared/roles";
import { toast } from "sonner";

export default function ApplicationDetail() {
  const { t, language } = useI18n();
  const [location, setLocation] = useLocation();
  const params = useParams<{ id: string }>();
  const appId = parseInt(params.id || "0");
  const isOfficerView = location.startsWith("/officer/");
  const backPath = isOfficerView ? "/officer" : "/applications";
  const { user } = useAuth();
  const isOfficer = user?.role ? isOfficerRole(user.role) : false;

  const [docManagerExpanded, setDocManagerExpanded] = useState(false);

  const { data: app, isLoading } = trpc.application.getById.useQuery({ id: appId }, { enabled: appId > 0 });
  const { data: workflow } = trpc.application.workflow.useQuery({ applicationId: appId }, { enabled: appId > 0 });
  const [verifying, setVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any>(null);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);

  const verifyAll = trpc.verification.verifyAll.useMutation({
    onSuccess: (result) => {
      setVerificationResult(result);
      setVerifying(false);
      setShowPreviewDialog(false);
      if (result.overallPassed) {
        toast.success(language === "th" ? "ผ่านการตรวจสอบคุณสมบัติ" : "Qualification verified");
      } else {
        toast.error(language === "th" ? "ไม่ผ่านการตรวจสอบคุณสมบัติ" : "Qualification check failed");
      }
    },
    onError: () => setVerifying(false),
  });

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

  if (isLoading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-green-600" /></div>;
  }

  if (!app) {
    return (
      <div className="text-center py-20">
        <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500">{t("common.noData")}</p>
        <Button variant="outline" onClick={() => setLocation(backPath)} className="mt-4">
          <ArrowLeft className="h-4 w-4 mr-2" /> {t("common.back")}
        </Button>
      </div>
    );
  }

  const existingVerification = app.qualificationResult as any;
  const formData = app.formData as any;

  return (
    <div className="max-w-5xl mx-auto">
      <Button variant="ghost" onClick={() => setLocation(backPath)} className="mb-4 text-gray-600">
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
        <div className="lg:col-span-2 space-y-6 min-w-0">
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

          {/* Documents - Enhanced Document Manager (collapsed by default for officers) */}
          {isOfficerView && isOfficer ? (
            <Card>
              <CardHeader className="cursor-pointer" onClick={() => setDocManagerExpanded(!docManagerExpanded)}>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Upload className="h-4 w-4 text-blue-600" />
                    {language === "th" ? "จัดการเอกสาร (อัปโหลด/ลบ)" : "Document Manager (Upload/Delete)"}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500">
                      {language === "th" ? (docManagerExpanded ? "ซ่อน" : "แสดง") : (docManagerExpanded ? "Hide" : "Show")}
                    </span>
                    {docManagerExpanded ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
                  </div>
                </div>
              </CardHeader>
              {docManagerExpanded && (
                <CardContent>
                  <DocumentManager applicationId={app.id} />
                </CardContent>
              )}
            </Card>
          ) : (
            <DocumentManager applicationId={app.id} />
          )}

          {/* Verification Checklist - Officer Only */}
          {isOfficerView && isOfficer && app && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <ClipboardCheck className="h-4 w-4 text-green-600" />
                  {language === "th" ? "รายการตรวจสอบเอกสาร" : "Document Verification Checklist"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <VerificationChecklist
                  applicationId={app.id}
                  serviceType={app.serviceType}
                  applicantType={app.applicantType || "individual"}
                  areaSize={app.areaSize ? Number(app.areaSize) : undefined}
                  applicationStatus={app.status}
                />
              </CardContent>
            </Card>
          )}

          {/* Qualification Verification */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Shield className="h-4 w-4 text-green-600" />
                  {language === "th" ? "ตรวจสอบคุณสมบัติผู้ยื่นคำขอ" : "Applicant Qualification Verification"}
                </CardTitle>
                {!existingVerification && !verificationResult && (
                  <Button size="sm" onClick={() => setShowPreviewDialog(true)}
                    className="bg-gradient-to-r from-green-600 to-emerald-700 text-white">
                    <Eye className="h-3.5 w-3.5 mr-1" />
                    {language === "th" ? "ดูข้อมูลและตรวจสอบ" : "Review & Verify"}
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
                  <p className="text-xs mt-1">{language === "th" ? "คลิก 'ดูข้อมูลและตรวจสอบ' เพื่อดูรายละเอียดก่อนตรวจสอบ" : "Click 'Review & Verify' to preview details before verification"}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar - stacked vertically, no overlap on mobile */}
        <div className="space-y-6 min-w-0">
          {/* SLA - shown first on mobile for quick visibility */}
          {app.slaDeadline && (
            <Card className="shrink-0">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-amber-500 shrink-0" />
                  <span className="text-muted-foreground shrink-0">SLA:</span>
                  <span className="font-medium truncate">
                    {new Date(app.slaDeadline).toLocaleDateString(language === "th" ? "th-TH" : "en-US")}
                  </span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Activity Timeline */}
          <ActivityTimeline applicationId={app.id} />

          {app.status === "payment_pending" && (
            <Button className="w-full bg-gradient-to-r from-green-600 to-emerald-700 text-white"
              onClick={() => setLocation(`/payments?app=${app.id}`)}>
              {t("payment.title")}
            </Button>
          )}
        </div>
      </div>

      {/* Verification Preview Dialog */}
      <Dialog open={showPreviewDialog} onOpenChange={setShowPreviewDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-green-600" />
              {language === "th" ? "ตรวจสอบข้อมูลก่อนยืนยัน" : "Review Details Before Verification"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Application Info Summary */}
            <div className="rounded-lg border bg-gray-50 p-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <FileText className="h-4 w-4 text-green-600" />
                {language === "th" ? "ข้อมูลคำขอ" : "Application Info"}
              </h3>
              <div className="grid grid-cols-2 gap-y-2 text-sm">
                <span className="text-gray-500">{language === "th" ? "เลขที่คำขอ" : "Application No."}</span>
                <span className="font-medium">{app.applicationNumber}</span>
                <span className="text-gray-500">{language === "th" ? "ประเภทบริการ" : "Service Type"}</span>
                <span className="font-medium">{t(`service.${app.serviceType}`)}</span>
                <span className="text-gray-500">{language === "th" ? "สถานะ" : "Status"}</span>
                <span><StatusBadge status={app.status} /></span>
              </div>
            </div>

            {/* Applicant Info */}
            <div className="rounded-lg border bg-blue-50/50 p-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <User className="h-4 w-4 text-blue-600" />
                {language === "th" ? "ข้อมูลผู้ยื่นคำขอ" : "Applicant Info"}
              </h3>
              <div className="grid grid-cols-2 gap-y-2 text-sm">
                <span className="text-gray-500">{language === "th" ? "ชื่อ-นามสกุล" : "Full Name"}</span>
                <span className="font-medium">{app.applicantName || "-"}</span>
                <span className="text-gray-500">{language === "th" ? "ประเภทผู้ยื่น" : "Applicant Type"}</span>
                <span className="font-medium">{app.applicantType === "juristic" ? (language === "th" ? "นิติบุคคล" : "Juristic Person") : (language === "th" ? "บุคคลธรรมดา" : "Individual")}</span>
                {formData?.citizenId && (
                  <>
                    <span className="text-gray-500">{language === "th" ? "เลขบัตรประชาชน" : "Citizen ID"}</span>
                    <span className="font-medium font-mono">{formData.citizenId}</span>
                  </>
                )}
                {app.companyName && (
                  <>
                    <span className="text-gray-500">{language === "th" ? "ชื่อบริษัท" : "Company"}</span>
                    <span className="font-medium">{app.companyName}</span>
                  </>
                )}
              </div>
            </div>

            {/* Location Info */}
            <div className="rounded-lg border bg-green-50/50 p-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-green-600" />
                {language === "th" ? "ข้อมูลพื้นที่" : "Location Info"}
              </h3>
              <div className="grid grid-cols-2 gap-y-2 text-sm">
                <span className="text-gray-500">{language === "th" ? "จังหวัด" : "Province"}</span>
                <span className="font-medium">{app.locationProvince || "-"}</span>
                <span className="text-gray-500">{language === "th" ? "อำเภอ" : "District"}</span>
                <span className="font-medium">{app.locationDistrict || "-"}</span>
                <span className="text-gray-500">{language === "th" ? "พื้นที่ป่า" : "Forest Area"}</span>
                <span className="font-medium">{app.forestAreaName || "-"}</span>
                <span className="text-gray-500">{language === "th" ? "ขนาดพื้นที่" : "Area Size"}</span>
                <span className="font-medium">{app.areaSize ? `${app.areaSize} ${language === "th" ? "ไร่" : "Rai"}` : "-"}</span>
              </div>
            </div>

            {/* Verification Targets */}
            <div className="rounded-lg border bg-amber-50/50 p-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <Shield className="h-4 w-4 text-amber-600" />
                {language === "th" ? "รายการที่จะตรวจสอบ" : "Verification Checks"}
              </h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 rounded-full bg-blue-500" />
                  <span className="font-medium">ThaID</span>
                  <span className="text-gray-500">— {language === "th" ? "ยืนยันตัวตนผ่านระบบ ThaID" : "Identity verification via ThaID"}</span>
                </div>
                {app.applicantType === "juristic" && (
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 rounded-full bg-purple-500" />
                    <span className="font-medium">DBD</span>
                    <span className="text-gray-500">— {language === "th" ? "ตรวจสอบข้อมูลนิติบุคคล" : "Business registration check"}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 rounded-full bg-red-500" />
                  <span className="font-medium">{language === "th" ? "ศาลยุติธรรม" : "Court of Justice"}</span>
                  <span className="text-gray-500">— {language === "th" ? "ตรวจสอบประวัติคดี" : "Criminal record check"}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 rounded-full bg-orange-500" />
                  <span className="font-medium">{language === "th" ? "กรมบังคับคดี" : "Legal Execution Dept."}</span>
                  <span className="text-gray-500">— {language === "th" ? "ตรวจสอบข้อมูลบังคับคดี" : "Legal execution check"}</span>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setShowPreviewDialog(false)}>
              {language === "th" ? "ยกเลิก" : "Cancel"}
            </Button>
            <Button
              onClick={handleVerify}
              disabled={verifying}
              className="bg-gradient-to-r from-green-600 to-emerald-700 text-white"
            >
              {verifying ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Shield className="h-4 w-4 mr-2" />}
              {verifying
                ? (language === "th" ? "กำลังตรวจสอบ..." : "Verifying...")
                : (language === "th" ? "ยืนยันตรวจสอบคุณสมบัติ" : "Confirm Verification")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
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
