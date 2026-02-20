import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  FileText, CheckCircle2, XCircle, Send, UserCheck, AlertTriangle,
  CreditCard, ArrowRight, Loader2, GitBranch, Shield, ChevronDown, ChevronUp,
  CircleDot, Circle, Ban, RotateCcw, RefreshCw,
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
    "draft", "submitted", "under_review", "officer_approved",
    "committee_review", "committee_approved",
    "payment_pending", "payment_completed", "permit_issued",
  ],
  section_4_1_regional: [
    "draft", "submitted", "under_review", "officer_approved",
    "governor_review", "governor_approved",
    "committee_review", "committee_approved",
    "payment_pending", "payment_completed", "permit_issued",
  ],
  section_13_1: [
    "draft", "submitted", "under_review", "officer_approved",
    "governor_review", "governor_approved",
    "committee_review", "committee_approved",
    "permit_issued",
  ],
  section_16: [
    "draft", "submitted", "under_review", "officer_approved",
    "governor_review", "governor_approved",
    "committee_review", "committee_approved",
    "payment_pending", "payment_completed", "permit_issued",
  ],
  section_17: [
    "draft", "submitted", "under_review", "officer_approved",
    "permit_issued",
  ],
  section_18: [
    "draft", "submitted", "under_review", "officer_approved",
    "governor_review", "governor_approved",
    "committee_review", "committee_approved",
    "payment_pending", "payment_completed", "permit_issued",
  ],
  section_20: [
    "draft", "submitted", "under_review", "officer_approved",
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
  roundNumber?: number; // e.g., "รอบที่ 2" for repeated steps
  isCompleted: boolean;
  isCurrent: boolean;
  isPending: boolean;
}

export function WorkflowProgress({
  applicationId,
  serviceType,
  currentStatus,
}: {
  applicationId: number;
  serviceType: ServiceType;
  currentStatus: string;
}) {
  const { language } = useI18n();
  const { data: events, isLoading } = trpc.application.timeline.useQuery({ id: applicationId });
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
        year: "numeric", month: "short", day: "numeric",
        hour: "2-digit", minute: "2-digit",
      });
    }
    return d.toLocaleDateString("en-US", {
      year: "numeric", month: "short", day: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  };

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

    // Sort events by creation time
    const sortedEvents = [...timelineEvents].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    // Build a chronological trace of statuses from events
    const statusTrace: { status: string; events: TimelineEvent[] }[] = [];
    const statusCountMap: Record<string, number> = {};

    for (const event of sortedEvents) {
      if (event.action === "status_change" && event.toStatus) {
        const toStatus = event.toStatus;
        // Check if this is a revision/send-back status
        const isRevisionStatus = ["additional_docs_required", "revision_required"].includes(toStatus);
        // Check if this is a resubmission (going back to submitted or under_review after revision)
        const isResubmission = event.fromStatus &&
          ["additional_docs_required", "revision_required"].includes(event.fromStatus) &&
          ["submitted", "under_review"].includes(toStatus);

        if (isRevisionStatus) {
          // Add a revision node
          statusTrace.push({ status: toStatus, events: [event] });
        } else if (isResubmission) {
          // Add a resubmission node, then the actual status
          statusTrace.push({ status: "resubmitted", events: [event] });
          // Track how many times we've visited this main status
          statusCountMap[toStatus] = (statusCountMap[toStatus] || 0) + 1;
          statusTrace.push({ status: toStatus, events: [event] });
        } else {
          // Normal status transition
          // Check if this status already exists in trace (for counting rounds)
          const existingCount = statusTrace.filter(t => t.status === toStatus).length;
          if (existingCount > 0) {
            statusCountMap[toStatus] = existingCount + 1;
          }
          // Check if last trace entry is same status, merge events
          const lastTrace = statusTrace[statusTrace.length - 1];
          if (lastTrace && lastTrace.status === toStatus) {
            lastTrace.events.push(event);
          } else {
            statusTrace.push({ status: toStatus, events: [event] });
          }
        }
      }
    }

    // Now build FlowNodes: walk through the base workflow, inserting revision sub-steps where they occurred
    const nodes: FlowNode[] = [];
    let traceIdx = 0;

    // Find the furthest main step reached
    const reachedMainStatuses = new Set<string>();
    statusTrace.forEach(t => {
      if (workflowStatuses.includes(t.status)) reachedMainStatuses.add(t.status);
    });
    reachedMainStatuses.add(currentStatus);

    const currentMainStepIdx = workflowSteps.findIndex(s => s.status === currentStatus);

    // Track round numbers per status
    const roundCounters: Record<string, number> = {};

    for (let stepIdx = 0; stepIdx < workflowSteps.length; stepIdx++) {
      const step = workflowSteps[stepIdx];
      const isCompleted = reachedMainStatuses.has(step.status) && (
        stepIdx < currentMainStepIdx ||
        (stepIdx === currentMainStepIdx && currentStatus === "permit_issued" && step.status === "permit_issued")
      );
      const isCurrent = step.status === currentStatus && !isTerminal;
      const isPending = !isCompleted && !isCurrent;

      // Collect all events for this step from the trace
      const stepEvents: TimelineEvent[] = [];
      let roundNumber: number | undefined;

      // Find all trace entries matching this step
      const matchingTraces = statusTrace.filter(t => t.status === step.status);
      if (matchingTraces.length > 0) {
        // Get the latest trace for this step
        const latestTrace = matchingTraces[matchingTraces.length - 1];
        stepEvents.push(...latestTrace.events);

        // If this step has been visited more than once, show round number
        if (matchingTraces.length > 1) {
          roundNumber = matchingTraces.length;
        }
      }

      // Also collect events that transition TO this status (for first visit like draft→submitted)
      sortedEvents.forEach(e => {
        if (e.toStatus === step.status && !stepEvents.find(x => x.id === e.id)) {
          stepEvents.push(e);
        }
        // Map draft events
        if (step.status === "draft" && e.fromStatus === "draft" && e.toStatus === "submitted") {
          if (!stepEvents.find(x => x.id === e.id)) {
            stepEvents.push(e);
          }
        }
      });

      // Add the main step node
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

      // Check if there are revision sub-steps AFTER this main step
      // Find revision events that occurred between this step and the next main step
      if (isCompleted || isCurrent || (isTerminal && step.status === currentStatus)) {
        const nextStep = workflowSteps[stepIdx + 1];
        // Look for revision traces that happened after this step's events
        const revisionNodes: FlowNode[] = [];

        for (const trace of statusTrace) {
          if (["additional_docs_required", "revision_required", "resubmitted"].includes(trace.status)) {
            // Check if this revision happened in the context of the current step
            // by checking if the fromStatus of the revision event matches this step or a related status
            const revEvent = trace.events[0];
            if (revEvent) {
              const fromStatus = revEvent.fromStatus;
              // If the revision was triggered FROM this step's status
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

        // Insert revision nodes after this main step
        nodes.push(...revisionNodes);
      }
    }

    // If current status is a terminal state, add it at the end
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

  // Count main steps for progress
  const mainNodes = flowNodes.filter(n => n.type === "main" && !["rejected", "cancelled"].includes(n.status));
  const workflowStatuses = SERVICE_WORKFLOW[serviceType] || SERVICE_WORKFLOW.section_4_1_regional;
  const totalMainSteps = workflowStatuses.length;
  const completedMainSteps = mainNodes.filter(n => n.isCompleted && workflowStatuses.includes(n.status)).length;

  // Number only main steps sequentially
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

            // Assign step number only to main steps
            let stepNumber: number | undefined;
            if (isMainStep && !["rejected", "cancelled"].includes(node.status)) {
              mainStepCounter++;
              stepNumber = mainStepCounter;
            }

            const nodeKey = `${node.status}-${nodeIdx}`;
            const hasEvents = node.events.length > 0;
            const isExpanded = expandedNodes.has(nodeKey);

            // Visual styling
            let dotClass = "";
            let textClass = "";
            let StepIcon: typeof FileText;
            let dotSize = isMainStep ? "w-10 h-10" : "w-8 h-8";
            let iconSize = isMainStep ? "h-4 w-4" : "h-3.5 w-3.5";

            if (isRevision) {
              // Revision sub-step styling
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

            // Label
            let label = "";
            if (isRevision) {
              label = language === "th" ? (node.revisionLabel?.th || "") : (node.revisionLabel?.en || "");
            } else if (node.stepDef) {
              label = language === "th" ? node.stepDef.labelTh : node.stepDef.labelEn;
            } else {
              label = getStatusLabel(node.status);
            }

            // Round number suffix
            const roundSuffix = node.roundNumber && node.roundNumber > 1
              ? ` (${language === "th" ? `รอบที่ ${node.roundNumber}` : `Round ${node.roundNumber}`})`
              : "";

            // Connector line color
            const lineColor = node.isCompleted ? "bg-green-300" : isRevision ? "bg-amber-200" : "bg-gray-200";

            return (
              <div key={nodeKey} className="relative">
                {/* Connector line */}
                {!isLastNode && (
                  <div
                    className={`absolute w-[2px] ${lineColor}`}
                    style={{
                      left: isMainStep ? "19px" : "19px",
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
