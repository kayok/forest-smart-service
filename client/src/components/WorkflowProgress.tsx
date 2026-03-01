import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  FileText, CheckCircle2, XCircle, Send, UserCheck, AlertTriangle,
  CreditCard, ArrowRight, Loader2, Shield, ChevronDown, ChevronUp,
  CircleDot, Circle, Ban, RotateCcw, RefreshCw, Clock, Timer, AlertCircle,
  Building2, TreePine, Fingerprint, MapPin, Scale, Eye, PlayCircle,
  ShieldCheck, ExternalLink, Pause, ArrowRightLeft, Calendar, Plus,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { ServiceType } from "../../../shared/services";

// ─── Workflow step definition ───
interface WorkflowStepDef {
  status: string;
  labelTh: string;
  labelEn: string;
  icon: typeof FileText;
  color: string;
  dimColor: string;
  /** If this step requires external agency hop-out */
  hopOut?: {
    type: "external_verification" | "field_inspection" | "governor_approval" | "committee_approval";
    labelTh: string;
    labelEn: string;
    agencies?: string[];
  };
}

const ALL_STEPS: WorkflowStepDef[] = [
  { status: "draft", labelTh: "ร่างคำขอ", labelEn: "Draft", icon: FileText, color: "bg-slate-500", dimColor: "bg-slate-200" },
  { status: "submitted", labelTh: "ยื่นคำขอ", labelEn: "Submitted", icon: Send, color: "bg-blue-500", dimColor: "bg-blue-100" },
  { status: "under_review", labelTh: "ตรวจสอบเอกสาร", labelEn: "Document Review", icon: Shield, color: "bg-indigo-500", dimColor: "bg-indigo-100" },
  {
    status: "pending_verification", labelTh: "รอตรวจสอบหน่วยงานภายนอก", labelEn: "External Verification",
    icon: Building2, color: "bg-teal-500", dimColor: "bg-teal-100",
    hopOut: {
      type: "external_verification",
      labelTh: "ส่งตรวจสอบหน่วยงานภายนอก",
      labelEn: "Sent to External Agencies",
      agencies: ["thaid", "dbd", "court", "led"],
    },
  },
  {
    status: "pending_inspection", labelTh: "รอตรวจสอบพื้นที่", labelEn: "Field Inspection",
    icon: TreePine, color: "bg-emerald-400", dimColor: "bg-emerald-100",
    hopOut: {
      type: "field_inspection",
      labelTh: "ส่งเจ้าหน้าที่ตรวจสอบพื้นที่",
      labelEn: "Sent for Field Inspection",
    },
  },
  { status: "officer_approved", labelTh: "เจ้าหน้าที่อนุมัติ", labelEn: "Officer Approved", icon: UserCheck, color: "bg-emerald-500", dimColor: "bg-emerald-100" },
  {
    status: "governor_review", labelTh: "ส่งผู้ว่าราชการจังหวัด", labelEn: "Governor Review",
    icon: ArrowRight, color: "bg-purple-500", dimColor: "bg-purple-100",
    hopOut: {
      type: "governor_approval",
      labelTh: "รอผู้ว่าราชการจังหวัดพิจารณา",
      labelEn: "Awaiting Governor Decision",
    },
  },
  { status: "governor_approved", labelTh: "ผู้ว่าฯ อนุมัติ", labelEn: "Governor Approved", icon: CheckCircle2, color: "bg-purple-600", dimColor: "bg-purple-100" },
  {
    status: "committee_review", labelTh: "ส่งคณะกรรมการ", labelEn: "Committee Review",
    icon: ArrowRight, color: "bg-amber-500", dimColor: "bg-amber-100",
    hopOut: {
      type: "committee_approval",
      labelTh: "รอคณะกรรมการพิจารณา",
      labelEn: "Awaiting Committee Decision",
    },
  },
  { status: "committee_approved", labelTh: "คณะกรรมการอนุมัติ", labelEn: "Committee Approved", icon: CheckCircle2, color: "bg-amber-600", dimColor: "bg-amber-100" },
  { status: "payment_pending", labelTh: "รอชำระเงิน", labelEn: "Payment Pending", icon: CreditCard, color: "bg-cyan-500", dimColor: "bg-cyan-100" },
  { status: "payment_completed", labelTh: "ชำระเงินแล้ว", labelEn: "Payment Completed", icon: CreditCard, color: "bg-cyan-600", dimColor: "bg-cyan-100" },
  { status: "permit_issued", labelTh: "ออกใบอนุญาต", labelEn: "Permit Issued", icon: CheckCircle2, color: "bg-green-600", dimColor: "bg-green-100" },
];

// Revision/send-back step definitions
const REVISION_STEPS: Record<string, { labelTh: string; labelEn: string; icon: typeof FileText; color: string }> = {
  additional_docs_required: { labelTh: "ขอเอกสารเพิ่มเติม", labelEn: "Additional Docs Required", icon: AlertTriangle, color: "bg-amber-500" },
  revision_required: { labelTh: "ส่งกลับแก้ไข", labelEn: "Revision Required", icon: RotateCcw, color: "bg-orange-500" },
  resubmitted: { labelTh: "ส่งเอกสารเพิ่ม/แก้ไขแล้ว", labelEn: "Resubmitted", icon: RefreshCw, color: "bg-blue-500" },
};

const SERVICE_WORKFLOW: Record<ServiceType, string[]> = {
  section_4_1_bangkok: [
    "draft", "submitted", "under_review",
    "pending_verification", "pending_inspection",
    "officer_approved",
    "committee_review", "committee_approved",
    "payment_pending", "payment_completed", "permit_issued",
  ],
  section_4_1_regional: [
    "draft", "submitted", "under_review",
    "pending_verification", "pending_inspection",
    "officer_approved",
    "governor_review", "governor_approved",
    "committee_review", "committee_approved",
    "payment_pending", "payment_completed", "permit_issued",
  ],
  section_13_1: [
    "draft", "submitted", "under_review",
    "pending_verification", "pending_inspection",
    "officer_approved",
    "governor_review", "governor_approved",
    "committee_review", "committee_approved",
    "permit_issued",
  ],
  section_16: [
    "draft", "submitted", "under_review",
    "pending_verification", "pending_inspection",
    "officer_approved",
    "governor_review", "governor_approved",
    "committee_review", "committee_approved",
    "payment_pending", "payment_completed", "permit_issued",
  ],
  section_17: [
    "draft", "submitted", "under_review",
    "pending_verification", "pending_inspection",
    "officer_approved",
    "permit_issued",
  ],
  section_18: [
    "draft", "submitted", "under_review",
    "pending_verification", "pending_inspection",
    "officer_approved",
    "governor_review", "governor_approved",
    "committee_review", "committee_approved",
    "payment_pending", "payment_completed", "permit_issued",
  ],
  section_20: [
    "draft", "submitted", "under_review",
    "pending_verification", "pending_inspection",
    "officer_approved",
    "governor_review", "governor_approved",
    "payment_pending", "payment_completed", "permit_issued",
  ],
};

interface TimelineEvent {
  id: number;
  action: string;
  fromStatus?: string | null;
  toStatus?: string | null;
  comment?: string | null;
  actorName?: string | null;
  actorRole?: string | null;
  createdAt: string | Date;
}

interface FlowNode {
  type: "main" | "revision";
  status: string;
  stepDef?: WorkflowStepDef;
  revisionLabel?: { th: string; en: string };
  revisionIcon?: typeof FileText;
  revisionColor?: string;
  events: TimelineEvent[];
  roundNumber?: number;
  isCompleted: boolean;
  isCurrent: boolean;
  isPending: boolean;
}

interface SlaTrackingItem {
  id: number;
  applicationId: number;
  workflowStep: string;
  responsibleRole: string;
  startedAt: string | Date;
  dueAt: string | Date;
  completedAt?: string | Date | null;
  status: "on_track" | "warning" | "overdue" | "completed" | "paused";
  daysElapsed?: number | null;
  daysRemaining?: number | null;
}

// ─── Agency info for external verification hop-out ───
const AGENCY_INFO: Record<string, { labelTh: string; labelEn: string; icon: typeof FileText }> = {
  thaid: { labelTh: "ThaID ยืนยันตัวตน", labelEn: "ThaID Identity", icon: Fingerprint },
  dbd: { labelTh: "กรมพัฒนาธุรกิจการค้า", labelEn: "Dept. of Business Dev.", icon: Building2 },
  court: { labelTh: "ศาลยุติธรรม", labelEn: "Court of Justice", icon: Scale },
  led: { labelTh: "กรมบังคับคดี", labelEn: "Legal Execution Dept.", icon: MapPin },
};

const GATE_STATUS_INFO: Record<string, { labelTh: string; labelEn: string; color: string; bgColor: string }> = {
  pending: { labelTh: "รอดำเนินการ", labelEn: "Pending", color: "text-gray-500", bgColor: "bg-gray-100" },
  in_progress: { labelTh: "กำลังดำเนินการ", labelEn: "In Progress", color: "text-blue-600", bgColor: "bg-blue-100" },
  passed: { labelTh: "ผ่าน", labelEn: "Passed", color: "text-emerald-600", bgColor: "bg-emerald-100" },
  failed: { labelTh: "ไม่ผ่าน", labelEn: "Failed", color: "text-red-600", bgColor: "bg-red-100" },
  waived: { labelTh: "ยกเว้น", labelEn: "Waived", color: "text-amber-600", bgColor: "bg-amber-100" },
  not_required: { labelTh: "ไม่จำเป็น", labelEn: "N/A", color: "text-gray-400", bgColor: "bg-gray-50" },
  error: { labelTh: "ผิดพลาด", labelEn: "Error", color: "text-red-600", bgColor: "bg-red-100" },
};

// ─── SLA Status Badge (compact) ───
function SlaStepBadge({ slaItem, language }: { slaItem: SlaTrackingItem; language: string }) {
  const now = new Date();
  const dueAt = new Date(slaItem.dueAt);
  const startedAt = new Date(slaItem.startedAt);
  const daysRemaining = Math.ceil((dueAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  const totalDays = Math.ceil((dueAt.getTime() - startedAt.getTime()) / (1000 * 60 * 60 * 24));
  const daysElapsed = Math.max(0, totalDays - daysRemaining);
  const percentUsed = totalDays > 0 ? Math.min(100, Math.round((daysElapsed / totalDays) * 100)) : 0;

  let statusColor = "text-green-600 bg-green-50 border-green-200";
  let statusIcon = <Clock className="h-3 w-3" />;
  let statusText = "";

  if (slaItem.status === "completed" || slaItem.completedAt) {
    const completedAt = new Date(slaItem.completedAt!);
    const completedDays = Math.ceil((completedAt.getTime() - startedAt.getTime()) / (1000 * 60 * 60 * 24));
    const onTime = completedAt <= dueAt;
    statusColor = onTime ? "text-green-600 bg-green-50 border-green-200" : "text-red-600 bg-red-50 border-red-200";
    statusIcon = onTime ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />;
    statusText = onTime
      ? (language === "th" ? `เสร็จใน ${completedDays} วัน` : `Done in ${completedDays}d`)
      : (language === "th" ? `เกินกำหนด ${Math.abs(daysRemaining)} วัน` : `${Math.abs(daysRemaining)}d late`);
  } else if (slaItem.status === "paused") {
    statusColor = "text-gray-500 bg-gray-50 border-gray-200";
    statusIcon = <Timer className="h-3 w-3" />;
    statusText = language === "th" ? "หยุดชั่วคราว" : "Paused";
  } else if (daysRemaining < 0) {
    statusColor = "text-red-600 bg-red-50 border-red-200";
    statusIcon = <AlertCircle className="h-3 w-3" />;
    statusText = language === "th" ? `เกินกำหนด ${Math.abs(daysRemaining)} วัน` : `${Math.abs(daysRemaining)}d overdue`;
  } else if (daysRemaining <= 3) {
    statusColor = "text-red-600 bg-red-50 border-red-200";
    statusIcon = <AlertTriangle className="h-3 w-3" />;
    statusText = language === "th" ? `เหลือ ${daysRemaining} วัน` : `${daysRemaining}d left`;
  } else if (daysRemaining <= 7) {
    statusColor = "text-amber-600 bg-amber-50 border-amber-200";
    statusIcon = <Timer className="h-3 w-3" />;
    statusText = language === "th" ? `เหลือ ${daysRemaining} วัน` : `${daysRemaining}d left`;
  } else {
    statusText = language === "th" ? `เหลือ ${daysRemaining} วัน` : `${daysRemaining}d left`;
  }

  return (
    <div className={`mt-1 flex items-center gap-2 ${statusColor}`}>
      <div className={`flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded border ${statusColor}`}>
        {statusIcon}
        <span>{statusText}</span>
      </div>
      {slaItem.status !== "completed" && !slaItem.completedAt && slaItem.status !== "paused" && (
        <div className="flex-1 max-w-[60px] h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              percentUsed >= 90 ? "bg-red-500" : percentUsed >= 75 ? "bg-amber-500" : "bg-green-500"
            }`}
            style={{ width: `${percentUsed}%` }}
          />
        </div>
      )}
    </div>
  );
}

// ─── Overall SLA Summary ───
function OverallSlaSummary({
  slaDeadline, slaTracking, language, currentStatus, submittedAt, completedAt, events,
}: {
  slaDeadline?: string | Date | null;
  slaTracking: SlaTrackingItem[];
  language: string;
  currentStatus: string;
  submittedAt?: string | Date | null;
  completedAt?: string | Date | null;
  events?: Array<{ action: string; toStatus?: string | null; createdAt: Date | string }> | null;
}) {
  const terminalStatuses = ["permit_issued", "approved", "rejected", "cancelled", "expired"];
  const isCompleted = terminalStatuses.includes(currentStatus);
  const isPermitIssued = currentStatus === "permit_issued" || currentStatus === "approved";
  const isRejected = currentStatus === "rejected";

  if (!isCompleted && !slaDeadline && slaTracking.length === 0) return null;

  const now = new Date();
  const deadline = slaDeadline ? new Date(slaDeadline) : null;

  let completionDate: Date | null = null;
  if (isCompleted) {
    if (completedAt) completionDate = new Date(completedAt);
    else if (slaTracking.length > 0) {
      const completedItems = slaTracking.filter(s => s.completedAt);
      if (completedItems.length > 0) {
        completionDate = completedItems.reduce((latest, item) => {
          const d = new Date(item.completedAt!);
          return d > latest ? d : latest;
        }, new Date(0));
      }
    }
    if (!completionDate && events && events.length > 0) {
      const terminalEvent = events.find(e => e.toStatus === currentStatus);
      if (terminalEvent) completionDate = new Date(terminalEvent.createdAt);
    }
    if (!completionDate) completionDate = now;
  }

  let startDate: Date | null = submittedAt ? new Date(submittedAt) : null;
  if (!startDate && slaTracking.length > 0) {
    startDate = slaTracking.reduce((earliest, item) => {
      const d = new Date(item.startedAt);
      return d < earliest ? d : earliest;
    }, new Date());
  }
  if (!startDate && events && events.length > 0) {
    const submitEvent = events.find(e => e.toStatus === "submitted");
    if (submitEvent) startDate = new Date(submitEvent.createdAt);
  }

  const slaLimitDays = deadline && startDate
    ? Math.ceil((deadline.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
    : 90;

  const endDate = completionDate || now;
  const totalDaysUsed = startDate
    ? Math.max(1, Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)))
    : null;

  const daysRemaining = deadline && !isCompleted
    ? Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    : null;

  const daysDiff = isCompleted && totalDaysUsed !== null ? slaLimitDays - totalDaysUsed : null;

  let overallColor = "border-green-200 bg-green-50/50";
  let overallTextColor = "text-green-700";
  let overallIcon = <Clock className="h-4 w-4 text-green-600" />;

  if (isCompleted) {
    if (isPermitIssued) {
      if (daysDiff !== null && daysDiff >= 0) {
        overallIcon = <CheckCircle2 className="h-4 w-4 text-green-600" />;
      } else {
        overallColor = "border-amber-200 bg-amber-50/50";
        overallTextColor = "text-amber-700";
        overallIcon = <AlertTriangle className="h-4 w-4 text-amber-600" />;
      }
    } else if (isRejected) {
      overallColor = "border-red-200 bg-red-50/50";
      overallTextColor = "text-red-700";
      overallIcon = <XCircle className="h-4 w-4 text-red-600" />;
    } else {
      overallColor = "border-gray-200 bg-gray-50/50";
      overallTextColor = "text-gray-600";
      overallIcon = <Ban className="h-4 w-4 text-gray-500" />;
    }
  } else {
    const overdueSteps = slaTracking.filter(s => {
      if (s.completedAt || s.status === "completed" || s.status === "paused") return false;
      return new Date(s.dueAt).getTime() < now.getTime();
    });
    const warningSteps = slaTracking.filter(s => {
      if (s.completedAt || s.status === "completed" || s.status === "paused") return false;
      const dr = Math.ceil((new Date(s.dueAt).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return dr > 0 && dr <= 7;
    });
    if (overdueSteps.length > 0 || (daysRemaining !== null && daysRemaining < 0)) {
      overallColor = "border-red-200 bg-red-50/50";
      overallTextColor = "text-red-700";
      overallIcon = <AlertCircle className="h-4 w-4 text-red-600" />;
    } else if (warningSteps.length > 0 || (daysRemaining !== null && daysRemaining <= 7)) {
      overallColor = "border-amber-200 bg-amber-50/50";
      overallTextColor = "text-amber-700";
      overallIcon = <AlertTriangle className="h-4 w-4 text-amber-600" />;
    }
  }

  return (
    <div className={`rounded-lg border p-3 mb-4 ${overallColor}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {overallIcon}
          <span className={`text-sm font-medium ${overallTextColor}`}>
            {isCompleted
              ? (isPermitIssued
                ? (language === "th" ? "ดำเนินการเสร็จสิ้น" : "Completed")
                : isRejected
                  ? (language === "th" ? "คำขอถูกปฏิเสธ" : "Rejected")
                  : (language === "th" ? "คำขอถูกยกเลิก" : "Cancelled"))
              : (language === "th" ? "SLA ภาพรวม" : "Overall SLA")}
          </span>
        </div>
        {deadline && !isCompleted && (
          <span className={`text-xs font-medium ${overallTextColor}`}>
            {language === "th" ? "ครบกำหนด" : "Due"}: {deadline.toLocaleDateString(language === "th" ? "th-TH" : "en-US", { day: "numeric", month: "short", year: "2-digit" })}
          </span>
        )}
      </div>

      {isCompleted && totalDaysUsed !== null && (
        <div className="mt-2 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className={overallTextColor}>
              {language === "th" ? `ใช้เวลาทั้งสิ้น ${totalDaysUsed} วัน` : `Total time: ${totalDaysUsed} days`}
            </span>
            <span className="text-xs text-muted-foreground">
              {language === "th" ? `SLA กำหนด ${slaLimitDays} วัน` : `SLA limit: ${slaLimitDays} days`}
            </span>
          </div>
          {daysDiff !== null && (
            <div className={`flex items-center gap-1.5 text-xs font-medium ${daysDiff >= 0 ? "text-green-600" : "text-red-600"}`}>
              {daysDiff >= 0 ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertCircle className="h-3.5 w-3.5" />}
              <span>
                {daysDiff >= 0
                  ? (language === "th" ? `เร็วกว่า SLA ${daysDiff} วัน` : `${daysDiff} days ahead of SLA`)
                  : (language === "th" ? `ช้ากว่า SLA ${Math.abs(daysDiff)} วัน` : `${Math.abs(daysDiff)} days behind SLA`)}
              </span>
            </div>
          )}
          <div className="w-full h-2 bg-white/60 rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all ${daysDiff !== null && daysDiff >= 0 ? "bg-green-500" : "bg-amber-500"}`} style={{ width: "100%" }} />
          </div>
        </div>
      )}

      {!isCompleted && daysRemaining !== null && (
        <div className="mt-2">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className={overallTextColor}>
              {daysRemaining < 0
                ? (language === "th" ? `เกินกำหนด ${Math.abs(daysRemaining)} วัน` : `${Math.abs(daysRemaining)} days overdue`)
                : (language === "th" ? `เหลือ ${daysRemaining} วัน` : `${daysRemaining} days remaining`)}
            </span>
            {totalDaysUsed !== null && (
              <span className="text-xs text-muted-foreground">
                {language === "th" ? `ใช้ไปแล้ว ${totalDaysUsed} / ${slaLimitDays} วัน` : `Used ${totalDaysUsed} / ${slaLimitDays} days`}
              </span>
            )}
          </div>
          <div className="w-full h-2 bg-white/60 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${daysRemaining < 0 ? "bg-red-500" : daysRemaining <= 7 ? "bg-amber-500" : "bg-green-500"}`}
              style={{
                width: `${Math.min(100, Math.max(5, totalDaysUsed !== null ? (totalDaysUsed / slaLimitDays) * 100 : (daysRemaining < 0 ? 100 : ((slaLimitDays - daysRemaining) / slaLimitDays) * 100)))}%`,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export { SERVICE_WORKFLOW, ALL_STEPS };

// ═══════════════════════════════════════════════════════════════
// ─── MAIN COMPONENT: WorkflowProgress ─────────────────────────
// ═══════════════════════════════════════════════════════════════

export function WorkflowProgress({
  applicationId,
  serviceType,
  currentStatus,
  slaDeadline,
  submittedAt,
  completedAt,
  // Verification gates integration props
  applicantType,
  citizenId,
  fullName,
  isOfficer,
  isAdmin,
}: {
  applicationId: number;
  serviceType: ServiceType;
  currentStatus: string;
  slaDeadline?: string | Date | null;
  submittedAt?: string | Date | null;
  completedAt?: string | Date | null;
  applicantType?: string;
  citizenId?: string;
  fullName?: string;
  isOfficer?: boolean;
  isAdmin?: boolean;
}) {
  const { language } = useI18n();
  const isTh = language === "th";
  const { data: events, isLoading } = trpc.application.timeline.useQuery({ id: applicationId });
  const { data: slaTrackingData } = trpc.sla.getByApplication.useQuery(
    { applicationId },
    { enabled: applicationId > 0 }
  );

  // Inspection queries for quick schedule
  const { data: inspections, refetch: refetchInspections } = trpc.inspection.byApplication.useQuery(
    { applicationId },
    { enabled: applicationId > 0 }
  );
  const scheduleInspectionMut = trpc.inspection.create.useMutation({
    onSuccess: () => {
      refetchInspections();
      setQuickScheduleDialog(false);
      setQuickScheduleForm({ inspectorName: "", scheduledDate: "", scheduledTime: "09:00", location: "" });
      toast.success(isTh ? "นัดหมายตรวจสอบพื้นที่สำเร็จ" : "Field inspection scheduled");
    },
    onError: (e: any) => toast.error(e.message),
  });

  // Step duration analytics
  const { data: stepDurations } = trpc.stepDuration.getForApplication.useQuery(
    { applicationId },
    { enabled: applicationId > 0 }
  );
  const { data: avgDurations } = trpc.stepDuration.getAverages.useQuery(
    { serviceType },
    { enabled: !!serviceType }
  );

  // Verification gates queries
  const { data: gates, refetch: refetchGates } = trpc.verificationGate.byApplication.useQuery({ applicationId });
  const { data: extVerifications, refetch: refetchExt } = trpc.externalVerification.byApplication.useQuery({ applicationId });
  const { data: canProgress } = trpc.verificationGate.canProgress.useQuery({ applicationId });

  // Verification gates mutations
  const initGatesMut = trpc.verificationGate.initialize.useMutation({
    onSuccess: () => { refetchGates(); toast.success(isTh ? "เริ่มต้น Verification Gates สำเร็จ" : "Verification Gates initialized"); },
    onError: (e: any) => toast.error(e.message),
  });
  const initExtMut = trpc.externalVerification.initialize.useMutation({
    onSuccess: () => { refetchExt(); },
    onError: (e: any) => toast.error(e.message),
  });
  const runAgencyMut = trpc.externalVerification.runAgencyCheck.useMutation({
    onSuccess: (data: any) => {
      refetchExt(); refetchGates();
      if (data.verified) toast.success(data.message || (isTh ? "ตรวจสอบผ่าน" : "Verified"));
      else toast.error(data.message || (isTh ? "ตรวจสอบไม่ผ่าน" : "Not verified"));
    },
    onError: (e: any) => toast.error(e.message),
  });
  const runAllMut = trpc.externalVerification.runAll.useMutation({
    onSuccess: (data: any) => {
      refetchExt(); refetchGates();
      if (data.allPassed) toast.success(isTh ? "ตรวจสอบทุกหน่วยงานผ่านแล้ว" : "All agencies verified");
      else toast.info(`${isTh ? "ผ่าน" : "Passed"} ${data.stats.passed}/${data.stats.total}`);
    },
    onError: (e: any) => toast.error(e.message),
  });
  const waiveMut = trpc.verificationGate.waive.useMutation({
    onSuccess: () => {
      refetchGates(); setWaiveDialog(null); setWaiveReason("");
      toast.success(isTh ? "ยกเว้น Gate สำเร็จ" : "Gate waived");
    },
    onError: (e: any) => toast.error(e.message),
  });

  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [waiveDialog, setWaiveDialog] = useState<{ gateType: string } | null>(null);
  const [waiveReason, setWaiveReason] = useState("");
  const [quickScheduleDialog, setQuickScheduleDialog] = useState(false);
  const [quickScheduleForm, setQuickScheduleForm] = useState({
    inspectorName: "",
    scheduledDate: "",
    scheduledTime: "09:00",
    location: "",
  });

  const toggleNode = (nodeKey: string) => {
    setExpandedNodes(prev => {
      const next = new Set(prev);
      if (next.has(nodeKey)) next.delete(nodeKey);
      else next.add(nodeKey);
      return next;
    });
  };

  const getStatusLabel = (status: string): string => {
    const labels: Record<string, Record<string, string>> = {
      draft: { th: "แบบร่าง", en: "Draft" },
      submitted: { th: "ยื่นแล้ว", en: "Submitted" },
      under_review: { th: "กำลังพิจารณา", en: "Under Review" },
      additional_docs_required: { th: "ขอเอกสารเพิ่ม", en: "Docs Required" },
      revision_required: { th: "ส่งกลับแก้ไข", en: "Revision Required" },
      resubmitted: { th: "ส่งใหม่", en: "Resubmitted" },
      officer_approved: { th: "เจ้าหน้าที่อนุมัติ", en: "Officer Approved" },
      governor_review: { th: "รอผู้ว่าฯ พิจารณา", en: "Governor Review" },
      governor_approved: { th: "ผู้ว่าฯ อนุมัติ", en: "Governor Approved" },
      committee_review: { th: "รอคณะกรรมการ", en: "Committee Review" },
      committee_approved: { th: "กรรมการอนุมัติ", en: "Committee Approved" },
      payment_pending: { th: "รอชำระเงิน", en: "Payment Pending" },
      payment_completed: { th: "ชำระเงินแล้ว", en: "Payment Done" },
      permit_issued: { th: "ออกใบอนุญาต", en: "Permit Issued" },
      rejected: { th: "ปฏิเสธ", en: "Rejected" },
      cancelled: { th: "ยกเลิก", en: "Cancelled" },
      expired: { th: "หมดอายุ", en: "Expired" },
    };
    return labels[status]?.[language] || status;
  };

  const getRoleLabel = (role: string): string => {
    const labels: Record<string, Record<string, string>> = {
      citizen: { th: "ประชาชน", en: "Citizen" },
      officer: { th: "เจ้าหน้าที่", en: "Officer" },
      governor: { th: "ผู้ว่าราชการจังหวัด", en: "Governor" },
      committee: { th: "คณะกรรมการ", en: "Committee" },
      admin: { th: "ผู้ดูแลระบบ", en: "Admin" },
    };
    return labels[role]?.[language] || role;
  };

  const formatDate = (date: string | Date) => {
    const d = new Date(date);
    return d.toLocaleDateString(language === "th" ? "th-TH" : "en-US", {
      year: "2-digit", month: "short", day: "numeric",
    });
  };

  // Build SLA map
  const slaMap = useMemo(() => {
    const map = new Map<string, SlaTrackingItem>();
    if (slaTrackingData) {
      for (const item of slaTrackingData as SlaTrackingItem[]) {
        const existing = map.get(item.workflowStep);
        if (!existing || new Date(item.startedAt) > new Date(existing.startedAt)) {
          map.set(item.workflowStep, item);
        }
      }
    }
    return map;
  }, [slaTrackingData]);

  // Build step duration map
  const durationMap = useMemo(() => {
    const map = new Map<string, { durationMs: number; enteredAt: Date; exitedAt: Date }>();
    if (stepDurations) {
      for (const d of stepDurations as any[]) {
        map.set(d.fromStatus, { durationMs: d.durationMs, enteredAt: new Date(d.enteredAt), exitedAt: new Date(d.exitedAt) });
      }
    }
    return map;
  }, [stepDurations]);

  // Build average duration map
  const avgDurationMap = useMemo(() => {
    const map = new Map<string, { avgDurationMs: number; avgDurationDays: number; count: number }>();
    if (avgDurations) {
      for (const a of avgDurations as any[]) {
        map.set(a.status, { avgDurationMs: a.avgDurationMs, avgDurationDays: a.avgDurationDays, count: a.count });
      }
    }
    return map;
  }, [avgDurations]);

  // Build gate map by type
  const gateMap = useMemo(() => {
    const map = new Map<string, any>();
    if (gates) {
      for (const g of gates as any[]) {
        map.set(g.gateType, g);
      }
    }
    return map;
  }, [gates]);

  // Build ext verification map by agency
  const extMap = useMemo(() => {
    const map = new Map<string, any>();
    if (extVerifications) {
      for (const v of extVerifications as any[]) {
        map.set(v.agencyCode, v);
      }
    }
    return map;
  }, [extVerifications]);

  // ─── Build flow nodes from timeline events ───
  const flowNodes = useMemo(() => {
    const timelineEvents = (events || []) as TimelineEvent[];
    const workflowStatuses = SERVICE_WORKFLOW[serviceType] || SERVICE_WORKFLOW.section_4_1_regional;
    const workflowSteps = workflowStatuses
      .map(s => ALL_STEPS.find(step => step.status === s))
      .filter(Boolean) as WorkflowStepDef[];

    const isRejected = currentStatus === "rejected";
    const isCancelled = currentStatus === "cancelled";
    const isTerminal = isRejected || isCancelled;

    const sortedEvents = [...timelineEvents].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    const statusTrace: { status: string; events: TimelineEvent[] }[] = [];
    const statusCountMap: Record<string, number> = {};

    for (const event of sortedEvents) {
      if (event.action === "status_change" && event.toStatus) {
        const toStatus = event.toStatus;
        const isRevisionStatus = ["additional_docs_required", "revision_required"].includes(toStatus);
        const isResubmission = event.fromStatus &&
          ["additional_docs_required", "revision_required"].includes(event.fromStatus) &&
          ["submitted", "under_review"].includes(toStatus);

        if (isRevisionStatus) {
          statusTrace.push({ status: toStatus, events: [event] });
        } else if (isResubmission) {
          statusTrace.push({ status: "resubmitted", events: [event] });
          statusCountMap[toStatus] = (statusCountMap[toStatus] || 0) + 1;
          statusTrace.push({ status: toStatus, events: [event] });
        } else {
          const existingCount = statusTrace.filter(t => t.status === toStatus).length;
          if (existingCount > 0) statusCountMap[toStatus] = existingCount + 1;
          const lastTrace = statusTrace[statusTrace.length - 1];
          if (lastTrace && lastTrace.status === toStatus) {
            lastTrace.events.push(event);
          } else {
            statusTrace.push({ status: toStatus, events: [event] });
          }
        }
      }
    }

    const nodes: FlowNode[] = [];
    const reachedMainStatuses = new Set<string>();
    statusTrace.forEach(t => {
      if (workflowStatuses.includes(t.status)) reachedMainStatuses.add(t.status);
    });
    reachedMainStatuses.add(currentStatus);

    const currentMainStepIdx = workflowSteps.findIndex(s => s.status === currentStatus);

    for (let stepIdx = 0; stepIdx < workflowSteps.length; stepIdx++) {
      const step = workflowSteps[stepIdx];
      const isCompleted = reachedMainStatuses.has(step.status) && (
        stepIdx < currentMainStepIdx ||
        (stepIdx === currentMainStepIdx && currentStatus === "permit_issued" && step.status === "permit_issued")
      );
      const isCurrent = step.status === currentStatus && !isTerminal;
      const isPending = !isCompleted && !isCurrent;

      const stepEvents: TimelineEvent[] = [];
      let roundNumber: number | undefined;

      const matchingTraces = statusTrace.filter(t => t.status === step.status);
      if (matchingTraces.length > 0) {
        const latestTrace = matchingTraces[matchingTraces.length - 1];
        stepEvents.push(...latestTrace.events);
        if (matchingTraces.length > 1) roundNumber = matchingTraces.length;
      }

      sortedEvents.forEach(e => {
        if (e.toStatus === step.status && !stepEvents.find(x => x.id === e.id)) {
          stepEvents.push(e);
        }
        if (step.status === "draft" && e.fromStatus === "draft" && e.toStatus === "submitted") {
          if (!stepEvents.find(x => x.id === e.id)) stepEvents.push(e);
        }
      });

      nodes.push({
        type: "main",
        status: step.status,
        stepDef: step,
        events: stepEvents,
        roundNumber,
        isCompleted: isCompleted || (isTerminal && step.status === currentStatus),
        isCurrent,
        isPending,
      });

      // Add revision nodes after completed/current steps
      if (isCompleted || isCurrent || (isTerminal && step.status === currentStatus)) {
        for (const trace of statusTrace) {
          if (["additional_docs_required", "revision_required", "resubmitted"].includes(trace.status)) {
            const revEvent = trace.events[0];
            if (revEvent) {
              const fromStatus = revEvent.fromStatus;
              if (fromStatus === step.status ||
                  (trace.status === "resubmitted" && ["additional_docs_required", "revision_required"].includes(fromStatus || ""))) {
                const revDef = REVISION_STEPS[trace.status];
                if (revDef) {
                  nodes.push({
                    type: "revision",
                    status: trace.status,
                    revisionLabel: { th: revDef.labelTh, en: revDef.labelEn },
                    revisionIcon: revDef.icon,
                    revisionColor: revDef.color,
                    events: trace.events,
                    isCompleted: true,
                    isCurrent: currentStatus === trace.status,
                    isPending: false,
                  });
                }
              }
            }
          }
        }
      }
    }

    if (isTerminal) {
      const terminalEvents = sortedEvents.filter(e => e.toStatus === currentStatus);
      nodes.push({
        type: "main",
        status: currentStatus,
        stepDef: undefined,
        events: terminalEvents,
        isCompleted: true,
        isCurrent: true,
        isPending: false,
      });
    }

    return nodes;
  }, [events, serviceType, currentStatus]);

  // ─── Handle verification gate actions ───
  const handleInitialize = () => {
    if (!serviceType || !applicantType) {
      toast.error(isTh ? "ไม่พบข้อมูลประเภทบริการหรือประเภทผู้ยื่น" : "Missing service/applicant type");
      return;
    }
    initGatesMut.mutate({ applicationId, serviceType, applicantType });
    initExtMut.mutate({ applicationId, applicantType });
  };

  const handleRunAll = () => {
    if (!citizenId || !fullName) {
      toast.error(isTh ? "ไม่พบเลขบัตรประชาชนหรือชื่อผู้ยื่น" : "Missing citizen ID or name");
      return;
    }
    runAllMut.mutate({ applicationId, citizenId, fullName });
  };

  const handleRunSingle = (agencyCode: string) => {
    const requestData: Record<string, string> = {};
    if (agencyCode === "thaid") {
      requestData.citizenId = citizenId || "";
      requestData.fullName = fullName || "";
    }
    runAgencyMut.mutate({ applicationId, agencyCode, requestData });
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  const isRejected = currentStatus === "rejected";
  const isCancelled = currentStatus === "cancelled";
  const isTerminal = isRejected || isCancelled;

  const workflowStatuses = SERVICE_WORKFLOW[serviceType] || SERVICE_WORKFLOW.section_4_1_regional;
  const mainNodes = flowNodes.filter(n => n.type === "main" && !["rejected", "cancelled"].includes(n.status));
  const totalMainSteps = workflowStatuses.length;
  const completedMainSteps = mainNodes.filter(n => n.isCompleted && workflowStatuses.includes(n.status)).length;

  let mainStepCounter = 0;

  // Check if gates are initialized
  const hasGates = gates && (gates as any[]).length > 0;
  const showOfficerControls = isOfficer && currentStatus !== "draft" && currentStatus !== "submitted";

  // ─── Determine which step a gate belongs to ───
  const getGateForStep = (status: string): any => {
    const step = ALL_STEPS.find(s => s.status === status);
    if (!step?.hopOut) return null;
    return gateMap.get(step.hopOut.type);
  };

  return (
    <Card className="overflow-visible">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <div className="p-1.5 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 text-white">
              <Shield className="h-4 w-4" />
            </div>
            {isTh ? "ขั้นตอนดำเนินงาน" : "Workflow Progress"}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs font-mono">
              {completedMainSteps}/{totalMainSteps}
            </Badge>
            {canProgress && !canProgress.canProgress && (
              <Badge className="bg-amber-500 text-white text-[10px] px-1.5">
                {isTh ? `ติดค้าง ${canProgress.blockers.length}` : `${canProgress.blockers.length} blocked`}
              </Badge>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-2">
          <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ease-out ${isRejected ? "bg-red-500" : isCancelled ? "bg-gray-400" : "bg-gradient-to-r from-green-500 to-emerald-600"} ${!isRejected && !isCancelled && completedMainSteps < totalMainSteps ? "animate-shimmer" : ""}`}
              style={{ width: `${Math.max((completedMainSteps / totalMainSteps) * 100, 3)}%` }}
            />
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {/* SLA Summary */}
        <OverallSlaSummary
          slaDeadline={slaDeadline}
          slaTracking={(slaTrackingData || []) as SlaTrackingItem[]}
          language={language}
          currentStatus={currentStatus}
          submittedAt={submittedAt}
          completedAt={completedAt}
          events={events as any}
        />

        {/* Terminal banner */}
        {isTerminal && (
          <div className={`mb-4 p-3 rounded-lg border flex items-center gap-2 ${isRejected ? "bg-red-50 border-red-200 text-red-700" : "bg-gray-50 border-gray-200 text-gray-600"}`}>
            {isRejected ? <XCircle className="h-5 w-5 flex-shrink-0" /> : <Ban className="h-5 w-5 flex-shrink-0" />}
            <div>
              <p className="font-medium text-sm">
                {isRejected ? (isTh ? "คำขอถูกปฏิเสธ" : "Application Rejected") : (isTh ? "คำขอถูกยกเลิก" : "Application Cancelled")}
              </p>
            </div>
          </div>
        )}

        {/* Initialize button for officers */}
        {showOfficerControls && !hasGates && (
          <div className="mb-4 p-3 rounded-lg border border-dashed border-emerald-300 bg-emerald-50/50 text-center">
            <p className="text-xs text-muted-foreground mb-2">
              {isTh ? "ยังไม่ได้เริ่มต้นระบบตรวจสอบ" : "Verification not initialized"}
            </p>
            <Button size="sm" onClick={handleInitialize} disabled={initGatesMut.isPending} className="gap-1.5">
              <PlayCircle className="h-3.5 w-3.5" />
              {initGatesMut.isPending
                ? (isTh ? "กำลังเริ่มต้น..." : "Initializing...")
                : (isTh ? "เริ่มต้น Verification" : "Initialize Verification")}
            </Button>
          </div>
        )}

        {/* ═══ FLOW DIAGRAM ═══ */}
        <div className="relative">
          {flowNodes.map((node, nodeIdx) => {
            const isLastNode = nodeIdx === flowNodes.length - 1;
            const isMainStep = node.type === "main";
            const isRevision = node.type === "revision";

            let stepNumber: number | undefined;
            if (isMainStep && !["rejected", "cancelled"].includes(node.status)) {
              mainStepCounter++;
              stepNumber = mainStepCounter;
            }

            const nodeKey = `${node.status}-${nodeIdx}`;
            const hasEvents = node.events.length > 0;
            const isExpanded = expandedNodes.has(nodeKey);

            const stepSla = isMainStep ? slaMap.get(node.status) : undefined;

            // ─── Step styling ───
            let dotClass = "";
            let textClass = "";
            let StepIcon: typeof FileText;
            const dotSize = isMainStep ? "w-10 h-10" : "w-7 h-7";
            const iconSize = isMainStep ? "h-4 w-4" : "h-3 w-3";

            if (isRevision) {
              dotClass = `${node.revisionColor || "bg-amber-500"} text-white shadow-sm`;
              textClass = "text-amber-700 text-xs";
              StepIcon = node.revisionIcon || AlertTriangle;
            } else if (node.status === "rejected") {
              dotClass = "bg-red-500 text-white shadow-sm";
              textClass = "text-red-700 font-semibold";
              StepIcon = XCircle;
            } else if (node.status === "cancelled") {
              dotClass = "bg-gray-400 text-white shadow-sm";
              textClass = "text-gray-500 font-semibold";
              StepIcon = Ban;
            } else if (node.isCompleted) {
              dotClass = `${node.stepDef?.color || "bg-green-500"} text-white shadow-sm animate-step-complete`;
              textClass = "text-foreground";
              StepIcon = CheckCircle2;
            } else if (node.isCurrent) {
              dotClass = `${node.stepDef?.color || "bg-green-500"} text-white shadow-md ring-2 ring-offset-2 ring-green-400 animate-step-pulse animate-step-glow`;
              textClass = "text-foreground font-semibold";
              StepIcon = CircleDot;
            } else {
              dotClass = `${node.stepDef?.dimColor || "bg-gray-200"} text-gray-400`;
              textClass = "text-muted-foreground";
              StepIcon = Circle;
            }

            let label = "";
            if (isRevision) {
              label = isTh ? (node.revisionLabel?.th || "") : (node.revisionLabel?.en || "");
            } else if (node.stepDef) {
              label = isTh ? node.stepDef.labelTh : node.stepDef.labelEn;
            } else {
              label = getStatusLabel(node.status);
            }

            const roundSuffix = node.roundNumber && node.roundNumber > 1
              ? ` (${isTh ? `รอบที่ ${node.roundNumber}` : `Round ${node.roundNumber}`})`
              : "";

            const lineColor = node.isCompleted ? "bg-green-300 animate-connector-grow" : isRevision ? "bg-amber-200" : "bg-gray-200";

            // Check if this step has a hop-out (external dependency)
            const gate = isMainStep ? getGateForStep(node.status) : null;
            const hopOutDef = isMainStep ? node.stepDef?.hopOut : undefined;
            const isHopOutStep = !!hopOutDef;
            const isWaitingExternal = isHopOutStep && (node.isCurrent || (gate && gate.status !== "passed" && gate.status !== "waived" && gate.status !== "not_required"));

            return (
              <div key={nodeKey} className={`relative animate-step-slide-in ${node.isCurrent ? 'animate-step-slide-in' : ''}`} style={{ animationDelay: `${nodeIdx * 60}ms`, animationFillMode: 'both' }}>
                {/* Connector line */}
                {!isLastNode && (
                  <div
                    className={`absolute w-[2px] ${lineColor}`}
                    style={{
                      left: "19px",
                      top: isMainStep ? "40px" : "28px",
                      bottom: "-8px",
                    }}
                  />
                )}

                {/* ─── Main step row ─── */}
                <Collapsible open={isExpanded} onOpenChange={() => toggleNode(nodeKey)}>
                  <CollapsibleTrigger asChild>
                    <div className={`relative flex gap-3 ${isRevision ? "pb-1 ml-0" : "pb-2"} cursor-pointer group`}>
                      {/* Step circle */}
                      <div className="flex-shrink-0 flex flex-col items-center" style={{ width: "40px" }}>
                        <div className={`relative z-10 ${dotSize} rounded-full ${dotClass} flex items-center justify-center transition-all duration-300 group-hover:scale-110`}>
                          {isMainStep && node.isPending && stepNumber ? (
                            <span className="text-xs font-bold">{stepNumber}</span>
                          ) : (
                            <StepIcon className={iconSize} />
                          )}
                        </div>
                      </div>

                      {/* Step content */}
                      <div className={`flex-1 min-w-0 ${isMainStep ? "pt-1.5" : "pt-0.5"}`}>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                            {isMainStep && stepNumber && (
                              <span className={`text-xs font-mono flex-shrink-0 ${node.isPending ? "text-muted-foreground" : "text-green-700"}`}>
                                {stepNumber}.
                              </span>
                            )}
                            {isRevision && (
                              <span className="text-xs font-mono text-amber-600 flex-shrink-0">↳</span>
                            )}
                            <p className={`text-sm ${textClass} truncate`}>
                              {label}{roundSuffix}
                            </p>
                            {isMainStep && node.isCompleted && !["rejected", "cancelled"].includes(node.status) && (
                              <CheckCircle2 className="h-3.5 w-3.5 text-green-500 flex-shrink-0" />
                            )}
                            {node.isCurrent && !isTerminal && (
                              <Badge className="text-[9px] py-0 px-1.5 bg-green-100 text-green-700 border-green-300 flex-shrink-0 animate-badge-pop">
                                {isTh ? "ขั้นตอนปัจจุบัน" : "Current"}
                              </Badge>
                            )}
                            {/* Hop-out indicator */}
                            {isHopOutStep && isWaitingExternal && !node.isCompleted && (
                              <Badge className="text-[9px] py-0 px-1.5 bg-orange-100 text-orange-700 border-orange-300 flex-shrink-0 gap-0.5">
                                <Pause className="h-2.5 w-2.5" />
                                {isTh ? "รอหน่วยงานภายนอก" : "Waiting External"}
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            {hasEvents && node.events[node.events.length - 1] && (
                              <span className="text-[10px] text-muted-foreground hidden sm:inline">
                                {formatDate(node.events[node.events.length - 1].createdAt)}
                              </span>
                            )}
                            {(hasEvents || isHopOutStep) && (
                              isExpanded
                                ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" />
                                : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                            )}
                          </div>
                        </div>

                        {/* SLA indicator */}
                        {stepSla && isMainStep && (node.isCurrent || node.isCompleted) && (
                          <SlaStepBadge slaItem={stepSla} language={language} />
                        )}

                        {/* Step Duration Analytics */}
                        {isMainStep && node.isCompleted && (() => {
                          const dur = durationMap.get(node.status);
                          const avg = avgDurationMap.get(node.status);
                          if (!dur && !avg) return null;
                          const durationDays = dur ? Math.round((dur.durationMs / (1000 * 60 * 60 * 24)) * 10) / 10 : null;
                          const avgDays = avg ? avg.avgDurationDays : null;
                          const isFaster = durationDays !== null && avgDays !== null && durationDays <= avgDays;
                          return (
                            <div className="mt-0.5 flex items-center gap-2 text-[10px]">
                              {durationDays !== null && (
                                <span className="flex items-center gap-0.5 text-muted-foreground">
                                  <Timer className="h-2.5 w-2.5" />
                                  {isTh ? `ใช้เวลา ${durationDays} วัน` : `${durationDays}d`}
                                </span>
                              )}
                              {avgDays !== null && (
                                <span className={`flex items-center gap-0.5 px-1 py-0.5 rounded ${isFaster ? 'text-green-600 bg-green-50' : 'text-amber-600 bg-amber-50'}`}>
                                  {isFaster ? <CheckCircle2 className="h-2.5 w-2.5" /> : <AlertCircle className="h-2.5 w-2.5" />}
                                  {isTh
                                    ? `เฉลี่ย ${avgDays} วัน`
                                    : `avg ${avgDays}d`}
                                </span>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  </CollapsibleTrigger>

                  {/* ─── Collapsible content ─── */}
                  <CollapsibleContent className="workflow-collapsible-content data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-top-2 duration-200">
                    <div className="ml-[52px] mb-3 space-y-2">
                      {/* Hop-out panel: External Verification agencies */}
                      {isHopOutStep && hopOutDef?.type === "external_verification" && (
                        <div className="rounded-lg border border-teal-200 bg-teal-50/50 p-3 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <ArrowRightLeft className="h-3.5 w-3.5 text-teal-600" />
                              <span className="text-xs font-medium text-teal-700">
                                {isTh ? "ตรวจสอบหน่วยงานภายนอก" : "External Agency Checks"}
                              </span>
                            </div>
                            {showOfficerControls && hasGates && (
                              <Button
                                variant="outline" size="sm"
                                onClick={(e) => { e.stopPropagation(); handleRunAll(); }}
                                disabled={runAllMut.isPending}
                                className="h-6 px-2 text-[10px] gap-1 border-teal-300"
                              >
                                <RefreshCw className={`h-3 w-3 ${runAllMut.isPending ? "animate-spin" : ""}`} />
                                {isTh ? "ตรวจทั้งหมด" : "Check All"}
                              </Button>
                            )}
                          </div>

                          {/* Agency list */}
                          {(hopOutDef.agencies || []).map(agencyCode => {
                            const agency = AGENCY_INFO[agencyCode];
                            const ext = extMap.get(agencyCode);
                            const AgencyIcon = agency?.icon || Shield;
                            const statusInfo = ext ? (GATE_STATUS_INFO[ext.status] || GATE_STATUS_INFO.pending) : GATE_STATUS_INFO.pending;

                            return (
                              <div key={agencyCode} className="flex items-center justify-between p-2 rounded-md bg-white border border-teal-100">
                                <div className="flex items-center gap-2 min-w-0">
                                  <div className={`p-1 rounded ${ext?.status === "passed" ? "bg-emerald-100 text-emerald-600" : ext?.status === "failed" || ext?.status === "error" ? "bg-red-100 text-red-600" : "bg-gray-100 text-gray-500"}`}>
                                    <AgencyIcon className="h-3.5 w-3.5" />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-xs font-medium truncate">{isTh ? agency?.labelTh : agency?.labelEn}</p>
                                    {ext?.notes && <p className="text-[10px] text-muted-foreground truncate">{ext.notes}</p>}
                                    {ext?.errorMessage && <p className="text-[10px] text-red-500 truncate">{ext.errorMessage}</p>}
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5 flex-shrink-0">
                                  <Badge variant="outline" className={`text-[10px] py-0 px-1.5 gap-0.5 ${statusInfo.color}`}>
                                    {ext?.status === "passed" ? <CheckCircle2 className="h-2.5 w-2.5" /> :
                                     ext?.status === "failed" || ext?.status === "error" ? <XCircle className="h-2.5 w-2.5" /> :
                                     ext?.status === "in_progress" ? <Loader2 className="h-2.5 w-2.5 animate-spin" /> :
                                     <Clock className="h-2.5 w-2.5" />}
                                    {isTh ? statusInfo.labelTh : statusInfo.labelEn}
                                  </Badge>
                                  {showOfficerControls && ext && ext.status !== "passed" && (
                                    <Button
                                      variant="ghost" size="sm"
                                      onClick={(e) => { e.stopPropagation(); handleRunSingle(agencyCode); }}
                                      disabled={runAgencyMut.isPending}
                                      className="h-5 px-1.5 text-[10px]"
                                    >
                                      <RefreshCw className={`h-2.5 w-2.5 ${runAgencyMut.isPending ? "animate-spin" : ""}`} />
                                    </Button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Hop-out panel: Field Inspection */}
                      {isHopOutStep && hopOutDef?.type === "field_inspection" && (
                        <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <TreePine className="h-3.5 w-3.5 text-emerald-600" />
                              <span className="text-xs font-medium text-emerald-700">
                                {isTh ? "ตรวจสอบพื้นที่" : "Field Inspection"}
                              </span>
                            </div>
                            {showOfficerControls && gate && gate.status !== "passed" && gate.status !== "waived" && (
                              <Button
                                variant="outline" size="sm"
                                onClick={(e) => { e.stopPropagation(); setQuickScheduleDialog(true); }}
                                className="h-6 px-2 text-[10px] gap-1 border-emerald-300 text-emerald-700 hover:bg-emerald-100"
                              >
                                <Plus className="h-3 w-3" />
                                {isTh ? "นัดตรวจสอบ" : "Schedule"}
                              </Button>
                            )}
                          </div>
                          {gate && (
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className={`text-[10px] gap-0.5 ${(GATE_STATUS_INFO[gate.status] || GATE_STATUS_INFO.pending).color}`}>
                                {gate.status === "passed" ? <CheckCircle2 className="h-2.5 w-2.5" /> :
                                 gate.status === "waived" ? <Ban className="h-2.5 w-2.5" /> :
                                 <Clock className="h-2.5 w-2.5" />}
                                {isTh ? (GATE_STATUS_INFO[gate.status] || GATE_STATUS_INFO.pending).labelTh : (GATE_STATUS_INFO[gate.status] || GATE_STATUS_INFO.pending).labelEn}
                              </Badge>
                              {isAdmin && gate.status !== "passed" && gate.status !== "waived" && (
                                <Button
                                  variant="ghost" size="sm"
                                  onClick={(e) => { e.stopPropagation(); setWaiveDialog({ gateType: "field_inspection" }); }}
                                  className="h-5 px-1.5 text-[10px]"
                                >
                                  {isTh ? "ยกเว้น" : "Waive"}
                                </Button>
                              )}
                            </div>
                          )}
                          {/* Show existing inspections summary */}
                          {inspections && inspections.length > 0 && (
                            <div className="space-y-1">
                              {inspections.slice(0, 2).map((insp: any) => (
                                <div key={insp.id} className="flex items-center justify-between p-1.5 rounded bg-white border border-emerald-100">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <Calendar className="h-3 w-3 text-emerald-500 flex-shrink-0" />
                                    <span className="text-[10px] truncate">
                                      {new Date(insp.scheduledDate).toLocaleDateString(isTh ? "th-TH" : "en-US", { day: "numeric", month: "short" })}
                                    </span>
                                  </div>
                                  <Badge variant="outline" className={`text-[9px] py-0 px-1 ${
                                    insp.status === "completed" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                                    insp.status === "scheduled" ? "bg-blue-50 text-blue-700 border-blue-200" :
                                    insp.status === "cancelled" ? "bg-red-50 text-red-700 border-red-200" :
                                    "bg-gray-50 text-gray-700 border-gray-200"
                                  }`}>
                                    {insp.status === "completed" ? (isTh ? "เสร็จ" : "Done") :
                                     insp.status === "scheduled" ? (isTh ? "นัดแล้ว" : "Scheduled") :
                                     insp.status === "cancelled" ? (isTh ? "ยกเลิก" : "Cancelled") :
                                     (isTh ? "รอ" : "Pending")}
                                  </Badge>
                                </div>
                              ))}
                              {inspections.length > 2 && (
                                <p className="text-[10px] text-muted-foreground text-center">
                                  {isTh ? `+${inspections.length - 2} รายการเพิ่มเติม` : `+${inspections.length - 2} more`}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Hop-out panel: Governor/Committee */}
                      {isHopOutStep && (hopOutDef?.type === "governor_approval" || hopOutDef?.type === "committee_approval") && (
                        <div className={`rounded-lg border p-3 ${hopOutDef.type === "governor_approval" ? "border-purple-200 bg-purple-50/50" : "border-amber-200 bg-amber-50/50"}`}>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <ExternalLink className={`h-3.5 w-3.5 ${hopOutDef.type === "governor_approval" ? "text-purple-600" : "text-amber-600"}`} />
                              <span className={`text-xs font-medium ${hopOutDef.type === "governor_approval" ? "text-purple-700" : "text-amber-700"}`}>
                                {isTh ? hopOutDef.labelTh : hopOutDef.labelEn}
                              </span>
                            </div>
                            {gate && (
                              <Badge variant="outline" className={`text-[10px] gap-0.5 ${(GATE_STATUS_INFO[gate.status] || GATE_STATUS_INFO.pending).color}`}>
                                {gate.status === "passed" ? <CheckCircle2 className="h-2.5 w-2.5" /> :
                                 gate.status === "waived" ? <Ban className="h-2.5 w-2.5" /> :
                                 <Clock className="h-2.5 w-2.5" />}
                                {isTh ? (GATE_STATUS_INFO[gate.status] || GATE_STATUS_INFO.pending).labelTh : (GATE_STATUS_INFO[gate.status] || GATE_STATUS_INFO.pending).labelEn}
                              </Badge>
                            )}
                          </div>
                          {isAdmin && gate && gate.status !== "passed" && gate.status !== "waived" && (
                            <Button
                              variant="ghost" size="sm"
                              onClick={(e) => { e.stopPropagation(); setWaiveDialog({ gateType: hopOutDef.type }); }}
                              className="mt-1 h-5 px-1.5 text-[10px]"
                            >
                              {isTh ? "ยกเว้น" : "Waive"}
                            </Button>
                          )}
                        </div>
                      )}

                      {/* Event details */}
                      {hasEvents && (
                        <div className="space-y-1.5">
                          {node.events.map((event) => (
                            <div key={event.id} className={`p-2.5 rounded-lg border ${isRevision ? "bg-amber-50/50 border-amber-200" : "bg-muted/50 border-border"}`}>
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                  {event.actorName && (
                                    <p className="text-[11px] text-muted-foreground">
                                      <span className="inline-flex items-center gap-1">
                                        <UserCheck className="h-3 w-3" />
                                        {event.actorName}
                                      </span>
                                      {event.actorRole && (
                                        <Badge variant="outline" className="ml-1 text-[9px] py-0 px-1">
                                          {getRoleLabel(event.actorRole)}
                                        </Badge>
                                      )}
                                    </p>
                                  )}
                                  {event.fromStatus && event.toStatus && event.fromStatus !== event.toStatus && (
                                    <div className="flex items-center gap-1 mt-1 flex-wrap">
                                      <Badge variant="outline" className="text-[9px] py-0 px-1">
                                        {getStatusLabel(event.fromStatus)}
                                      </Badge>
                                      <ArrowRight className="h-2.5 w-2.5 text-muted-foreground flex-shrink-0" />
                                      <Badge variant="secondary" className="text-[9px] py-0 px-1">
                                        {getStatusLabel(event.toStatus)}
                                      </Badge>
                                    </div>
                                  )}
                                </div>
                                <span className="text-[10px] text-muted-foreground whitespace-nowrap flex-shrink-0">
                                  {formatDate(event.createdAt)}
                                </span>
                              </div>
                              {event.comment && (
                                <div className="mt-1.5 p-2 rounded-md bg-background border border-border">
                                  <p className="text-[11px] text-muted-foreground leading-relaxed">{event.comment}</p>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              </div>
            );
          })}
        </div>

        {/* Blockers warning */}
        {canProgress && !canProgress.canProgress && canProgress.blockers.length > 0 && (
          <div className="mt-4 bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm">
            <div className="flex items-start gap-2 text-amber-800">
              <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-xs">{isTh ? "ไม่สามารถอนุมัติคำขอได้" : "Cannot approve application"}</p>
                <ul className="mt-1 space-y-0.5 text-[11px]">
                  {canProgress.blockers.map((b: string, i: number) => (
                    <li key={i}>• {b}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </CardContent>

      {/* Waive Dialog */}
      <Dialog open={!!waiveDialog} onOpenChange={() => setWaiveDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isTh ? "ยกเว้น Verification Gate" : "Waive Verification Gate"}</DialogTitle>
            <DialogDescription>
              {isTh ? "กรุณาระบุเหตุผลในการยกเว้น Gate นี้ การยกเว้นจะถูกบันทึกใน Audit Log" : "Please provide a reason for waiving this gate. This will be recorded in the audit log."}
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={waiveReason}
            onChange={e => setWaiveReason(e.target.value)}
            placeholder={isTh ? "เหตุผลในการยกเว้น..." : "Reason for waiving..."}
            rows={3}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setWaiveDialog(null)}>{isTh ? "ยกเลิก" : "Cancel"}</Button>
            <Button
              onClick={() => {
                if (!waiveDialog || !waiveReason.trim()) {
                  toast.error(isTh ? "กรุณาระบุเหตุผล" : "Please provide a reason");
                  return;
                }
                waiveMut.mutate({
                  applicationId,
                  gateType: waiveDialog.gateType,
                  reason: waiveReason,
                });
              }}
              disabled={waiveMut.isPending}
            >
              {waiveMut.isPending ? (isTh ? "กำลังบันทึก..." : "Saving...") : (isTh ? "ยืนยันยกเว้น" : "Confirm Waive")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Quick Schedule Inspection Dialog */}
      <Dialog open={quickScheduleDialog} onOpenChange={setQuickScheduleDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-emerald-600" />
              {isTh ? "นัดหมายตรวจสอบพื้นที่" : "Schedule Field Inspection"}
            </DialogTitle>
            <DialogDescription>
              {isTh ? "กรอกข้อมูลการนัดหมายตรวจสอบพื้นที่" : "Fill in field inspection details"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>{isTh ? "ชื่อผู้ตรวจสอบ" : "Inspector Name"} <span className="text-red-500">*</span></Label>
              <Input
                value={quickScheduleForm.inspectorName}
                onChange={e => setQuickScheduleForm(p => ({ ...p, inspectorName: e.target.value }))}
                placeholder={isTh ? "ชื่อ-นามสกุล ผู้ตรวจสอบ" : "Inspector full name"}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>{isTh ? "วันที่" : "Date"} <span className="text-red-500">*</span></Label>
                <Input
                  type="date"
                  value={quickScheduleForm.scheduledDate}
                  onChange={e => setQuickScheduleForm(p => ({ ...p, scheduledDate: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>{isTh ? "เวลา" : "Time"}</Label>
                <Input
                  type="time"
                  value={quickScheduleForm.scheduledTime}
                  onChange={e => setQuickScheduleForm(p => ({ ...p, scheduledTime: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>{isTh ? "สถานที่ตรวจสอบ" : "Location"}</Label>
              <Input
                value={quickScheduleForm.location}
                onChange={e => setQuickScheduleForm(p => ({ ...p, location: e.target.value }))}
                placeholder={isTh ? "ระบุสถานที่ตรวจสอบ" : "Inspection location"}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setQuickScheduleDialog(false)}>
              {isTh ? "ยกเลิก" : "Cancel"}
            </Button>
            <Button
              onClick={() => {
                if (!quickScheduleForm.inspectorName || !quickScheduleForm.scheduledDate) {
                  toast.error(isTh ? "กรุณากรอกชื่อผู้ตรวจสอบและวันที่" : "Please fill inspector name and date");
                  return;
                }
                const scheduledDate = new Date(`${quickScheduleForm.scheduledDate}T${quickScheduleForm.scheduledTime}:00`);
                scheduleInspectionMut.mutate({
                  applicationId,
                  applicationNumber: `APP-${applicationId}`,
                  applicantId: 0,
                  applicantName: quickScheduleForm.inspectorName,
                  scheduledDate,
                  location: quickScheduleForm.location || undefined,
                });
              }}
              disabled={scheduleInspectionMut.isPending}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {scheduleInspectionMut.isPending ? (isTh ? "กำลังบันทึก..." : "Saving...") : (isTh ? "นัดหมาย" : "Schedule")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
