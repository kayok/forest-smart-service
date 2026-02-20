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
  RotateCcw, Lock, Unlock, AlertTriangle,
} from "lucide-react";
import {
  Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

// ─── Legal check item definition ───
type LegalCheckDef = {
  key: string;
  th: string;
  en: string;
  required: boolean;
  legalRef: string;
};

// ─── All possible legal check items ───
const ALL_LEGAL_CHECKS: Record<string, LegalCheckDef> = {
  no_overlap: {
    key: "no_overlap",
    th: "ตรวจสอบพื้นที่ไม่ทับซ้อนกับพื้นที่อนุรักษ์/เขตอุทยาน",
    en: "Verify no overlap with conservation/national park areas",
    required: true,
    legalRef: "พ.ร.บ.อุทยานแห่งชาติ / พ.ร.บ.สงวนและคุ้มครองสัตว์ป่า",
  },
  no_dispute: {
    key: "no_dispute",
    th: "ตรวจสอบไม่มีข้อพิพาทกับราษฎรในพื้นที่",
    en: "Verify no community disputes in the area",
    required: true,
    legalRef: "ม.54 พ.ร.บ.ป่าไม้ พ.ศ. 2484",
  },
  area_verified: {
    key: "area_verified",
    th: "ตรวจสอบขนาดพื้นที่ตรงตามคำขอ",
    en: "Verify area size matches application",
    required: true,
    legalRef: "กฎกระทรวง พ.ศ. 2558",
  },
  purpose_valid: {
    key: "purpose_valid",
    th: "วัตถุประสงค์การใช้พื้นที่สอดคล้องกับกฎหมาย",
    en: "Purpose aligns with legal requirements",
    required: true,
    legalRef: "", // set dynamically per service type
  },
  forest_reserve_boundary: {
    key: "forest_reserve_boundary",
    th: "ตรวจสอบพื้นที่อยู่ในเขตป่าสงวนแห่งชาติ",
    en: "Verify area is within National Reserved Forest boundary",
    required: true,
    legalRef: "พ.ร.บ.ป่าสงวนแห่งชาติ พ.ศ. 2507",
  },
  watershed_class: {
    key: "watershed_class",
    th: "ตรวจสอบชั้นคุณภาพลุ่มน้ำ",
    en: "Verify watershed classification",
    required: true,
    legalRef: "มติ ครม. ชั้นคุณภาพลุ่มน้ำ",
  },
  local_authority_consent: {
    key: "local_authority_consent",
    th: "ตรวจสอบความยินยอมจากผู้ปกครองท้องที่ (กำนัน/ผู้ใหญ่บ้าน)",
    en: "Verify local authority consent (village head/sub-district head)",
    required: true,
    legalRef: "กฎกระทรวง พ.ศ. 2558 ข้อ 7",
  },
  env_zone_check: {
    key: "env_zone_check",
    th: "ตรวจสอบเขตพื้นที่สิ่งแวดล้อม (Zone C / ลุ่มน้ำชั้น 1)",
    en: "Verify environmental zone (Zone C / Watershed Class 1)",
    required: true,
    legalRef: "มติ ครม. / Zone C",
  },
  eia_required: {
    key: "eia_required",
    th: "ตรวจสอบความจำเป็นในการจัดทำ EIA/IEE",
    en: "Verify EIA/IEE requirement",
    required: true,
    legalRef: "พ.ร.บ.สิ่งแวดล้อม พ.ศ. 2535",
  },
  research_impact: {
    key: "research_impact",
    th: "ตรวจสอบผลกระทบจากการวิจัยต่อระบบนิเวศ",
    en: "Verify research impact on ecosystem",
    required: true,
    legalRef: "ม.17 พ.ร.บ.ป่าสงวนแห่งชาติ",
  },
  species_approved: {
    key: "species_approved",
    th: "ตรวจสอบชนิดไม้ที่ปลูกเป็นชนิดที่อนุญาต",
    en: "Verify tree species are approved for planting",
    required: true,
    legalRef: "ม.20 พ.ร.บ.ป่าสงวนแห่งชาติ",
  },
  cabinet_resolution: {
    key: "cabinet_resolution",
    th: "ตรวจสอบมติ ครม./มติคณะกรรมการที่เกี่ยวข้อง",
    en: "Verify cabinet/committee resolution",
    required: false,
    legalRef: "ม.13/1 พ.ร.บ.ป่าสงวนแห่งชาติ",
  },
};

// ─── Service-type-specific legal check keys ───
const SERVICE_LEGAL_CHECKS: Record<string, string[]> = {
  section_4_1_bangkok: [
    "no_overlap", "no_dispute", "area_verified", "purpose_valid",
  ],
  section_4_1_regional: [
    "no_overlap", "no_dispute", "area_verified", "purpose_valid", "local_authority_consent",
  ],
  section_13_1: [
    "no_overlap", "forest_reserve_boundary", "area_verified", "purpose_valid",
    "watershed_class", "cabinet_resolution",
  ],
  section_16: [
    "no_overlap", "no_dispute", "forest_reserve_boundary", "area_verified",
    "purpose_valid", "watershed_class", "env_zone_check",
  ],
  section_17: [
    "no_overlap", "forest_reserve_boundary", "area_verified",
    "purpose_valid", "research_impact",
  ],
  section_18: [
    "no_overlap", "no_dispute", "forest_reserve_boundary", "area_verified",
    "purpose_valid", "watershed_class", "env_zone_check", "eia_required",
  ],
  section_20: [
    "no_overlap", "forest_reserve_boundary", "area_verified",
    "purpose_valid", "species_approved",
  ],
};

// ─── Get legal check items for a specific service type ───
export function getAreaLegalChecks(serviceType: string): LegalCheckDef[] {
  const keys = SERVICE_LEGAL_CHECKS[serviceType] || SERVICE_LEGAL_CHECKS["section_4_1_bangkok"];
  return keys.map(key => {
    const item = { ...ALL_LEGAL_CHECKS[key] };
    // Set dynamic legal reference for purpose_valid
    if (key === "purpose_valid") {
      if (serviceType.startsWith("section_4")) {
        item.legalRef = "ม.54 พ.ร.บ.ป่าไม้ พ.ศ. 2484";
      } else if (serviceType === "section_13_1") {
        item.legalRef = "ม.13/1 พ.ร.บ.ป่าสงวนแห่งชาติ พ.ศ. 2507";
      } else if (serviceType === "section_16") {
        item.legalRef = "ม.16 พ.ร.บ.ป่าสงวนแห่งชาติ พ.ศ. 2507";
      } else if (serviceType === "section_17") {
        item.legalRef = "ม.17 พ.ร.บ.ป่าสงวนแห่งชาติ พ.ศ. 2507";
      } else if (serviceType === "section_18") {
        item.legalRef = "ม.18 พ.ร.บ.ป่าสงวนแห่งชาติ พ.ศ. 2507";
      } else if (serviceType === "section_20") {
        item.legalRef = "ม.20 พ.ร.บ.ป่าสงวนแห่งชาติ พ.ศ. 2507";
      } else {
        item.legalRef = "พ.ร.บ.ป่าสงวนแห่งชาติ พ.ศ. 2507";
      }
    }
    return item;
  });
}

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

  // Get service-type-specific legal check items
  const legalItems = useMemo(() => {
    return getAreaLegalChecks(serviceType || "section_4_1_bangkok");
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

  // Check if legal_checks items exist AND match the expected keys for this service type
  const { hasInitialized, needsReinit } = useMemo(() => {
    if (!checklistData) return { hasInitialized: false, needsReinit: false };
    const existingLegalItems = (checklistData as ChecklistItem[]).filter(item => item.category === "legal_checks");
    if (existingLegalItems.length === 0) return { hasInitialized: false, needsReinit: false };
    
    // Check if the existing items match the expected keys for this service type
    const existingKeys = new Set(existingLegalItems.map(item => item.checkItemKey));
    const expectedKeys = legalItems.map(item => item.key);
    const allMatch = expectedKeys.every(key => existingKeys.has(key)) && existingKeys.size === expectedKeys.length;
    
    return { hasInitialized: true, needsReinit: !allMatch };
  }, [checklistData, legalItems]);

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

  // Filter only legal_checks items that match expected keys for this service type
  const legalCheckItems = useMemo(() => {
    if (!checklistData) return [];
    const expectedKeys = new Set(legalItems.map(item => item.key));
    return (checklistData as ChecklistItem[])
      .filter(item => item.category === "legal_checks" && expectedKeys.has(item.checkItemKey));
  }, [checklistData, legalItems]);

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

  // Show service type badge
  const serviceLabel = serviceType ? (
    serviceType.startsWith("section_4") ? (isTh ? "พ.ร.บ.ป่าไม้" : "Forest Act")
    : (isTh ? "พ.ร.บ.ป่าสงวนแห่งชาติ" : "National Reserved Forest Act")
  ) : "";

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

      {/* Reinit notice if service type changed */}
      {needsReinit && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs bg-yellow-50 border border-yellow-200 text-yellow-700">
          <AlertTriangle className="h-3.5 w-3.5" />
          <span>{isTh ? "รายการตรวจสอบอาจไม่ตรงกับประเภทบริการปัจจุบัน" : "Checklist items may not match current service type"}</span>
        </div>
      )}

      {/* Header with stats */}
      <div className="flex items-center justify-between">
        <button onClick={() => setExpanded(!expanded)} className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900">
          <Shield className="h-4 w-4 text-indigo-600" />
          <span>{isTh ? "การตรวจสอบตามกฎหมาย" : "Legal Compliance Checks"}</span>
          {serviceLabel && (
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 font-normal text-indigo-600 border-indigo-200">
              {serviceLabel}
            </Badge>
          )}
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

      {/* Items count label */}
      {expanded && legalCheckItems.length > 0 && (
        <p className="text-[11px] text-gray-400 ml-6">
          {isTh
            ? `รายการตรวจสอบ ${legalCheckItems.length} ข้อ สำหรับประเภทบริการนี้`
            : `${legalCheckItems.length} check items for this service type`}
        </p>
      )}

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
                      {legalInfo && !legalInfo.required && (
                        <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4">
                          {isTh ? "ถ้ามี" : "If applicable"}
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
