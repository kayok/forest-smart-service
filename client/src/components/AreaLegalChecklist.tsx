import { useState, useMemo, useCallback } from "react";
import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { REVERIFY_ROLES, hasFeatureAccess } from "@shared/roles";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  CheckCircle2, XCircle, Shield, Loader2, ChevronDown, ChevronUp,
  RotateCcw, MapPin, Lock, Unlock, AlertTriangle,
} from "lucide-react";
import {
  Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

// ─── The 4 legal compliance items (area-related) ───
const LEGAL_CHECK_ITEMS = [
  { key: "no_overlap", th: "ตรวจสอบพื้นที่ไม่ทับซ้อนกับพื้นที่อนุรักษ์/เขตอุทยาน", en: "Verify no overlap with conservation/national park areas", required: true, legalRef: "พ.ร.บ.อุทยานแห่งชาติ / พ.ร.บ.สงวนและคุ้มครองสัตว์ป่า" },
  { key: "no_dispute", th: "ตรวจสอบไม่มีข้อพิพาทกับราษฎรในพื้นที่", en: "Verify no community disputes in the area", required: true, legalRef: "ม.54 พ.ร.บ.ป่าไม้ พ.ศ. 2484" },
  { key: "area_verified", th: "ตรวจสอบขนาดพื้นที่ตรงตามคำขอ", en: "Verify area size matches application", required: true, legalRef: "กฎกระทรวง พ.ศ. 2558" },
  { key: "purpose_valid", th: "วัตถุประสงค์การใช้พื้นที่สอดคล้องกับกฎหมาย", en: "Purpose aligns with legal requirements", required: true, legalRef: "" },
];

// Read-only statuses
const READ_ONLY_STATUSES = ["permit_issued", "rejected", "cancelled", "expired"];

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
};

export type AreaLegalChecklistProps = {
  applicationId: number;
  serviceType?: string;
  applicationStatus?: string;
};

export function AreaLegalChecklist({ applicationId, serviceType, applicationStatus }: AreaLegalChecklistProps) {
  const { language } = useI18n();
  const isTh = language === "th";
  const { user } = useAuth();
  const isPermitLocked = READ_ONLY_STATUSES.includes(applicationStatus || "");
  const [reVerifyUnlocked, setReVerifyUnlocked] = useState(false);
  const isReadOnly = isPermitLocked && !reVerifyUnlocked;
  const canReverify = user ? hasFeatureAccess((user as any).role || "", REVERIFY_ROLES) : false;

  const [expanded, setExpanded] = useState(true);
  const [activeItemId, setActiveItemId] = useState<number | null>(null);
  const [itemStatus, setItemStatus] = useState<"passed" | "failed" | null>(null);
  const [itemRemarks, setItemRemarks] = useState("");
  const [resetItemId, setResetItemId] = useState<number | null>(null);
  const [resetReason, setResetReason] = useState("");
  const [showBatchVerifyConfirm, setShowBatchVerifyConfirm] = useState(false);
  const [batchVerifyRemarks, setBatchVerifyRemarks] = useState("");

  // Build legal ref based on service type
  const legalItems = useMemo(() => {
    return LEGAL_CHECK_ITEMS.map(item => ({
      ...item,
      legalRef: item.key === "purpose_valid"
        ? ((serviceType || "").startsWith("section_4") ? "ม.54 พ.ร.บ.ป่าไม้" : "พ.ร.บ.ป่าสงวนแห่งชาติ")
        : item.legalRef,
    }));
  }, [serviceType]);

  // Build init items for the checklist (category = "legal_checks")
  const initItems = useMemo(() => {
    return legalItems.map(item => ({
      applicationId,
      checkItemKey: item.key,
      checkItemLabel: isTh ? item.th : item.en,
      category: "legal_checks",
    }));
  }, [legalItems, applicationId, isTh]);

  // tRPC queries - use checklist.get + initialize pattern (same as VerificationChecklist)
  const { data: checklistData, isLoading, refetch } = trpc.checklist.get.useQuery(
    { applicationId },
    { enabled: !!applicationId }
  );

  const initializeMutation = trpc.checklist.initialize.useMutation({
    onSuccess: () => refetch(),
  });

  // Auto-initialize if no legal_checks items exist yet
  const hasInitialized = useMemo(() => {
    if (!checklistData) return false;
    return (checklistData as ChecklistItem[]).some(item => item.category === "legal_checks");
  }, [checklistData]);

  // Initialize legal check items if they don't exist
  const needsInit = checklistData && !hasInitialized && !initializeMutation.isPending;
  if (needsInit) {
    initializeMutation.mutate({ applicationId, items: initItems });
  }

  const utils = trpc.useUtils();

  const updateMutation = trpc.checklist.updateItem.useMutation({
    onSuccess: () => {
      refetch();
      setActiveItemId(null);
      setItemStatus(null);
      setItemRemarks("");
      toast.success(isTh ? "บันทึกผลตรวจสอบแล้ว" : "Verification saved");
    },
  });

  const resetMutation = trpc.checklist.resetItem.useMutation({
    onSuccess: () => {
      refetch();
      setResetItemId(null);
      setResetReason("");
      toast.success(isTh ? "รีเซ็ตสถานะแล้ว" : "Status reset");
    },
  });

  const batchUpdateMutation = trpc.checklist.batchUpdate.useMutation({
    onSuccess: () => {
      refetch();
      setShowBatchVerifyConfirm(false);
      setBatchVerifyRemarks("");
      toast.success(isTh ? "ตรวจผ่านทั้งหมดแล้ว" : "All items verified");
    },
  });

  // Filter only legal_checks items
  const legalCheckItems = useMemo(() => {
    if (!checklistData) return [];
    return (checklistData as ChecklistItem[]).filter(item => item.category === "legal_checks");
  }, [checklistData]);

  const stats = useMemo(() => {
    const total = legalCheckItems.length;
    const passed = legalCheckItems.filter(i => i.status === "passed").length;
    const failed = legalCheckItems.filter(i => i.status === "failed").length;
    const pending = legalCheckItems.filter(i => i.status === "pending").length;
    return { total, passed, failed, pending };
  }, [legalCheckItems]);

  const findLegalInfo = useCallback((key: string) => {
    return legalItems.find(i => i.key === key);
  }, [legalItems]);

  const handleBatchVerify = () => {
    const pendingItems = legalCheckItems.filter(i => i.status === "pending");
    if (pendingItems.length === 0) return;
    batchUpdateMutation.mutate({
      ids: pendingItems.map(item => item.id),
      applicationId,
      status: "passed" as const,
      remarks: batchVerifyRemarks || (isTh ? "ตรวจผ่านทั้งหมด" : "Batch verified"),
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-6">
        <Loader2 className="h-5 w-5 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Lock banner for permitted applications */}
      {isPermitLocked && (
        <div className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs ${
          reVerifyUnlocked
            ? "bg-blue-50 border border-blue-200 text-blue-700"
            : "bg-amber-50 border border-amber-200 text-amber-700"
        }`}>
          <div className="flex items-center gap-2">
            {reVerifyUnlocked ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
            <span>
              {reVerifyUnlocked
                ? (isTh ? "ปลดล็อกชั่วคราว — สามารถตรวจสอบซ้ำได้" : "Temporarily unlocked — re-verification enabled")
                : (isTh ? "ใบคำขอนี้ออกใบอนุญาตแล้ว — การตรวจสอบถูกล็อก" : "Permit issued — verification locked")}
            </span>
          </div>
          {canReverify && (
            reVerifyUnlocked ? (
              <Button size="sm" variant="outline" className="h-6 text-xs px-2" onClick={() => setReVerifyUnlocked(false)}>
                <Lock className="h-3 w-3 mr-1" /> {isTh ? "ล็อกกลับ" : "Re-lock"}
              </Button>
            ) : (
              <Button size="sm" variant="outline" className="h-6 text-xs px-2 border-amber-300 text-amber-700 hover:bg-amber-100"
                onClick={() => setReVerifyUnlocked(true)}>
                <Unlock className="h-3 w-3 mr-1" /> {isTh ? "ตรวจสอบซ้ำ" : "Re-verify"}
              </Button>
            )
          )}
        </div>
      )}

      {/* Header with stats */}
      <div className="flex items-center justify-between">
        <button onClick={() => setExpanded(!expanded)} className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900">
          <Shield className="h-4 w-4 text-indigo-600" />
          <span>{isTh ? "การตรวจสอบตามกฎหมาย" : "Legal Compliance Checks"}</span>
          <div className="flex items-center gap-1 ml-1">
            {stats.passed > 0 && (
              <Badge className="text-[10px] px-1.5 py-0 h-4 bg-green-100 text-green-700 border-green-200">
                {stats.passed}✓
              </Badge>
            )}
            {stats.failed > 0 && (
              <Badge className="text-[10px] px-1.5 py-0 h-4 bg-red-100 text-red-700 border-red-200">
                {stats.failed}✗
              </Badge>
            )}
            {stats.pending > 0 && (
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
                {stats.pending}
              </Badge>
            )}
          </div>
          {expanded ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
        </button>

        {/* Batch verify button */}
        {!isReadOnly && stats.pending > 0 && (
          <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setShowBatchVerifyConfirm(true)}>
            <CheckCircle2 className="h-3 w-3 mr-1" />
            {isTh ? "ผ่านทั้งหมด" : "Pass All"}
          </Button>
        )}
      </div>

      {/* Items list */}
      {expanded && (
        <div className="border rounded-lg overflow-hidden divide-y">
          {legalCheckItems.map((item, idx) => {
            const legalInfo = findLegalInfo(item.checkItemKey);
            const isActive = activeItemId === item.id;
            const isVerified = item.status !== "pending";

            return (
              <div
                key={item.id}
                className={`px-3 py-2.5 text-sm transition-colors ${
                  item.status === "passed" ? "bg-green-50/60"
                    : item.status === "failed" ? "bg-red-50/60"
                    : isActive ? "bg-blue-50/60"
                    : "hover:bg-gray-50"
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* Number */}
                  <div className="shrink-0 mt-0.5 w-6 h-5 flex items-center justify-center">
                    <span className={`text-xs font-semibold ${
                      item.status === "passed" ? "text-green-600"
                        : item.status === "failed" ? "text-red-600"
                        : "text-gray-400"
                    }`}>{idx + 1}</span>
                  </div>

                  {/* Status icon */}
                  <div className="shrink-0 mt-0.5">
                    {item.status === "passed" ? (
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                    ) : item.status === "failed" ? (
                      <XCircle className="h-4 w-4 text-red-500" />
                    ) : (
                      <div className="h-4 w-4 rounded-full border-2 border-gray-300" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-sm ${isVerified ? (item.status === "passed" ? "text-green-800" : "text-red-800") : "text-gray-700"}`}>
                        {item.checkItemLabel}
                      </span>
                      {legalInfo?.required && (
                        <Badge variant="destructive" className="text-[10px] px-1 py-0 h-4">
                          {isTh ? "จำเป็น" : "Required"}
                        </Badge>
                      )}
                    </div>
                    {legalInfo?.legalRef && (
                      <p className="text-[11px] text-gray-400 mt-0.5">{legalInfo.legalRef}</p>
                    )}

                    {/* Reviewer info */}
                    {isVerified && item.reviewerName && (
                      <p className="text-[11px] text-gray-400 mt-1">
                        {isTh ? "ตรวจโดย" : "By"}: {item.reviewerName}
                        {item.reviewedAt && ` · ${new Date(item.reviewedAt).toLocaleDateString(isTh ? "th-TH" : "en-US")}`}
                      </p>
                    )}
                    {isVerified && item.remarks && (
                      <p className="text-[11px] text-gray-500 mt-0.5 italic">"{item.remarks}"</p>
                    )}
                  </div>

                  {/* Action buttons */}
                  <div className="shrink-0 flex items-center gap-1">
                    {!isReadOnly && !isVerified && !isActive && (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button size="sm" variant="ghost" className="h-7 w-7 p-0"
                              onClick={() => { setActiveItemId(item.id); setItemStatus(null); setItemRemarks(""); }}>
                              <Shield className="h-3.5 w-3.5 text-blue-600" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent><p className="text-xs">{isTh ? "ตรวจสอบ" : "Verify"}</p></TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )}
                    {!isReadOnly && isVerified && (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button size="sm" variant="ghost" className="h-7 w-7 p-0"
                              onClick={() => { setResetItemId(item.id); setResetReason(""); }}>
                              <RotateCcw className="h-3.5 w-3.5 text-gray-400" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent><p className="text-xs">{isTh ? "รีเซ็ต" : "Reset"}</p></TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )}
                  </div>
                </div>

                {/* Inline verification form */}
                {isActive && !isReadOnly && (
                  <div className="mt-2 ml-9 space-y-2 p-2 bg-white rounded border">
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant={itemStatus === "passed" ? "default" : "outline"}
                        className={`h-7 text-xs ${itemStatus === "passed" ? "bg-green-600 hover:bg-green-700" : ""}`}
                        onClick={() => setItemStatus("passed")}
                      >
                        <CheckCircle2 className="h-3 w-3 mr-1" /> {isTh ? "ผ่าน" : "Pass"}
                      </Button>
                      <Button
                        size="sm"
                        variant={itemStatus === "failed" ? "default" : "outline"}
                        className={`h-7 text-xs ${itemStatus === "failed" ? "bg-red-600 hover:bg-red-700" : ""}`}
                        onClick={() => setItemStatus("failed")}
                      >
                        <XCircle className="h-3 w-3 mr-1" /> {isTh ? "ไม่ผ่าน" : "Fail"}
                      </Button>
                    </div>
                    <Textarea
                      placeholder={isTh ? "หมายเหตุ (ไม่บังคับ)" : "Remarks (optional)"}
                      value={itemRemarks}
                      onChange={(e) => setItemRemarks(e.target.value)}
                      className="text-xs min-h-[50px]"
                    />
                    <div className="flex gap-2">
                      <Button size="sm" className="h-7 text-xs" disabled={!itemStatus || updateMutation.isPending}
                        onClick={() => {
                          if (!itemStatus) return;
                          updateMutation.mutate({ id: item.id, applicationId, status: itemStatus, remarks: itemRemarks || undefined });
                        }}>
                        {updateMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : null}
                        {isTh ? "บันทึก" : "Save"}
                      </Button>
                      <Button size="sm" variant="ghost" className="h-7 text-xs"
                        onClick={() => { setActiveItemId(null); setItemStatus(null); setItemRemarks(""); }}>
                        {isTh ? "ยกเลิก" : "Cancel"}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Overall status */}
      {stats.total > 0 && stats.pending === 0 && (
        <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs ${
          stats.failed > 0 ? "bg-red-50 border border-red-200 text-red-700" : "bg-green-50 border border-green-200 text-green-700"
        }`}>
          {stats.failed > 0 ? <AlertTriangle className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
          <span>
            {stats.failed > 0
              ? (isTh ? `ตรวจสอบตามกฎหมายไม่ผ่าน ${stats.failed} ข้อ` : `${stats.failed} legal check(s) failed`)
              : (isTh ? "ผ่านการตรวจสอบตามกฎหมายครบทุกข้อ" : "All legal checks passed")}
          </span>
        </div>
      )}

      {/* Reset confirmation dialog */}
      <AlertDialog open={!!resetItemId} onOpenChange={(open) => { if (!open) { setResetItemId(null); setResetReason(""); } }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{isTh ? "รีเซ็ตสถานะการตรวจสอบ" : "Reset Verification Status"}</AlertDialogTitle>
            <AlertDialogDescription>
              {isTh ? "สถานะจะถูกรีเซ็ตเป็น 'รอตรวจสอบ' กรุณาระบุเหตุผล" : "Status will be reset to pending. Please provide a reason."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Textarea
            placeholder={isTh ? "เหตุผลในการรีเซ็ต" : "Reason for reset"}
            value={resetReason}
            onChange={(e) => setResetReason(e.target.value)}
            className="text-sm"
          />
          <AlertDialogFooter>
            <AlertDialogCancel>{isTh ? "ยกเลิก" : "Cancel"}</AlertDialogCancel>
            <AlertDialogAction
              disabled={!resetReason.trim() || resetMutation.isPending}
              onClick={() => {
                if (resetItemId) resetMutation.mutate({ id: resetItemId, reason: resetReason });
              }}
            >
              {resetMutation.isPending && <Loader2 className="h-3 w-3 animate-spin mr-1" />}
              {isTh ? "ยืนยันรีเซ็ต" : "Confirm Reset"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Batch verify confirmation dialog */}
      <AlertDialog open={showBatchVerifyConfirm} onOpenChange={setShowBatchVerifyConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{isTh ? "ตรวจผ่านทั้งหมด" : "Pass All Items"}</AlertDialogTitle>
            <AlertDialogDescription>
              {isTh
                ? `จะตรวจผ่านรายการที่รอตรวจสอบทั้งหมด ${stats.pending} ข้อ`
                : `This will mark all ${stats.pending} pending items as passed.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Textarea
            placeholder={isTh ? "หมายเหตุ (ไม่บังคับ)" : "Remarks (optional)"}
            value={batchVerifyRemarks}
            onChange={(e) => setBatchVerifyRemarks(e.target.value)}
            className="text-sm"
          />
          <AlertDialogFooter>
            <AlertDialogCancel>{isTh ? "ยกเลิก" : "Cancel"}</AlertDialogCancel>
            <AlertDialogAction
              disabled={batchUpdateMutation.isPending}
              onClick={handleBatchVerify}
            >
              {batchUpdateMutation.isPending && <Loader2 className="h-3 w-3 animate-spin mr-1" />}
              {isTh ? "ยืนยัน" : "Confirm"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
