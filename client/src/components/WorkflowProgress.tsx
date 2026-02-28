import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  FileText, CheckCircle2, XCircle, Send, UserCheck, AlertTriangle,
  CreditCard, ArrowRight, Loader2, GitBranch, Shield, ChevronDown, ChevronUp,
  CircleDot, Circle, Ban, RotateCcw, RefreshCw, Clock, Timer, AlertCircle,
  Building2, TreePine,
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
}

const ALL_STEPS: WorkflowStepDef[] = [
  { status: "draft", labelTh: "ร่างคำขอ", labelEn: "Draft", icon: FileText, color: "bg-slate-500", dimColor: "bg-slate-200" },
  { status: "submitted", labelTh: "ยื่นคำขอ", labelEn: "Submitted", icon: Send, color: "bg-blue-500", dimColor: "bg-blue-100" },
  { status: "under_review", labelTh: "ตรวจสอบเอกสาร", labelEn: "Document Review", icon: Shield, color: "bg-indigo-500", dimColor: "bg-indigo-100" },
  { status: "pending_verification", labelTh: "รอตรวจสอบหน่วยงานภายนอก", labelEn: "External Verification", icon: Building2, color: "bg-teal-500", dimColor: "bg-teal-100" },
  { status: "pending_inspection", labelTh: "รอตรวจสอบพื้นที่", labelEn: "Field Inspection", icon: TreePine, color: "bg-emerald-400", dimColor: "bg-emerald-100" },
  { status: "officer_approved", labelTh: "เจ้าหน้าที่อนุมัติ", labelEn: "Officer Approved", icon: UserCheck, color: "bg-emerald-500", dimColor: "bg-emerald-100" },
  { status: "governor_review", labelTh: "ส่งผู้ว่าราชการจังหวัด", labelEn: "Governor Review", icon: ArrowRight, color: "bg-purple-500", dimColor: "bg-purple-100" },
  { status: "governor_approved", labelTh: "ผู้ว่าฯ อนุมัติ", labelEn: "Governor Approved", icon: CheckCircle2, color: "bg-purple-600", dimColor: "bg-purple-100" },
  { status: "committee_review", labelTh: "ส่งคณะกรรมการ", labelEn: "Committee Review", icon: ArrowRight, color: "bg-amber-500", dimColor: "bg-amber-100" },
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

// ─── A rendered flow node (either a main step or a revision sub-step) ───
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

// ─── SLA tracking item type ───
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

// ─── SLA Status Badge ───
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
    statusColor = "text-green-600 bg-green-50 border-green-200";
    statusIcon = <Clock className="h-3 w-3" />;
    statusText = language === "th" ? `เหลือ ${daysRemaining} วัน` : `${daysRemaining}d left`;
  }

  return (
    <div className={`mt-1.5 flex items-center gap-2 ${statusColor}`}>
      <div className={`flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded border ${statusColor}`}>
        {statusIcon}
        <span>{statusText}</span>
      </div>
      {/* Mini progress bar */}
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
  slaDeadline,
  slaTracking,
  language,
  currentStatus,
  submittedAt,
  completedAt,
  events,
}: {
  slaDeadline?: string | Date | null;
  slaTracking: SlaTrackingItem[];
  language: string;
  currentStatus: string;
  submittedAt?: string | Date | null;
  completedAt?: string | Date | null;
  events?: Array<{ action: string; toStatus?: string | null; createdAt: Date | string }> | null;
}) {
  // Determine if the application is fully completed
  const terminalStatuses = ["permit_issued", "approved", "rejected", "cancelled", "expired"];
  const isCompleted = terminalStatuses.includes(currentStatus);
  const isPermitIssued = currentStatus === "permit_issued" || currentStatus === "approved";
  const isRejected = currentStatus === "rejected";
  const isCancelled = currentStatus === "cancelled";

  // Always show for completed applications even without SLA data
  if (!isCompleted && !slaDeadline && slaTracking.length === 0) return null;

  const now = new Date();
  const deadline = slaDeadline ? new Date(slaDeadline) : null;

  // Find the completion date from multiple sources (priority order):
  // 1. completedAt field from application
  // 2. Latest completedAt from SLA tracking items
  // 3. createdAt of the terminal status event from workflow events
  // 4. Fallback to "now" for completed apps (shouldn't happen in production)
  let completionDate: Date | null = null;
  if (isCompleted) {
    if (completedAt) {
      completionDate = new Date(completedAt);
    } else if (slaTracking.length > 0) {
      const completedItems = slaTracking.filter(s => s.completedAt);
      if (completedItems.length > 0) {
        completionDate = completedItems.reduce((latest, item) => {
          const d = new Date(item.completedAt!);
          return d > latest ? d : latest;
        }, new Date(0));
      }
    }
    // Try to find from workflow events
    if (!completionDate && events && events.length > 0) {
      const terminalEvent = events.find(e => e.toStatus === currentStatus);
      if (terminalEvent) {
        completionDate = new Date(terminalEvent.createdAt);
      }
    }
    // Final fallback for completed apps
    if (!completionDate) {
      completionDate = now;
    }
  }

  // Calculate start date (from submittedAt or earliest SLA tracking)
  let startDate: Date | null = submittedAt ? new Date(submittedAt) : null;
  if (!startDate && slaTracking.length > 0) {
    startDate = slaTracking.reduce((earliest, item) => {
      const d = new Date(item.startedAt);
      return d < earliest ? d : earliest;
    }, new Date());
  }
  // Fallback: use earliest workflow event
  if (!startDate && events && events.length > 0) {
    const submitEvent = events.find(e => e.toStatus === "submitted");
    if (submitEvent) {
      startDate = new Date(submitEvent.createdAt);
    }
  }

  // Calculate SLA limit in days
  const slaLimitDays = deadline && startDate
    ? Math.ceil((deadline.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
    : 90; // default 90 days

  // Calculate total days used
  const endDate = completionDate || now;
  const totalDaysUsed = startDate
    ? Math.max(1, Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)))
    : null;

  // For in-progress: days remaining
  const daysRemaining = deadline && !isCompleted
    ? Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    : null;

  // For completed: days saved or exceeded
  const daysDiff = isCompleted && totalDaysUsed !== null
    ? slaLimitDays - totalDaysUsed
    : null;

  // Calculate overall SLA stats
  const completedSteps = slaTracking.filter(s => s.status === "completed" || s.completedAt);
  const activeSteps = slaTracking.filter(s => !s.completedAt && s.status !== "completed" && s.status !== "paused");
  const overdueSteps = slaTracking.filter(s => {
    if (s.completedAt || s.status === "completed" || s.status === "paused") return false;
    return new Date(s.dueAt).getTime() < now.getTime();
  });
  const warningSteps = activeSteps.filter(s => {
    const dr = Math.ceil((new Date(s.dueAt).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return dr > 0 && dr <= 7;
  });

  // Overall status color
  let overallColor = "border-green-200 bg-green-50/50";
  let overallTextColor = "text-green-700";
  let overallIcon = <Clock className="h-4 w-4 text-green-600" />;

  if (isCompleted) {
    if (isPermitIssued) {
      if (daysDiff !== null && daysDiff >= 0) {
        // Completed within SLA
        overallColor = "border-green-200 bg-green-50/50";
        overallTextColor = "text-green-700";
        overallIcon = <CheckCircle2 className="h-4 w-4 text-green-600" />;
      } else {
        // Completed but exceeded SLA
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
  } else if (overdueSteps.length > 0 || (daysRemaining !== null && daysRemaining < 0)) {
    overallColor = "border-red-200 bg-red-50/50";
    overallTextColor = "text-red-700";
    overallIcon = <AlertCircle className="h-4 w-4 text-red-600" />;
  } else if (warningSteps.length > 0 || (daysRemaining !== null && daysRemaining <= 7)) {
    overallColor = "border-amber-200 bg-amber-50/50";
    overallTextColor = "text-amber-700";
    overallIcon = <AlertTriangle className="h-4 w-4 text-amber-600" />;
  }

  return (
    <div className={`rounded-lg border p-3 mb-3 ${overallColor}`}>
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

      {/* Completed application: show summary */}
      {isCompleted && totalDaysUsed !== null && (
        <div className="mt-2 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className={overallTextColor}>
              {language === "th"
                ? `ใช้เวลาทั้งสิ้น ${totalDaysUsed} วัน`
                : `Total time: ${totalDaysUsed} days`}
            </span>
            <span className="text-xs text-muted-foreground">
              {language === "th"
                ? `SLA กำหนด ${slaLimitDays} วัน`
                : `SLA limit: ${slaLimitDays} days`}
            </span>
          </div>
          {daysDiff !== null && (
            <div className={`flex items-center gap-1.5 text-xs font-medium ${
              daysDiff >= 0 ? "text-green-600" : "text-red-600"
            }`}>
              {daysDiff >= 0
                ? <CheckCircle2 className="h-3.5 w-3.5" />
                : <AlertCircle className="h-3.5 w-3.5" />}
              <span>
                {daysDiff >= 0
                  ? (language === "th"
                    ? `เร็วกว่า SLA ${daysDiff} วัน`
                    : `${daysDiff} days ahead of SLA`)
                  : (language === "th"
                    ? `ช้ากว่า SLA ${Math.abs(daysDiff)} วัน`
                    : `${Math.abs(daysDiff)} days behind SLA`)}
              </span>
            </div>
          )}
          {/* Completed progress bar - always full */}
          <div className="w-full h-2 bg-white/60 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                daysDiff !== null && daysDiff >= 0 ? "bg-green-500" : "bg-amber-500"
              }`}
              style={{ width: "100%" }}
            />
          </div>
        </div>
      )}

      {/* In-progress application: show remaining days */}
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
                {language === "th"
                  ? `ใช้ไปแล้ว ${totalDaysUsed} / ${slaLimitDays} วัน`
                  : `Used ${totalDaysUsed} / ${slaLimitDays} days`}
              </span>
            )}
          </div>
          {/* In-progress progress bar */}
          <div className="w-full h-2 bg-white/60 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                daysRemaining < 0 ? "bg-red-500" : daysRemaining <= 7 ? "bg-amber-500" : "bg-green-500"
              }`}
              style={{
                width: `${Math.min(100, Math.max(5, totalDaysUsed !== null ? (totalDaysUsed / slaLimitDays) * 100 : (daysRemaining < 0 ? 100 : ((slaLimitDays - daysRemaining) / slaLimitDays) * 100)))}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Step-level SLA summary */}
      {slaTracking.length > 0 && (
        <div className="mt-2 flex items-center gap-3 text-[10px] flex-wrap">
          {completedSteps.length > 0 && (
            <span className="flex items-center gap-1 text-green-600">
              <CheckCircle2 className="h-3 w-3" /> {completedSteps.length} {language === "th" ? "เสร็จ" : "done"}
            </span>
          )}
          {!isCompleted && activeSteps.length > 0 && (
            <span className="flex items-center gap-1 text-blue-600">
              <CircleDot className="h-3 w-3" /> {activeSteps.length} {language === "th" ? "กำลังดำเนินการ" : "active"}
            </span>
          )}
          {!isCompleted && overdueSteps.length > 0 && (
            <span className="flex items-center gap-1 text-red-600">
              <AlertCircle className="h-3 w-3" /> {overdueSteps.length} {language === "th" ? "เกินกำหนด" : "overdue"}
            </span>
          )}
          {!isCompleted && warningSteps.length > 0 && overdueSteps.length === 0 && (
            <span className="flex items-center gap-1 text-amber-600">
              <AlertTriangle className="h-3 w-3" /> {warningSteps.length} {language === "th" ? "ใกล้ครบ" : "warning"}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export { SERVICE_WORKFLOW, ALL_STEPS };

export function WorkflowProgress({
  applicationId,
  serviceType,
  currentStatus,
  slaDeadline,
  submittedAt,
  completedAt,
}: {
  applicationId: number;
  serviceType: ServiceType;
  currentStatus: string;
  slaDeadline?: string | Date | null;
  submittedAt?: string | Date | null;
  completedAt?: string | Date | null;
}) {
  const { language } = useI18n();
  const { data: events, isLoading } = trpc.application.timeline.useQuery({ id: applicationId });
  const { data: slaTrackingData } = trpc.sla.getByApplication.useQuery(
    { applicationId },
    { enabled: applicationId > 0 }
  );
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());

  const toggleNode = (nodeKey: string) => {
    setExpandedNodes(prev => {
      const next = new Set(prev);
      if (next.has(nodeKey)) next.delete(nodeKey);
      else next.add(nodeKey);
      return next;
    });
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

  const formatDate = (date: string | Date) => {
    const d = new Date(date);
    if (language === "th") {
      return d.toLocaleDateString("th-TH", {
        year: "2-digit", month: "short", day: "numeric",
      });
    }
    return d.toLocaleDateString("en-US", {
      year: "2-digit", month: "short", day: "numeric",
    });
  };

  // Build SLA map: workflowStep → SlaTrackingItem
  const slaMap = useMemo(() => {
    const map = new Map<string, SlaTrackingItem>();
    if (slaTrackingData) {
      for (const item of slaTrackingData as SlaTrackingItem[]) {
        // Keep the latest tracking per step
        const existing = map.get(item.workflowStep);
        if (!existing || new Date(item.startedAt) > new Date(existing.startedAt)) {
          map.set(item.workflowStep, item);
        }
      }
    }
    return map;
  }, [slaTrackingData]);

  // ─── Build the dynamic flow nodes from timeline events ───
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
          if (existingCount > 0) {
            statusCountMap[toStatus] = existingCount + 1;
          }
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
        if (matchingTraces.length > 1) {
          roundNumber = matchingTraces.length;
        }
      }

      sortedEvents.forEach(e => {
        if (e.toStatus === step.status && !stepEvents.find(x => x.id === e.id)) {
          stepEvents.push(e);
        }
        if (step.status === "draft" && e.fromStatus === "draft" && e.toStatus === "submitted") {
          if (!stepEvents.find(x => x.id === e.id)) {
            stepEvents.push(e);
          }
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

      if (isCompleted || isCurrent || (isTerminal && step.status === currentStatus)) {
        const revisionNodes: FlowNode[] = [];

        for (const trace of statusTrace) {
          if (["additional_docs_required", "revision_required", "resubmitted"].includes(trace.status)) {
            const revEvent = trace.events[0];
            if (revEvent) {
              const fromStatus = revEvent.fromStatus;
              if (fromStatus === step.status ||
                  (trace.status === "resubmitted" && ["additional_docs_required", "revision_required"].includes(fromStatus || ""))) {
                const revDef = REVISION_STEPS[trace.status];
                if (revDef) {
                  revisionNodes.push({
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

        nodes.push(...revisionNodes);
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

  const mainNodes = flowNodes.filter(n => n.type === "main" && !["rejected", "cancelled"].includes(n.status));
  const workflowStatuses = SERVICE_WORKFLOW[serviceType] || SERVICE_WORKFLOW.section_4_1_regional;
  const totalMainSteps = workflowStatuses.length;
  const completedMainSteps = mainNodes.filter(n => n.isCompleted && workflowStatuses.includes(n.status)).length;

  let mainStepCounter = 0;

  return (
    <Card className="overflow-visible">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <GitBranch className="h-5 w-5 text-green-600" />
          {language === "th" ? "ความคืบหน้าในการดำเนินงาน" : "Workflow Progress"}
          <Badge variant="secondary" className="text-xs ml-1">
            {completedMainSteps}/{totalMainSteps}
          </Badge>
        </CardTitle>
        <div className="mt-2">
          <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${isRejected ? "bg-red-500" : isCancelled ? "bg-gray-400" : "bg-gradient-to-r from-green-500 to-emerald-600"}`}
              style={{ width: `${Math.max((completedMainSteps / totalMainSteps) * 100, 5)}%` }}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Overall SLA Summary - integrated into workflow progress */}
        <OverallSlaSummary
          slaDeadline={slaDeadline}
          slaTracking={(slaTrackingData || []) as SlaTrackingItem[]}
          language={language}
          currentStatus={currentStatus}
          submittedAt={submittedAt}
          completedAt={completedAt}
          events={events as any}
        />

        {/* Rejected/Cancelled banner */}
        {isTerminal && (
          <div className={`mb-4 p-3 rounded-lg border flex items-center gap-2 ${isRejected ? "bg-red-50 border-red-200 text-red-700" : "bg-gray-50 border-gray-200 text-gray-600"}`}>
            {isRejected ? <XCircle className="h-5 w-5 flex-shrink-0" /> : <Ban className="h-5 w-5 flex-shrink-0" />}
            <div>
              <p className="font-medium text-sm">
                {isRejected
                  ? (language === "th" ? "คำขอถูกปฏิเสธ" : "Application Rejected")
                  : (language === "th" ? "คำขอถูกยกเลิก" : "Application Cancelled")}
              </p>
              {flowNodes.filter(n => n.status === currentStatus).flatMap(n => n.events).map(e => (
                e.comment && <p key={e.id} className="text-xs mt-1 opacity-80">{e.comment}</p>
              ))}
            </div>
          </div>
        )}

        {/* Flow nodes */}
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

            // Get SLA data for this step
            const stepSla = isMainStep ? slaMap.get(node.status) : undefined;

            let dotClass = "";
            let textClass = "";
            let StepIcon: typeof FileText;
            const dotSize = isMainStep ? "w-10 h-10" : "w-8 h-8";
            const iconSize = isMainStep ? "h-4 w-4" : "h-3.5 w-3.5";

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
              dotClass = `${node.stepDef?.color || "bg-green-500"} text-white shadow-sm`;
              textClass = "text-foreground";
              StepIcon = CheckCircle2;
            } else if (node.isCurrent) {
              dotClass = `${node.stepDef?.color || "bg-green-500"} text-white shadow-md ring-2 ring-offset-2 ring-green-400`;
              textClass = "text-foreground font-semibold";
              StepIcon = CircleDot;
            } else {
              dotClass = `${node.stepDef?.dimColor || "bg-gray-200"} text-gray-400`;
              textClass = "text-muted-foreground";
              StepIcon = Circle;
            }

            let label = "";
            if (isRevision) {
              label = language === "th" ? (node.revisionLabel?.th || "") : (node.revisionLabel?.en || "");
            } else if (node.stepDef) {
              label = language === "th" ? node.stepDef.labelTh : node.stepDef.labelEn;
            } else {
              label = getStatusLabel(node.status);
            }

            const roundSuffix = node.roundNumber && node.roundNumber > 1
              ? ` (${language === "th" ? `รอบที่ ${node.roundNumber}` : `Round ${node.roundNumber}`})`
              : "";

            const lineColor = node.isCompleted ? "bg-green-300" : isRevision ? "bg-amber-200" : "bg-gray-200";

            return (
              <div key={nodeKey} className="relative">
                {/* Connector line */}
                {!isLastNode && (
                  <div
                    className={`absolute w-[2px] ${lineColor}`}
                    style={{
                      left: "19px",
                      top: isMainStep ? "40px" : "32px",
                      bottom: "-8px",
                    }}
                  />
                )}

                {/* Node row */}
                <div
                  className={`relative flex gap-3 ${isRevision ? "pb-1 ml-0" : "pb-2"} ${hasEvents ? "cursor-pointer" : ""}`}
                  onClick={() => hasEvents && toggleNode(nodeKey)}
                >
                  {/* Dot / icon */}
                  <div className="flex-shrink-0 flex flex-col items-center" style={{ width: "40px" }}>
                    <div className={`relative z-10 ${dotSize} rounded-full ${dotClass} flex items-center justify-center transition-all duration-300 ${isRevision ? "mx-auto" : ""}`}>
                      {isMainStep && node.isPending && stepNumber ? (
                        <span className="text-xs font-bold">{stepNumber}</span>
                      ) : (
                        <StepIcon className={iconSize} />
                      )}
                    </div>
                  </div>

                  {/* Content */}
                  <div className={`flex-1 min-w-0 ${isMainStep ? "pt-1.5" : "pt-1"}`}>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0 flex-wrap">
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
                          <Badge className="text-[9px] py-0 px-1.5 bg-green-100 text-green-700 border-green-300 flex-shrink-0">
                            {language === "th" ? "ขั้นตอนปัจจุบัน" : "Current"}
                          </Badge>
                        )}
                        {node.roundNumber && node.roundNumber > 1 && (
                          <Badge variant="outline" className="text-[9px] py-0 px-1.5 border-amber-300 text-amber-600 flex-shrink-0">
                            <RefreshCw className="h-2.5 w-2.5 mr-0.5" />
                            {language === "th" ? `ทบทวน` : `Reviewed`}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        {hasEvents && node.events[node.events.length - 1] && (
                          <span className="text-[10px] text-muted-foreground hidden sm:inline">
                            {formatDate(node.events[node.events.length - 1].createdAt)}
                          </span>
                        )}
                        {hasEvents && (
                          isExpanded
                            ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" />
                            : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                        )}
                      </div>
                    </div>

                    {/* SLA indicator for this step */}
                    {stepSla && isMainStep && (node.isCurrent || node.isCompleted) && (
                      <SlaStepBadge slaItem={stepSla} language={language} />
                    )}

                    {/* Expanded event details */}
                    {isExpanded && hasEvents && (
                      <div className="mt-2 mb-2 space-y-2">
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
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
