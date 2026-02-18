import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge } from "@/components/StatusBadge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useLocation } from "wouter";
import { Search, Eye, CheckCircle, XCircle, ArrowUpRight, Loader2, ClipboardCheck, ListChecks, X } from "lucide-react";
import { useState, useMemo } from "react";
import { toast } from "sonner";

export default function OfficerPending() {
  const { t, language } = useI18n();
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [actionDialog, setActionDialog] = useState<{ app: any; action: string } | null>(null);
  const [comments, setComments] = useState("");

  // Bulk action state
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [bulkActionDialog, setBulkActionDialog] = useState<string | null>(null);
  const [bulkComments, setBulkComments] = useState("");
  const [provinceFilter, setProvinceFilter] = useState("all");

  const { data: provinces } = trpc.province.list.useQuery();

  const { data: apps, isLoading, refetch } = trpc.application.list.useQuery({
    status: statusFilter !== "all" ? statusFilter : undefined,
    serviceType: serviceFilter !== "all" ? serviceFilter : undefined,
    search: search || undefined,
    province: provinceFilter !== "all" ? provinceFilter : undefined,
  });

  const updateStatus = trpc.application.updateStatus.useMutation({
    onSuccess: () => {
      toast.success(language === "th" ? "ดำเนินการสำเร็จ" : "Action completed");
      setActionDialog(null);
      setComments("");
      refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  const bulkUpdateStatus = trpc.application.bulkUpdateStatus.useMutation({
    onSuccess: (result) => {
      toast.success(
        language === "th"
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
    if (!apps) return;
    if (selectedIds.size === apps.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(apps.map((a: any) => a.id)));
    }
  };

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
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t("officer.inbox")}</h1>
        <p className="text-sm text-gray-500 mt-1">
          {language === "th" ? "จัดการคำขอที่รอพิจารณา" : "Manage pending applications"}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input placeholder={t("common.search")} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
        </div>
        <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setSelectedIds(new Set()); }}>
          <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("common.all")} {t("common.status")}</SelectItem>
            <SelectItem value="submitted">{t("status.submitted")}</SelectItem>
            <SelectItem value="under_review">{t("status.under_review")}</SelectItem>
            <SelectItem value="officer_approved">{t("status.officer_approved")}</SelectItem>
            <SelectItem value="governor_review">{t("status.governor_review")}</SelectItem>
            <SelectItem value="committee_review">{t("status.committee_review")}</SelectItem>
          </SelectContent>
        </Select>
        {provinces && provinces.length > 0 && (
          <Select value={provinceFilter} onValueChange={(v) => { setProvinceFilter(v); setSelectedIds(new Set()); }}>
            <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{language === "th" ? "ทุกจังหวัด" : "All Provinces"}</SelectItem>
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
              {language === "th"
                ? `เลือกแล้ว ${selectedIds.size} รายการ`
                : `${selectedIds.size} selected`}
            </span>
            <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setSelectedIds(new Set())}>
              <X className="h-3 w-3 mr-1" /> {language === "th" ? "ยกเลิก" : "Clear"}
            </Button>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {availableBulkActions.length > 0 ? (
              availableBulkActions.map((action) => (
                <Button
                  key={action.key}
                  size="sm"
                  className={`h-8 text-xs text-white ${action.color}`}
                  onClick={() => setBulkActionDialog(action.key)}
                >
                  {action.label[language]}
                </Button>
              ))
            ) : (
              <span className="text-xs text-muted-foreground">
                {language === "th"
                  ? "เลือกรายการที่มีสถานะเดียวกันเพื่อดำเนินการพร้อมกัน"
                  : "Select items with the same status for bulk actions"}
              </span>
            )}
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-green-600" />
        </div>
      ) : !apps?.length ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <ClipboardCheck className="h-12 w-12 text-gray-300 mb-4" />
            <h3 className="font-semibold text-gray-700">{t("common.noData")}</h3>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {/* Select All */}
          <div className="flex items-center gap-2 px-1">
            <Checkbox
              checked={selectedIds.size === apps.length && apps.length > 0}
              onCheckedChange={toggleSelectAll}
              className="data-[state=checked]:bg-primary"
            />
            <span className="text-xs text-muted-foreground">
              {language === "th" ? "เลือกทั้งหมด" : "Select All"} ({apps.length})
            </span>
          </div>

          {apps.map((app: any) => (
            <Card key={app.id} className={`hover:shadow-md transition-all ${selectedIds.has(app.id) ? "ring-2 ring-primary/30 bg-primary/5" : ""}`}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  {/* Checkbox */}
                  <Checkbox
                    checked={selectedIds.has(app.id)}
                    onCheckedChange={() => toggleSelect(app.id)}
                    className="data-[state=checked]:bg-primary shrink-0"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-semibold text-sm">{app.applicationNumber}</span>
                      <StatusBadge status={app.status} />
                    </div>
                    <p className="text-xs text-gray-500">
                      {t(`service.${app.serviceType}.short`)} • {app.applicantName || "-"} • {app.locationProvince || "-"}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button size="sm" variant="ghost" onClick={() => setLocation(`/officer/applications/${app.id}`)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                    {app.status === "submitted" && (
                      <Button size="sm" variant="outline" className="text-green-700 border-green-300" onClick={() => setActionDialog({ app, action: "under_review" })}>
                        {getActionLabel("under_review")}
                      </Button>
                    )}
                    {app.status === "under_review" && (
                      <>
                        <Button size="sm" className="bg-green-600 text-white hover:bg-green-700" onClick={() => setActionDialog({ app, action: "officer_approved" })}>
                          <CheckCircle className="h-3.5 w-3.5 mr-1" /> {t("common.approve")}
                        </Button>
                        <Button size="sm" variant="outline" className="text-blue-700 border-blue-300" onClick={() => setActionDialog({ app, action: "governor_review" })}>
                          <ArrowUpRight className="h-3.5 w-3.5 mr-1" /> {getActionLabel("governor_review")}
                        </Button>
                        <Button size="sm" variant="outline" className="text-red-600 border-red-300" onClick={() => setActionDialog({ app, action: "rejected" })}>
                          <XCircle className="h-3.5 w-3.5 mr-1" />
                        </Button>
                      </>
                    )}
                    {app.status === "governor_review" && (
                      <Button size="sm" className="bg-purple-600 text-white hover:bg-purple-700" onClick={() => setActionDialog({ app, action: "governor_approved" })}>
                        {getActionLabel("governor_approved")}
                      </Button>
                    )}
                    {app.status === "committee_review" && (
                      <Button size="sm" className="bg-indigo-600 text-white hover:bg-indigo-700" onClick={() => setActionDialog({ app, action: "committee_approved" })}>
                        {getActionLabel("committee_approved")}
                      </Button>
                    )}
                    {["officer_approved", "governor_approved", "committee_approved"].includes(app.status) && (
                      <Button size="sm" className="bg-amber-600 text-white hover:bg-amber-700" onClick={() => setActionDialog({ app, action: "payment_pending" })}>
                        {getActionLabel("payment_pending")}
                      </Button>
                    )}
                    {app.status === "payment_completed" && (
                      <Button size="sm" className="bg-green-600 text-white hover:bg-green-700" onClick={() => setActionDialog({ app, action: "permit_issued" })}>
                        {getActionLabel("permit_issued")}
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Single Action Dialog */}
      <Dialog open={!!actionDialog} onOpenChange={() => setActionDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionDialog ? getActionLabel(actionDialog.action) : ""} - {actionDialog?.app?.applicationNumber}
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <label className="text-sm font-medium mb-2 block">{t("officer.comment")}</label>
            <Textarea value={comments} onChange={(e) => setComments(e.target.value)} rows={3}
              placeholder={language === "th" ? "ระบุความเห็น (ถ้ามี)" : "Enter comments (optional)"} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActionDialog(null)}>{t("common.cancel")}</Button>
            <Button onClick={handleAction} disabled={updateStatus.isPending}
              className={actionDialog?.action === "rejected" ? "bg-red-600 hover:bg-red-700 text-white" : "bg-green-600 hover:bg-green-700 text-white"}>
              {updateStatus.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              {actionDialog ? getActionLabel(actionDialog.action) : ""}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Action Dialog */}
      <Dialog open={!!bulkActionDialog} onOpenChange={() => setBulkActionDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {bulkActionDialog ? getActionLabel(bulkActionDialog) : ""} ({selectedIds.size} {language === "th" ? "รายการ" : "items"})
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <p className="text-sm text-amber-800">
                {language === "th"
                  ? `คุณกำลังจะดำเนินการ "${bulkActionDialog ? getActionLabel(bulkActionDialog) : ""}" กับคำขอจำนวน ${selectedIds.size} รายการพร้อมกัน`
                  : `You are about to "${bulkActionDialog ? getActionLabel(bulkActionDialog) : ""}" ${selectedIds.size} applications at once`}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">{t("officer.comment")}</label>
              <Textarea value={bulkComments} onChange={(e) => setBulkComments(e.target.value)} rows={3}
                placeholder={language === "th" ? "ระบุความเห็น (ถ้ามี)" : "Enter comments (optional)"} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulkActionDialog(null)}>{t("common.cancel")}</Button>
            <Button onClick={handleBulkAction} disabled={bulkUpdateStatus.isPending}
              className={bulkActionDialog === "rejected" ? "bg-red-600 hover:bg-red-700 text-white" : "bg-green-600 hover:bg-green-700 text-white"}>
              {bulkUpdateStatus.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              {language === "th" ? "ยืนยัน" : "Confirm"} ({selectedIds.size})
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
