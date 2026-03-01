import { useState, useMemo, useEffect, useCallback } from "react";
import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { REVERIFY_ROLES, hasFeatureAccess } from "@shared/roles";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  CheckCircle2, XCircle, AlertTriangle, Shield, Loader2,
  ChevronDown, ChevronUp, Eye, FileText, User, Calendar,
  MessageSquare, ClipboardCheck, RefreshCw, ExternalLink, RotateCcw, Upload,
  Download, FileIcon, Paperclip, CheckCheck, X as XIcon, History, Clock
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
import { getLegalRequirements, type LegalCheckSection } from "@/components/LegalComplianceChecklist";
import { toast } from "sonner";

// ─── Types ───
type UploadedDoc = {
  id: number;
  documentType: string;
  fileName: string;
  fileUrl: string;
  fileSize: number | null;
  mimeType: string | null;
  createdAt: string | Date;
};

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

export type VerificationChecklistProps = {
  applicationId: number;
  serviceType: string;
  applicantType?: string;
  areaSize?: number;
  applicationStatus?: string;
  excludeCategories?: string[];
  onCompletionChange?: (allPassed: boolean, stats: { total: number; passed: number; failed: number; pending: number }) => void;
  onViewDetails?: () => void;
};

// Statuses where verification is locked (read-only)
const READ_ONLY_STATUSES = ["permit_issued", "rejected", "cancelled", "expired"];

// ─── Category labels ───
const CATEGORY_LABELS: Record<string, { th: string; en: string }> = {
  identity_docs: { th: "เอกสารแสดงตน", en: "Identity Documents" },
  service_docs: { th: "เอกสารประกอบคำขอ", en: "Service Documents" },
  env_docs: { th: "เอกสารด้านสิ่งแวดล้อม", en: "Environmental Documents" },
  legal_checks: { th: "การตรวจสอบตามกฎหมาย", en: "Legal Compliance" },
};

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  identity_docs: <User className="h-4 w-4" />,
  service_docs: <FileText className="h-4 w-4" />,
  env_docs: <AlertTriangle className="h-4 w-4" />,
  legal_checks: <Shield className="h-4 w-4" />,
};

// ─── Map legal sections to category keys ───
function mapSectionToCategory(sectionIndex: number, totalSections: number): string {
  if (sectionIndex === 0) return "identity_docs";
  if (sectionIndex === 1) return "service_docs";
  if (sectionIndex === totalSections - 1) return "legal_checks";
  return "env_docs";
}

// ─── Component ───
export function VerificationChecklist({
  applicationId,
  serviceType,
  applicantType,
  areaSize,
  applicationStatus,
  excludeCategories,
  onCompletionChange,
  onViewDetails,
}: VerificationChecklistProps) {
  const { t, language } = useI18n();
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
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(["identity_docs", "service_docs", "env_docs", "legal_checks"]));
  const [activeItemId, setActiveItemId] = useState<number | null>(null);
  const [itemStatus, setItemStatus] = useState<"passed" | "failed" | null>(null);
  const [itemRemarks, setItemRemarks] = useState("");
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [resetItemId, setResetItemId] = useState<number | null>(null);
  const [resetReason, setResetReason] = useState("");
  const [showBatchResetConfirm, setShowBatchResetConfirm] = useState(false);
  const [batchResetReason, setBatchResetReason] = useState("");
  const [previewDocUrl, setPreviewDocUrl] = useState<string | null>(null);
  const [previewDocName, setPreviewDocName] = useState<string>("");
  const [showBatchVerifyConfirm, setShowBatchVerifyConfirm] = useState(false);
  const [batchVerifyRemarks, setBatchVerifyRemarks] = useState("");
  const [versionHistoryDoc, setVersionHistoryDoc] = useState<{ applicationId: number; documentType: string; fileName: string } | null>(null);
  const [commentDoc, setCommentDoc] = useState<{ documentId: number; fileName: string } | null>(null);
  const [newComment, setNewComment] = useState("");
  const [commentType, setCommentType] = useState<"note" | "revision_request" | "approval_note" | "rejection_reason">("note");

  // Get legal requirements to build checklist items
  const legalSections = useMemo(
    () => getLegalRequirements(serviceType, applicantType, areaSize),
    [serviceType, applicantType, areaSize]
  );

  // Build initialization items from legal requirements
  const initItems = useMemo(() => {
    const items: { applicationId: number; checkItemKey: string; checkItemLabel: string; category: string }[] = [];
    legalSections.forEach((section, idx) => {
      const category = mapSectionToCategory(idx, legalSections.length);
      section.items.forEach((item) => {
        items.push({
          applicationId,
          checkItemKey: item.key,
          checkItemLabel: isTh ? item.th : item.en,
          category,
        });
      });
    });
    return items;
  }, [legalSections, applicationId, isTh]);

  // tRPC queries - fetch uploaded documents to determine which items can be verified
  const { data: uploadedDocs } = trpc.document.list.useQuery(
    { applicationId },
    { enabled: !!applicationId }
  );

  // Build a set of uploaded document types for quick lookup
  const uploadedDocTypes = useMemo(() => {
    if (!uploadedDocs) return new Set<string>();
    return new Set((uploadedDocs as UploadedDoc[]).map(d => d.documentType));
  }, [uploadedDocs]);

  // Get matching documents for a checklist item
  const getMatchingDocs = useCallback((checkItemKey: string, category: string): UploadedDoc[] => {
    if (!uploadedDocs || category === "legal_checks") return [];
    const docs = uploadedDocs as UploadedDoc[];
    // Collect all matching document types for this checklist key
    const matchTypes = new Set<string>();
    // Direct match
    matchTypes.add(checkItemKey);
    // Mapped types
    const mapped = CHECKLIST_TO_DOC_TYPE_MAP[checkItemKey];
    if (mapped) mapped.forEach(t => matchTypes.add(t));
    return docs.filter(d => matchTypes.has(d.documentType));
  }, [uploadedDocs]);

  // Format file size for display
  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Mapping from checklist item keys to document types stored in the database
  // Checklist keys come from getLegalRequirements(), document types come from DocumentManager
  const CHECKLIST_TO_DOC_TYPE_MAP: Record<string, string[]> = {
    // Identity documents
    id_card: ["id_card"],
    house_reg: ["house_registration"],
    contact_id: ["id_card"],
    auth_id: ["id_card"],
    power_of_attorney: ["power_of_attorney"],
    // Company documents
    company_cert: ["company_registration"],
    memorandum: ["company_registration"],
    shareholder_list: ["company_registration"],
    // Land & maps
    land_doc: ["land_document"],
    location_map: ["location_map", "map"],
    area_plan: ["utilization_plan", "map"],
    utm_coords: ["map", "supplementary"],
    // Environmental (keys from getLegalRequirements)
    ec_report: ["environmental_report"],
    ear_report: ["environmental_report"],
    eia_full: ["environmental_report"],
    eia_report: ["environmental_report"],
    env_measure: ["environmental_report"],
    // Service-specific application documents
    application_form: ["supplementary"],
    project_detail: ["supplementary"],
    photos: ["supplementary"],
    consent_record: ["supplementary"],
    local_consent: ["supplementary"],
    financial_proof: ["supplementary"],
    rehab_plan: ["supplementary"],
    agency_request: ["supplementary"],
    agency_approval: ["supplementary"],
    utilization_plan: ["utilization_plan", "supplementary"],
    budget_plan: ["supplementary"],
    cabinet_resolution: ["supplementary"],
    research_proposal: ["supplementary"],
    institution_cert: ["supplementary"],
    researcher_cv: ["supplementary"],
    methodology: ["supplementary"],
    ethics_approval: ["supplementary"],
    plantation_plan: ["supplementary"],
    species_list: ["supplementary"],
    maintenance_plan: ["supplementary"],
  };

  // Check if a checklist item has a corresponding uploaded document (strict check)
  const hasUploadedDoc = useCallback((checkItemKey: string, category: string) => {
    // Check direct match first
    if (uploadedDocTypes.has(checkItemKey)) return true;
    // Check mapped document types
    const mappedTypes = CHECKLIST_TO_DOC_TYPE_MAP[checkItemKey];
    if (mappedTypes) {
      return mappedTypes.some(t => uploadedDocTypes.has(t));
    }
    // Fallback: check if any uploaded doc type contains the key or vice versa
    const docTypesArr = Array.from(uploadedDocTypes);
    for (let i = 0; i < docTypesArr.length; i++) {
      if (docTypesArr[i].includes(checkItemKey) || checkItemKey.includes(docTypesArr[i])) return true;
    }
    return false;
  }, [uploadedDocTypes]);

  // Check if a checklist item can be individually verified (legal_checks can always be verified one-by-one)
  const canVerifyItem = useCallback((checkItemKey: string, category: string) => {
    if (category === "legal_checks") return true;
    return hasUploadedDoc(checkItemKey, category);
  }, [hasUploadedDoc]);

  // Comment mutations
  const addCommentMutation = trpc.documentComment.add.useMutation({
    onSuccess: () => {
      toast.success(isTh ? "เพิ่มความคิดเห็นแล้ว" : "Comment added");
      setNewComment("");
      setCommentType("note");
      commentsRefetch();
    },
  });
  const resolveCommentMutation = trpc.documentComment.resolve.useMutation({
    onSuccess: () => {
      toast.success(isTh ? "แก้ไขแล้ว" : "Resolved");
      commentsRefetch();
    },
  });
  const { data: allComments, refetch: commentsRefetch } = trpc.documentComment.listByApplication.useQuery(
    { applicationId },
    { enabled: !!applicationId }
  );

  const { data: checklistItems, isLoading, refetch } = trpc.checklist.get.useQuery(
    { applicationId },
    { enabled: !!applicationId }
  );

  const initializeMutation = trpc.checklist.initialize.useMutation({
    onSuccess: () => refetch(),
  });

  const updateItemMutation = trpc.checklist.updateItem.useMutation({
    onSuccess: () => {
      toast.success(isTh ? "บันทึกผลตรวจสอบแล้ว" : "Verification saved");
      setActiveItemId(null);
      setItemStatus(null);
      setItemRemarks("");
      refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  const resetItemMutation = trpc.checklist.resetItem.useMutation({
    onSuccess: () => {
      toast.success(isTh ? "รีเซ็ตรายการแล้ว ผู้ยื่นสามารถแก้ไขและส่งตรวจใหม่ได้" : "Item reset. Applicant can fix and resubmit.");
      setResetItemId(null);
      setResetReason("");
      refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  const batchResetMutation = trpc.checklist.batchReset.useMutation({
    onSuccess: () => {
      toast.success(isTh ? "รีเซ็ตรายการที่ไม่ผ่านทั้งหมดแล้ว" : "All failed items have been reset.");
      setShowBatchResetConfirm(false);
      setBatchResetReason("");
      refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  const batchUpdateMutation = trpc.checklist.batchUpdate.useMutation({
    onSuccess: (result) => {
      toast.success(isTh ? `ตรวจสอบผ่านทั้งหมด ${(result as any)?.updated || ""} รายการ` : `Batch verified ${(result as any)?.updated || ""} items`);
      setShowBatchVerifyConfirm(false);
      setBatchVerifyRemarks("");
      refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  // Re-verify mutation (calls backend which checks role + creates audit log)
  const reverifyMutation = trpc.checklist.requestReverify.useMutation({
    onSuccess: () => {
      toast.success(isTh ? "ปลดล็อกการตรวจสอบซ้ำเรียบร้อย" : "Re-verification unlocked successfully");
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

  // Get pending items that have uploaded documents (eligible for batch verify)
  const batchVerifiableItems = useMemo(() => {
    if (!checklistItems) return [];
    return (checklistItems as ChecklistItem[]).filter(
      (item) => item.status === "pending" && hasUploadedDoc(item.checkItemKey, item.category)
    );
  }, [checklistItems, hasUploadedDoc]);

  const handleBatchVerify = () => {
    const ids = batchVerifiableItems.map((i) => i.id);
    if (ids.length === 0) return;
    batchUpdateMutation.mutate({
      ids,
      applicationId,
      status: "passed",
      remarks: batchVerifyRemarks || undefined,
    });
  };

  // Initialize checklist if empty
  useEffect(() => {
    if (checklistItems && checklistItems.length === 0 && initItems.length > 0) {
      initializeMutation.mutate({ applicationId, items: initItems });
    }
  }, [checklistItems, initItems, applicationId]);

  // Compute stats
  const stats = useMemo(() => {
    if (!checklistItems) return { total: 0, passed: 0, failed: 0, pending: 0 };
    return {
      total: checklistItems.length,
      passed: checklistItems.filter((i: ChecklistItem) => i.status === "passed").length,
      failed: checklistItems.filter((i: ChecklistItem) => i.status === "failed").length,
      pending: checklistItems.filter((i: ChecklistItem) => i.status === "pending").length,
    };
  }, [checklistItems]);

  const allPassed = stats.total > 0 && stats.pending === 0 && stats.failed === 0;

  // Notify parent of completion change
  useEffect(() => {
    onCompletionChange?.(allPassed, stats);
  }, [allPassed, stats.total, stats.passed, stats.failed, stats.pending]);

  // Group items by category (filter out excluded categories)
  const groupedItems = useMemo(() => {
    if (!checklistItems) return {};
    const groups: Record<string, ChecklistItem[]> = {};
    for (const item of checklistItems as ChecklistItem[]) {
      if (excludeCategories?.includes(item.category)) continue;
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    }
    return groups;
  }, [checklistItems, excludeCategories]);

  const toggleCategory = (cat: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  const handleVerify = (item: ChecklistItem) => {
    setActiveItemId(item.id);
    setItemStatus(null);
    setItemRemarks("");
  };

  const submitVerification = () => {
    if (!activeItemId || !itemStatus) return;
    updateItemMutation.mutate({
      id: activeItemId,
      status: itemStatus,
      remarks: itemRemarks || undefined,
    });
  };

  const cancelVerification = () => {
    setActiveItemId(null);
    setItemStatus(null);
    setItemRemarks("");
  };

  const handleResetItem = (itemId: number) => {
    setResetItemId(itemId);
    setResetReason("");
  };

  const confirmResetItem = () => {
    if (!resetItemId) return;
    resetItemMutation.mutate({
      id: resetItemId,
      reason: resetReason || undefined,
    });
  };

  const handleBatchReset = () => {
    const failedIds = (checklistItems as ChecklistItem[] || []).filter(i => i.status === "failed").map(i => i.id);
    if (failedIds.length === 0) return;
    batchResetMutation.mutate({
      ids: failedIds,
      reason: batchResetReason || undefined,
    });
  };

  const formatDate = (date: string | Date | null) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString(isTh ? "th-TH" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Find the legal item info for a checklist item
  const findLegalInfo = useCallback((key: string) => {
    for (const section of legalSections) {
      const item = section.items.find((i) => i.key === key);
      if (item) return item;
    }
    return null;
  }, [legalSections]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-green-600" />
        <span className="ml-2 text-sm text-gray-500">
          {isTh ? "กำลังโหลดรายการตรวจสอบ..." : "Loading checklist..."}
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Header with progress */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-green-700" />
            <span className="font-semibold text-green-800 text-sm">
              {isTh ? "รายการตรวจสอบเอกสาร (Persistent)" : "Document Verification Checklist"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {onViewDetails && (
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs border-blue-300 text-blue-700 hover:bg-blue-50"
                onClick={onViewDetails}
              >
                <Eye className="h-3.5 w-3.5 mr-1" />
                {isTh ? "ดูรายละเอียดคำขอ" : "View Details"}
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              className="h-7 text-xs"
              onClick={() => refetch()}
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-green-100 rounded-full h-2.5 overflow-hidden flex">
            {stats.total > 0 && (
              <>
                <div
                  className="h-full bg-green-500 transition-all"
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
            <span className="text-green-700 font-medium">{stats.passed}</span>
            <span className="text-gray-400">/</span>
            {stats.failed > 0 && (
              <>
                <span className="text-red-600 font-medium">{stats.failed}</span>
                <span className="text-gray-400">/</span>
              </>
            )}
            <span className="text-gray-500">{stats.total}</span>
          </div>
          {allPassed && <CheckCircle2 className="h-4 w-4 text-green-600" />}
        </div>

        {/* Stats badges */}
        <div className="flex items-center gap-2 mt-2">
          <Badge variant="outline" className="text-[10px] bg-green-100 text-green-700 border-green-300">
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
              className="h-6 text-[10px] bg-green-600 hover:bg-green-700 text-white ml-auto"
              onClick={() => { setBatchVerifyRemarks(""); setShowBatchVerifyConfirm(true); }}
            >
              <CheckCheck className="h-3 w-3 mr-1" />
              {isTh ? `ตรวจผ่านทั้งหมด (${batchVerifiableItems.length})` : `Verify All (${batchVerifiableItems.length})`}
            </Button>
          )}
        </div>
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
                  ? (isTh ? "โหมดตรวจสอบเอกสารซ้ำเปิดอยู่ — สามารถตรวจสอบและแก้ไขสถานะเอกสารได้" : "Re-verification mode is active — you can verify and update document statuses")
                  : (isTh ? "คำขอนี้ออกใบอนุญาตแล้ว สามารถเรียกดูเอกสารได้เพียงอย่างเดียว" : "This application has been finalized. Documents are view-only.")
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
                    <Shield className="h-3 w-3 mr-1" />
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
                        {isTh ? "ตรวจสอบเอกสารซ้ำ" : "Re-verify Documents"}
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
                              {isTh ? "ตรวจสอบเอกสารซ้ำ" : "Re-verify"}
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="text-xs">{isTh ? "เฉพาะหัวหน้างานขึ้นไปเท่านั้นที่สามารถตรวจสอบเอกสารซ้ำได้" : "Only supervisors and above can re-verify documents"}</p>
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
                  {isTh ? "ประวัติการตรวจสอบซ้ำ" : "Re-verification Audit Log"}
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
      </div>

      {/* Category sections */}
      {(() => {
        let runningNumber = 0;
        return Object.entries(groupedItems).map(([category, items]) => {
        const isExpanded = expandedCategories.has(category);
        const catLabel = CATEGORY_LABELS[category] || { th: category, en: category };
        const catPassed = items.filter((i) => i.status === "passed").length;
        const catFailed = items.filter((i) => i.status === "failed").length;
        const catPending = items.filter((i) => i.status === "pending").length;
        const categoryStartNumber = runningNumber;
        runningNumber += items.length;

        return (
          <div key={category} className="border rounded-lg overflow-hidden">
            {/* Category header */}
            <button
              onClick={() => toggleCategory(category)}
              className="w-full flex items-center justify-between px-3 py-2.5 bg-gray-50 hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center gap-2">
                {CATEGORY_ICONS[category] || <FileText className="h-4 w-4" />}
                <span className="font-medium text-sm">{isTh ? catLabel.th : catLabel.en}</span>
                <div className="flex items-center gap-1">
                  {catPassed > 0 && (
                    <Badge className="text-[10px] px-1.5 py-0 h-4 bg-green-100 text-green-700 border-green-200">
                      {catPassed}✓
                    </Badge>
                  )}
                  {catFailed > 0 && (
                    <Badge className="text-[10px] px-1.5 py-0 h-4 bg-red-100 text-red-700 border-red-200">
                      {catFailed}✗
                    </Badge>
                  )}
                  {catPending > 0 && (
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
                      {catPending}
                    </Badge>
                  )}
                </div>
              </div>
              {isExpanded ? <ChevronUp className="h-4 w-4 text-gray-500" /> : <ChevronDown className="h-4 w-4 text-gray-500" />}
            </button>

            {/* Items */}
            {isExpanded && (
              <div className="divide-y">
                {items.map((item, itemIndex) => {
                  const itemNumber = categoryStartNumber + itemIndex + 1;
                  const legalInfo = findLegalInfo(item.checkItemKey);
                  const isActive = activeItemId === item.id;
                  const isVerified = item.status !== "pending";

                  return (
                    <div
                      key={item.id}
                      className={`px-3 py-2.5 text-sm transition-colors ${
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
                          }`}>{itemNumber}.</span>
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
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className={`${isVerified ? (item.status === "passed" ? "text-green-800" : "text-red-800") : "text-gray-900"}`}>
                              {item.checkItemLabel}
                            </span>
                            {legalInfo?.required && (
                              <Badge variant="destructive" className="text-[10px] px-1 py-0 h-4">
                                {isTh ? "จำเป็น" : "Required"}
                              </Badge>
                            )}
                          </div>

                          {/* Legal reference */}
                          {legalInfo && (
                            <p className="text-[11px] text-gray-400 mt-0.5">
                              {legalInfo.legalRef}
                            </p>
                          )}

                          {/* Inline document links */}
                          {(() => {
                            const matchingDocs = getMatchingDocs(item.checkItemKey, item.category);
                            if (matchingDocs.length === 0) return null;
                            return (
                              <div className="mt-1.5 space-y-1">
                                {matchingDocs.map((doc) => (
                                  <div
                                    key={doc.id}
                                    className="bg-blue-50/70 dark:bg-blue-950/30 rounded-lg px-3 py-2 border border-blue-100 dark:border-blue-900"
                                  >
                                    <TooltipProvider delayDuration={200}>
                                    <div className="flex items-center gap-2 flex-wrap">
                                      {/* File info */}
                                      <FileIcon className="h-4 w-4 text-blue-500 shrink-0" />
                                      <span className="text-xs text-blue-800 dark:text-blue-300 truncate font-medium max-w-[180px]" title={doc.fileName}>
                                        {doc.fileName}
                                      </span>
                                      {doc.fileSize && (
                                        <span className="text-[10px] text-blue-400 dark:text-blue-500 shrink-0 bg-blue-100 dark:bg-blue-900 px-1.5 py-0.5 rounded">
                                          {formatFileSize(doc.fileSize)}
                                        </span>
                                      )}
                                      {/* Spacer */}
                                      <div className="flex-1" />
                                      {/* Action icons */}
                                      <div className="flex items-center gap-1">
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <Button
                                            size="icon"
                                            variant="outline"
                                            className="h-7 w-7 text-blue-600 border-blue-200 hover:bg-blue-100 hover:text-blue-800 bg-white/80"
                                            type="button"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setPreviewDocUrl(doc.fileUrl);
                                              setPreviewDocName(doc.fileName);
                                            }}
                                          >
                                            <Eye className="h-3.5 w-3.5" />
                                          </Button>
                                        </TooltipTrigger>
                                        <TooltipContent side="bottom">
                                          <p>{isTh ? "ดูตัวอย่าง" : "Preview"}</p>
                                        </TooltipContent>
                                      </Tooltip>
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer">
                                            <Button
                                              size="icon"
                                              variant="outline"
                                              className="h-7 w-7 text-blue-600 border-blue-200 hover:bg-blue-100 hover:text-blue-800 bg-white/80"
                                              type="button"
                                              onClick={(e) => e.stopPropagation()}
                                            >
                                              <ExternalLink className="h-3.5 w-3.5" />
                                            </Button>
                                          </a>
                                        </TooltipTrigger>
                                        <TooltipContent side="bottom">
                                          <p>{isTh ? "เปิดในแท็บใหม่" : "Open in new tab"}</p>
                                        </TooltipContent>
                                      </Tooltip>
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <a href={doc.fileUrl} download={doc.fileName}>
                                            <Button
                                              size="icon"
                                              variant="outline"
                                              className="h-7 w-7 text-blue-600 border-blue-200 hover:bg-blue-100 hover:text-blue-800 bg-white/80"
                                              type="button"
                                              onClick={(e) => e.stopPropagation()}
                                            >
                                              <Download className="h-3.5 w-3.5" />
                                            </Button>
                                          </a>
                                        </TooltipTrigger>
                                        <TooltipContent side="bottom">
                                          <p>{isTh ? "ดาวน์โหลด" : "Download"}</p>
                                        </TooltipContent>
                                      </Tooltip>
                                      <div className="w-px h-4 bg-gray-200 dark:bg-gray-700 mx-0.5" />
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <Button
                                            size="icon"
                                            variant="outline"
                                            className="h-7 w-7 text-purple-600 border-purple-200 hover:bg-purple-100 hover:text-purple-800 bg-white/80"
                                            type="button"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setVersionHistoryDoc({
                                                applicationId,
                                                documentType: doc.documentType,
                                                fileName: doc.fileName,
                                              });
                                            }}
                                          >
                                            <History className="h-3.5 w-3.5" />
                                          </Button>
                                        </TooltipTrigger>
                                        <TooltipContent side="bottom">
                                          <p>{isTh ? "ประวัติเวอร์ชัน" : "Version History"}</p>
                                        </TooltipContent>
                                      </Tooltip>
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <Button
                                            size="icon"
                                            variant="outline"
                                            className="h-7 w-7 text-amber-600 border-amber-200 hover:bg-amber-100 hover:text-amber-800 bg-white/80 relative"
                                            type="button"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setCommentDoc({ documentId: doc.id, fileName: doc.fileName });
                                            }}
                                          >
                                            <MessageSquare className="h-3.5 w-3.5" />
                                            {(() => {
                                              const docComments = allComments?.filter(c => c.documentId === doc.id && !c.isResolved) || [];
                                              return docComments.length > 0 ? (
                                                <span className="absolute -top-1 -right-1 bg-amber-600 text-white rounded-full min-w-[14px] h-[14px] text-[9px] flex items-center justify-center px-0.5">{docComments.length}</span>
                                              ) : null;
                                            })()}
                                          </Button>
                                        </TooltipTrigger>
                                        <TooltipContent side="bottom">
                                          <p>{isTh ? "ความคิดเห็น" : "Comments"}</p>
                                        </TooltipContent>
                                      </Tooltip>
                                      </div>
                                    </div>
                                    </TooltipProvider>
                                  </div>
                                ))}
                              </div>
                            );
                          })()}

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
                                {isTh ? "ผลการตรวจสอบ" : "Verification Result"}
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
                            /* Read-only mode: show status badge only, no action buttons */
                            item.status === "passed" ? (
                              <Badge className="text-[10px] bg-green-100 text-green-700 border-green-200">
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                {isTh ? "ตรวจผ่านแล้ว" : "Passed"}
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
                          {!isVerified && !isActive && (() => {
                            const docAvailable = canVerifyItem(item.checkItemKey, item.category);
                            return docAvailable ? (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs border-green-300 text-green-700 hover:bg-green-50"
                                onClick={() => handleVerify(item)}
                              >
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                {isTh ? "ตรวจสอบ" : "Verify"}
                              </Button>
                            ) : (
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <span>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        className="h-7 text-xs opacity-40 cursor-not-allowed border-gray-200 text-gray-400"
                                        disabled
                                      >
                                        <Upload className="h-3 w-3 mr-1" />
                                        {isTh ? "รอเอกสาร" : "No Doc"}
                                      </Button>
                                    </span>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p className="text-xs">{isTh ? "ยังไม่มีเอกสารอัปโหลด ไม่สามารถตรวจสอบได้" : "No document uploaded yet. Cannot verify."}</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            );
                          })()}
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
                                {isTh ? "ตรวจสอบใหม่" : "Re-verify"}
                              </Button>
                              {item.status === "failed" && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 text-xs text-amber-700 hover:bg-amber-50 hover:text-amber-800"
                                  onClick={() => handleResetItem(item.id)}
                                  title={isTh ? "รีเซ็ตเพื่อให้แก้ไขใหม่" : "Reset for re-verification"}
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
            )}
          </div>
        );
      });
      })()}

      {/* Summary */}
      {allPassed && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-2.5 flex items-start gap-2">
          <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
          <p className="text-xs text-green-800">
            {isTh
              ? "ตรวจสอบเอกสารและข้อกำหนดตามกฎหมายครบถ้วนแล้ว ผลตรวจสอบถูกบันทึกในระบบ"
              : "All verification checks completed. Results are persisted in the system."}
          </p>
        </div>
      )}
      {stats.failed > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-2.5 space-y-2">
          <div className="flex items-start gap-2">
            <XCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-xs text-red-800">
                {isTh
                  ? `มีรายการที่ไม่ผ่านการตรวจสอบ ${stats.failed} รายการ กรุณาตรวจสอบหมายเหตุและดำเนินการแก้ไข`
                  : `${stats.failed} items failed verification. Please review remarks and take corrective action.`}
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs border-amber-300 text-amber-700 hover:bg-amber-50"
            onClick={() => { setBatchResetReason(""); setShowBatchResetConfirm(true); }}
          >
            <RotateCcw className="h-3.5 w-3.5 mr-1" />
            {isTh ? `รีเซ็ตรายการไม่ผ่านทั้งหมด (${stats.failed})` : `Reset All Failed (${stats.failed})`}
          </Button>
        </div>
      )}
      {stats.pending > 0 && !allPassed && stats.failed === 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-800">
            {isTh
              ? `ยังมีรายการที่ต้องตรวจสอบอีก ${stats.pending} รายการ กรุณาตรวจสอบให้ครบก่อนดำเนินการ`
              : `${stats.pending} items still pending verification. Please complete all checks before proceeding.`}
          </p>
        </div>
      )}
      {/* Single item reset confirmation dialog */}
      <AlertDialog open={!!resetItemId} onOpenChange={(open) => { if (!open) { setResetItemId(null); setResetReason(""); } }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <RotateCcw className="h-5 w-5 text-amber-600" />
              {isTh ? "รีเซ็ตผลตรวจสอบ" : "Reset Verification Result"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-left">
              {isTh
                ? "รายการนี้จะถูกรีเซ็ตกลับเป็นสถานะ \"รอตรวจสอบ\" เพื่อให้ผู้ยื่นคำขอแก้ไขเอกสารและส่งตรวจใหม่ได้ ข้อมูลผู้ตรวจสอบเดิมจะถูกล้าง"
                : "This item will be reset to \"Pending\" status so the applicant can fix and resubmit. Previous reviewer information will be cleared."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-2">
            <label className="text-sm font-medium mb-1.5 block">
              {isTh ? "เหตุผลในการรีเซ็ต (ไม่บังคับ)" : "Reset reason (optional)"}
            </label>
            <Textarea
              value={resetReason}
              onChange={(e) => setResetReason(e.target.value)}
              placeholder={isTh ? "เช่น เอกสารไม่ชัดเจน กรุณาส่งใหม่" : "e.g., Document unclear, please resubmit"}
              rows={2}
              className="text-sm"
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>{isTh ? "ยกเลิก" : "Cancel"}</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmResetItem}
              className="bg-amber-600 hover:bg-amber-700 text-white"
              disabled={resetItemMutation.isPending}
            >
              {resetItemMutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />}
              {isTh ? "ยืนยันรีเซ็ต" : "Confirm Reset"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Batch reset confirmation dialog */}
      <AlertDialog open={showBatchResetConfirm} onOpenChange={(open) => { if (!open) { setShowBatchResetConfirm(false); setBatchResetReason(""); } }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <RotateCcw className="h-5 w-5 text-amber-600" />
              {isTh ? "รีเซ็ตรายการไม่ผ่านทั้งหมด" : "Reset All Failed Items"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-left">
              {isTh
                ? `รายการที่ไม่ผ่านทั้งหมด ${stats.failed} รายการจะถูกรีเซ็ตกลับเป็น "รอตรวจสอบ" เพื่อให้ผู้ยื่นคำขอแก้ไขและส่งตรวจใหม่ได้`
                : `All ${stats.failed} failed items will be reset to "Pending" so the applicant can fix and resubmit.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-2">
            <label className="text-sm font-medium mb-1.5 block">
              {isTh ? "เหตุผลในการรีเซ็ต (ไม่บังคับ)" : "Reset reason (optional)"}
            </label>
            <Textarea
              value={batchResetReason}
              onChange={(e) => setBatchResetReason(e.target.value)}
              placeholder={isTh ? "เช่น ให้ผู้ยื่นแก้ไขเอกสารที่ไม่ผ่านทั้งหมดแล้วส่งใหม่" : "e.g., Applicant to fix all failed documents and resubmit"}
              rows={2}
              className="text-sm"
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>{isTh ? "ยกเลิก" : "Cancel"}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBatchReset}
              className="bg-amber-600 hover:bg-amber-700 text-white"
              disabled={batchResetMutation.isPending}
            >
              {batchResetMutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />}
              {isTh ? `ยืนยันรีเซ็ต (${stats.failed} รายการ)` : `Confirm Reset (${stats.failed})`}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Batch verify confirmation dialog */}
      <AlertDialog open={showBatchVerifyConfirm} onOpenChange={(open) => { if (!open) { setShowBatchVerifyConfirm(false); setBatchVerifyRemarks(""); } }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <CheckCheck className="h-5 w-5 text-green-600" />
              {isTh ? "ตรวจสอบผ่านทั้งหมด" : "Batch Verify All"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-left">
              {isTh
                ? `รายการที่มีเอกสารแล้วทั้งหมด ${batchVerifiableItems.length} รายการจะถูกตรวจสอบผ่านทั้งหมดพร้อมกัน`
                : `All ${batchVerifiableItems.length} items with uploaded documents will be verified as "Passed" at once.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-2">
            <div className="bg-green-50 border border-green-200 rounded-md p-2 mb-3 max-h-40 overflow-y-auto">
              <p className="text-[11px] font-medium text-green-800 mb-1">
                {isTh ? "รายการที่จะตรวจผ่าน:" : "Items to verify:"}
              </p>
              {batchVerifiableItems.map((item, idx) => (
                <div key={item.id} className="text-[11px] text-green-700 flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3 text-green-500" />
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
              placeholder={isTh ? "เช่น ตรวจสอบเอกสารครบถ้วนแล้ว" : "e.g., All documents verified and complete"}
              rows={2}
              className="text-sm"
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>{isTh ? "ยกเลิก" : "Cancel"}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBatchVerify}
              className="bg-green-600 hover:bg-green-700 text-white"
              disabled={batchUpdateMutation.isPending}
            >
              {batchUpdateMutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />}
              {isTh ? `ยืนยันตรวจผ่าน (${batchVerifiableItems.length} รายการ)` : `Confirm Verify (${batchVerifiableItems.length})`}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Inline PDF Preview Dialog */}
      <Dialog open={!!previewDocUrl} onOpenChange={(open) => { if (!open) { setPreviewDocUrl(null); setPreviewDocName(""); } }}>
        <DialogContent className="max-w-4xl w-[95vw] h-[85vh] p-0 flex flex-col">
          <DialogHeader className="px-4 py-3 border-b flex-row items-center justify-between space-y-0">
            <DialogTitle className="text-sm flex items-center gap-2 truncate pr-4">
              <FileText className="h-4 w-4 text-blue-600 shrink-0" />
              <span className="truncate">{previewDocName}</span>
            </DialogTitle>
            <div className="flex items-center gap-1 shrink-0">
              {previewDocUrl && (
                <>
                  <a href={previewDocUrl} target="_blank" rel="noopener noreferrer">
                    <Button size="sm" variant="outline" className="h-7 text-xs">
                      <ExternalLink className="h-3 w-3 mr-1" />
                      {isTh ? "เปิดในแท็บใหม่" : "New Tab"}
                    </Button>
                  </a>
                  <a href={previewDocUrl} download={previewDocName}>
                    <Button size="sm" variant="outline" className="h-7 text-xs">
                      <Download className="h-3 w-3 mr-1" />
                      {isTh ? "ดาวน์โหลด" : "Download"}
                    </Button>
                  </a>
                </>
              )}
            </div>
          </DialogHeader>
          <div className="flex-1 overflow-hidden bg-gray-100">
            {previewDocUrl && (
              (() => {
                const isPdf = previewDocName.toLowerCase().endsWith(".pdf");
                const isImage = /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i.test(previewDocName);
                if (isPdf) {
                  // Use Google Docs Viewer for cross-origin PDFs, direct iframe for same-origin
                  const isSameOrigin = previewDocUrl.startsWith(window.location.origin);
                  const viewerUrl = isSameOrigin
                    ? previewDocUrl
                    : `https://docs.google.com/gview?url=${encodeURIComponent(previewDocUrl)}&embedded=true`;
                  return (
                    <div className="w-full h-full relative">
                      <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-0">
                        <div className="flex flex-col items-center gap-2 text-gray-400">
                          <Loader2 className="h-8 w-8 animate-spin" />
                          <p className="text-sm">{isTh ? "กำลังโหลดเอกสาร..." : "Loading document..."}</p>
                        </div>
                      </div>
                      <iframe
                        src={viewerUrl}
                        className="w-full h-full border-0 relative z-10 bg-white"
                        title={previewDocName}
                        onLoad={(e) => {
                          // Show iframe once loaded
                          (e.target as HTMLIFrameElement).style.opacity = '1';
                        }}
                        style={{ opacity: 0, transition: 'opacity 0.3s ease' }}
                      />
                    </div>
                  );
                }
                if (isImage) {
                  return (
                    <div className="w-full h-full flex items-center justify-center p-4 overflow-auto">
                      <img
                        src={previewDocUrl}
                        alt={previewDocName}
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>
                  );
                }
                return (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-gray-500">
                    <FileText className="h-12 w-12 text-gray-300" />
                    <p className="text-sm">{isTh ? "ไม่สามารถแสดงตัวอย่างไฟล์นี้ได้" : "Cannot preview this file type"}</p>
                    <a href={previewDocUrl} target="_blank" rel="noopener noreferrer">
                      <Button size="sm" variant="outline">
                        <ExternalLink className="h-3.5 w-3.5 mr-1" />
                        {isTh ? "เปิดไฟล์" : "Open File"}
                      </Button>
                    </a>
                  </div>
                );
              })()
            )}
          </div>
        </DialogContent>
      </Dialog>
      {/* Version History Dialog */}
      <Dialog open={!!versionHistoryDoc} onOpenChange={() => setVersionHistoryDoc(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <History className="h-5 w-5 text-purple-600" />
              {isTh ? "ประวัติเวอร์ชันเอกสาร" : "Document Version History"}
            </DialogTitle>
          </DialogHeader>
          {versionHistoryDoc && <VersionHistoryContent {...versionHistoryDoc} isTh={isTh} />}
        </DialogContent>
      </Dialog>

      {/* Comment/Annotation Dialog */}
      <Dialog open={!!commentDoc} onOpenChange={(open) => { if (!open) { setCommentDoc(null); setNewComment(""); } }}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <MessageSquare className="h-5 w-5 text-amber-600" />
              {isTh ? "ความคิดเห็น / บันทึก" : "Comments / Notes"}
            </DialogTitle>
            <p className="text-xs text-gray-500 truncate">{commentDoc?.fileName}</p>
          </DialogHeader>
          {commentDoc && (
            <DocumentCommentsContent
              documentId={commentDoc.documentId}
              applicationId={applicationId}
              isTh={isTh}
              isReadOnly={isReadOnly}
              newComment={newComment}
              setNewComment={setNewComment}
              commentType={commentType}
              setCommentType={setCommentType}
              addCommentMutation={addCommentMutation}
              resolveCommentMutation={resolveCommentMutation}
              allComments={allComments}
            />
          )}
        </DialogContent>
      </Dialog>
      {/* Re-verify Confirmation Dialog */}
      <AlertDialog open={showReverifyDialog} onOpenChange={(open) => { if (!open) { setShowReverifyDialog(false); setReverifyReason(""); setReverifyCategory(""); } }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5 text-amber-600" />
              {isTh ? "ยืนยันการตรวจสอบเอกสารซ้ำ" : "Confirm Re-verification"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-left">
              {isTh
                ? "การตรวจสอบเอกสารซ้ำจะปลดล็อกคำขอนี้ชั่วคราว กรุณาระบุเหตุผลและหมวดหมู่ที่ต้องตรวจซ้ำ ข้อมูลนี้จะถูกบันทึกใน Audit Log"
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
                  <SelectItem value="found_error">{isTh ? "พบข้อผิดพลาดในเอกสาร" : "Found error in documents"}</SelectItem>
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
                placeholder={isTh ? "เช่น พบว่าเอกสารสำเนาบัตรประชาชนไม่ชัดเจน ต้องตรวจซ้ำ" : "e.g., ID card copy is unclear, needs re-verification"}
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

// Separate component for version history content to handle the query
function VersionHistoryContent({ applicationId, documentType, fileName, isTh }: { applicationId: number; documentType: string; fileName: string; isTh: boolean }) {
  const { data: versions, isLoading } = trpc.document.versionHistory.useQuery(
    { applicationId, documentType },
    { enabled: true }
  );

  const formatFileSize = (bytes?: number | null) => {
    if (!bytes) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-purple-600" />
        <span className="ml-2 text-sm text-gray-500">{isTh ? "กำลังโหลด..." : "Loading..."}</span>
      </div>
    );
  }

  if (!versions || versions.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400">
        <History className="h-10 w-10 mx-auto mb-3 opacity-40" />
        <p className="text-sm">{isTh ? "ไม่พบประวัติเวอร์ชัน" : "No version history found"}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-500">
        {isTh ? `ประวัติเวอร์ชันทั้งหมด ${versions.length} เวอร์ชัน` : `${versions.length} version(s) total`}
      </p>
      {versions.map((ver: any, idx: number) => (
        <div
          key={ver.id}
          className={`flex items-start gap-3 p-3 rounded-lg border transition-all ${
            ver.isLatest
              ? "bg-purple-50/60 border-purple-200"
              : "bg-gray-50/60 border-gray-200"
          }`}
        >
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
            ver.isLatest ? "bg-purple-100 text-purple-700" : "bg-gray-200 text-gray-500"
          }`}>
            v{ver.versionNumber || 1}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-800 truncate">{ver.fileName}</span>
              {ver.isLatest && (
                <Badge className="bg-purple-100 text-purple-700 text-[10px] h-5">
                  {isTh ? "เวอร์ชันล่าสุด" : "Latest"}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-3 mt-1 text-[11px] text-gray-500 flex-wrap">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {new Date(ver.createdAt).toLocaleString(isTh ? "th-TH" : "en-US", {
                  year: "numeric", month: "short", day: "numeric",
                  hour: "2-digit", minute: "2-digit"
                })}
              </span>
              {ver.fileSize && (
                <span>{formatFileSize(ver.fileSize)}</span>
              )}
            </div>
          </div>
          <div className="flex gap-1 shrink-0">
            <a href={ver.fileUrl} target="_blank" rel="noopener noreferrer">
              <Button size="sm" variant="ghost" className="h-7 px-2 text-xs">
                <ExternalLink className="h-3 w-3 mr-1" />
                {isTh ? "เปิด" : "Open"}
              </Button>
            </a>
            <a href={ver.fileUrl} download={ver.fileName}>
              <Button size="sm" variant="ghost" className="h-7 px-2 text-xs">
                <Download className="h-3 w-3 mr-1" />
                {isTh ? "ดาวน์โหลด" : "Download"}
              </Button>
            </a>
          </div>
        </div>
      ))}
    </div>
  );
}


// Separate component for document comments
function DocumentCommentsContent({
  documentId, applicationId, isTh, isReadOnly,
  newComment, setNewComment, commentType, setCommentType,
  addCommentMutation, resolveCommentMutation, allComments,
}: {
  documentId: number;
  applicationId: number;
  isTh: boolean;
  isReadOnly: boolean;
  newComment: string;
  setNewComment: (v: string) => void;
  commentType: "note" | "revision_request" | "approval_note" | "rejection_reason";
  setCommentType: (v: "note" | "revision_request" | "approval_note" | "rejection_reason") => void;
  addCommentMutation: any;
  resolveCommentMutation: any;
  allComments: any[] | undefined;
}) {
  const docComments = allComments?.filter(c => c.documentId === documentId) || [];
  const unresolvedComments = docComments.filter(c => !c.isResolved);
  const resolvedComments = docComments.filter(c => c.isResolved);

  const COMMENT_TYPE_LABELS: Record<string, { th: string; en: string; color: string }> = {
    note: { th: "บันทึก", en: "Note", color: "bg-blue-100 text-blue-700" },
    revision_request: { th: "ขอแก้ไข", en: "Revision Request", color: "bg-orange-100 text-orange-700" },
    approval_note: { th: "บันทึกอนุมัติ", en: "Approval Note", color: "bg-green-100 text-green-700" },
    rejection_reason: { th: "เหตุผลปฏิเสธ", en: "Rejection Reason", color: "bg-red-100 text-red-700" },
  };

  // Quick-reply templates per comment type
  const QUICK_TEMPLATES: Record<string, { th: string; en: string }[]> = {
    note: [
      { th: "ตรวจสอบเอกสารแล้ว ถูกต้องครบถ้วน", en: "Document reviewed, complete and correct" },
      { th: "เอกสารอยู่ระหว่างรอการยืนยัน", en: "Document pending confirmation" },
      { th: "ส่งต่อให้หัวหน้าพิจารณา", en: "Forwarded to supervisor for review" },
    ],
    revision_request: [
      { th: "เอกสารไม่ชัดเจน กรุณาส่งใหม่", en: "Document unclear, please resubmit" },
      { th: "ข้อมูลไม่ตรงกับใบคำขอ กรุณาแก้ไข", en: "Data mismatch with application, please correct" },
      { th: "เอกสารหมดอายุ กรุณาส่งฉบับที่เป็นปัจจุบัน", en: "Document expired, please submit current version" },
      { th: "ลายเซ็นไม่ครบ กรุณาเซ็นให้ครบทุกจุด", en: "Incomplete signatures, please sign all required fields" },
      { th: "ขาดเอกสารแนบ กรุณาแนบเพิ่มเติม", en: "Missing attachments, please provide additional documents" },
    ],
    approval_note: [
      { th: "เอกสารถูกต้องครบถ้วน อนุมัติผ่าน", en: "Document complete and correct, approved" },
      { th: "ตรวจสอบแล้วเป็นไปตามระเบียบ", en: "Verified, compliant with regulations" },
      { th: "อนุมัติตามมติคณะกรรมการ", en: "Approved per committee resolution" },
    ],
    rejection_reason: [
      { th: "เอกสารปลอมหรือไม่ถูกต้อง", en: "Document is forged or invalid" },
      { th: "ไม่เป็นไปตามเงื่อนไขที่กฎหมายกำหนด", en: "Does not meet legal requirements" },
      { th: "พื้นที่ไม่อยู่ในเขตที่อนุญาต", en: "Area not within permitted zone" },
    ],
  };

  const currentTemplates = QUICK_TEMPLATES[commentType] || [];

  return (
    <div className="space-y-4">
      {/* Add new comment form */}
      {!isReadOnly && (
        <div className="border rounded-lg p-3 bg-gray-50/50 space-y-3">
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-gray-600">{isTh ? "ประเภท:" : "Type:"}</label>
            <div className="flex gap-1 flex-wrap">
              {Object.entries(COMMENT_TYPE_LABELS).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`px-2 py-0.5 rounded-full text-[10px] font-medium border transition-all ${
                    commentType === key
                      ? `${label.color} border-current ring-1 ring-current/30`
                      : "bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200"
                  }`}
                  onClick={() => setCommentType(key as any)}
                >
                  {isTh ? label.th : label.en}
                </button>
              ))}
            </div>
          </div>

          {/* Quick-reply templates */}
          {currentTemplates.length > 0 && (
            <div className="space-y-1">
              <label className="text-[10px] font-medium text-gray-500 uppercase tracking-wide">
                {isTh ? "ข้อความสำเร็จรูป:" : "Quick Templates:"}
              </label>
              <div className="flex gap-1.5 flex-wrap">
                {currentTemplates.map((tpl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="px-2 py-1 rounded-md text-[10px] bg-white border border-gray-200 text-gray-600 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all truncate max-w-[220px]"
                    title={isTh ? tpl.th : tpl.en}
                    onClick={() => setNewComment(isTh ? tpl.th : tpl.en)}
                  >
                    {isTh ? tpl.th : tpl.en}
                  </button>
                ))}
              </div>
            </div>
          )}

          <Textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder={isTh ? "พิมพ์ความคิดเห็นหรือบันทึก..." : "Type a comment or note..."}
            className="text-sm min-h-[60px] resize-none"
          />
          <div className="flex justify-end">
            <Button
              size="sm"
              className="h-7 text-xs bg-amber-600 hover:bg-amber-700 text-white"
              disabled={!newComment.trim() || addCommentMutation.isPending}
              onClick={() => {
                addCommentMutation.mutate({
                  applicationId,
                  documentId,
                  content: newComment.trim(),
                  commentType,
                });
              }}
            >
              {addCommentMutation.isPending ? (
                <Loader2 className="h-3 w-3 mr-1 animate-spin" />
              ) : (
                <MessageSquare className="h-3 w-3 mr-1" />
              )}
              {isTh ? "เพิ่มความเห็น" : "Add Comment"}
            </Button>
          </div>
        </div>
      )}

      {/* Unresolved comments */}
      {unresolvedComments.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-gray-600 flex items-center gap-1">
            <AlertTriangle className="h-3 w-3 text-amber-500" />
            {isTh ? `รอดำเนินการ (${unresolvedComments.length})` : `Pending (${unresolvedComments.length})`}
          </h4>
          {unresolvedComments.map((comment: any) => {
            const typeLabel = COMMENT_TYPE_LABELS[comment.commentType] || COMMENT_TYPE_LABELS.note;
            return (
              <div key={comment.id} className="border rounded-lg p-3 bg-white space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${typeLabel.color}`}>
                      {isTh ? typeLabel.th : typeLabel.en}
                    </span>
                    <span className="text-xs font-medium text-gray-700">{comment.userName}</span>
                    <span className="text-[10px] text-gray-400">
                      {new Date(comment.createdAt).toLocaleString(isTh ? "th-TH" : "en-US", {
                        month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
                      })}
                    </span>
                  </div>
                  {!isReadOnly && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-2 text-[10px] text-green-600 hover:bg-green-50 shrink-0"
                      onClick={() => resolveCommentMutation.mutate({ commentId: comment.id })}
                      disabled={resolveCommentMutation.isPending}
                    >
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      {isTh ? "แก้ไขแล้ว" : "Resolve"}
                    </Button>
                  )}
                </div>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{comment.content}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Resolved comments */}
      {resolvedComments.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-gray-400 flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-green-400" />
            {isTh ? `แก้ไขแล้ว (${resolvedComments.length})` : `Resolved (${resolvedComments.length})`}
          </h4>
          {resolvedComments.map((comment: any) => {
            const typeLabel = COMMENT_TYPE_LABELS[comment.commentType] || COMMENT_TYPE_LABELS.note;
            return (
              <div key={comment.id} className="border rounded-lg p-3 bg-gray-50/50 space-y-2 opacity-60">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${typeLabel.color} opacity-70`}>
                    {isTh ? typeLabel.th : typeLabel.en}
                  </span>
                  <span className="text-xs font-medium text-gray-500">{comment.userName}</span>
                  <span className="text-[10px] text-gray-400">
                    {new Date(comment.createdAt).toLocaleString(isTh ? "th-TH" : "en-US", {
                      month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
                    })}
                  </span>
                  <span className="text-[10px] text-green-500 flex items-center gap-0.5">
                    <CheckCircle2 className="h-2.5 w-2.5" />
                    {isTh ? "แก้ไขแล้ว" : "Resolved"}
                  </span>
                </div>
                <p className="text-sm text-gray-500 whitespace-pre-wrap line-through">{comment.content}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Empty state */}
      {docComments.length === 0 && (
        <div className="text-center py-6 text-gray-400">
          <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">{isTh ? "ยังไม่มีความคิดเห็น" : "No comments yet"}</p>
          {!isReadOnly && (
            <p className="text-xs mt-1">{isTh ? "เพิ่มความคิดเห็นหรือบันทึกจุดที่ต้องแก้ไข" : "Add a comment or note for revision"}</p>
          )}
        </div>
      )}
    </div>
  );
}
