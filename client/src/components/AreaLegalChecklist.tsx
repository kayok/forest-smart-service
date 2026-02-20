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
  RotateCcw, Lock, Unlock, AlertTriangle, History,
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

import { Info, RefreshCw } from "lucide-react";

// ─── Legal check item definition ───
type LegalCheckDef = {
  key: string;
  th: string;
  en: string;
  required: boolean;
  legalRef: string;
  tooltipTh: string;
  tooltipEn: string;
};

// ─── All possible legal check items ───
const ALL_LEGAL_CHECKS: Record<string, LegalCheckDef> = {
  no_overlap: {
    key: "no_overlap",
    th: "ตรวจสอบพื้นที่ไม่ทับซ้อนกับพื้นที่อนุรักษ์/เขตอุทยาน",
    en: "Verify no overlap with conservation/national park areas",
    required: true,
    legalRef: "พ.ร.บ.อุทยานแห่งชาติ / พ.ร.บ.สงวนและคุ้มครองสัตว์ป่า",
    tooltipTh: "ตรวจสอบว่าพื้นที่คำขอไม่ทับซ้อนกับเขตอุทยานแห่งชาติ เขตรักษาพันธุ์สัตว์ป่า หรือพื้นที่อนุรักษ์อื่นๆ โดยใช้แผนที่ GIS และข้อมูลจากกรมอุทยานฯ",
    tooltipEn: "Check that the requested area does not overlap with national parks, wildlife sanctuaries, or other conservation zones using GIS maps and data from the Department of National Parks.",
  },
  no_dispute: {
    key: "no_dispute",
    th: "ตรวจสอบไม่มีข้อพิพาทกับราษฎรในพื้นที่",
    en: "Verify no community disputes in the area",
    required: true,
    legalRef: "ม.54 พ.ร.บ.ป่าไม้ พ.ศ. 2484",
    tooltipTh: "ตรวจสอบว่าไม่มีข้อพิพาทหรือข้อร้องเรียนจากชุมชนท้องถิ่นเกี่ยวกับสิทธิ์การใช้พื้นที่ โดยสอบถามผู้นำชุมชนและตรวจสอบบันทึกข้อพิพาท",
    tooltipEn: "Verify there are no disputes or complaints from local communities regarding land use rights. Consult community leaders and check dispute records.",
  },
  area_verified: {
    key: "area_verified",
    th: "ตรวจสอบขนาดพื้นที่ตรงตามคำขอ",
    en: "Verify area size matches application",
    required: true,
    legalRef: "กฎกระทรวง พ.ศ. 2558",
    tooltipTh: "ตรวจสอบว่าขนาดพื้นที่จริงตรงกับที่ระบุในคำขอ โดยใช้การรังวัดภาคสนามหรือภาพถ่ายดาวเทียม และไม่เกินขนาดที่กฎหมายกำหนด",
    tooltipEn: "Verify that the actual area size matches the application using field surveys or satellite imagery, and does not exceed legal limits.",
  },
  purpose_valid: {
    key: "purpose_valid",
    th: "วัตถุประสงค์การใช้พื้นที่สอดคล้องกับกฎหมาย",
    en: "Purpose aligns with legal requirements",
    required: true,
    legalRef: "", // set dynamically per service type
    tooltipTh: "ตรวจสอบว่าวัตถุประสงค์การใช้พื้นที่ป่าเป็นไปตามที่กฎหมายอนุญาต เช่น สาธารณูปโภค การเกษตร การวิจัย ไม่ใช่กิจกรรมต้องห้าม",
    tooltipEn: "Verify that the intended land use purpose is legally permitted (e.g., infrastructure, agriculture, research) and not a prohibited activity.",
  },
  forest_reserve_boundary: {
    key: "forest_reserve_boundary",
    th: "ตรวจสอบพื้นที่อยู่ในเขตป่าสงวนแห่งชาติ",
    en: "Verify area is within National Reserved Forest boundary",
    required: true,
    legalRef: "พ.ร.บ.ป่าสงวนแห่งชาติ พ.ศ. 2507",
    tooltipTh: "ตรวจสอบว่าพื้นที่คำขออยู่ในเขตป่าสงวนแห่งชาติจริง โดยเทียบกับแผนที่แนบท้ายกฎกระทรวง และพิกัดภูมิศาสตร์",
    tooltipEn: "Verify the requested area falls within the National Reserved Forest boundary by comparing with ministerial regulation maps and geographic coordinates.",
  },
  watershed_class: {
    key: "watershed_class",
    th: "ตรวจสอบชั้นคุณภาพลุ่มน้ำ",
    en: "Verify watershed classification",
    required: true,
    legalRef: "มติ ครม. ชั้นคุณภาพลุ่มน้ำ",
    tooltipTh: "ตรวจสอบว่าพื้นที่อยู่ในชั้นคุณภาพลุ่มน้ำชั้นใด (1A, 1B, 2, 3, 4, 5) ตามมติ ครม. พื้นที่ลุ่มน้ำชั้น 1A ห้ามใช้ประโยชน์ ชั้น 1B มีข้อจำกัด",
    tooltipEn: "Check the watershed classification (1A, 1B, 2, 3, 4, 5) per cabinet resolution. Class 1A areas are prohibited; Class 1B has restrictions.",
  },
  local_authority_consent: {
    key: "local_authority_consent",
    th: "ตรวจสอบความยินยอมจากผู้ปกครองท้องที่ (กำนัน/ผู้ใหญ่บ้าน)",
    en: "Verify local authority consent (village head/sub-district head)",
    required: true,
    legalRef: "กฎกระทรวง พ.ศ. 2558 ข้อ 7",
    tooltipTh: "ตรวจสอบว่ามีหนังสือรับรองจากผู้ใหญ่บ้านหรือกำนันในพื้นที่ ยืนยันว่าผู้ขอมีถิ่นที่อยู่และทำประโยชน์ในพื้นที่จริง",
    tooltipEn: "Verify that there is a certification letter from the village head or sub-district head confirming the applicant's residence and actual land use.",
  },
  env_zone_check: {
    key: "env_zone_check",
    th: "ตรวจสอบเขตพื้นที่สิ่งแวดล้อม (Zone C / ลุ่มน้ำชั้น 1)",
    en: "Verify environmental zone (Zone C / Watershed Class 1)",
    required: true,
    legalRef: "มติ ครม. / Zone C",
    tooltipTh: "ตรวจสอบว่าพื้นที่ไม่อยู่ในเขต Zone C (เขตอนุรักษ์สิ่งแวดล้อม) หรือลุ่มน้ำชั้น 1 ซึ่งมีข้อจำกัดพิเศษในการใช้ประโยชน์",
    tooltipEn: "Verify the area is not in Zone C (environmental conservation zone) or Watershed Class 1, which have special use restrictions.",
  },
  eia_required: {
    key: "eia_required",
    th: "ตรวจสอบความจำเป็นในการจัดทำ EIA/IEE",
    en: "Verify EIA/IEE requirement",
    required: true,
    legalRef: "พ.ร.บ.สิ่งแวดล้อม พ.ศ. 2535",
    tooltipTh: "ตรวจสอบว่าโครงการต้องจัดทำรายงานผลกระทบสิ่งแวดล้อม (EIA) หรือรายงานผลกระทบสิ่งแวดล้อมเบื้องต้น (IEE) ตามประกาศกระทรวงทรัพยากรฯ",
    tooltipEn: "Check if the project requires an Environmental Impact Assessment (EIA) or Initial Environmental Examination (IEE) per Ministry of Natural Resources regulations.",
  },
  research_impact: {
    key: "research_impact",
    th: "ตรวจสอบผลกระทบจากการวิจัยต่อระบบนิเวศ",
    en: "Verify research impact on ecosystem",
    required: true,
    legalRef: "ม.17 พ.ร.บ.ป่าสงวนแห่งชาติ",
    tooltipTh: "ตรวจสอบว่าแผนการวิจัยไม่ส่งผลกระทบต่อระบบนิเวศ ความหลากหลายทางชีวภาพ หรือทรัพยากรป่าไม้อย่างมีนัยสำคัญ",
    tooltipEn: "Verify the research plan does not significantly impact the ecosystem, biodiversity, or forest resources.",
  },
  species_approved: {
    key: "species_approved",
    th: "ตรวจสอบชนิดไม้ที่ปลูกเป็นชนิดที่อนุญาต",
    en: "Verify tree species are approved for planting",
    required: true,
    legalRef: "ม.20 พ.ร.บ.ป่าสงวนแห่งชาติ",
    tooltipTh: "ตรวจสอบว่าชนิดไม้ที่จะปลูกในสวนป่าเป็นชนิดที่กรมป่าไม้อนุญาต ไม่ใช่ไม้หวงห้ามหรือพันธุ์ต่างถิ่นที่รุกราน",
    tooltipEn: "Verify the tree species planned for the forest plantation are approved by the Royal Forest Department, not restricted species or invasive alien species.",
  },
  cabinet_resolution: {
    key: "cabinet_resolution",
    th: "ตรวจสอบมติ ครม./มติคณะกรรมการที่เกี่ยวข้อง",
    en: "Verify cabinet/committee resolution",
    required: false,
    legalRef: "ม.13/1 พ.ร.บ.ป่าสงวนแห่งชาติ",
    tooltipTh: "ตรวจสอบว่ามีมติ ครม. หรือมติคณะกรรมการที่เกี่ยวข้องอนุมัติให้ใช้พื้นที่ป่าสงวนฯ สำหรับกิจการของรัฐ",
    tooltipEn: "Verify there is a cabinet resolution or relevant committee approval for the use of National Reserved Forest land for government activities.",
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
  const [showReverifyDialog, setShowReverifyDialog] = useState(false);
  const [reverifyReason, setReverifyReason] = useState("");
  const [reverifyCategory, setReverifyCategory] = useState<string>("");
  const [showReverifyLogs, setShowReverifyLogs] = useState(false);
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

  const reinitMutation = trpc.checklist.reinitialize.useMutation({
    onSuccess: () => {
      refetch();
      toast.success(isTh ? "อัปเดตรายการตรวจสอบตามประเภทบริการแล้ว" : "Checklist items updated for service type");
    },
    onError: (err) => {
      toast.error(isTh ? "ไม่สามารถอัปเดตรายการได้" : "Failed to update items");
    },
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

  // Re-verify mutation (calls backend which checks role + creates audit log)
  const reverifyMutation = trpc.checklist.requestReverify.useMutation({
    onSuccess: () => {
      toast.success(isTh ? "ปลดล็อกการตรวจสอบตามกฎหมายซ้ำเรียบร้อย" : "Legal compliance re-verification unlocked successfully");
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
        <div className="space-y-2">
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
            <div className="flex items-center gap-1 shrink-0">
              {reVerifyUnlocked ? (
                <Button size="sm" variant="outline" className="h-6 text-xs px-2" onClick={() => { setReVerifyUnlocked(false); toast.info(isTh ? "ล็อกกลับเรียบร้อย" : "Locked again"); }}>
                  <Lock className="h-3 w-3 mr-1" /> {isTh ? "ล็อกกลับ" : "Re-lock"}
                </Button>
              ) : (
                <>
                  {canReverify ? (
                    <Button size="sm" variant="outline" className="h-6 text-xs px-2 border-amber-300 text-amber-700 hover:bg-amber-100"
                      onClick={() => { setReverifyReason(""); setReverifyCategory(""); setShowReverifyDialog(true); }}>
                      <Unlock className="h-3 w-3 mr-1" /> {isTh ? "ตรวจสอบซ้ำ" : "Re-verify"}
                    </Button>
                  ) : (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button size="sm" variant="outline" className="h-6 text-xs px-2 border-gray-300 text-gray-400 cursor-not-allowed opacity-60" disabled>
                            <Unlock className="h-3 w-3 mr-1" /> {isTh ? "ตรวจสอบซ้ำ" : "Re-verify"}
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
              <Button size="sm" variant="ghost" className="h-6 text-xs px-2 text-gray-500 hover:text-gray-700"
                onClick={() => setShowReverifyLogs(!showReverifyLogs)}>
                <History className="h-3 w-3 mr-1" /> {isTh ? "ประวัติ" : "Logs"}
              </Button>
            </div>
          </div>

          {/* Reverify Audit Log Section */}
          {showReverifyLogs && (
            <div className="rounded-md border border-gray-200 bg-gray-50/50 p-3">
              <h4 className="text-xs font-semibold text-gray-700 mb-2 flex items-center gap-1">
                <History className="h-3.5 w-3.5 text-gray-500" />
                {isTh ? "ประวัติการตรวจสอบตามกฎหมายซ้ำ" : "Legal Compliance Re-verification Audit Log"}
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

      {/* Reinit notice if service type changed */}
      {needsReinit && (
        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs bg-yellow-50 border border-yellow-200 text-yellow-700">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>{isTh ? "รายการตรวจสอบไม่ตรงกับประเภทบริการปัจจุบัน" : "Checklist items do not match current service type"}</span>
          </div>
          {!isReadOnly && (
            <Button size="sm" variant="outline" className="h-6 text-xs px-2 border-yellow-300 text-yellow-700 hover:bg-yellow-100"
              disabled={reinitMutation.isPending}
              onClick={() => {
                reinitMutation.mutate({
                  applicationId,
                  category: "legal_checks",
                  items: initItems,
                });
              }}>
              {reinitMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <RefreshCw className="h-3 w-3 mr-1" />}
              {isTh ? "อัปเดตรายการ" : "Update Items"}
            </Button>
          )}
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
                      {/* Tooltip with detailed description */}
                      {legalInfo && (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button className="inline-flex items-center justify-center h-4 w-4 rounded-full hover:bg-gray-200 transition-colors">
                                <Info className="h-3 w-3 text-gray-400" />
                              </button>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="max-w-xs">
                              <p className="text-xs leading-relaxed">{isTh ? legalInfo.tooltipTh : legalInfo.tooltipEn}</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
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

      {/* Re-verify confirmation dialog */}
      <AlertDialog open={showReverifyDialog} onOpenChange={(open) => { if (!open) setShowReverifyDialog(false); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5 text-amber-600" />
              {isTh ? "ยืนยันการตรวจสอบตามกฎหมายซ้ำ" : "Confirm Legal Compliance Re-verification"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-left">
              {isTh
                ? "การตรวจสอบตามกฎหมายซ้ำจะปลดล็อกคำขอนี้ชั่วคราว กรุณาระบุเหตุผลและหมวดหมู่ ข้อมูลนี้จะถูกบันทึกใน Audit Log"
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
                placeholder={isTh ? "เช่น พบว่าข้อมูลพื้นที่ไม่ตรง ต้องตรวจซ้ำ" : "e.g., Area data mismatch, needs re-verification"}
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
