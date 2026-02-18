import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  MapPin, Calendar, Search, Plus, Clock, CheckCircle2, XCircle,
  AlertTriangle, Eye, ChevronLeft, ChevronRight, User, FileText, Filter,
} from "lucide-react";

const STATUS_CONFIG: Record<string, { label: string; labelEn: string; color: string; icon: any }> = {
  scheduled: { label: "นัดหมายแล้ว", labelEn: "Scheduled", color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200", icon: Calendar },
  confirmed: { label: "ยืนยันแล้ว", labelEn: "Confirmed", color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200", icon: CheckCircle2 },
  in_progress: { label: "กำลังดำเนินการ", labelEn: "In Progress", color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200", icon: Clock },
  completed: { label: "เสร็จสิ้น", labelEn: "Completed", color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200", icon: CheckCircle2 },
  cancelled: { label: "ยกเลิก", labelEn: "Cancelled", color: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200", icon: XCircle },
  rescheduled: { label: "เลื่อนนัด", labelEn: "Rescheduled", color: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200", icon: AlertTriangle },
};

const RESULT_CONFIG: Record<string, { label: string; labelEn: string; color: string }> = {
  passed: { label: "ผ่าน", labelEn: "Passed", color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200" },
  failed: { label: "ไม่ผ่าน", labelEn: "Failed", color: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200" },
  conditional: { label: "มีเงื่อนไข", labelEn: "Conditional", color: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200" },
  pending: { label: "รอผล", labelEn: "Pending", color: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200" },
};

export default function SiteInspections() {
  const { t, language } = useI18n();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [selectedInspection, setSelectedInspection] = useState<any>(null);
  const [showUpdateDialog, setShowUpdateDialog] = useState(false);

  // Create form state
  const [createForm, setCreateForm] = useState({
    applicationNumber: "", applicationId: 0, applicantId: 0, applicantName: "",
    scheduledDate: "", scheduledEndDate: "", location: "",
    locationProvince: "", locationDistrict: "", notes: "",
  });

  // Update form state
  const [updateForm, setUpdateForm] = useState({
    status: "", result: "", resultNotes: "", notes: "",
  });

  const { data, isLoading, refetch } = trpc.inspection.list.useQuery({
    status: statusFilter !== "all" ? statusFilter : undefined,
    search: search || undefined,
    page, pageSize: 20,
  });

  const upcomingQuery = trpc.inspection.upcoming.useQuery({ days: 7 });

  const createMutation = trpc.inspection.create.useMutation({
    onSuccess: () => {
      toast.success(language === "th" ? "สร้างนัดหมายสำเร็จ" : "Inspection scheduled successfully");
      setShowCreateDialog(false);
      setCreateForm({ applicationNumber: "", applicationId: 0, applicantId: 0, applicantName: "", scheduledDate: "", scheduledEndDate: "", location: "", locationProvince: "", locationDistrict: "", notes: "" });
      refetch();
    },
    onError: (err) => toast.error(language === "th" ? "เกิดข้อผิดพลาด" : "Error", { description: err.message }),
  });

  const updateMutation = trpc.inspection.update.useMutation({
    onSuccess: () => {
      toast.success(language === "th" ? "อัปเดตสำเร็จ" : "Updated successfully");
      setShowUpdateDialog(false);
      refetch();
    },
    onError: (err) => toast.error(language === "th" ? "เกิดข้อผิดพลาด" : "Error", { description: err.message }),
  });

  const inspections = data?.inspections || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / 20);
  const upcoming = upcomingQuery.data || [];

  const handleCreate = () => {
    if (!createForm.applicationNumber || !createForm.scheduledDate) {
      toast.error(language === "th" ? "กรุณากรอกข้อมูลให้ครบ" : "Please fill required fields");
      return;
    }
    createMutation.mutate({
      applicationId: createForm.applicationId || 0,
      applicationNumber: createForm.applicationNumber,
      applicantId: createForm.applicantId || 0,
      applicantName: createForm.applicantName || undefined,
      scheduledDate: new Date(createForm.scheduledDate),
      scheduledEndDate: createForm.scheduledEndDate ? new Date(createForm.scheduledEndDate) : undefined,
      location: createForm.location || undefined,
      locationProvince: createForm.locationProvince || undefined,
      locationDistrict: createForm.locationDistrict || undefined,
      notes: createForm.notes || undefined,
    });
  };

  const handleUpdate = () => {
    if (!selectedInspection) return;
    const data: any = {};
    if (updateForm.status) data.status = updateForm.status;
    if (updateForm.result) data.result = updateForm.result;
    if (updateForm.resultNotes) data.resultNotes = updateForm.resultNotes;
    if (updateForm.notes) data.notes = updateForm.notes;
    updateMutation.mutate({ id: selectedInspection.id, ...data });
  };

  const formatDate = (d: any) => {
    if (!d) return "-";
    const date = new Date(d);
    return date.toLocaleDateString(language === "th" ? "th-TH" : "en-US", {
      year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {language === "th" ? "นัดหมายตรวจพื้นที่" : "Site Inspections"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {language === "th" ? "จัดการนัดหมายและบันทึกผลการตรวจพื้นที่" : "Manage inspection schedules and record results"}
          </p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              {language === "th" ? "สร้างนัดหมาย" : "Schedule Inspection"}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{language === "th" ? "สร้างนัดหมายตรวจพื้นที่" : "Schedule Site Inspection"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{language === "th" ? "เลขคำขอ *" : "Application No. *"}</Label>
                  <Input value={createForm.applicationNumber} onChange={e => setCreateForm(p => ({ ...p, applicationNumber: e.target.value }))} placeholder="APP-XXXXXXXX" />
                </div>
                <div>
                  <Label>{language === "th" ? "รหัสคำขอ" : "Application ID"}</Label>
                  <Input type="number" value={createForm.applicationId || ""} onChange={e => setCreateForm(p => ({ ...p, applicationId: Number(e.target.value) }))} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{language === "th" ? "รหัสผู้ยื่นคำขอ" : "Applicant ID"}</Label>
                  <Input type="number" value={createForm.applicantId || ""} onChange={e => setCreateForm(p => ({ ...p, applicantId: Number(e.target.value) }))} />
                </div>
                <div>
                  <Label>{language === "th" ? "ชื่อผู้ยื่นคำขอ" : "Applicant Name"}</Label>
                  <Input value={createForm.applicantName} onChange={e => setCreateForm(p => ({ ...p, applicantName: e.target.value }))} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{language === "th" ? "วันเวลานัด *" : "Scheduled Date *"}</Label>
                  <Input type="datetime-local" value={createForm.scheduledDate} onChange={e => setCreateForm(p => ({ ...p, scheduledDate: e.target.value }))} />
                </div>
                <div>
                  <Label>{language === "th" ? "วันเวลาสิ้นสุด" : "End Date"}</Label>
                  <Input type="datetime-local" value={createForm.scheduledEndDate} onChange={e => setCreateForm(p => ({ ...p, scheduledEndDate: e.target.value }))} />
                </div>
              </div>
              <div>
                <Label>{language === "th" ? "สถานที่" : "Location"}</Label>
                <Input value={createForm.location} onChange={e => setCreateForm(p => ({ ...p, location: e.target.value }))} placeholder={language === "th" ? "ระบุสถานที่ตรวจ" : "Inspection location"} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{language === "th" ? "จังหวัด" : "Province"}</Label>
                  <Input value={createForm.locationProvince} onChange={e => setCreateForm(p => ({ ...p, locationProvince: e.target.value }))} />
                </div>
                <div>
                  <Label>{language === "th" ? "อำเภอ" : "District"}</Label>
                  <Input value={createForm.locationDistrict} onChange={e => setCreateForm(p => ({ ...p, locationDistrict: e.target.value }))} />
                </div>
              </div>
              <div>
                <Label>{language === "th" ? "หมายเหตุ" : "Notes"}</Label>
                <Textarea value={createForm.notes} onChange={e => setCreateForm(p => ({ ...p, notes: e.target.value }))} rows={3} />
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">{language === "th" ? "ยกเลิก" : "Cancel"}</Button></DialogClose>
              <Button onClick={handleCreate} disabled={createMutation.isPending}>
                {createMutation.isPending ? (language === "th" ? "กำลังสร้าง..." : "Creating...") : (language === "th" ? "สร้างนัดหมาย" : "Schedule")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Upcoming Inspections */}
      {upcoming.length > 0 && (
        <Card className="border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2 text-amber-800 dark:text-amber-200">
              <Clock className="h-5 w-5" />
              {language === "th" ? `นัดหมายใน 7 วันข้างหน้า (${upcoming.length})` : `Upcoming in 7 days (${upcoming.length})`}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {upcoming.slice(0, 6).map((insp: any) => (
                <div key={insp.id} className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg border">
                  <div className="h-10 w-10 rounded-full bg-amber-100 dark:bg-amber-900 flex items-center justify-center">
                    <Calendar className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{insp.applicationNumber}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(insp.scheduledDate)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder={language === "th" ? "ค้นหาเลขคำขอ / ชื่อ..." : "Search application no. / name..."} value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} className="pl-10" />
            </div>
            <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); setPage(1); }}>
              <SelectTrigger className="w-full sm:w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{language === "th" ? "ทุกสถานะ" : "All Status"}</SelectItem>
                {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                  <SelectItem key={key} value={key}>{language === "th" ? cfg.label : cfg.labelEn}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Inspections List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>{language === "th" ? "รายการนัดหมาย" : "Inspections"}</span>
            <Badge variant="secondary">{total} {language === "th" ? "รายการ" : "items"}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => <div key={i} className="h-20 bg-muted animate-pulse rounded-lg" />)}
            </div>
          ) : inspections.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <MapPin className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>{language === "th" ? "ไม่พบนัดหมาย" : "No inspections found"}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {inspections.map((insp: any) => {
                const statusCfg = STATUS_CONFIG[insp.status] || STATUS_CONFIG.scheduled;
                const resultCfg = insp.result ? RESULT_CONFIG[insp.result] : null;
                const StatusIcon = statusCfg.icon;
                return (
                  <div key={insp.id} className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 border rounded-lg hover:bg-muted/30 transition-colors">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <StatusIcon className="h-5 w-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium">{insp.applicationNumber}</span>
                          <Badge className={`text-xs ${statusCfg.color}`}>
                            {language === "th" ? statusCfg.label : statusCfg.labelEn}
                          </Badge>
                          {resultCfg && insp.result !== "pending" && (
                            <Badge className={`text-xs ${resultCfg.color}`}>
                              {language === "th" ? resultCfg.label : resultCfg.labelEn}
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1 flex-wrap">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            {formatDate(insp.scheduledDate)}
                          </span>
                          {insp.applicantName && (
                            <span className="flex items-center gap-1">
                              <User className="h-3.5 w-3.5" />
                              {insp.applicantName}
                            </span>
                          )}
                          {insp.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5" />
                              {insp.location}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button variant="outline" size="sm" onClick={() => { setSelectedInspection(insp); setShowDetailDialog(true); }}>
                        <Eye className="h-4 w-4 mr-1" />
                        {language === "th" ? "ดู" : "View"}
                      </Button>
                      {insp.status !== "completed" && insp.status !== "cancelled" && (
                        <Button size="sm" onClick={() => {
                          setSelectedInspection(insp);
                          setUpdateForm({ status: insp.status, result: insp.result || "pending", resultNotes: insp.resultNotes || "", notes: insp.notes || "" });
                          setShowUpdateDialog(true);
                        }}>
                          <FileText className="h-4 w-4 mr-1" />
                          {language === "th" ? "อัปเดต" : "Update"}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 pt-4 border-t">
              <span className="text-sm text-muted-foreground">
                {language === "th" ? `หน้า ${page} จาก ${totalPages}` : `Page ${page} of ${totalPages}`}
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{language === "th" ? "รายละเอียดนัดหมาย" : "Inspection Details"}</DialogTitle>
          </DialogHeader>
          {selectedInspection && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground text-xs">{language === "th" ? "เลขคำขอ" : "Application No."}</Label>
                  <p className="font-medium">{selectedInspection.applicationNumber}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">{language === "th" ? "สถานะ" : "Status"}</Label>
                  <Badge className={STATUS_CONFIG[selectedInspection.status]?.color || ""}>
                    {language === "th" ? STATUS_CONFIG[selectedInspection.status]?.label : STATUS_CONFIG[selectedInspection.status]?.labelEn}
                  </Badge>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">{language === "th" ? "วันนัดหมาย" : "Scheduled Date"}</Label>
                  <p>{formatDate(selectedInspection.scheduledDate)}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">{language === "th" ? "ผู้ยื่นคำขอ" : "Applicant"}</Label>
                  <p>{selectedInspection.applicantName || "-"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">{language === "th" ? "ผู้ตรวจ" : "Inspector"}</Label>
                  <p>{selectedInspection.inspectorName || "-"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">{language === "th" ? "สถานที่" : "Location"}</Label>
                  <p>{selectedInspection.location || "-"}</p>
                </div>
              </div>
              {selectedInspection.result && selectedInspection.result !== "pending" && (
                <div className="p-3 bg-muted rounded-lg">
                  <Label className="text-muted-foreground text-xs">{language === "th" ? "ผลการตรวจ" : "Result"}</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className={RESULT_CONFIG[selectedInspection.result]?.color || ""}>
                      {language === "th" ? RESULT_CONFIG[selectedInspection.result]?.label : RESULT_CONFIG[selectedInspection.result]?.labelEn}
                    </Badge>
                  </div>
                  {selectedInspection.resultNotes && <p className="text-sm mt-2">{selectedInspection.resultNotes}</p>}
                </div>
              )}
              {selectedInspection.notes && (
                <div>
                  <Label className="text-muted-foreground text-xs">{language === "th" ? "หมายเหตุ" : "Notes"}</Label>
                  <p className="text-sm">{selectedInspection.notes}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Update Dialog */}
      <Dialog open={showUpdateDialog} onOpenChange={setShowUpdateDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{language === "th" ? "อัปเดตนัดหมาย" : "Update Inspection"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>{language === "th" ? "สถานะ" : "Status"}</Label>
              <Select value={updateForm.status} onValueChange={v => setUpdateForm(p => ({ ...p, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                    <SelectItem key={key} value={key}>{language === "th" ? cfg.label : cfg.labelEn}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {updateForm.status === "completed" && (
              <div>
                <Label>{language === "th" ? "ผลการตรวจ" : "Result"}</Label>
                <Select value={updateForm.result} onValueChange={v => setUpdateForm(p => ({ ...p, result: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(RESULT_CONFIG).filter(([k]) => k !== "pending").map(([key, cfg]) => (
                      <SelectItem key={key} value={key}>{language === "th" ? cfg.label : cfg.labelEn}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div>
              <Label>{language === "th" ? "บันทึกผล" : "Result Notes"}</Label>
              <Textarea value={updateForm.resultNotes} onChange={e => setUpdateForm(p => ({ ...p, resultNotes: e.target.value }))} rows={3} placeholder={language === "th" ? "รายละเอียดผลการตรวจ..." : "Inspection result details..."} />
            </div>
            <div>
              <Label>{language === "th" ? "หมายเหตุ" : "Notes"}</Label>
              <Textarea value={updateForm.notes} onChange={e => setUpdateForm(p => ({ ...p, notes: e.target.value }))} rows={2} />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild><Button variant="outline">{language === "th" ? "ยกเลิก" : "Cancel"}</Button></DialogClose>
            <Button onClick={handleUpdate} disabled={updateMutation.isPending}>
              {updateMutation.isPending ? (language === "th" ? "กำลังบันทึก..." : "Saving...") : (language === "th" ? "บันทึก" : "Save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
