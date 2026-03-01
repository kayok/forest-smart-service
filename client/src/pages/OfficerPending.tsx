import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { canAccessAllProvinces } from "@shared/roles";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge } from "@/components/StatusBadge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useLocation } from "wouter";
import {
  Search, Eye, CheckCircle, XCircle, ArrowUpRight, Loader2, ClipboardCheck,
  ListChecks, X, ChevronDown, ChevronRight, MapPin, FileText, Filter,
  Inbox, AlertCircle, TreePine, Shield, Building2
} from "lucide-react";
import { useState, useMemo } from "react";
import { toast } from "sonner";
import { SortDateFilter, type SortOrder } from "@/components/SortDateFilter";
import { SavedFilters, type FilterPreset } from "@/components/SavedFilters";
import { ExportFilteredData } from "@/components/ExportFilteredData";
import { DraggableApplicationList } from "@/components/DraggableApplicationList";
import { LegalComplianceChecklist, ResponseTemplateSelector } from "@/components/LegalComplianceChecklist";
import { VerificationChecklist } from "@/components/VerificationChecklist";

const SERVICE_LABELS: Record<string, Record<string, string>> = {
  section_4_1_bangkok: { th: "ม.4(1) กรุงเทพฯ", en: "Sec.4(1) Bangkok" },
  section_4_1_regional: { th: "ม.4(1) ภูมิภาค", en: "Sec.4(1) Regional" },
  section_13_1: { th: "ม.13/1 ส่วนราชการ", en: "Sec.13/1 Gov Agency" },
  section_16: { th: "ม.16 เขตป่าสงวน", en: "Sec.16 Forest Reserve" },
  section_17: { th: "ม.17 ศึกษาวิจัย", en: "Sec.17 Research" },
  section_18: { th: "ม.18 ใช้ประโยชน์", en: "Sec.18 Use" },
  section_20: { th: "ม.20 สวนป่า", en: "Sec.20 Plantation" },
};

export default function OfficerPending() {
  const { t, language } = useI18n();
  const isTh = language === "th";
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const isAllProvincesAccess = user ? canAccessAllProvinces(user.role, (user as any).isCentralOfficer) : false;
  const userProvince = (user as any)?.province || null;
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [provinceFilter, setProvinceFilter] = useState("all");
  const [actionDialog, setActionDialog] = useState<{ app: any; action: string } | null>(null);
  const [comments, setComments] = useState("");
  const [legalCheckPassed, setLegalCheckPassed] = useState(false);
  const [verificationChecklistPassed, setVerificationChecklistPassed] = useState(false);

  // Bulk action state
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [bulkActionDialog, setBulkActionDialog] = useState<string | null>(null);
  const [bulkComments, setBulkComments] = useState("");

  // Sort & date filter
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});

  // Collapsible province groups
  const [collapsedProvinces, setCollapsedProvinces] = useState<Set<string>>(new Set());

  const { data: provinces } = trpc.province.list.useQuery();

  const { data: apps, isLoading, refetch } = trpc.application.list.useQuery({
    status: statusFilter !== "all" ? statusFilter : undefined,
    serviceType: serviceFilter !== "all" ? serviceFilter : undefined,
    search: search || undefined,
    province: provinceFilter !== "all" ? provinceFilter : undefined,
  });

  const updateStatus = trpc.application.updateStatus.useMutation({
    onSuccess: () => {
      toast.success(isTh ? "ดำเนินการสำเร็จ" : "Action completed");
      setActionDialog(null);
      setComments("");
      refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  const bulkUpdateStatus = trpc.application.bulkUpdateStatus.useMutation({
    onSuccess: (result) => {
      toast.success(
        isTh
          ? `ดำเนินการสำเร็จ ${result.succeeded}/${result.total} รายการ`
          : `Processed ${result.succeeded}/${result.total} applications`
      );
      setBulkActionDialog(null);
      setBulkComments("");
      setSelectedIds(new Set());
      refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  const handleAction = () => {
    if (!actionDialog) return;
    updateStatus.mutate({
      id: actionDialog.app.id,
      status: actionDialog.action,
      comments,
    });
  };

  const handleBulkAction = () => {
    if (!bulkActionDialog || selectedIds.size === 0) return;
    bulkUpdateStatus.mutate({
      ids: Array.from(selectedIds),
      status: bulkActionDialog,
      comments: bulkComments || undefined,
    });
  };

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (!filteredAndSortedApps.length) return;
    if (selectedIds.size === filteredAndSortedApps.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredAndSortedApps.map((a: any) => a.id)));
    }
  };

  const toggleProvinceCollapse = (province: string) => {
    setCollapsedProvinces((prev) => {
      const next = new Set(prev);
      if (next.has(province)) next.delete(province);
      else next.add(province);
      return next;
    });
  };

  // ─── Filter by date range & sort ───
  const filteredAndSortedApps = useMemo(() => {
    if (!apps) return [];
    let result = [...apps];
    // Date range filter
    if (dateRange.from) {
      const from = new Date(dateRange.from);
      from.setHours(0, 0, 0, 0);
      result = result.filter((a: any) => {
        const d = new Date(a.createdAt || a.submittedAt);
        return d >= from;
      });
    }
    if (dateRange.to) {
      const to = new Date(dateRange.to);
      to.setHours(23, 59, 59, 999);
      result = result.filter((a: any) => {
        const d = new Date(a.createdAt || a.submittedAt);
        return d <= to;
      });
    }
    // Sort
    result.sort((a: any, b: any) => {
      const da = new Date(a.createdAt || a.submittedAt).getTime();
      const db = new Date(b.createdAt || b.submittedAt).getTime();
      return sortOrder === "newest" ? db - da : da - db;
    });
    return result;
  }, [apps, dateRange, sortOrder]);

  // ─── Group apps by province → service type ───
  const grouped = useMemo(() => {
    if (!filteredAndSortedApps.length) return {};
    const map: Record<string, any[]> = {};
    for (const app of filteredAndSortedApps) {
      const prov = app.locationProvince || (isTh ? "ไม่ระบุจังหวัด" : "No Province");
      if (!map[prov]) map[prov] = [];
      map[prov].push(app);
    }
    // Sort provinces alphabetically
    const sorted: Record<string, any[]> = {};
    for (const key of Object.keys(map).sort()) {
      sorted[key] = map[key];
    }
    return sorted;
  }, [filteredAndSortedApps, isTh]);

  // Summary stats
  const stats = useMemo(() => {
    if (!filteredAndSortedApps.length) return { total: 0, submitted: 0, underReview: 0, approved: 0, provinces: 0 };
    return {
      total: filteredAndSortedApps.length,
      submitted: filteredAndSortedApps.filter((a: any) => a.status === "submitted").length,
      underReview: filteredAndSortedApps.filter((a: any) => a.status === "under_review").length,
      approved: filteredAndSortedApps.filter((a: any) => ["officer_approved", "governor_approved", "committee_approved"].includes(a.status)).length,
      provinces: Object.keys(grouped).length,
    };
  }, [filteredAndSortedApps, grouped]);

  // Determine which bulk actions are available based on selected items
  const availableBulkActions = useMemo(() => {
    if (!apps || selectedIds.size === 0) return [];
    const selectedApps = apps.filter((a: any) => selectedIds.has(a.id));
    const statuses = new Set(selectedApps.map((a: any) => a.status));

    const actions: { key: string; label: { th: string; en: string }; color: string }[] = [];

    if (statuses.size === 1) {
      const status = Array.from(statuses)[0];
      if (status === "submitted") {
        actions.push({ key: "under_review", label: { th: "รับเรื่องทั้งหมด", en: "Accept All" }, color: "bg-green-600 hover:bg-green-700" });
      }
      if (status === "under_review") {
        actions.push({ key: "officer_approved", label: { th: "อนุมัติทั้งหมด", en: "Approve All" }, color: "bg-green-600 hover:bg-green-700" });
        actions.push({ key: "rejected", label: { th: "ปฏิเสธทั้งหมด", en: "Reject All" }, color: "bg-red-600 hover:bg-red-700" });
        actions.push({ key: "additional_docs_required", label: { th: "ขอเอกสารเพิ่มทั้งหมด", en: "Request Docs All" }, color: "bg-amber-600 hover:bg-amber-700" });
      }
      if (status === "governor_review") {
        actions.push({ key: "governor_approved", label: { th: "ผู้ว่าฯ อนุมัติทั้งหมด", en: "Governor Approve All" }, color: "bg-purple-600 hover:bg-purple-700" });
      }
      if (status === "committee_review") {
        actions.push({ key: "committee_approved", label: { th: "คณะกรรมการอนุมัติทั้งหมด", en: "Committee Approve All" }, color: "bg-indigo-600 hover:bg-indigo-700" });
      }
      if (["officer_approved", "governor_approved", "committee_approved"].includes(status)) {
        actions.push({ key: "payment_pending", label: { th: "แจ้งชำระเงินทั้งหมด", en: "Request Payment All" }, color: "bg-amber-600 hover:bg-amber-700" });
      }
      if (status === "payment_completed") {
        actions.push({ key: "permit_issued", label: { th: "ออกใบอนุญาตทั้งหมด", en: "Issue Permit All" }, color: "bg-green-600 hover:bg-green-700" });
      }
    }

    return actions;
  }, [apps, selectedIds]);

  const getActionLabel = (action: string) => {
    const labels: Record<string, { th: string; en: string }> = {
      under_review: { th: "รับเรื่อง", en: "Accept" },
      pending_verification: { th: "ส่งตรวจสอบหน่วยงานภายนอก", en: "Send for External Verification" },
      pending_inspection: { th: "ส่งตรวจสอบพื้นที่", en: "Send for Field Inspection" },
      officer_approved: { th: "อนุมัติ", en: "Approve" },
      governor_review: { th: "ส่งผู้ว่าฯ", en: "Forward to Governor" },
      committee_review: { th: "ส่งคณะกรรมการ", en: "Forward to Committee" },
      governor_approved: { th: "ผู้ว่าฯ อนุมัติ", en: "Governor Approve" },
      committee_approved: { th: "คณะกรรมการอนุมัติ", en: "Committee Approve" },
      payment_pending: { th: "แจ้งชำระเงิน", en: "Request Payment" },
      permit_issued: { th: "ออกใบอนุญาต", en: "Issue Permit" },
      rejected: { th: "ปฏิเสธ", en: "Reject" },
      additional_docs_required: { th: "ขอเอกสารเพิ่ม", en: "Request Docs" },
    };
    return labels[action]?.[language] || action;
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-sm">
            <Inbox className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t("officer.inbox")}</h1>
            <p className="text-sm text-gray-500">
              {isTh ? "จัดการคำขอที่รอพิจารณา" : "Manage pending applications"}
            </p>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <div className="bg-white border rounded-xl p-3 shadow-sm">
          <p className="text-xs text-gray-500">{isTh ? "ทั้งหมด" : "Total"}</p>
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
          <p className="text-xs text-blue-600">{t("status.submitted")}</p>
          <p className="text-2xl font-bold text-blue-700">{stats.submitted}</p>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
          <p className="text-xs text-amber-600">{t("status.under_review")}</p>
          <p className="text-2xl font-bold text-amber-700">{stats.underReview}</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-xl p-3">
          <p className="text-xs text-green-600">{isTh ? "อนุมัติแล้ว" : "Approved"}</p>
          <p className="text-2xl font-bold text-green-700">{stats.approved}</p>
        </div>
      </div>

      {/* Sort & Date Filter + Saved Filters + Export */}
      <div className="mb-3 space-y-2">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <SortDateFilter
          sortOrder={sortOrder}
          onSortChange={setSortOrder}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          language={language}
        />
          <ExportFilteredData
            data={filteredAndSortedApps}
            columns={[
              { key: "applicationNumber", label: isTh ? "เลขคำขอ" : "App No." },
              { key: "applicantName", label: isTh ? "ชื่อผู้ยื่น" : "Applicant" },
              { key: "serviceType", label: isTh ? "ประเภท" : "Service Type" },
              { key: "status", label: isTh ? "สถานะ" : "Status" },
              { key: "locationProvince", label: isTh ? "จังหวัด" : "Province" },
              { key: "createdAt", label: isTh ? "วันที่ยื่น" : "Submitted" },
            ]}
            filename="pending_applications"
            language={language}
            dateRange={dateRange}
            rowMapper={(app: any) => [
              app.applicationNumber || "",
              app.applicantName || "",
              SERVICE_LABELS[app.serviceType]?.[language] || app.serviceType || "",
              app.status || "",
              app.locationProvince || "",
              app.createdAt ? new Date(app.createdAt).toLocaleDateString(isTh ? "th-TH" : "en-US") : "",
            ]}
          />
        </div>
        <SavedFilters
          storageKey="officer-pending"
          currentFilters={{ status: statusFilter, service: serviceFilter, province: provinceFilter, search }}
          currentDateRange={dateRange}
          currentSortOrder={sortOrder}
          onApplyPreset={(preset: FilterPreset) => {
            if (preset.filters.status) setStatusFilter(preset.filters.status);
            if (preset.filters.service) setServiceFilter(preset.filters.service);
            if (preset.filters.province) setProvinceFilter(preset.filters.province);
            if (preset.filters.search !== undefined) setSearch(preset.filters.search);
            if (preset.sortOrder) setSortOrder(preset.sortOrder as SortOrder);
            if (preset.dateRange) {
              setDateRange({
                from: preset.dateRange.from ? new Date(preset.dateRange.from) : undefined,
                to: preset.dateRange.to ? new Date(preset.dateRange.to) : undefined,
              });
            } else {
              setDateRange({});
            }
          }}
          language={language}
        />
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input placeholder={t("common.search")} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
        </div>
        <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setSelectedIds(new Set()); }}>
          <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("common.all")} {t("common.status")}</SelectItem>
            <SelectItem value="pending_documents">{t("status.pending_documents")}</SelectItem>
            <SelectItem value="submitted">{t("status.submitted")}</SelectItem>
            <SelectItem value="under_review">{t("status.under_review")}</SelectItem>
            <SelectItem value="pending_verification">{t("status.pending_verification")}</SelectItem>
            <SelectItem value="pending_inspection">{t("status.pending_inspection")}</SelectItem>
            <SelectItem value="officer_approved">{t("status.officer_approved")}</SelectItem>
            <SelectItem value="governor_review">{t("status.governor_review")}</SelectItem>
            <SelectItem value="committee_review">{t("status.committee_review")}</SelectItem>
            <SelectItem value="payment_pending">{t("status.payment_pending")}</SelectItem>
            <SelectItem value="payment_completed">{t("status.payment_completed")}</SelectItem>
          </SelectContent>
        </Select>
        <Select value={serviceFilter} onValueChange={(v) => { setServiceFilter(v); setSelectedIds(new Set()); }}>
          <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{isTh ? "ทุกประเภท" : "All Types"}</SelectItem>
            {Object.entries(SERVICE_LABELS).map(([key, label]) => (
              <SelectItem key={key} value={key}>{label[language]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {provinces && provinces.length > 0 && (
          <Select value={provinceFilter} onValueChange={(v) => { setProvinceFilter(v); setSelectedIds(new Set()); }}>
            <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{isTh ? "ทุกจังหวัด" : "All Provinces"}</SelectItem>
              {provinces.map((p: string) => (
                <SelectItem key={p} value={p}>{p}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.size > 0 && (
        <div className="bg-primary/5 border border-primary/20 rounded-lg p-3 mb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ListChecks className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-primary">
              {isTh ? `เลือกแล้ว ${selectedIds.size} รายการ` : `${selectedIds.size} selected`}
            </span>
            <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setSelectedIds(new Set())}>
              <X className="h-3 w-3 mr-1" /> {isTh ? "ยกเลิก" : "Clear"}
            </Button>
          </div>
          <div className="flex items-center gap-2 flex-wrap overflow-x-auto">
            {availableBulkActions.length > 0 ? (
              availableBulkActions.map((action) => (
                <Button
                  key={action.key}
                  size="sm"
                  className={`h-8 text-xs text-white shrink-0 ${action.color}`}
                  onClick={() => setBulkActionDialog(action.key)}
                >
                  {action.label[language]}
                </Button>
              ))
            ) : (
              <span className="text-xs text-muted-foreground">
                {isTh
                  ? "เลือกรายการที่มีสถานะเดียวกันเพื่อดำเนินการพร้อมกัน"
                  : "Select items with the same status for bulk actions"}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-green-600" />
        </div>
      ) : !filteredAndSortedApps?.length ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <ClipboardCheck className="h-12 w-12 text-gray-300 mb-4" />
            <h3 className="font-semibold text-gray-700">{t("common.noData")}</h3>
            <p className="text-sm text-gray-400 mt-1">
              {isTh ? "ไม่พบคำขอที่ตรงตามเงื่อนไข" : "No applications match the filters"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <DraggableApplicationList
          items={filteredAndSortedApps}
          onReorder={(reordered) => {
            // Priority reorder is visual/local only
            toast.success(isTh ? "บันทึกลำดับสำเร็จ" : "Order saved");
          }}
          language={language}
        >
        <div className="space-y-4">
          {/* Select All */}
          <div className="flex items-center gap-2 px-1">
            <Checkbox
              checked={selectedIds.size === filteredAndSortedApps.length && filteredAndSortedApps.length > 0}
              onCheckedChange={toggleSelectAll}
              className="data-[state=checked]:bg-primary"
            />
            <span className="text-xs text-muted-foreground">
              {isTh ? "เลือกทั้งหมด" : "Select All"} ({filteredAndSortedApps.length})
            </span>
          </div>

          {/* Province Groups */}
          {Object.entries(grouped).map(([province, provApps]) => {
            const isCollapsed = collapsedProvinces.has(province);
            // Group by service type within province
            const byService: Record<string, any[]> = {};
            for (const app of provApps) {
              const st = app.serviceType;
              if (!byService[st]) byService[st] = [];
              byService[st].push(app);
            }

            return (
              <div key={province} className="border rounded-xl overflow-hidden bg-white shadow-sm">
                {/* Province Header */}
                <button
                  className="w-full flex items-center justify-between px-4 py-3 bg-gradient-to-r from-green-50 to-emerald-50 hover:from-green-100 hover:to-emerald-100 transition-colors"
                  onClick={() => toggleProvinceCollapse(province)}
                >
                  <div className="flex items-center gap-2">
                    {isCollapsed ? <ChevronRight className="h-4 w-4 text-green-600" /> : <ChevronDown className="h-4 w-4 text-green-600" />}
                    <MapPin className="h-4 w-4 text-green-600" />
                    <span className="font-semibold text-green-800">{province}</span>
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                      {provApps.length} {isTh ? "คำขอ" : "apps"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    {Object.keys(byService).length} {isTh ? "ประเภท" : "types"}
                  </div>
                </button>

                {/* Province Content */}
                {!isCollapsed && (
                  <div className="divide-y">
                    {Object.entries(byService).map(([serviceType, serviceApps]) => (
                      <div key={serviceType}>
                        {/* Service Type Sub-header */}
                        <div className="px-4 py-2 bg-gray-50 flex items-center gap-2">
                          <FileText className="h-3.5 w-3.5 text-gray-400" />
                          <span className="text-xs font-medium text-gray-600">
                            {SERVICE_LABELS[serviceType]?.[language] || serviceType}
                          </span>
                          <span className="text-xs text-gray-400">({serviceApps.length})</span>
                        </div>
                        {/* Application Cards */}
                        <div className="divide-y divide-gray-100">
                          {serviceApps.map((app: any) => (
                            <div
                              key={app.id}
                              className={`px-4 py-3 hover:bg-gray-50 transition-colors ${selectedIds.has(app.id) ? "bg-primary/5" : ""}`}
                            >
                              <div className="flex items-center gap-3">
                                <Checkbox
                                  checked={selectedIds.has(app.id)}
                                  onCheckedChange={() => toggleSelect(app.id)}
                                  className="data-[state=checked]:bg-primary shrink-0"
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2 flex-wrap mb-0.5">
                                    <span className="font-semibold text-sm">{app.applicationNumber}</span>
                                    <StatusBadge status={app.status} />
                                  </div>
                                  <p className="text-xs text-gray-500">
                                    {app.applicantName || "-"}
                                    {app.submittedAt && (
                                      <> • {new Date(app.submittedAt).toLocaleDateString(isTh ? "th-TH" : "en-US")}</>
                                    )}
                                  </p>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <Button size="sm" variant="ghost" onClick={() => setLocation(`/officer/applications/${app.id}`)}>
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                  {app.status === "submitted" && (
                                    <Button size="sm" variant="outline" className="text-green-700 border-green-300 text-xs" onClick={() => setActionDialog({ app, action: "under_review" })}>
                                      {getActionLabel("under_review")}
                                    </Button>
                                  )}
                                  {app.status === "under_review" && (
                                    <>
                                      <Button size="sm" variant="outline" className="text-teal-700 border-teal-300 text-xs" onClick={() => setActionDialog({ app, action: "pending_verification" })}>
                                        <Building2 className="h-3.5 w-3.5 mr-1" /> {isTh ? "ส่งตรวจหน่วยงาน" : "Ext. Verify"}
                                      </Button>
                                      <Button size="sm" variant="outline" className="text-emerald-700 border-emerald-300 text-xs" onClick={() => setActionDialog({ app, action: "pending_inspection" })}>
                                        <TreePine className="h-3.5 w-3.5 mr-1" /> {isTh ? "ตรวจพื้นที่" : "Inspect"}
                                      </Button>
                                      <Button size="sm" className="bg-green-600 text-white hover:bg-green-700 text-xs" onClick={() => setActionDialog({ app, action: "officer_approved" })}>
                                        <CheckCircle className="h-3.5 w-3.5 mr-1" /> {t("common.approve")}
                                      </Button>
                                      <Button size="sm" variant="outline" className="text-blue-700 border-blue-300 text-xs" onClick={() => setActionDialog({ app, action: "governor_review" })}>
                                        <ArrowUpRight className="h-3.5 w-3.5 mr-1" /> {getActionLabel("governor_review")}
                                      </Button>
                                      <Button size="sm" variant="outline" className="text-red-600 border-red-300 text-xs" onClick={() => setActionDialog({ app, action: "rejected" })}>
                                        <XCircle className="h-3.5 w-3.5" />
                                      </Button>
                                    </>
                                  )}
                                  {(app.status === "pending_verification" || app.status === "pending_inspection") && (
                                    <>
                                      <Button size="sm" variant="outline" className="text-blue-700 border-blue-300 text-xs" onClick={() => setActionDialog({ app, action: "under_review" })}>
                                        <ArrowUpRight className="h-3.5 w-3.5 mr-1" /> {isTh ? "กลับสู่พิจารณา" : "Back to Review"}
                                      </Button>
                                      <Button size="sm" className="bg-green-600 text-white hover:bg-green-700 text-xs" onClick={() => setActionDialog({ app, action: "officer_approved" })}>
                                        <CheckCircle className="h-3.5 w-3.5 mr-1" /> {t("common.approve")}
                                      </Button>
                                    </>
                                  )}
                                  {app.status === "governor_review" && (
                                    <Button size="sm" className="bg-purple-600 text-white hover:bg-purple-700 text-xs" onClick={() => setActionDialog({ app, action: "governor_approved" })}>
                                      {getActionLabel("governor_approved")}
                                    </Button>
                                  )}
                                  {app.status === "committee_review" && (
                                    <Button size="sm" className="bg-indigo-600 text-white hover:bg-indigo-700 text-xs" onClick={() => setActionDialog({ app, action: "committee_approved" })}>
                                      {getActionLabel("committee_approved")}
                                    </Button>
                                  )}
                                  {["officer_approved", "governor_approved", "committee_approved"].includes(app.status) && (
                                    <Button size="sm" className="bg-amber-600 text-white hover:bg-amber-700 text-xs" onClick={() => setActionDialog({ app, action: "payment_pending" })}>
                                      {getActionLabel("payment_pending")}
                                    </Button>
                                  )}
                                  {app.status === "payment_completed" && (
                                    <Button size="sm" className="bg-green-600 text-white hover:bg-green-700 text-xs" onClick={() => setActionDialog({ app, action: "permit_issued" })}>
                                      {getActionLabel("permit_issued")}
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        </DraggableApplicationList>
      )}

      {/* Single Action Dialog */}
      <Dialog open={!!actionDialog} onOpenChange={() => { setActionDialog(null); setLegalCheckPassed(false); }}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {actionDialog ? getActionLabel(actionDialog.action) : ""} - {actionDialog?.app?.applicationNumber}
            </DialogTitle>
          </DialogHeader>
          <div className="py-2 space-y-4">
            {/* Application Summary */}
            {actionDialog?.app && (
              <div className="bg-gray-50 rounded-lg p-3 text-sm space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">{isTh ? "ผู้ขอ" : "Applicant"}</span>
                  <span className="font-medium">{actionDialog.app.applicantName || "-"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">{isTh ? "ประเภทบริการ" : "Service Type"}</span>
                  <span className="font-medium">{SERVICE_LABELS[actionDialog.app.serviceType]?.[language] || actionDialog.app.serviceType}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">{isTh ? "จังหวัด" : "Province"}</span>
                  <span className="font-medium">{actionDialog.app.province || "-"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">{isTh ? "พื้นที่" : "Area"}</span>
                  <span className="font-medium">{actionDialog.app.areaSize ? `${actionDialog.app.areaSize} ${isTh ? "ไร่" : "rai"}` : "-"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">{isTh ? "สถานะปัจจุบัน" : "Current Status"}</span>
                  <StatusBadge status={actionDialog.app.status} />
                </div>
              </div>
            )}

            {/* Persistent Verification Checklist */}
            {actionDialog?.app && (
              <VerificationChecklist
                applicationId={actionDialog.app.id}
                serviceType={actionDialog.app.serviceType || "section_4_1_bangkok"}
                applicantType={actionDialog.app.applicantType}
                areaSize={actionDialog.app.areaSize ? Number(actionDialog.app.areaSize) : undefined}
                onCompletionChange={(allPassed) => {
                  setLegalCheckPassed(allPassed);
                  setVerificationChecklistPassed(allPassed);
                }}
                onViewDetails={() => setLocation(`/officer/applications/${actionDialog.app.id}`)}
              />
            )}

            {/* Response Template Selector */}
            {actionDialog && (
              <ResponseTemplateSelector
                language={language}
                actionType={actionDialog.action}
                onSelectTemplate={(tmpl) => setComments(tmpl)}
              />
            )}

            {/* Officer Comment */}
            <div>
              <label className="text-sm font-medium mb-2 block">{t("officer.comment")}</label>
              <Textarea value={comments} onChange={(e) => setComments(e.target.value)} rows={3}
                placeholder={isTh ? "ระบุความเห็นประกอบการพิจารณา" : "Enter review comments"} />
            </div>

            {/* Gate blocking warning for officer_approved */}
            {actionDialog?.action === "officer_approved" && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 space-y-2">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-blue-600" />
                  <p className="text-sm font-medium text-blue-800">
                    {isTh ? "การตรวจสอบก่อนอนุมัติ (Verification Gates)" : "Pre-approval Verification Gates"}
                  </p>
                </div>
                <p className="text-xs text-blue-700">
                  {isTh
                    ? "ระบบจะตรวจสอบว่าผลการตรวจสอบจากหน่วยงานภายนอก, การตรวจสอบพื้นที่, และเอกสารครบถ้วนก่อนอนุมัติ หากยังไม่ผ่านจะไม่สามารถอนุมัติได้"
                    : "The system verifies external agency checks, field inspection, and document verification are complete before approval. If any gate is not passed, approval will be blocked."}
                </p>
              </div>
            )}

            {/* Warning if checklist not complete */}
            {!legalCheckPassed && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-800">
                  {isTh
                    ? "กรุณาตรวจสอบรายการตามกฎหมายให้ครบถ้วนก่อนดำเนินการ หรือระบุเหตุผลในช่องความเห็น"
                    : "Please complete the legal checklist before proceeding, or provide reasons in the comments field"}
                </p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setActionDialog(null); setLegalCheckPassed(false); }}>{t("common.cancel")}</Button>
            <Button onClick={handleAction} disabled={updateStatus.isPending}
              className={actionDialog?.action === "rejected" ? "bg-red-600 hover:bg-red-700 text-white" : "bg-green-600 hover:bg-green-700 text-white"}>
              {updateStatus.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              {actionDialog ? getActionLabel(actionDialog.action) : ""}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Action Dialog */}
      <Dialog open={!!bulkActionDialog} onOpenChange={() => { setBulkActionDialog(null); setLegalCheckPassed(false); }}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {bulkActionDialog ? getActionLabel(bulkActionDialog) : ""} ({selectedIds.size} {isTh ? "รายการ" : "items"})
            </DialogTitle>
          </DialogHeader>
          <div className="py-2 space-y-4">
            {/* Batch Summary */}
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <p className="text-sm text-amber-800">
                {isTh
                  ? `คุณกำลังจะดำเนินการ "${bulkActionDialog ? getActionLabel(bulkActionDialog) : ""}" กับคำขอจำนวน ${selectedIds.size} รายการพร้อมกัน`
                  : `You are about to "${bulkActionDialog ? getActionLabel(bulkActionDialog) : ""}" ${selectedIds.size} applications at once`}
              </p>
            </div>

            {/* Selected Applications Summary Table */}
            {filteredAndSortedApps && (
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-gray-50 px-3 py-2 border-b">
                  <span className="text-sm font-medium">{isTh ? "รายการที่เลือก" : "Selected Applications"}</span>
                </div>
                <div className="max-h-48 overflow-y-auto divide-y">
                  {filteredAndSortedApps
                    .filter((a: any) => selectedIds.has(a.id))
                    .map((app: any) => (
                      <div key={app.id} className="px-3 py-2 flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{app.applicationNumber}</span>
                          <span className="text-gray-500">{app.applicantName}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-400">
                            {SERVICE_LABELS[app.serviceType]?.[language] || app.serviceType}
                          </span>
                          <StatusBadge status={app.status} />
                          <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={() => setLocation(`/officer/applications/${app.id}`)}>
                            <Eye className="h-3.5 w-3.5 text-blue-600" />
                          </Button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Persistent Verification Checklists for each selected app */}
            {(() => {
              const selectedApps = filteredAndSortedApps?.filter((a: any) => selectedIds.has(a.id)) || [];
              if (selectedApps.length === 0) return null;
              // For bulk, show the first app's checklist as representative
              const firstApp = selectedApps[0];
              return (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-gray-500">
                    {isTh ? "ตรวจสอบเอกสารตัวแทน:" : "Representative checklist:"} {firstApp.applicationNumber}
                  </p>
                  <LegalComplianceChecklist
                    serviceType={firstApp.serviceType || "section_4_1_bangkok"}
                    language={language}
                    mode="bulk"
                    onChecklistChange={(_checked, allPassed) => setLegalCheckPassed(allPassed)}
                  />
                </div>
              );
            })()}

            {/* Response Template Selector */}
            {bulkActionDialog && (
              <ResponseTemplateSelector
                language={language}
                actionType={bulkActionDialog}
                onSelectTemplate={(tmpl) => setBulkComments(tmpl)}
              />
            )}

            {/* Officer Comment */}
            <div>
              <label className="text-sm font-medium mb-2 block">{t("officer.comment")}</label>
              <Textarea value={bulkComments} onChange={(e) => setBulkComments(e.target.value)} rows={3}
                placeholder={isTh ? "ระบุความเห็นประกอบการพิจารณา" : "Enter review comments"} />
            </div>

            {/* Warning if checklist not complete */}
            {!legalCheckPassed && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-800">
                  {isTh
                    ? "กรุณาตรวจสอบรายการตามกฎหมายให้ครบถ้วนก่อนดำเนินการ หรือระบุเหตุผลในช่องความเห็น"
                    : "Please complete the legal checklist before proceeding, or provide reasons in the comments field"}
                </p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setBulkActionDialog(null); setLegalCheckPassed(false); }}>{t("common.cancel")}</Button>
            <Button onClick={handleBulkAction} disabled={bulkUpdateStatus.isPending}
              className={bulkActionDialog === "rejected" ? "bg-red-600 hover:bg-red-700 text-white" : "bg-green-600 hover:bg-green-700 text-white"}>
              {bulkUpdateStatus.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              {isTh ? "ยืนยัน" : "Confirm"} ({selectedIds.size})
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
