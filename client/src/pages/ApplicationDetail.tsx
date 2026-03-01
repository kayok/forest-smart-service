import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useLocation, useParams } from "wouter";
import {
  ArrowLeft, FileText, Clock, MapPin, User, Loader2, CheckCircle2, XCircle,
  Shield, Eye, ClipboardCheck, ChevronDown, ChevronUp, Upload, Zap, Scale,
  Printer, PenLine, ArrowRightLeft, History, UserCheck, Search,
} from "lucide-react";
import { useState } from "react";
import { WorkflowProgress } from "@/components/WorkflowProgress";
import { DocumentManager } from "@/components/DocumentManager";
import { VerificationChecklist } from "@/components/VerificationChecklist";
import { QualificationChecklist } from "@/components/QualificationChecklist";
import { AreaLegalChecklist } from "@/components/AreaLegalChecklist";
import { useAuth } from "@/_core/hooks/useAuth";
import { isOfficerRole, isAdminRole, getRoleLabel } from "@shared/roles";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DigitalSignaturePad, SignatureVerificationBadge } from "@/components/DigitalSignaturePad";
import VerificationGatesPanel from "@/components/VerificationGatesPanel";
import FieldInspectionPanel from "@/components/FieldInspectionPanel";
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
  const [showSignDialog, setShowSignDialog] = useState(false);
  const [showReassignDialog, setShowReassignDialog] = useState(false);
  const [showAssignmentHistory, setShowAssignmentHistory] = useState(false);
  const canSign = user?.role ? (isOfficerRole(user.role) || isAdminRole(user.role)) : false;
  const canReassign = user?.role ? (isAdminRole(user.role) || ["RFD-HQ-DIRECTOR", "RFD-REG-DIRECTOR", "RFD-SYS-ADMIN", "admin"].includes(user.role)) : false;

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
        toast.success(language === "th" ? "ผ่านการตรวจสอบคุณสมบัติอัตโนมัติ" : "Auto qualification verified");
      } else {
        toast.error(language === "th" ? "ไม่ผ่านการตรวจสอบคุณสมบัติอัตโนมัติ" : "Auto qualification check failed");
      }
    },
    onError: () => setVerifying(false),
  });

  // Document signature
  const { data: docSignature, refetch: refetchSignature } = trpc.documentSignature.get.useQuery(
    { applicationId: appId, documentType: "verification_report" },
    { enabled: appId > 0 }
  );
  const signDocMutation = trpc.documentSignature.sign.useMutation({
    onSuccess: (result) => {
      toast.success(language === "th" ? "ลงนามดิจิทัลในรายงานสำเร็จ" : "Document signed successfully");
      refetchSignature();
    },
    onError: (err) => {
      toast.error(err.message);
    },
  });

  // PDF generation
  const [pdfGenerating, setPdfGenerating] = useState(false);
  const generatePdfMutation = trpc.documentSignature.generatePdf.useMutation({
    onSuccess: (result) => {
      setPdfGenerating(false);
      // Trigger download
      const a = document.createElement("a");
      a.href = result.url;
      a.download = result.fileName;
      a.target = "_blank";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success(language === "th" ? "สร้าง PDF สำเร็จ" : "PDF generated successfully");
    },
    onError: (err) => {
      setPdfGenerating(false);
      toast.error(err.message);
    },
  });

  const handleGeneratePdf = () => {
    setPdfGenerating(true);
    generatePdfMutation.mutate({ applicationId: appId });
  };

  const handleSignDocument = async (data: { permitId: number; signerName: string; signatureImage?: string; useDigitalKey?: boolean; signingKeyId?: number; passphrase?: string }) => {
    await signDocMutation.mutateAsync({
      applicationId: appId,
      documentType: "verification_report",
      signerName: data.signerName,
      signatureImageDataUrl: data.signatureImage,
      baseUrl: window.location.origin,
      useDigitalKey: data.useDigitalKey || false,
      signingKeyId: data.signingKeyId,
      passphrase: data.passphrase,
    });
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

      <div className="flex items-start justify-between mb-6 gap-3">
        <div className="shrink-0">
          <h1 className="text-2xl font-bold text-gray-900">{app.applicationNumber}</h1>
          <p className="text-sm text-gray-500 mt-1">{t(`service.${app.serviceType}`)}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap justify-end">
          {isOfficerView && isOfficer && (
            <>
              {!docSignature && canSign && (
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs gap-1.5 border-green-300 text-green-700 hover:bg-green-50"
                  onClick={() => setShowSignDialog(true)}
                >
                  <PenLine className="h-3.5 w-3.5" />
                  {language === "th" ? "ลงนามรายงาน" : "Sign Report"}
                </Button>
              )}
              {docSignature && (
                <div className="flex items-center gap-1.5 px-2 py-1 bg-green-50 rounded-md border border-green-200">
                  <Shield className="h-3.5 w-3.5 text-green-600" />
                  <span className="text-xs font-medium text-green-700">
                    {language === "th" ? "ลงนามแล้ว" : "Signed"}
                  </span>
                </div>
              )}
              <Button
                variant="outline"
                size="sm"
                className="text-xs gap-1.5"
                onClick={() => window.open(`/print/application/${app.id}`, "_blank")}
              >
                <Printer className="h-3.5 w-3.5" />
                {language === "th" ? "พิมพ์รายงาน" : "Print Report"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-xs gap-1.5 border-blue-300 text-blue-700 hover:bg-blue-50"
                onClick={handleGeneratePdf}
                disabled={pdfGenerating}
              >
                {pdfGenerating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileText className="h-3.5 w-3.5" />}
                {pdfGenerating
                  ? (language === "th" ? "กำลังสร้าง..." : "Generating...")
                  : (language === "th" ? "ดาวน์โหลด PDF" : "Download PDF")}
              </Button>
              {canReassign && !["permit_issued", "rejected", "cancelled", "expired", "draft"].includes(app.status) && (
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs gap-1.5 border-orange-300 text-orange-700 hover:bg-orange-50"
                  onClick={() => setShowReassignDialog(true)}
                >
                  <ArrowRightLeft className="h-3.5 w-3.5" />
                  {language === "th" ? "โอนงาน" : "Reassign"}
                </Button>
              )}
            </>
          )}
          <StatusBadge status={app.status} />
        </div>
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

          {/* ═══ Qualification Checklist - MOVED TO TOP (Officer Only) ═══ */}
          {isOfficerView && isOfficer && app && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Shield className="h-4 w-4 text-blue-600" />
                    {language === "th" ? "ตรวจสอบคุณสมบัติผู้ยื่นคำขอ" : "Applicant Qualification Verification"}
                  </CardTitle>
                  {/* Auto-verify button (calls external API) - hidden when finalized */}
                  {!existingVerification && !verificationResult && !["permit_issued", "rejected", "cancelled", "expired"].includes(app.status) && (
                    <Button
                      size="sm"
                      onClick={() => setShowPreviewDialog(true)}
                      className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white"
                    >
                      <Zap className="h-3.5 w-3.5 mr-1" />
                      {language === "th" ? "ตรวจอัตโนมัติ" : "Auto Verify"}
                    </Button>
                  )}
                  {verifying && (
                    <div className="flex items-center gap-2 text-xs text-blue-600">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      {language === "th" ? "กำลังตรวจสอบ..." : "Verifying..."}
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <QualificationChecklist
                  applicationId={app.id}
                  applicantType={app.applicantType || "individual"}
                  applicantName={app.applicantName || undefined}
                  companyName={app.companyName || undefined}
                  citizenId={formData?.citizenId}
                  applicationStatus={app.status}
                  qualificationResult={existingVerification || verificationResult}
                />
              </CardContent>
            </Card>
          )}

          {/* Qualification Verification - Non-officer view (read-only result) */}
          {!(isOfficerView && isOfficer) && (existingVerification || verificationResult) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Shield className="h-4 w-4 text-green-600" />
                  {language === "th" ? "ผลตรวจสอบคุณสมบัติ" : "Qualification Verification Result"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <VerificationResultView result={existingVerification || verificationResult} language={language} />
              </CardContent>
            </Card>
          )}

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

          {/* ═══ Area Legal Compliance Checklist (after Location Info) ═══ */}
          {isOfficerView && isOfficer && app && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Scale className="h-4 w-4 text-amber-600" />
                  {language === "th" ? "ตรวจสอบตามกฎหมาย" : "Legal Compliance Checks"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <AreaLegalChecklist
                  applicationId={app.id}
                  serviceType={app.serviceType}
                  applicationStatus={app.status}
                />
              </CardContent>
            </Card>
          )}

          {/* Verification Checklist - Officer Only (Document Verification) */}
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
                  excludeCategories={["legal_checks", "qualification_check"]}
                />
              </CardContent>
            </Card>
          )}

          {/* Documents - Enhanced Document Manager (moved to bottom) */}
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
        </div>

        {/* Sidebar - stacked vertically, no overlap on mobile */}
        <div className="space-y-6 min-w-0">
          {/* SLA is now integrated into WorkflowProgress below */}

          {/* Workflow Progress */}
          <WorkflowProgress applicationId={app.id} serviceType={app.serviceType} currentStatus={app.status} slaDeadline={app.slaDeadline} submittedAt={app.submittedAt} completedAt={app.completedAt} />

          {app.status === "payment_pending" && (
            <Button className="w-full bg-gradient-to-r from-green-600 to-emerald-700 text-white"
              onClick={() => setLocation(`/payments?app=${app.id}`)}>
              {t("payment.title")}
            </Button>
          )}

          {/* Verification Gates Panel - shows for officers when app is under review */}
          {isOfficerView && isOfficer && app.status !== "draft" && app.status !== "submitted" && (
            <VerificationGatesPanel
              applicationId={app.id}
              applicantType={app.applicantType || undefined}
              serviceType={app.serviceType}
              citizenId={(app.formData as any)?.citizenId}
              fullName={app.applicantName || undefined}
              isOfficer={isOfficer}
              isAdmin={user?.role ? isAdminRole(user.role) : false}
            />
          )}

          {/* Field Inspection Panel */}
          {isOfficerView && isOfficer && app.status !== "draft" && app.status !== "submitted" && (
            <FieldInspectionPanel
              applicationId={app.id}
              isOfficer={isOfficer}
              isAdmin={user?.role ? isAdminRole(user.role) : false}
            />
          )}

          {/* Current Assignment Info */}
          {isOfficerView && isOfficer && app.currentOfficerId && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-blue-600" />
                  {language === "th" ? "เจ้าหน้าที่รับผิดชอบ" : "Assigned Officer"}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <AssignmentInfoCard applicationId={app.id} language={language} />
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full mt-2 text-xs text-gray-500 hover:text-gray-700"
                  onClick={() => setShowAssignmentHistory(true)}
                >
                  <History className="h-3.5 w-3.5 mr-1" />
                  {language === "th" ? "ดูประวัติการมอบหมาย" : "View Assignment History"}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Digital Signature Dialog */}
      {app && (
        <DigitalSignaturePad
          open={showSignDialog}
          onOpenChange={setShowSignDialog}
          permitId={app.id}
          permitNumber={app.applicationNumber}
          language={language}
          onSign={handleSignDocument}
          isLoading={signDocMutation.isPending}
        />
      )}

      {/* Reassign Dialog */}
      {app && canReassign && (
        <ReassignDialog
          open={showReassignDialog}
          onOpenChange={setShowReassignDialog}
          applicationId={app.id}
          applicationNumber={app.applicationNumber}
          locationProvince={app.locationProvince || undefined}
          language={language}
        />
      )}

      {/* Assignment History Dialog */}
      {app && (
        <AssignmentHistoryDialog
          open={showAssignmentHistory}
          onOpenChange={setShowAssignmentHistory}
          applicationId={app.id}
          language={language}
        />
      )}

      {/* Auto Verification Preview Dialog */}
      <Dialog open={showPreviewDialog} onOpenChange={setShowPreviewDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-blue-600" />
              {language === "th" ? "ตรวจสอบคุณสมบัติอัตโนมัติ" : "Auto Qualification Verification"}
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

            {/* Verification Targets */}
            <div className="rounded-lg border bg-amber-50/50 p-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <Shield className="h-4 w-4 text-amber-600" />
                {language === "th" ? "รายการที่จะตรวจสอบอัตโนมัติ" : "Auto Verification Checks"}
              </h3>
              <p className="text-xs text-gray-500 mb-3">
                {language === "th"
                  ? "ระบบจะเชื่อมต่อกับหน่วยงานภายนอกเพื่อตรวจสอบคุณสมบัติโดยอัตโนมัติ ผลที่ได้จะแสดงในรายการตรวจสอบด้านบน"
                  : "The system will connect to external agencies to auto-verify qualifications. Results will be shown in the checklist above."}
              </p>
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
              className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white"
            >
              {verifying ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Zap className="h-4 w-4 mr-2" />}
              {verifying
                ? (language === "th" ? "กำลังตรวจสอบ..." : "Verifying...")
                : (language === "th" ? "ยืนยันตรวจสอบอัตโนมัติ" : "Confirm Auto Verification")}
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

// ─── Assignment Info Card (sidebar) ───
function AssignmentInfoCard({ applicationId, language }: { applicationId: number; language: string }) {
  const { data: history, isLoading } = trpc.workflow.assignmentHistory.useQuery({ applicationId });

  if (isLoading) return <div className="text-xs text-gray-400 py-2"><Loader2 className="h-3 w-3 animate-spin inline mr-1" />{language === "th" ? "กำลังโหลด..." : "Loading..."}</div>;

  const active = history?.find((h: any) => h.status === "active");
  if (!active) return <p className="text-xs text-gray-400">{language === "th" ? "ยังไม่มีการมอบหมาย" : "Not yet assigned"}</p>;

  return (
    <div className="space-y-1.5 text-xs">
      <div className="flex items-center gap-2">
        <User className="h-3.5 w-3.5 text-gray-400 shrink-0" />
        <span className="font-medium text-gray-800 truncate">{active.assignedUserName || `Officer #${active.assignedUserId}`}</span>
      </div>
      {active.assignedRole && (
        <div className="flex items-center gap-2">
          <Shield className="h-3.5 w-3.5 text-gray-400 shrink-0" />
          <span className="text-gray-600 truncate">{getRoleLabel(active.assignedRole, language === "th" ? "th" : "en")}</span>
        </div>
      )}
      {(active.assignedDivision || active.assignedRegionalOffice) && (
        <div className="flex items-center gap-2">
          <MapPin className="h-3.5 w-3.5 text-gray-400 shrink-0" />
          <span className="text-gray-600 truncate">{active.assignedDivision || active.assignedRegionalOffice}</span>
        </div>
      )}
      <div className="flex items-center gap-2">
        <Clock className="h-3.5 w-3.5 text-gray-400 shrink-0" />
        <span className="text-gray-500">{new Date(active.assignedAt).toLocaleDateString(language === "th" ? "th-TH" : "en-US", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
      </div>
      {active.assignedBy === "manual" && (
        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] bg-orange-50 text-orange-600 border border-orange-200">
          {language === "th" ? "มอบหมายด้วยตนเอง" : "Manual"}
        </span>
      )}
      {active.assignedBy === "system" && (
        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] bg-blue-50 text-blue-600 border border-blue-200">
          {language === "th" ? "มอบหมายอัตโนมัติ" : "Auto-assigned"}
        </span>
      )}
    </div>
  );
}

// ─── Reassign Dialog ───
function ReassignDialog({
  open, onOpenChange, applicationId, applicationNumber, locationProvince, language,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  applicationId: number;
  applicationNumber: string;
  locationProvince?: string;
  language: string;
}) {
  const [selectedOfficerId, setSelectedOfficerId] = useState<string>("");
  const [reason, setReason] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const utils = trpc.useUtils();

  const { data: officers, isLoading: loadingOfficers } = trpc.workflow.getOfficers.useQuery(
    { province: locationProvince },
    { enabled: open }
  );

  const reassignMut = trpc.workflow.reassign.useMutation({
    onSuccess: (result) => {
      toast.success(
        language === "th"
          ? `โอนงานให้ ${result.newOfficerName || "เจ้าหน้าที่"} สำเร็จ`
          : `Reassigned to ${result.newOfficerName || "officer"} successfully`
      );
      utils.workflow.assignmentHistory.invalidate({ applicationId });
      utils.application.getById.invalidate({ id: applicationId });
      onOpenChange(false);
      setSelectedOfficerId("");
      setReason("");
    },
    onError: (err) => {
      toast.error(err.message);
    },
  });

  const filteredOfficers = officers?.filter((o: any) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (o.name?.toLowerCase().includes(q)) ||
           (o.role?.toLowerCase().includes(q)) ||
           (o.division?.toLowerCase().includes(q)) ||
           (o.regionalOffice?.toLowerCase().includes(q));
  }) || [];

  const handleReassign = () => {
    if (!selectedOfficerId || !reason.trim()) {
      toast.error(language === "th" ? "กรุณาเลือกเจ้าหน้าที่และระบุเหตุผล" : "Please select an officer and provide a reason");
      return;
    }
    reassignMut.mutate({
      applicationId,
      newOfficerId: parseInt(selectedOfficerId),
      reason: reason.trim(),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ArrowRightLeft className="h-5 w-5 text-orange-600" />
            {language === "th" ? "โอนงาน" : "Reassign Application"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Application Info */}
          <div className="rounded-lg border bg-gray-50 p-3">
            <p className="text-sm">
              <span className="text-gray-500">{language === "th" ? "คำขอ:" : "Application:"}</span>{" "}
              <span className="font-medium">{applicationNumber}</span>
            </p>
            {locationProvince && (
              <p className="text-sm mt-1">
                <span className="text-gray-500">{language === "th" ? "จังหวัด:" : "Province:"}</span>{" "}
                <span className="font-medium">{locationProvince}</span>
              </p>
            )}
          </div>

          {/* Officer Selection */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">
              {language === "th" ? "เลือกเจ้าหน้าที่ใหม่" : "Select New Officer"} *
            </Label>
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder={language === "th" ? "ค้นหาชื่อ, บทบาท, หน่วยงาน..." : "Search name, role, division..."}
                className="w-full pl-9 pr-3 py-2 text-sm border rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-orange-300"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            {loadingOfficers ? (
              <div className="text-center py-4 text-sm text-gray-400">
                <Loader2 className="h-4 w-4 animate-spin inline mr-1" />
                {language === "th" ? "กำลังโหลดรายชื่อ..." : "Loading officers..."}
              </div>
            ) : (
              <div className="max-h-48 overflow-y-auto border rounded-md divide-y">
                {filteredOfficers.length === 0 ? (
                  <p className="text-center py-3 text-sm text-gray-400">
                    {language === "th" ? "ไม่พบเจ้าหน้าที่" : "No officers found"}
                  </p>
                ) : (
                  filteredOfficers.map((officer: any) => (
                    <label
                      key={officer.id}
                      className={`flex items-center gap-3 p-2.5 cursor-pointer hover:bg-orange-50 transition-colors ${
                        selectedOfficerId === String(officer.id) ? "bg-orange-50 border-l-2 border-orange-500" : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name="officer"
                        value={officer.id}
                        checked={selectedOfficerId === String(officer.id)}
                        onChange={(e) => setSelectedOfficerId(e.target.value)}
                        className="accent-orange-600"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{officer.name || `Officer #${officer.id}`}</p>
                        <p className="text-xs text-gray-500 truncate">
                          {getRoleLabel(officer.role, language === "th" ? "th" : "en")}
                          {officer.division && ` · ${officer.division}`}
                          {officer.regionalOffice && ` · ${officer.regionalOffice}`}
                        </p>
                      </div>
                      <span className="text-xs px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 shrink-0">
                        {language === "th" ? `${officer.workload} งาน` : `${officer.workload} tasks`}
                      </span>
                    </label>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Reason */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">
              {language === "th" ? "เหตุผลในการโอนงาน" : "Reason for Reassignment"} *
            </Label>
            <Textarea
              placeholder={language === "th" ? "ระบุเหตุผล เช่น เจ้าหน้าที่เดิมลาพักร้อน, ปรับสมดุลภาระงาน..." : "e.g., Original officer on leave, workload balancing..."}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              className="text-sm"
            />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {language === "th" ? "ยกเลิก" : "Cancel"}
          </Button>
          <Button
            onClick={handleReassign}
            disabled={!selectedOfficerId || !reason.trim() || reassignMut.isPending}
            className="bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700"
          >
            {reassignMut.isPending ? (
              <><Loader2 className="h-4 w-4 animate-spin mr-2" />{language === "th" ? "กำลังโอน..." : "Reassigning..."}</>
            ) : (
              <><ArrowRightLeft className="h-4 w-4 mr-2" />{language === "th" ? "ยืนยันโอนงาน" : "Confirm Reassign"}</>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Assignment History Dialog ───
function AssignmentHistoryDialog({
  open, onOpenChange, applicationId, language,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  applicationId: number;
  language: string;
}) {
  const { data: history, isLoading } = trpc.workflow.assignmentHistory.useQuery(
    { applicationId },
    { enabled: open }
  );

  const statusColors: Record<string, string> = {
    active: "bg-green-100 text-green-700 border-green-200",
    completed: "bg-blue-100 text-blue-700 border-blue-200",
    reassigned: "bg-orange-100 text-orange-700 border-orange-200",
  };

  const statusLabels: Record<string, Record<string, string>> = {
    active: { th: "กำลังดำเนินการ", en: "Active" },
    completed: { th: "เสร็จสิ้น", en: "Completed" },
    reassigned: { th: "โอนงานแล้ว", en: "Reassigned" },
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History className="h-5 w-5 text-blue-600" />
            {language === "th" ? "ประวัติการมอบหมายงาน" : "Assignment History"}
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="text-center py-8">
            <Loader2 className="h-6 w-6 animate-spin mx-auto text-gray-400" />
          </div>
        ) : !history || history.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-sm">
            {language === "th" ? "ยังไม่มีประวัติการมอบหมาย" : "No assignment history"}
          </div>
        ) : (
          <div className="space-y-3 py-2">
            {history.map((item: any, idx: number) => (
              <div key={item.id || idx} className="relative pl-6 pb-3 border-l-2 border-gray-200 last:border-l-0">
                <div className={`absolute left-[-5px] top-1 w-2.5 h-2.5 rounded-full ${
                  item.status === "active" ? "bg-green-500" : item.status === "reassigned" ? "bg-orange-500" : "bg-blue-500"
                }`} />
                <div className="rounded-lg border bg-white p-3 shadow-sm">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-medium text-sm">{item.assignedUserName || `Officer #${item.assignedUserId}`}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded border ${statusColors[item.status] || "bg-gray-100 text-gray-600"}`}>
                      {statusLabels[item.status]?.[language === "th" ? "th" : "en"] || item.status}
                    </span>
                  </div>
                  {item.assignedRole && (
                    <p className="text-xs text-gray-500">
                      {getRoleLabel(item.assignedRole, language === "th" ? "th" : "en")}
                      {item.assignedDivision && ` · ${item.assignedDivision}`}
                      {item.assignedRegionalOffice && ` · ${item.assignedRegionalOffice}`}
                    </p>
                  )}
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(item.assignedAt).toLocaleString(language === "th" ? "th-TH" : "en-US", {
                      day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
                    })}
                    {item.assignedBy === "manual" && (
                      <span className="ml-1.5 text-orange-500">({language === "th" ? "มอบหมายด้วยตนเอง" : "Manual"})</span>
                    )}
                    {item.assignedBy === "system" && (
                      <span className="ml-1.5 text-blue-500">({language === "th" ? "อัตโนมัติ" : "Auto"})</span>
                    )}
                  </p>
                  {item.notes && (
                    <p className="text-xs text-gray-600 mt-1.5 bg-gray-50 rounded p-1.5 border border-gray-100">
                      {item.notes}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {language === "th" ? "ปิด" : "Close"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
