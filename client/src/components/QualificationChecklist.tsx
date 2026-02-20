import { useState, useMemo, useEffect, useCallback } from "react";
import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { REVERIFY_ROLES, hasFeatureAccess } from "@shared/roles";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  CheckCircle2, XCircle, Shield, Loader2, ChevronDown, ChevronUp,
  RefreshCw, User, Calendar, MessageSquare,
  ShieldCheck, Building2, Scale, Gavel, RotateCcw, CheckCheck, Zap,
  Lock, Unlock, History,
} from "lucide-react";
import {
  Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

// ─── Types ───
type ChecklistItem = {
  id: number;
  applicationId: number;
  checkItemKey: string;
  checkItemLabel: string;
  category: string;
  status: "pending" | "passed" | "failed";
  remarks: string | null;
  reviewerId: number | null;
  reviewerName: string | null;
  reviewerPosition: string | null;
  reviewedAt: string | Date | null;
  createdAt: string | Date;
  updatedAt: string | Date;
};

type QualificationChecklistProps = {
  applicationId: number;
  applicantType?: string;
  applicantName?: string;
  companyName?: string;
  citizenId?: string;
  applicationStatus?: string;
  qualificationResult?: any;
  onCompletionChange?: (allPassed: boolean, stats: { total: number; passed: number; failed: number; pending: number }) => void;
};

// Statuses where verification is locked (read-only)
const READ_ONLY_STATUSES = ["permit_issued", "rejected", "cancelled", "expired"];

// ─── Qualification criteria definitions ───
function getQualificationCriteria(applicantType: string, isTh: boolean): { key: string; label: string; description: string; icon: React.ReactNode; agency: string; agencyColor: string }[] {
  const criteria = [
    {
      key: "thaID_verification",
      label: isTh ? "ยืนยันตัวตนผ่านระบบ ThaID" : "Identity Verification via ThaID",
      description: isTh ? "ตรวจสอบความถูกต้องของเลขบัตรประชาชนและชื่อ-นามสกุลกับฐานข้อมูล ThaID" : "Verify citizen ID and name against ThaID database",
      icon: <ShieldCheck className="h-4 w-4" />,
      agency: "ThaID",
      agencyColor: "bg-blue-100 text-blue-700",
    },
    {
      key: "court_record_check",
      label: isTh ? "ตรวจสอบประวัติคดีจากศาลยุติธรรม" : "Criminal Record Check - Court of Justice",
      description: isTh ? "ตรวจสอบว่าผู้ยื่นคำขอไม่มีประวัติคดีอาญาหรือคดีเกี่ยวกับป่าไม้" : "Check for criminal records or forestry-related offenses",
      icon: <Scale className="h-4 w-4" />,
      agency: isTh ? "ศาลยุติธรรม" : "Court of Justice",
      agencyColor: "bg-red-100 text-red-700",
    },
    {
      key: "legal_execution_check",
      label: isTh ? "ตรวจสอบข้อมูลบังคับคดีจากกรมบังคับคดี" : "Legal Execution Check",
      description: isTh ? "ตรวจสอบว่าผู้ยื่นคำขอไม่มีข้อมูลการถูกบังคับคดี" : "Check for outstanding legal execution records",
      icon: <Gavel className="h-4 w-4" />,
      agency: isTh ? "กรมบังคับคดี" : "Legal Execution Dept.",
      agencyColor: "bg-orange-100 text-orange-700",
    },
  ];

  if (applicantType === "juristic") {
    criteria.splice(1, 0, {
      key: "dbd_company_check",
      label: isTh ? "ตรวจสอบข้อมูลนิติบุคคลจาก DBD" : "Business Registration Check - DBD",
      description: isTh ? "ตรวจสอบสถานะการจดทะเบียนนิติบุคคลกับกรมพัฒนาธุรกิจการค้า" : "Verify company registration status with Department of Business Development",
      icon: <Building2 className="h-4 w-4" />,
      agency: "DBD",
      agencyColor: "bg-purple-100 text-purple-700",
    });
  }

  return criteria;
}

// Map qualification result keys to checklist item keys
function mapResultToStatus(qualResult: any, itemKey: string): { passed: boolean; message: string } | null {
  if (!qualResult) return null;
  switch (itemKey) {
    case "thaID_verification":
      return qualResult.thaID ? { passed: qualResult.thaID.verified, message: qualResult.thaID.message } : null;
    case "dbd_company_check":
      return qualResult.dbd ? { passed: qualResult.dbd.verified, message: qualResult.dbd.message } : null;
    case "court_record_check":
      return qualResult.court ? { passed: qualResult.court.verified, message: qualResult.court.message } : null;
    case "legal_execution_check":
      return qualResult.legalExecution ? { passed: qualResult.legalExecution.verified, message: qualResult.legalExecution.message } : null;
    default:
      return null;
  }
}

// ─── Component ───
export function QualificationChecklist({
  applicationId,
  applicantType = "individual",
  applicantName,
  companyName,
  citizenId,
  applicationStatus,
  qualificationResult,
  onCompletionChange,
}: QualificationChecklistProps) {
  const { language } = useI18n();
  const isTh = language === "th";
  const { user } = useAuth();
  const isPermitLocked = READ_ONLY_STATUSES.includes(applicationStatus || "");
  const [reVerifyUnlocked, setReVerifyUnlocked] = useState(false);
  const [showReverifyDialog, setShowReverifyDialog] = useState(false);
  const [reverifyReason, setReverifyReason] = useState("");
  const [reverifyCategory, setReverifyCategory] = useState<string>("");
  const [showReverifyLogs, setShowReverifyLogs] = useState(false);
  const isReadOnly = isPermitLocked && !reVerifyUnlocked;
  const canReverify = user ? hasFeatureAccess((user as any).role || "", REVERIFY_ROLES) : false;

  // State
  const [expanded, setExpanded] = useState(true);
  const [activeItemId, setActiveItemId] = useState<number | null>(null);
  const [itemStatus, setItemStatus] = useState<"passed" | "failed" | null>(null);
  const [itemRemarks, setItemRemarks] = useState("");
  const [resetItemId, setResetItemId] = useState<number | null>(null);
  const [resetReason, setResetReason] = useState("");
  const [showBatchVerifyConfirm, setShowBatchVerifyConfirm] = useState(false);
  const [batchVerifyRemarks, setBatchVerifyRemarks] = useState("");

  // Get qualification criteria
  const criteria = useMemo(
    () => getQualificationCriteria(applicantType, isTh),
    [applicantType, isTh]
  );

  // Build initialization items
  const initItems = useMemo(() => {
    return criteria.map(c => ({
      applicationId,
      checkItemKey: c.key,
      checkItemLabel: c.label,
      category: "qualification_check",
    }));
  }, [criteria, applicationId]);

  // tRPC queries
  const { data: checklistItems, isLoading, refetch } = trpc.checklist.get.useQuery(
    { applicationId },
    { enabled: !!applicationId }
  );

  const initializeMutation = trpc.checklist.initialize.useMutation({
    onSuccess: () => refetch(),
  });

  const updateItemMutation = trpc.checklist.updateItem.useMutation({
    onSuccess: () => {
      toast.success(isTh ? "บันทึกผลตรวจสอบคุณสมบัติแล้ว" : "Qualification check saved");
      setActiveItemId(null);
      setItemStatus(null);
      setItemRemarks("");
      refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  const resetItemMutation = trpc.checklist.resetItem.useMutation({
    onSuccess: () => {
      toast.success(isTh ? "รีเซ็ตรายการแล้ว" : "Item reset");
      setResetItemId(null);
      setResetReason("");
      refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  const batchUpdateMutation = trpc.checklist.batchUpdate.useMutation({
    onSuccess: (result) => {
      toast.success(isTh ? `ตรวจผ่านทั้งหมด ${(result as any)?.updated || ""} รายการ` : `Batch verified ${(result as any)?.updated || ""} items`);
      setShowBatchVerifyConfirm(false);
      setBatchVerifyRemarks("");
      refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  // Re-verify mutation (calls backend which checks role + creates audit log)
  const reverifyMutation = trpc.checklist.requestReverify.useMutation({
    onSuccess: () => {
      toast.success(isTh ? "ปลดล็อกการตรวจสอบคุณสมบัติซ้ำเรียบร้อย" : "Qualification re-verification unlocked successfully");
      setReVerifyUnlocked(true);
      setShowReverifyDialog(false);
      setReverifyReason("");
      setReverifyCategory("");
      reverifyLogsRefetch();
    },
    onError: (err) => toast.error(err.message),
  });

  // Re-verify audit logs query
  const { data: reverifyLogs, refetch: reverifyLogsRefetch } = trpc.checklist.getReverifyLogs.useQuery(
    { applicationId },
    { enabled: isPermitLocked }
  );

  const handleReverifySubmit = () => {
    if (!reverifyReason.trim() || !reverifyCategory) return;
    reverifyMutation.mutate({
      applicationId,
      reason: reverifyReason.trim(),
      reasonCategory: reverifyCategory as any,
    });
  };

  // Filter only qualification_check items from the full checklist
  const qualItems = useMemo(() => {
    if (!checklistItems) return [];
    return (checklistItems as ChecklistItem[]).filter(i => i.category === "qualification_check");
  }, [checklistItems]);

  // ─── Auto-fill from auto-verify results ───
  const [autoFillDone, setAutoFillDone] = useState(false);
  useEffect(() => {
    if (!qualificationResult || autoFillDone || qualItems.length === 0) return;
    // Find pending items that have a matching API result
    const itemsToUpdate: { id: number; status: "passed" | "failed"; remarks: string }[] = [];
    for (const item of qualItems) {
      if (item.status !== "pending") continue;
      const apiResult = mapResultToStatus(qualificationResult, item.checkItemKey);
      if (apiResult) {
        itemsToUpdate.push({
          id: item.id,
          status: apiResult.passed ? "passed" : "failed",
          remarks: `[ตรวจอัตโนมัติ] ${apiResult.message}`,
        });
      }
    }
    if (itemsToUpdate.length > 0) {
      // Use batchUpdate for passed items, individual updates for failed
      const passedIds = itemsToUpdate.filter(i => i.status === "passed").map(i => i.id);
      const failedItems = itemsToUpdate.filter(i => i.status === "failed");
      if (passedIds.length > 0) {
        batchUpdateMutation.mutate({
          ids: passedIds,
          applicationId,
          status: "passed",
          remarks: "[ตรวจอัตโนมัติ] ผ่านการตรวจสอบจากระบบอัตโนมัติ",
        });
      }
      for (const fi of failedItems) {
        updateItemMutation.mutate({
          id: fi.id,
          applicationId,
          status: "failed",
          remarks: fi.remarks,
        });
      }
      setAutoFillDone(true);
      toast.success(isTh
        ? `เติมผลตรวจอัตโนมัติ ${itemsToUpdate.length} รายการแล้ว`
        : `Auto-filled ${itemsToUpdate.length} items from auto-verify results`
      );
    }
  }, [qualificationResult, qualItems, autoFillDone, applicationId]);

  // Initialize qualification checklist items if they don't exist yet
  useEffect(() => {
    if (checklistItems && qualItems.length === 0 && initItems.length > 0 && !initializeMutation.isPending) {
      initializeMutation.mutate({ applicationId, items: initItems });
    }
  }, [checklistItems, qualItems.length, initItems.length, applicationId]);

  // Reset autoFillDone when qualificationResult changes (e.g. re-verify)
  useEffect(() => {
    setAutoFillDone(false);
  }, [qualificationResult?.verifiedAt]);

  // Compute stats
  const stats = useMemo(() => {
    return {
      total: qualItems.length,
      passed: qualItems.filter(i => i.status === "passed").length,
      failed: qualItems.filter(i => i.status === "failed").length,
      pending: qualItems.filter(i => i.status === "pending").length,
    };
  }, [qualItems]);

  const allPassed = stats.total > 0 && stats.pending === 0 && stats.failed === 0;

  // Notify parent of completion change
  useEffect(() => {
    onCompletionChange?.(allPassed, stats);
  }, [allPassed, stats.total, stats.passed, stats.failed, stats.pending]);

  // Pending items eligible for batch verify
  const batchVerifiableItems = useMemo(() => {
    return qualItems.filter(i => i.status === "pending");
  }, [qualItems]);

  const handleVerify = (item: ChecklistItem) => {
    setActiveItemId(item.id);
    setItemStatus(null);
    setItemRemarks("");
  };

  const submitVerification = () => {
    if (!activeItemId || !itemStatus) return;
    updateItemMutation.mutate({
      id: activeItemId,
      applicationId,
      status: itemStatus,
      remarks: itemRemarks || undefined,
    });
  };

  const cancelVerification = () => {
    setActiveItemId(null);
    setItemStatus(null);
    setItemRemarks("");
  };

  const handleBatchVerify = () => {
    const ids = batchVerifiableItems.map(i => i.id);
    if (ids.length === 0) return;
    batchUpdateMutation.mutate({
      ids,
      applicationId,
      status: "passed",
      remarks: batchVerifyRemarks || undefined,
    });
  };

  const formatDate = (date: string | Date | null) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString(isTh ? "th-TH" : "en-US", {
      year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
    });
  };

  // Find criteria info for a checklist item
  const findCriteria = useCallback((key: string) => {
    return criteria.find(c => c.key === key) || null;
  }, [criteria]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
        <span className="ml-2 text-sm text-gray-500">
          {isTh ? "กำลังโหลดรายการตรวจสอบคุณสมบัติ..." : "Loading qualification checklist..."}
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Header with progress */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-700" />
            <span className="font-semibold text-blue-800 text-sm">
              {isTh ? "ตรวจสอบคุณสมบัติผู้ยื่นคำขอ" : "Applicant Qualification Verification"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="ghost"
              className="h-7 text-xs"
              onClick={() => refetch()}
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-7 text-xs"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </Button>
          </div>
        </div>

        {/* Applicant summary */}
        <div className="bg-white/60 rounded-md px-3 py-2 mb-2 text-xs text-gray-600">
          <div className="flex items-center gap-4 flex-wrap">
            <span className="flex items-center gap-1">
              <User className="h-3 w-3 text-blue-500" />
              <span className="font-medium">{applicantName || "-"}</span>
            </span>
            <span className="text-gray-400">|</span>
            <span>{applicantType === "juristic" ? (isTh ? "นิติบุคคล" : "Juristic Person") : (isTh ? "บุคคลธรรมดา" : "Individual")}</span>
            {companyName && (
              <>
                <span className="text-gray-400">|</span>
                <span className="flex items-center gap-1">
                  <Building2 className="h-3 w-3 text-purple-500" />
                  {companyName}
                </span>
              </>
            )}
            {citizenId && (
              <>
                <span className="text-gray-400">|</span>
                <span className="font-mono text-[11px]">{citizenId.replace(/(\d{1})(\d{4})(\d{5})(\d{2})(\d{1})/, "$1-$2-$3-$4-$5")}</span>
              </>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-blue-100 rounded-full h-2.5 overflow-hidden flex">
            {stats.total > 0 && (
              <>
                <div
                  className="h-full bg-blue-500 transition-all"
                  style={{ width: `${(stats.passed / stats.total) * 100}%` }}
                />
                <div
                  className="h-full bg-red-400 transition-all"
                  style={{ width: `${(stats.failed / stats.total) * 100}%` }}
                />
              </>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-blue-700 font-medium">{stats.passed}</span>
            <span className="text-gray-400">/</span>
            {stats.failed > 0 && (
              <>
                <span className="text-red-600 font-medium">{stats.failed}</span>
                <span className="text-gray-400">/</span>
              </>
            )}
            <span className="text-gray-500">{stats.total}</span>
          </div>
          {allPassed && <CheckCircle2 className="h-4 w-4 text-blue-600" />}
        </div>

        {/* Stats badges */}
        <div className="flex items-center gap-2 mt-2">
          <Badge variant="outline" className="text-[10px] bg-blue-100 text-blue-700 border-blue-300">
            {isTh ? "ผ่าน" : "Passed"}: {stats.passed}
          </Badge>
          {stats.failed > 0 && (
            <Badge variant="outline" className="text-[10px] bg-red-100 text-red-700 border-red-300">
              {isTh ? "ไม่ผ่าน" : "Failed"}: {stats.failed}
            </Badge>
          )}
          <Badge variant="outline" className="text-[10px] bg-gray-100 text-gray-600 border-gray-300">
            {isTh ? "รอตรวจ" : "Pending"}: {stats.pending}
          </Badge>
          {!isReadOnly && batchVerifiableItems.length > 0 && (
            <Button
              size="sm"
              className="h-6 text-[10px] bg-blue-600 hover:bg-blue-700 text-white ml-auto"
              onClick={() => { setBatchVerifyRemarks(""); setShowBatchVerifyConfirm(true); }}
            >
              <CheckCheck className="h-3 w-3 mr-1" />
              {isTh ? `ตรวจผ่านทั้งหมด (${batchVerifiableItems.length})` : `Verify All (${batchVerifiableItems.length})`}
            </Button>
          )}
        </div>

        {/* Permit lock banner */}
        {isPermitLocked && (
          <div className="space-y-2 mt-2">
            <div className={`rounded-md px-3 py-2 flex items-center gap-2 ${
              reVerifyUnlocked
                ? "bg-blue-50 border border-blue-200"
                : "bg-amber-50 border border-amber-200"
            }`}>
              <Shield className={`h-4 w-4 shrink-0 ${
                reVerifyUnlocked ? "text-blue-600" : "text-amber-600"
              }`} />
              <p className={`text-xs flex-1 ${
                reVerifyUnlocked ? "text-blue-700" : "text-amber-700"
              }`}>
                {reVerifyUnlocked
                  ? (isTh ? "โหมดตรวจสอบคุณสมบัติซ้ำเปิดอยู่" : "Re-verification mode is active")
                  : (isTh ? "คำขอนี้ดำเนินการเสร็จสิ้นแล้ว สามารถดูผลตรวจสอบได้เพียงอย่างเดียว" : "This application has been finalized. Qualification results are view-only.")
                }
              </p>
              <div className="flex items-center gap-1 shrink-0">
                {reVerifyUnlocked ? (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs border-blue-300 text-blue-700 hover:bg-blue-100"
                    onClick={() => { setReVerifyUnlocked(false); toast.info(isTh ? "ล็อกกลับเรียบร้อย" : "Locked again"); }}
                  >
                    <Lock className="h-3 w-3 mr-1" />
                    {isTh ? "ล็อกกลับ" : "Lock Again"}
                  </Button>
                ) : (
                  <>
                    {canReverify ? (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs border-amber-400 text-amber-700 hover:bg-amber-100"
                        onClick={() => { setReverifyReason(""); setReverifyCategory(""); setShowReverifyDialog(true); }}
                      >
                        <RefreshCw className="h-3 w-3 mr-1" />
                        {isTh ? "ตรวจสอบคุณสมบัติซ้ำ" : "Re-verify Qualifications"}
                      </Button>
                    ) : (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs border-gray-300 text-gray-400 cursor-not-allowed opacity-60"
                              disabled
                            >
                              <RefreshCw className="h-3 w-3 mr-1" />
                              {isTh ? "ตรวจสอบซ้ำ" : "Re-verify"}
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="text-xs">{isTh ? "เฉพาะหัวหน้างานขึ้นไปเท่านั้นที่สามารถตรวจสอบซ้ำได้" : "Only supervisors and above can re-verify"}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )}
                  </>
                )}
                {/* Audit log toggle button */}
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 text-xs text-gray-500 hover:text-gray-700"
                  onClick={() => setShowReverifyLogs(!showReverifyLogs)}
                >
                  <History className="h-3 w-3 mr-1" />
                  {isTh ? "ประวัติ" : "Logs"}
                </Button>
              </div>
            </div>

            {/* Reverify Audit Log Section */}
            {showReverifyLogs && (
              <div className="rounded-md border border-gray-200 bg-gray-50/50 p-3">
                <h4 className="text-xs font-semibold text-gray-700 mb-2 flex items-center gap-1">
                  <History className="h-3.5 w-3.5 text-gray-500" />
                  {isTh ? "ประวัติการตรวจสอบคุณสมบัติซ้ำ" : "Qualification Re-verification Audit Log"}
                </h4>
                {(!reverifyLogs || reverifyLogs.length === 0) ? (
                  <p className="text-xs text-gray-400 text-center py-3">
                    {isTh ? "ยังไม่มีประวัติการตรวจสอบซ้ำ" : "No re-verification history"}
                  </p>
                ) : (
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {(reverifyLogs as any[]).filter(log => log.action === "reverify_unlock" || log.action === "unauthorized_reverify_attempt").map((log: any) => {
                      const details = typeof log.details === "string" ? JSON.parse(log.details) : log.details;
                      const isUnauthorized = log.action === "unauthorized_reverify_attempt";
                      const categoryLabels: Record<string, { th: string; en: string }> = {
                        found_error: { th: "พบข้อผิดพลาด", en: "Found error" },
                        applicant_complaint: { th: "ผู้ยื่นร้องเรียน", en: "Applicant complaint" },
                        new_evidence: { th: "หลักฐานใหม่", en: "New evidence" },
                        supervisor_order: { th: "คำสั่งผู้บังคับบัญชา", en: "Supervisor order" },
                        other: { th: "อื่นๆ", en: "Other" },
                      };
                      const catLabel = categoryLabels[details?.reasonCategory] || { th: details?.reasonCategory, en: details?.reasonCategory };
                      return (
                        <div key={log.id} className={`text-xs rounded-md p-2 border ${
                          isUnauthorized ? "bg-red-50 border-red-200" : "bg-white border-gray-200"
                        }`}>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`font-medium ${
                              isUnauthorized ? "text-red-700" : "text-gray-800"
                            }`}>
                              {log.userName || (isTh ? "ไม่ทราบ" : "Unknown")}
                            </span>
                            {details?.roleName && (
                              <Badge variant="outline" className="text-[10px] h-4 px-1">
                                {details.roleName}
                              </Badge>
                            )}
                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                              isUnauthorized ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700"
                            }`}>
                              {isUnauthorized
                                ? (isTh ? "ไม่มีสิทธิ์" : "Unauthorized")
                                : (isTh ? "ปลดล็อก" : "Unlocked")
                              }
                            </span>
                            <span className="text-[10px] text-gray-400 ml-auto">
                              {new Date(log.createdAt).toLocaleString(isTh ? "th-TH" : "en-US", {
                                month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
                              })}
                            </span>
                          </div>
                          {details?.reasonCategory && (
                            <div className="mt-1 flex items-center gap-1">
                              <span className="text-[10px] text-gray-500">{isTh ? "เหตุผล:" : "Reason:"}</span>
                              <Badge variant="secondary" className="text-[10px] h-4 px-1">
                                {isTh ? catLabel.th : catLabel.en}
                              </Badge>
                            </div>
                          )}
                          {details?.reason && (
                            <p className="mt-1 text-gray-600 text-[11px]">{details.reason}</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Qualification result from external API (if available) */}
        {qualificationResult && (
          <div className={`rounded-md px-3 py-2 mt-2 flex items-center gap-2 ${
            qualificationResult.overallPassed
              ? "bg-green-50 border border-green-200"
              : "bg-red-50 border border-red-200"
          }`}>
            {qualificationResult.overallPassed
              ? <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
              : <XCircle className="h-4 w-4 text-red-600 shrink-0" />
            }
            <div className="flex-1">
              <p className={`text-xs font-medium ${qualificationResult.overallPassed ? "text-green-700" : "text-red-700"}`}>
                {qualificationResult.overallPassed
                  ? (isTh ? "ผ่านการตรวจสอบคุณสมบัติจากระบบอัตโนมัติ" : "Passed automated qualification verification")
                  : (isTh ? "ไม่ผ่านการตรวจสอบคุณสมบัติจากระบบอัตโนมัติ" : "Failed automated qualification verification")
                }
              </p>
              {qualificationResult.verifiedAt && (
                <p className="text-[10px] text-gray-500 mt-0.5">
                  {isTh ? "ตรวจสอบเมื่อ" : "Verified at"}: {new Date(qualificationResult.verifiedAt).toLocaleString(isTh ? "th-TH" : "en-US")}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Qualification items */}
      {expanded && (
        <div className="border rounded-lg overflow-hidden">
          <div className="divide-y">
            {qualItems.map((item, idx) => {
              const criteriaInfo = findCriteria(item.checkItemKey);
              const isActive = activeItemId === item.id;
              const isVerified = item.status !== "pending";
              const apiResult = mapResultToStatus(qualificationResult, item.checkItemKey);

              return (
                <div
                  key={item.id}
                  className={`px-3 py-3 text-sm transition-colors ${
                    item.status === "passed"
                      ? "bg-green-50/60"
                      : item.status === "failed"
                      ? "bg-red-50/60"
                      : isActive
                      ? "bg-blue-50/60"
                      : "hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {/* Number */}
                    <div className="shrink-0 mt-0.5 w-6 h-5 flex items-center justify-center">
                      <span className={`text-xs font-semibold ${
                        item.status === "passed" ? "text-green-600" :
                        item.status === "failed" ? "text-red-500" :
                        "text-gray-400"
                      }`}>{idx + 1}.</span>
                    </div>

                    {/* Status icon */}
                    <div className="shrink-0 mt-0.5">
                      {item.status === "passed" ? (
                        <CheckCircle2 className="h-5 w-5 text-green-600" />
                      ) : item.status === "failed" ? (
                        <XCircle className="h-5 w-5 text-red-500" />
                      ) : (
                        <div className="h-5 w-5 rounded-full border-2 border-gray-300" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`font-medium ${isVerified ? (item.status === "passed" ? "text-green-800" : "text-red-800") : "text-gray-900"}`}>
                          {item.checkItemLabel}
                        </span>
                        {criteriaInfo && (
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${criteriaInfo.agencyColor}`}>
                            {criteriaInfo.agency}
                          </span>
                        )}
                      </div>

                      {/* Description */}
                      {criteriaInfo && (
                        <p className="text-[11px] text-gray-400 mt-0.5">
                          {criteriaInfo.description}
                        </p>
                      )}

                      {/* Auto-verified badge */}
                      {isVerified && item.remarks?.startsWith("[ตรวจอัตโนมัติ]") && (
                        <Badge className="text-[9px] bg-indigo-100 text-indigo-700 border-indigo-200 mt-0.5">
                          <Zap className="h-2.5 w-2.5 mr-0.5" />
                          {isTh ? "ตรวจอัตโนมัติ" : "Auto-verified"}
                        </Badge>
                      )}

                      {/* API result info */}
                      {apiResult && (
                        <div className={`mt-1.5 rounded-md px-2.5 py-1.5 text-xs flex items-center gap-2 ${
                          apiResult.passed ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"
                        }`}>
                          {apiResult.passed
                            ? <CheckCircle2 className="h-3.5 w-3.5 text-green-600 shrink-0" />
                            : <XCircle className="h-3.5 w-3.5 text-red-600 shrink-0" />
                          }
                          <span className={apiResult.passed ? "text-green-700" : "text-red-700"}>
                            {isTh ? "ผลจากระบบ: " : "System result: "}{apiResult.message}
                          </span>
                        </div>
                      )}

                      {/* Verified info - read-only */}
                      {isVerified && (
                        <div className="mt-1.5 bg-white/80 rounded-md p-2 border border-gray-100">
                          <div className="flex items-center gap-3 text-[11px] text-gray-500 flex-wrap">
                            <span className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              {item.reviewerName || "-"}
                              {item.reviewerPosition && (
                                <span className="text-gray-400">({item.reviewerPosition})</span>
                              )}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {formatDate(item.reviewedAt)}
                            </span>
                          </div>
                          {item.remarks && (
                            <div className="mt-1 flex items-start gap-1 text-[11px]">
                              <MessageSquare className="h-3 w-3 text-gray-400 shrink-0 mt-0.5" />
                              <span className={item.status === "failed" ? "text-red-700" : "text-gray-600"}>
                                {item.remarks}
                              </span>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Active verification form */}
                      {isActive && (
                        <div className="mt-2 space-y-2 bg-white rounded-lg p-3 border border-blue-200 shadow-sm">
                          <p className="text-xs font-medium text-blue-800">
                            {isTh ? "ผลการตรวจสอบคุณสมบัติ" : "Qualification Check Result"}
                          </p>
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant={itemStatus === "passed" ? "default" : "outline"}
                              className={`h-8 text-xs ${itemStatus === "passed" ? "bg-green-600 hover:bg-green-700 text-white" : "text-green-700 border-green-300"}`}
                              onClick={() => setItemStatus("passed")}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                              {isTh ? "ผ่าน" : "Pass"}
                            </Button>
                            <Button
                              size="sm"
                              variant={itemStatus === "failed" ? "default" : "outline"}
                              className={`h-8 text-xs ${itemStatus === "failed" ? "bg-red-600 hover:bg-red-700 text-white" : "text-red-600 border-red-300"}`}
                              onClick={() => setItemStatus("failed")}
                            >
                              <XCircle className="h-3.5 w-3.5 mr-1" />
                              {isTh ? "ไม่ผ่าน" : "Fail"}
                            </Button>
                          </div>
                          <Textarea
                            value={itemRemarks}
                            onChange={(e) => setItemRemarks(e.target.value)}
                            placeholder={isTh ? "หมายเหตุ / เหตุผล (ไม่บังคับ)" : "Remarks / Reason (optional)"}
                            rows={2}
                            className="text-xs"
                          />
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              className="h-7 text-xs bg-blue-600 hover:bg-blue-700 text-white"
                              onClick={submitVerification}
                              disabled={!itemStatus || updateItemMutation.isPending}
                            >
                              {updateItemMutation.isPending && <Loader2 className="h-3 w-3 animate-spin mr-1" />}
                              {isTh ? "บันทึก" : "Save"}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 text-xs"
                              onClick={cancelVerification}
                            >
                              {isTh ? "ยกเลิก" : "Cancel"}
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Action button */}
                    <div className="shrink-0 flex items-center gap-1">
                      {isReadOnly ? (
                        item.status === "passed" ? (
                          <Badge className="text-[10px] bg-green-100 text-green-700 border-green-200">
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            {isTh ? "ผ่าน" : "Passed"}
                          </Badge>
                        ) : item.status === "failed" ? (
                          <Badge className="text-[10px] bg-red-100 text-red-700 border-red-200">
                            <XCircle className="h-3 w-3 mr-1" />
                            {isTh ? "ไม่ผ่าน" : "Failed"}
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="text-[10px]">
                            {isTh ? "รอตรวจ" : "Pending"}
                          </Badge>
                        )
                      ) : (
                        <>
                          {!isVerified && !isActive && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs border-blue-300 text-blue-700 hover:bg-blue-50"
                              onClick={() => handleVerify(item)}
                            >
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              {isTh ? "ตรวจสอบ" : "Verify"}
                            </Button>
                          )}
                          {isVerified && !isActive && (
                            <div className="flex items-center gap-1">
                              <Button
                                size="sm"
                                variant="outline"
                                className={`h-7 text-xs ${
                                  item.status === "failed"
                                    ? "border-amber-300 text-amber-700 hover:bg-amber-50"
                                    : "border-blue-300 text-blue-700 hover:bg-blue-50"
                                }`}
                                onClick={() => {
                                  setActiveItemId(item.id);
                                  setItemStatus(null);
                                  setItemRemarks("");
                                }}
                              >
                                <RefreshCw className="h-3 w-3 mr-1" />
                                {isTh ? "ตรวจใหม่" : "Re-verify"}
                              </Button>
                              {item.status === "failed" && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 text-xs text-amber-700 hover:bg-amber-50"
                                  onClick={() => { setResetItemId(item.id); setResetReason(""); }}
                                >
                                  <RotateCcw className="h-3.5 w-3.5" />
                                </Button>
                              )}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Summary messages */}
      {allPassed && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-2.5 flex items-start gap-2">
          <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
          <p className="text-xs text-green-800">
            {isTh
              ? "ตรวจสอบคุณสมบัติผู้ยื่นคำขอครบถ้วนแล้ว ผ่านทุกรายการ"
              : "All applicant qualification checks completed and passed."}
          </p>
        </div>
      )}
      {stats.failed > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-2.5 flex items-start gap-2">
          <XCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
          <p className="text-xs text-red-800">
            {isTh
              ? `มีรายการคุณสมบัติที่ไม่ผ่าน ${stats.failed} รายการ`
              : `${stats.failed} qualification check(s) failed.`}
          </p>
        </div>
      )}

      {/* Reset confirmation dialog */}
      <AlertDialog open={!!resetItemId} onOpenChange={(open) => { if (!open) { setResetItemId(null); setResetReason(""); } }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <RotateCcw className="h-5 w-5 text-amber-600" />
              {isTh ? "รีเซ็ตผลตรวจสอบคุณสมบัติ" : "Reset Qualification Check"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-left">
              {isTh
                ? "รายการนี้จะถูกรีเซ็ตกลับเป็นสถานะ \"รอตรวจสอบ\""
                : "This item will be reset to \"Pending\" status."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-2">
            <label className="text-sm font-medium mb-1.5 block">
              {isTh ? "เหตุผล (ไม่บังคับ)" : "Reason (optional)"}
            </label>
            <Textarea
              value={resetReason}
              onChange={(e) => setResetReason(e.target.value)}
              placeholder={isTh ? "เช่น ข้อมูลไม่ถูกต้อง ต้องตรวจสอบใหม่" : "e.g., Data incorrect, needs re-verification"}
              rows={2}
              className="text-sm"
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>{isTh ? "ยกเลิก" : "Cancel"}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!resetItemId) return;
                resetItemMutation.mutate({ id: resetItemId, applicationId, reason: resetReason || undefined });
              }}
              className="bg-amber-600 hover:bg-amber-700 text-white"
              disabled={resetItemMutation.isPending}
            >
              {resetItemMutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />}
              {isTh ? "ยืนยันรีเซ็ต" : "Confirm Reset"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Batch verify confirmation dialog */}
      <AlertDialog open={showBatchVerifyConfirm} onOpenChange={(open) => { if (!open) { setShowBatchVerifyConfirm(false); setBatchVerifyRemarks(""); } }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <CheckCheck className="h-5 w-5 text-blue-600" />
              {isTh ? "ตรวจผ่านคุณสมบัติทั้งหมด" : "Batch Verify All Qualifications"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-left">
              {isTh
                ? `รายการคุณสมบัติที่รอตรวจทั้งหมด ${batchVerifiableItems.length} รายการจะถูกตรวจผ่านพร้อมกัน`
                : `All ${batchVerifiableItems.length} pending qualification items will be verified as "Passed" at once.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-2">
            <div className="bg-blue-50 border border-blue-200 rounded-md p-2 mb-3 max-h-40 overflow-y-auto">
              <p className="text-[11px] font-medium text-blue-800 mb-1">
                {isTh ? "รายการที่จะตรวจผ่าน:" : "Items to verify:"}
              </p>
              {batchVerifiableItems.map((item) => (
                <div key={item.id} className="text-[11px] text-blue-700 flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3 text-blue-500" />
                  <span>{item.checkItemLabel}</span>
                </div>
              ))}
            </div>
            <label className="text-sm font-medium mb-1.5 block">
              {isTh ? "หมายเหตุ (ไม่บังคับ)" : "Remarks (optional)"}
            </label>
            <Textarea
              value={batchVerifyRemarks}
              onChange={(e) => setBatchVerifyRemarks(e.target.value)}
              placeholder={isTh ? "เช่น ตรวจสอบคุณสมบัติครบถ้วนแล้ว" : "e.g., All qualifications verified"}
              rows={2}
              className="text-sm"
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>{isTh ? "ยกเลิก" : "Cancel"}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBatchVerify}
              className="bg-blue-600 hover:bg-blue-700 text-white"
              disabled={batchUpdateMutation.isPending}
            >
              {batchUpdateMutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />}
              {isTh ? `ยืนยันตรวจผ่าน (${batchVerifiableItems.length} รายการ)` : `Confirm Verify (${batchVerifiableItems.length})`}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Re-verify confirmation dialog */}
      <AlertDialog open={showReverifyDialog} onOpenChange={(open) => { if (!open) setShowReverifyDialog(false); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5 text-amber-600" />
              {isTh ? "ยืนยันการตรวจสอบคุณสมบัติซ้ำ" : "Confirm Qualification Re-verification"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-left">
              {isTh
                ? "การตรวจสอบคุณสมบัติซ้ำจะปลดล็อกคำขอนี้ชั่วคราว กรุณาระบุเหตุผลและหมวดหมู่ ข้อมูลนี้จะถูกบันทึกใน Audit Log"
                : "Re-verification will temporarily unlock this application. Please specify the reason and category. This action will be recorded in the Audit Log."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-2 space-y-3">
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                {isTh ? "หมวดหมู่เหตุผล *" : "Reason Category *"}
              </label>
              <Select value={reverifyCategory} onValueChange={setReverifyCategory}>
                <SelectTrigger className="text-sm">
                  <SelectValue placeholder={isTh ? "เลือกหมวดหมู่เหตุผล" : "Select reason category"} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="found_error">{isTh ? "พบข้อผิดพลาดในการตรวจสอบ" : "Found error in verification"}</SelectItem>
                  <SelectItem value="applicant_complaint">{isTh ? "ผู้ยื่นคำขอร้องเรียน" : "Applicant complaint"}</SelectItem>
                  <SelectItem value="new_evidence">{isTh ? "มีหลักฐานใหม่" : "New evidence submitted"}</SelectItem>
                  <SelectItem value="supervisor_order">{isTh ? "คำสั่งผู้บังคับบัญชา" : "Supervisor order"}</SelectItem>
                  <SelectItem value="other">{isTh ? "อื่นๆ" : "Other"}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                {isTh ? "รายละเอียดเหตุผล *" : "Detailed reason *"}
              </label>
              <Textarea
                value={reverifyReason}
                onChange={(e) => setReverifyReason(e.target.value)}
                placeholder={isTh ? "เช่น พบว่าข้อมูล ThaID ไม่ตรงกัน ต้องตรวจซ้ำ" : "e.g., ThaID data mismatch, needs re-verification"}
                rows={3}
                className="text-sm"
              />
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>{isTh ? "ยกเลิก" : "Cancel"}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleReverifySubmit}
              className="bg-amber-600 hover:bg-amber-700 text-white"
              disabled={!reverifyReason.trim() || !reverifyCategory || reverifyMutation.isPending}
            >
              {reverifyMutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />}
              {isTh ? "ยืนยันปลดล็อก" : "Confirm Unlock"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
