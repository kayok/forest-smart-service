import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, MapPin,
  User, FileText, Eye, LayoutGrid, List, BarChart3, Plus, GripVertical, ArrowRight,
  AlertTriangle, ShieldAlert,
} from "lucide-react";

type ViewMode = "month" | "week" | "day";

const STATUS_COLORS: Record<string, string> = {
  scheduled: "bg-blue-500",
  confirmed: "bg-cyan-500",
  in_progress: "bg-amber-500",
  completed: "bg-emerald-500",
  cancelled: "bg-red-400",
  rescheduled: "bg-purple-500",
};

const STATUS_LABELS_TH: Record<string, string> = {
  scheduled: "นัดหมายแล้ว",
  confirmed: "ยืนยันแล้ว",
  in_progress: "กำลังดำเนินการ",
  completed: "เสร็จสิ้น",
  cancelled: "ยกเลิก",
  rescheduled: "เลื่อนนัด",
};

const STATUS_LABELS_EN: Record<string, string> = {
  scheduled: "Scheduled",
  confirmed: "Confirmed",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
  rescheduled: "Rescheduled",
};

const RESULT_LABELS_TH: Record<string, string> = {
  passed: "ผ่าน",
  failed: "ไม่ผ่าน",
  conditional: "มีเงื่อนไข",
  pending: "รอผล",
};

const RESULT_LABELS_EN: Record<string, string> = {
  passed: "Passed",
  failed: "Failed",
  conditional: "Conditional",
  pending: "Pending",
};

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

function getWeekDates(date: Date): Date[] {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day;
  return Array.from({ length: 7 }, (_, i) => {
    const dd = new Date(d);
    dd.setDate(diff + i);
    return dd;
  });
}

function formatDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const MONTH_NAMES_TH = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
const MONTH_NAMES_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAY_NAMES_TH = ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."];
const DAY_NAMES_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function InspectionCalendar() {
  const { t, language } = useI18n();
  const isTh = language === "th";
  const [viewMode, setViewMode] = useState<ViewMode>("month");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedInspection, setSelectedInspection] = useState<any>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Quick-Create state
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [quickCreateDate, setQuickCreateDate] = useState<Date | null>(null);

  // Drag-and-Drop state
  const [draggedInspection, setDraggedInspection] = useState<any>(null);
  const [dropTargetDate, setDropTargetDate] = useState<string | null>(null);
  const [rescheduleConfirmOpen, setRescheduleConfirmOpen] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState<{ inspection: any; newDate: Date } | null>(null);
  const [rescheduleReason, setRescheduleReason] = useState("");

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Calculate date range based on view
  const dateRange = useMemo(() => {
    if (viewMode === "month") {
      const start = new Date(year, month, 1);
      const end = new Date(year, month + 1, 0, 23, 59, 59);
      return { start, end };
    } else if (viewMode === "week") {
      const weekDates = getWeekDates(currentDate);
      return { start: weekDates[0], end: new Date(weekDates[6].getFullYear(), weekDates[6].getMonth(), weekDates[6].getDate(), 23, 59, 59) };
    } else {
      const start = new Date(year, month, currentDate.getDate());
      const end = new Date(year, month, currentDate.getDate(), 23, 59, 59);
      return { start, end };
    }
  }, [viewMode, currentDate, year, month]);

  const utils = trpc.useUtils();

  const { data: inspections = [], isLoading } = trpc.inspection.calendar.useQuery({
    startDate: dateRange.start,
    endDate: dateRange.end,
  });

  const { data: workload = [] } = trpc.inspection.inspectorWorkload.useQuery({
    startDate: dateRange.start,
    endDate: dateRange.end,
  });

  // Conflict detection
  const { data: conflictData } = trpc.conflictCheck.calendarConflicts.useQuery({
    startDate: dateRange.start,
    endDate: dateRange.end,
  });

  const conflictsByDate = useMemo(() => {
    const map = new Map<string, Array<{ inspectionId: number; type: string; severity: string; message: string }>>();
    if (!conflictData?.conflicts) return map;
    for (const c of conflictData.conflicts) {
      const key = formatDateKey(new Date(c.date));
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(c);
    }
    return map;
  }, [conflictData]);

  const rescheduleMutation = trpc.inspection.reschedule.useMutation({
    onSuccess: () => {
      toast.success(isTh ? "เลื่อนนัดสำเร็จ — เปลี่ยนวันนัดหมายเรียบร้อยแล้ว" : "Rescheduled Successfully — Inspection date has been updated");
      utils.inspection.calendar.invalidate();
      utils.inspection.inspectorWorkload.invalidate();
      setRescheduleConfirmOpen(false);
      setRescheduleTarget(null);
      setRescheduleReason("");
    },
    onError: (err) => {
      toast.error(isTh ? `เกิดข้อผิดพลาด: ${err.message}` : `Error: ${err.message}`);
    },
  });

  // Group inspections by date
  const inspectionsByDate = useMemo(() => {
    const map = new Map<string, any[]>();
    for (const insp of inspections) {
      if (statusFilter !== "all" && insp.status !== statusFilter) continue;
      const key = formatDateKey(new Date(insp.scheduledDate));
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(insp);
    }
    return map;
  }, [inspections, statusFilter]);

  // Navigation
  const goToday = () => setCurrentDate(new Date());
  const goPrev = () => {
    const d = new Date(currentDate);
    if (viewMode === "month") d.setMonth(d.getMonth() - 1);
    else if (viewMode === "week") d.setDate(d.getDate() - 7);
    else d.setDate(d.getDate() - 1);
    setCurrentDate(d);
  };
  const goNext = () => {
    const d = new Date(currentDate);
    if (viewMode === "month") d.setMonth(d.getMonth() + 1);
    else if (viewMode === "week") d.setDate(d.getDate() + 7);
    else d.setDate(d.getDate() + 1);
    setCurrentDate(d);
  };

  const monthNames = isTh ? MONTH_NAMES_TH : MONTH_NAMES_EN;
  const dayNames = isTh ? DAY_NAMES_TH : DAY_NAMES_EN;
  const statusLabels = isTh ? STATUS_LABELS_TH : STATUS_LABELS_EN;
  const resultLabels = isTh ? RESULT_LABELS_TH : RESULT_LABELS_EN;

  const headerTitle = (() => {
    if (viewMode === "month") return `${monthNames[month]} ${isTh ? year + 543 : year}`;
    if (viewMode === "week") {
      const weekDates = getWeekDates(currentDate);
      const s = weekDates[0];
      const e = weekDates[6];
      return `${s.getDate()} ${monthNames[s.getMonth()].substring(0, 3)} - ${e.getDate()} ${monthNames[e.getMonth()].substring(0, 3)} ${isTh ? year + 543 : year}`;
    }
    return `${currentDate.getDate()} ${monthNames[month]} ${isTh ? year + 543 : year}`;
  })();

  // Stats
  const totalInspections = inspections.length;
  const scheduledCount = inspections.filter(i => i.status === "scheduled" || i.status === "confirmed").length;
  const completedCount = inspections.filter(i => i.status === "completed").length;
  const cancelledCount = inspections.filter(i => i.status === "cancelled").length;
  const conflictCount = conflictData?.totalConflicts || 0;

  // Quick-Create handler
  const handleQuickCreate = useCallback((date: Date) => {
    setQuickCreateDate(date);
    setQuickCreateOpen(true);
  }, []);

  // Drag-and-Drop handlers
  const handleDragStart = useCallback((e: React.DragEvent, inspection: any) => {
    // Only allow dragging scheduled/confirmed/rescheduled inspections
    if (["completed", "cancelled"].includes(inspection.status)) {
      e.preventDefault();
      return;
    }
    setDraggedInspection(inspection);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", JSON.stringify({ id: inspection.id }));
    // Add a slight delay for visual feedback
    const el = e.currentTarget as HTMLElement;
    el.style.opacity = "0.5";
  }, []);

  const handleDragEnd = useCallback((e: React.DragEvent) => {
    const el = e.currentTarget as HTMLElement;
    el.style.opacity = "1";
    setDraggedInspection(null);
    setDropTargetDate(null);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent, dateKey: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDropTargetDate(dateKey);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDropTargetDate(null);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent, targetDate: Date) => {
    e.preventDefault();
    setDropTargetDate(null);
    if (!draggedInspection) return;

    const currentDateKey = formatDateKey(new Date(draggedInspection.scheduledDate));
    const targetDateKey = formatDateKey(targetDate);

    // Don't reschedule to same date
    if (currentDateKey === targetDateKey) {
      setDraggedInspection(null);
      return;
    }

    // Preserve the original time, just change the date
    const oldDate = new Date(draggedInspection.scheduledDate);
    const newDate = new Date(targetDate);
    newDate.setHours(oldDate.getHours(), oldDate.getMinutes(), oldDate.getSeconds());

    setRescheduleTarget({ inspection: draggedInspection, newDate });
    setRescheduleConfirmOpen(true);
    setDraggedInspection(null);
  }, [draggedInspection]);

  const confirmReschedule = () => {
    if (!rescheduleTarget) return;
    rescheduleMutation.mutate({
      id: rescheduleTarget.inspection.id,
      newDate: rescheduleTarget.newDate,
      reason: rescheduleReason || undefined,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <CalendarIcon className="h-6 w-6 text-emerald-600" />
            {isTh ? "ปฏิทินตรวจสอบพื้นที่" : "Inspection Calendar"}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isTh ? "ตารางนัดหมายตรวจสอบพื้นที่ทั้งหมด — ลากย้ายเพื่อเลื่อนนัด, คลิกวันว่างเพื่อสร้างนัดใหม่" : "All field inspection schedules — drag to reschedule, click empty date to create new"}
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-foreground">{totalInspections}</div>
            <div className="text-xs text-muted-foreground">{isTh ? "ทั้งหมด" : "Total"}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{scheduledCount}</div>
            <div className="text-xs text-muted-foreground">{isTh ? "นัดหมาย" : "Scheduled"}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-emerald-600">{completedCount}</div>
            <div className="text-xs text-muted-foreground">{isTh ? "เสร็จสิ้น" : "Completed"}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-red-500">{cancelledCount}</div>
            <div className="text-xs text-muted-foreground">{isTh ? "ยกเลิก" : "Cancelled"}</div>
          </CardContent>
        </Card>
        <Card className={conflictCount > 0 ? "border-amber-400 bg-amber-50 dark:bg-amber-950/20" : ""}>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-amber-600 flex items-center justify-center gap-1">
              {conflictCount > 0 && <AlertTriangle className="h-5 w-5" />}
              {conflictCount}
            </div>
            <div className="text-xs text-muted-foreground">{isTh ? "ข้อขัดแย้ง" : "Conflicts"}</div>
          </CardContent>
        </Card>
      </div>

      {/* Toolbar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            {/* View Mode Switcher */}
            <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
              <Button variant={viewMode === "month" ? "default" : "ghost"} size="sm" onClick={() => setViewMode("month")} className="gap-1">
                <LayoutGrid className="h-4 w-4" />
                {isTh ? "เดือน" : "Month"}
              </Button>
              <Button variant={viewMode === "week" ? "default" : "ghost"} size="sm" onClick={() => setViewMode("week")} className="gap-1">
                <List className="h-4 w-4" />
                {isTh ? "สัปดาห์" : "Week"}
              </Button>
              <Button variant={viewMode === "day" ? "default" : "ghost"} size="sm" onClick={() => setViewMode("day")} className="gap-1">
                <CalendarIcon className="h-4 w-4" />
                {isTh ? "วัน" : "Day"}
              </Button>
            </div>

            {/* Navigation */}
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={goToday}>
                {isTh ? "วันนี้" : "Today"}
              </Button>
              <Button variant="outline" size="icon" className="h-8 w-8" onClick={goPrev}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-lg font-semibold min-w-[200px] text-center">{headerTitle}</span>
              <Button variant="outline" size="icon" className="h-8 w-8" onClick={goNext}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            {/* Status Filter */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{isTh ? "ทุกสถานะ" : "All Status"}</SelectItem>
                <SelectItem value="scheduled">{statusLabels.scheduled}</SelectItem>
                <SelectItem value="confirmed">{statusLabels.confirmed}</SelectItem>
                <SelectItem value="in_progress">{statusLabels.in_progress}</SelectItem>
                <SelectItem value="completed">{statusLabels.completed}</SelectItem>
                <SelectItem value="cancelled">{statusLabels.cancelled}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Calendar Grid */}
        <div className="lg:col-span-3">
          <Card>
            <CardContent className="p-4">
              {isLoading ? (
                <div className="flex items-center justify-center h-96">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600" />
                </div>
              ) : viewMode === "month" ? (
                <MonthView
                  year={year} month={month} dayNames={dayNames}
                  inspectionsByDate={inspectionsByDate}
                  conflictsByDate={conflictsByDate}
                  statusColors={STATUS_COLORS}
                  onSelectInspection={setSelectedInspection}
                  onSelectDate={(d) => { setCurrentDate(d); setViewMode("day"); }}
                  onQuickCreate={handleQuickCreate}
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  dropTargetDate={dropTargetDate}
                  draggedInspection={draggedInspection}
                  isTh={isTh}
                />
              ) : viewMode === "week" ? (
                <WeekView
                  currentDate={currentDate} dayNames={dayNames}
                  inspectionsByDate={inspectionsByDate}
                  conflictsByDate={conflictsByDate}
                  statusColors={STATUS_COLORS}
                  statusLabels={statusLabels}
                  isTh={isTh}
                  onSelectInspection={setSelectedInspection}
                  onQuickCreate={handleQuickCreate}
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  dropTargetDate={dropTargetDate}
                  draggedInspection={draggedInspection}
                />
              ) : (
                <DayView
                  currentDate={currentDate}
                  inspections={inspectionsByDate.get(formatDateKey(currentDate)) || []}
                  statusColors={STATUS_COLORS}
                  statusLabels={statusLabels}
                  resultLabels={resultLabels}
                  isTh={isTh}
                  onSelectInspection={setSelectedInspection}
                  onQuickCreate={() => handleQuickCreate(currentDate)}
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                />
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar - Inspector Workload */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                {isTh ? "ภาระงานเจ้าหน้าที่" : "Inspector Workload"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {workload.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  {isTh ? "ไม่มีข้อมูล" : "No data"}
                </p>
              ) : (
                workload.map((w) => (
                  <div key={w.inspectorId} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium truncate max-w-[140px]">{w.inspectorName}</span>
                      <Badge variant="secondary" className="text-xs">{w.total}</Badge>
                    </div>
                    <div className="flex gap-0.5 h-2 rounded-full overflow-hidden bg-muted">
                      {w.completed > 0 && (
                        <div className="bg-emerald-500 transition-all" style={{ width: `${(w.completed / w.total) * 100}%` }} />
                      )}
                      {w.scheduled + w.confirmed > 0 && (
                        <div className="bg-blue-500 transition-all" style={{ width: `${((w.scheduled + w.confirmed) / w.total) * 100}%` }} />
                      )}
                      {w.in_progress > 0 && (
                        <div className="bg-amber-500 transition-all" style={{ width: `${(w.in_progress / w.total) * 100}%` }} />
                      )}
                      {w.cancelled > 0 && (
                        <div className="bg-red-400 transition-all" style={{ width: `${(w.cancelled / w.total) * 100}%` }} />
                      )}
                    </div>
                    <div className="flex gap-2 text-[10px] text-muted-foreground">
                      {w.completed > 0 && <span className="flex items-center gap-0.5"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />{w.completed}</span>}
                      {w.scheduled + w.confirmed > 0 && <span className="flex items-center gap-0.5"><span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block" />{w.scheduled + w.confirmed}</span>}
                      {w.in_progress > 0 && <span className="flex items-center gap-0.5"><span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" />{w.in_progress}</span>}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Legend */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">{isTh ? "สัญลักษณ์" : "Legend"}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {Object.entries(STATUS_COLORS).map(([status, color]) => (
                <div key={status} className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${color}`} />
                  <span className="text-xs">{statusLabels[status]}</span>
                </div>
              ))}
              <div className="border-t pt-2 mt-2 space-y-1">
                <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                  <GripVertical className="h-3 w-3" />
                  {isTh ? "ลากย้ายเพื่อเลื่อนนัด" : "Drag to reschedule"}
                </p>
                <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                  <Plus className="h-3 w-3" />
                  {isTh ? "คลิก + เพื่อสร้างนัดใหม่" : "Click + to create new"}
                </p>
                <p className="text-[10px] text-amber-600 flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" />
                  {isTh ? "ข้อขัดแย้งตาราง (เจ้าหน้าที่ลา/ไม่ว่าง)" : "Schedule conflict (leave/busy)"}
                </p>
                <p className="text-[10px] text-red-500 flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" />
                  {isTh ? "ข้อขัดแย้งร้ายแรง (เจ้าหน้าที่ลางาน)" : "Critical conflict (on leave)"}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Inspection Detail Dialog */}
      {selectedInspection && (
        <Dialog open={!!selectedInspection} onOpenChange={() => setSelectedInspection(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                {isTh ? "รายละเอียดการตรวจสอบ" : "Inspection Details"}
              </DialogTitle>
            </DialogHeader>
            <InspectionDetailContent
              inspection={selectedInspection}
              statusLabels={statusLabels}
              resultLabels={resultLabels}
              isTh={isTh}
            />
          </DialogContent>
        </Dialog>
      )}

      {/* Quick-Create Dialog */}
      {quickCreateOpen && quickCreateDate && (
        <QuickCreateDialog
          open={quickCreateOpen}
          onOpenChange={setQuickCreateOpen}
          selectedDate={quickCreateDate}
          isTh={isTh}
          onSuccess={() => {
            utils.inspection.calendar.invalidate();
            utils.inspection.inspectorWorkload.invalidate();
          }}
        />
      )}

      {/* Conflict Alert Panel */}
      {conflictCount > 0 && (
        <Card className="border-amber-400 bg-amber-50 dark:bg-amber-950/20">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <ShieldAlert className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-medium text-amber-800 dark:text-amber-200">
                  {isTh ? `พบข้อขัดแย้ง ${conflictCount} รายการ` : `${conflictCount} Conflict(s) Detected`}
                </h3>
                <div className="mt-2 space-y-1">
                  {conflictData?.conflicts.slice(0, 5).map((c: any, i: number) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <AlertTriangle className={`h-3.5 w-3.5 flex-shrink-0 ${c.severity === "error" ? "text-red-500" : "text-amber-500"}`} />
                      <span className="text-amber-900 dark:text-amber-100">
                        <span className="font-medium">{c.applicationNumber}</span> — {c.message}
                      </span>
                    </div>
                  ))}
                  {(conflictData?.totalConflicts || 0) > 5 && (
                    <p className="text-xs text-amber-700 dark:text-amber-300 ml-5">
                      {isTh ? `และอีก ${(conflictData?.totalConflicts || 0) - 5} รายการ...` : `and ${(conflictData?.totalConflicts || 0) - 5} more...`}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Reschedule Confirmation Dialog */}
      <Dialog open={rescheduleConfirmOpen} onOpenChange={(open) => {
        if (!open) {
          setRescheduleConfirmOpen(false);
          setRescheduleTarget(null);
          setRescheduleReason("");
        }
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ArrowRight className="h-5 w-5 text-purple-600" />
              {isTh ? "ยืนยันการเลื่อนนัด" : "Confirm Reschedule"}
            </DialogTitle>
            <DialogDescription>
              {isTh ? "คุณต้องการเลื่อนนัดตรวจพื้นที่นี้หรือไม่?" : "Do you want to reschedule this inspection?"}
            </DialogDescription>
          </DialogHeader>
          {rescheduleTarget && (
            <div className="space-y-4">
              <div className="bg-muted/50 rounded-lg p-3 space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{rescheduleTarget.inspection.applicationNumber}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CalendarIcon className="h-4 w-4 text-red-500" />
                  <span className="line-through text-muted-foreground">
                    {new Date(rescheduleTarget.inspection.scheduledDate).toLocaleDateString(isTh ? "th-TH" : "en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <ArrowRight className="h-4 w-4 text-emerald-600" />
                  <span className="font-medium text-emerald-700">
                    {rescheduleTarget.newDate.toLocaleDateString(isTh ? "th-TH" : "en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                  </span>
                </div>
              </div>
              <div>
                <Label>{isTh ? "เหตุผลในการเลื่อน (ไม่บังคับ)" : "Reason (optional)"}</Label>
                <Textarea
                  value={rescheduleReason}
                  onChange={(e) => setRescheduleReason(e.target.value)}
                  placeholder={isTh ? "ระบุเหตุผลในการเลื่อนนัด..." : "Enter reason for rescheduling..."}
                  className="mt-1"
                  rows={2}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setRescheduleConfirmOpen(false);
              setRescheduleTarget(null);
              setRescheduleReason("");
            }}>
              {isTh ? "ยกเลิก" : "Cancel"}
            </Button>
            <Button
              onClick={confirmReschedule}
              disabled={rescheduleMutation.isPending}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {rescheduleMutation.isPending ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
              ) : null}
              {isTh ? "ยืนยันเลื่อนนัด" : "Confirm Reschedule"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Quick-Create Dialog ───
function QuickCreateDialog({
  open, onOpenChange, selectedDate, isTh, onSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDate: Date;
  isTh: boolean;
  onSuccess: () => void;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [scheduledTime, setScheduledTime] = useState("09:00");
  const [endTime, setEndTime] = useState("12:00");
  const [notes, setNotes] = useState("");
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const { data: searchResults = [], isLoading: searching } = trpc.inspection.searchApplications.useQuery(
    { search: searchQuery },
    { enabled: searchQuery.length >= 2 }
  );

  const createMutation = trpc.inspection.create.useMutation({
    onSuccess: () => {
      toast.success(isTh ? "สร้างนัดตรวจสำเร็จ — นัดตรวจพื้นที่ถูกสร้างเรียบร้อยแล้ว" : "Inspection Created — Site inspection has been created successfully");
      onSuccess();
      onOpenChange(false);
    },
    onError: (err) => {
      toast.error(isTh ? `เกิดข้อผิดพลาด: ${err.message}` : `Error: ${err.message}`);
    },
  });

  const handleCreate = () => {
    if (!selectedApp) return;
    const [hours, minutes] = scheduledTime.split(":").map(Number);
    const scheduledDate = new Date(selectedDate);
    scheduledDate.setHours(hours, minutes, 0, 0);

    const [endH, endM] = endTime.split(":").map(Number);
    const scheduledEndDate = new Date(selectedDate);
    scheduledEndDate.setHours(endH, endM, 0, 0);

    createMutation.mutate({
      applicationId: selectedApp.id,
      applicationNumber: selectedApp.applicationNumber,
      applicantId: selectedApp.applicantId,
      applicantName: selectedApp.applicantName || undefined,
      scheduledDate,
      scheduledEndDate,
      location: selectedApp.locationProvince ? `${selectedApp.locationDistrict || ""} ${selectedApp.locationProvince}`.trim() : undefined,
      locationProvince: selectedApp.locationProvince || undefined,
      locationDistrict: selectedApp.locationDistrict || undefined,
      notes: notes || undefined,
    });
  };

  const dateDisplay = selectedDate.toLocaleDateString(isTh ? "th-TH" : "en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-emerald-600" />
            {isTh ? "สร้างนัดตรวจพื้นที่ใหม่" : "Create New Inspection"}
          </DialogTitle>
          <DialogDescription>
            <span className="flex items-center gap-1">
              <CalendarIcon className="h-3.5 w-3.5" />
              {dateDisplay}
            </span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Application Search */}
          <div className="relative">
            <Label>{isTh ? "ค้นหาคำขอ" : "Search Application"} *</Label>
            <Input
              ref={searchRef}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowResults(true);
                if (e.target.value.length < 2) setSelectedApp(null);
              }}
              onFocus={() => setShowResults(true)}
              placeholder={isTh ? "พิมพ์เลขที่คำขอหรือชื่อผู้ยื่น..." : "Type application number or applicant name..."}
              className="mt-1"
            />
            {selectedApp && (
              <div className="mt-2 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-lg p-2 flex items-center justify-between">
                <div>
                  <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">{selectedApp.applicationNumber}</span>
                  <span className="text-xs text-muted-foreground ml-2">{selectedApp.applicantName}</span>
                </div>
                <Button variant="ghost" size="sm" onClick={() => { setSelectedApp(null); setSearchQuery(""); }}>✕</Button>
              </div>
            )}
            {showResults && searchQuery.length >= 2 && !selectedApp && (
              <div className="absolute z-50 w-full mt-1 bg-popover border rounded-lg shadow-lg max-h-48 overflow-y-auto">
                {searching ? (
                  <div className="p-3 text-center text-sm text-muted-foreground">
                    {isTh ? "กำลังค้นหา..." : "Searching..."}
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="p-3 text-center text-sm text-muted-foreground">
                    {isTh ? "ไม่พบคำขอ" : "No applications found"}
                  </div>
                ) : (
                  searchResults.map((app: any) => (
                    <div
                      key={app.id}
                      className="px-3 py-2 hover:bg-accent cursor-pointer border-b last:border-b-0"
                      onClick={() => {
                        setSelectedApp(app);
                        setSearchQuery(app.applicationNumber);
                        setShowResults(false);
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{app.applicationNumber}</span>
                        <Badge variant="outline" className="text-[10px]">{app.serviceType}</Badge>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {app.applicantName} {app.locationProvince ? `• ${app.locationProvince}` : ""}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Time Selection */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>{isTh ? "เวลาเริ่ม" : "Start Time"}</Label>
              <Input
                type="time"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label>{isTh ? "เวลาสิ้นสุด" : "End Time"}</Label>
              <Input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <Label>{isTh ? "หมายเหตุ" : "Notes"}</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={isTh ? "หมายเหตุเพิ่มเติม (ไม่บังคับ)..." : "Additional notes (optional)..."}
              className="mt-1"
              rows={2}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {isTh ? "ยกเลิก" : "Cancel"}
          </Button>
          <Button
            onClick={handleCreate}
            disabled={!selectedApp || createMutation.isPending}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            {createMutation.isPending ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
            ) : (
              <Plus className="h-4 w-4 mr-1" />
            )}
            {isTh ? "สร้างนัดตรวจ" : "Create Inspection"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Month View ───
function MonthView({
  year, month, dayNames, inspectionsByDate, conflictsByDate, statusColors, onSelectInspection, onSelectDate,
  onQuickCreate, onDragStart, onDragEnd, onDragOver, onDragLeave, onDrop, dropTargetDate, draggedInspection, isTh,
}: {
  year: number; month: number; dayNames: string[];
  inspectionsByDate: Map<string, any[]>;
  conflictsByDate: Map<string, Array<{ inspectionId: number; type: string; severity: string; message: string }>>;
  statusColors: Record<string, string>;
  onSelectInspection: (i: any) => void;
  onSelectDate: (d: Date) => void;
  onQuickCreate: (d: Date) => void;
  onDragStart: (e: React.DragEvent, insp: any) => void;
  onDragEnd: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent, dateKey: string) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent, date: Date) => void;
  dropTargetDate: string | null;
  draggedInspection: any;
  isTh: boolean;
}) {
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const today = new Date();
  const todayKey = formatDateKey(today);

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div>
      {/* Day headers */}
      <div className="grid grid-cols-7 mb-2">
        {dayNames.map((d, i) => (
          <div key={i} className="text-center text-xs font-medium text-muted-foreground py-2">
            {d}
          </div>
        ))}
      </div>
      {/* Calendar grid */}
      <div className="grid grid-cols-7 border-t border-l">
        {cells.map((day, idx) => {
          if (day === null) return <div key={idx} className="border-r border-b bg-muted/30 min-h-[100px]" />;
          const dateKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const dayInspections = inspectionsByDate.get(dateKey) || [];
          const dayConflicts = conflictsByDate.get(dateKey) || [];
          const isToday = dateKey === todayKey;
          const isDropTarget = dropTargetDate === dateKey;
          const hasConflict = dayConflicts.length > 0;
          const hasError = dayConflicts.some(c => c.severity === "error");
          const cellDate = new Date(year, month, day);

          return (
            <div
              key={idx}
              className={`border-r border-b min-h-[100px] p-1 transition-colors group relative
                ${isToday ? "bg-emerald-50 dark:bg-emerald-950/20" : ""}
                ${isDropTarget ? "bg-purple-100 dark:bg-purple-950/30 ring-2 ring-purple-400 ring-inset" : ""}
                ${hasConflict && !isDropTarget ? (hasError ? "bg-red-50 dark:bg-red-950/10" : "bg-amber-50 dark:bg-amber-950/10") : ""}
              `}
              onDragOver={(e) => onDragOver(e, dateKey)}
              onDragLeave={onDragLeave}
              onDrop={(e) => onDrop(e, cellDate)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-0.5">
                  <div
                    className={`text-xs font-medium cursor-pointer hover:underline ${isToday ? "bg-emerald-600 text-white w-6 h-6 rounded-full flex items-center justify-center" : "text-muted-foreground"}`}
                    onClick={() => onSelectDate(cellDate)}
                  >
                    {day}
                  </div>
                  {hasConflict && (
                    <span title={dayConflicts.map(c => c.message).join("\n")} className="cursor-help">
                      <AlertTriangle className={`h-3 w-3 ${hasError ? "text-red-500" : "text-amber-500"}`} />
                    </span>
                  )}
                </div>
                <button
                  className="opacity-0 group-hover:opacity-100 transition-opacity h-5 w-5 rounded-full bg-emerald-100 dark:bg-emerald-900 hover:bg-emerald-200 dark:hover:bg-emerald-800 flex items-center justify-center"
                  onClick={(e) => { e.stopPropagation(); onQuickCreate(cellDate); }}
                  title={isTh ? "สร้างนัดตรวจใหม่" : "Create new inspection"}
                >
                  <Plus className="h-3 w-3 text-emerald-700 dark:text-emerald-300" />
                </button>
              </div>
              {isDropTarget && draggedInspection && (
                <div className="text-[9px] text-purple-600 dark:text-purple-400 font-medium text-center mt-1 animate-pulse">
                  {isTh ? "วางที่นี่เพื่อเลื่อนนัด" : "Drop here to reschedule"}
                </div>
              )}
              <div className="space-y-0.5 mt-1">
                {dayInspections.slice(0, 3).map((insp: any) => {
                  const isDraggable = !["completed", "cancelled"].includes(insp.status);
                  return (
                    <div
                      key={insp.id}
                      draggable={isDraggable}
                      onDragStart={(e) => onDragStart(e, insp)}
                      onDragEnd={onDragEnd}
                      className={`text-[10px] px-1 py-0.5 rounded text-white truncate ${statusColors[insp.status] || "bg-gray-500"} ${isDraggable ? "cursor-grab active:cursor-grabbing hover:ring-1 hover:ring-white/50" : "cursor-pointer"}`}
                      onClick={(e) => { e.stopPropagation(); onSelectInspection(insp); }}
                      title={`${insp.applicationNumber}${isDraggable ? (isTh ? " — ลากเพื่อเลื่อนนัด" : " — drag to reschedule") : ""}`}
                    >
                      {isDraggable && <GripVertical className="h-2.5 w-2.5 inline-block mr-0.5 opacity-60" />}
                      {insp.applicationNumber}
                    </div>
                  );
                })}
                {dayInspections.length > 3 && (
                  <div className="text-[10px] text-muted-foreground text-center">
                    +{dayInspections.length - 3}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Week View ───
function WeekView({
  currentDate, dayNames, inspectionsByDate, conflictsByDate, statusColors, statusLabels, isTh, onSelectInspection,
  onQuickCreate, onDragStart, onDragEnd, onDragOver, onDragLeave, onDrop, dropTargetDate, draggedInspection,
}: {
  currentDate: Date; dayNames: string[];
  inspectionsByDate: Map<string, any[]>;
  conflictsByDate: Map<string, Array<{ inspectionId: number; type: string; severity: string; message: string }>>;
  statusColors: Record<string, string>;
  statusLabels: Record<string, string>;
  isTh: boolean;
  onSelectInspection: (i: any) => void;
  onQuickCreate: (d: Date) => void;
  onDragStart: (e: React.DragEvent, insp: any) => void;
  onDragEnd: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent, dateKey: string) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent, date: Date) => void;
  dropTargetDate: string | null;
  draggedInspection: any;
}) {
  const weekDates = getWeekDates(currentDate);
  const todayKey = formatDateKey(new Date());

  return (
    <div className="space-y-0">
      {weekDates.map((date, idx) => {
        const dateKey = formatDateKey(date);
        const dayInspections = inspectionsByDate.get(dateKey) || [];
        const dayConflicts = conflictsByDate.get(dateKey) || [];
        const isToday = dateKey === todayKey;
        const isDropTarget = dropTargetDate === dateKey;
        const hasConflict = dayConflicts.length > 0;
        const hasError = dayConflicts.some(c => c.severity === "error");

        return (
          <div
            key={idx}
            className={`border-b last:border-b-0 transition-colors group
              ${isToday ? "bg-emerald-50 dark:bg-emerald-950/20" : ""}
              ${isDropTarget ? "bg-purple-100 dark:bg-purple-950/30 ring-2 ring-purple-400 ring-inset" : ""}
              ${hasConflict && !isDropTarget ? (hasError ? "bg-red-50 dark:bg-red-950/10" : "bg-amber-50 dark:bg-amber-950/10") : ""}
            `}
            onDragOver={(e) => onDragOver(e, dateKey)}
            onDragLeave={onDragLeave}
            onDrop={(e) => onDrop(e, date)}
          >
            <div className="flex items-start gap-4 p-3">
              <div className="w-16 flex-shrink-0 text-center">
                <div className="text-xs text-muted-foreground">{dayNames[idx]}</div>
                <div className={`text-lg font-bold ${isToday ? "text-emerald-600" : ""}`}>{date.getDate()}</div>
                {hasConflict && (
                  <span title={dayConflicts.map(c => c.message).join("\n")} className="cursor-help inline-flex justify-center">
                    <AlertTriangle className={`h-3.5 w-3.5 ${hasError ? "text-red-500" : "text-amber-500"}`} />
                  </span>
                )}
              </div>
              <div className="flex-1 space-y-2">
                {isDropTarget && draggedInspection && (
                  <div className="text-xs text-purple-600 dark:text-purple-400 font-medium animate-pulse py-1">
                    {isTh ? "วางที่นี่เพื่อเลื่อนนัด" : "Drop here to reschedule"}
                  </div>
                )}
                {dayInspections.length === 0 && !isDropTarget ? (
                  <p className="text-xs text-muted-foreground py-2">{isTh ? "ไม่มีนัดหมาย" : "No inspections"}</p>
                ) : (
                  dayInspections.map((insp: any) => {
                    const isDraggable = !["completed", "cancelled"].includes(insp.status);
                    return (
                      <div
                        key={insp.id}
                        draggable={isDraggable}
                        onDragStart={(e) => onDragStart(e, insp)}
                        onDragEnd={onDragEnd}
                        className={`flex items-center gap-3 p-2 rounded-lg border hover:bg-accent/50 transition-colors ${isDraggable ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"}`}
                        onClick={() => onSelectInspection(insp)}
                      >
                        {isDraggable && <GripVertical className="h-4 w-4 text-muted-foreground flex-shrink-0" />}
                        <div className={`w-1 h-10 rounded-full ${statusColors[insp.status] || "bg-gray-500"}`} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium truncate">{insp.applicationNumber}</span>
                            <Badge variant="outline" className="text-[10px]">{statusLabels[insp.status]}</Badge>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                            <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{new Date(insp.scheduledDate).toLocaleTimeString(isTh ? "th-TH" : "en-US", { hour: "2-digit", minute: "2-digit" })}</span>
                            {insp.inspectorName && <span className="flex items-center gap-1"><User className="h-3 w-3" />{insp.inspectorName}</span>}
                            {insp.location && <span className="flex items-center gap-1 truncate"><MapPin className="h-3 w-3" />{insp.location}</span>}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              <button
                className="opacity-0 group-hover:opacity-100 transition-opacity h-7 w-7 rounded-full bg-emerald-100 dark:bg-emerald-900 hover:bg-emerald-200 dark:hover:bg-emerald-800 flex items-center justify-center flex-shrink-0 mt-1"
                onClick={() => onQuickCreate(date)}
                title={isTh ? "สร้างนัดตรวจใหม่" : "Create new inspection"}
              >
                <Plus className="h-4 w-4 text-emerald-700 dark:text-emerald-300" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Day View ───
function DayView({
  currentDate, inspections, statusColors, statusLabels, resultLabels, isTh, onSelectInspection,
  onQuickCreate, onDragStart, onDragEnd,
}: {
  currentDate: Date; inspections: any[];
  statusColors: Record<string, string>;
  statusLabels: Record<string, string>;
  resultLabels: Record<string, string>;
  isTh: boolean;
  onSelectInspection: (i: any) => void;
  onQuickCreate: () => void;
  onDragStart: (e: React.DragEvent, insp: any) => void;
  onDragEnd: (e: React.DragEvent) => void;
}) {
  const hours = Array.from({ length: 12 }, (_, i) => i + 7); // 07:00 - 18:00

  // Group inspections by hour
  const inspByHour = new Map<number, any[]>();
  for (const insp of inspections) {
    const hour = new Date(insp.scheduledDate).getHours();
    if (!inspByHour.has(hour)) inspByHour.set(hour, []);
    inspByHour.get(hour)!.push(insp);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-muted-foreground">
          {currentDate.toLocaleDateString(isTh ? "th-TH" : "en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </p>
        <Button size="sm" variant="outline" onClick={onQuickCreate} className="gap-1">
          <Plus className="h-4 w-4" />
          {isTh ? "สร้างนัดตรวจ" : "New Inspection"}
        </Button>
      </div>
      {inspections.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <CalendarIcon className="h-12 w-12 mb-3 opacity-50" />
          <p className="text-lg font-medium">{isTh ? "ไม่มีนัดหมายวันนี้" : "No inspections today"}</p>
          <Button size="sm" variant="outline" onClick={onQuickCreate} className="mt-3 gap-1">
            <Plus className="h-4 w-4" />
            {isTh ? "สร้างนัดตรวจใหม่" : "Create New Inspection"}
          </Button>
        </div>
      ) : (
        <div className="space-y-0">
          {hours.map((hour) => {
            const hourInspections = inspByHour.get(hour) || [];
            return (
              <div key={hour} className="flex border-b last:border-b-0">
                <div className="w-16 flex-shrink-0 py-3 text-right pr-3 text-xs text-muted-foreground border-r">
                  {`${String(hour).padStart(2, "0")}:00`}
                </div>
                <div className="flex-1 min-h-[60px] p-2 space-y-1">
                  {hourInspections.map((insp: any) => {
                    const isDraggable = !["completed", "cancelled"].includes(insp.status);
                    return (
                      <div
                        key={insp.id}
                        draggable={isDraggable}
                        onDragStart={(e) => onDragStart(e, insp)}
                        onDragEnd={onDragEnd}
                        className={`p-3 rounded-lg text-white hover:opacity-90 transition-opacity ${statusColors[insp.status] || "bg-gray-500"} ${isDraggable ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"}`}
                        onClick={() => onSelectInspection(insp)}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-sm flex items-center gap-1">
                            {isDraggable && <GripVertical className="h-3.5 w-3.5 opacity-60" />}
                            {insp.applicationNumber}
                          </span>
                          <span className="text-xs opacity-80">{statusLabels[insp.status]}</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs mt-1 opacity-90">
                          {insp.inspectorName && <span className="flex items-center gap-1"><User className="h-3 w-3" />{insp.inspectorName}</span>}
                          {insp.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{insp.location}</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Inspection Detail Content ───
function InspectionDetailContent({
  inspection, statusLabels, resultLabels, isTh,
}: {
  inspection: any;
  statusLabels: Record<string, string>;
  resultLabels: Record<string, string>;
  isTh: boolean;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Badge className={`${STATUS_COLORS[inspection.status]} text-white`}>
          {statusLabels[inspection.status]}
        </Badge>
        {inspection.result && inspection.result !== "pending" && (
          <Badge variant={inspection.result === "passed" ? "default" : inspection.result === "failed" ? "destructive" : "secondary"}>
            {resultLabels[inspection.result]}
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <label className="text-xs text-muted-foreground">{isTh ? "เลขที่คำขอ" : "Application No."}</label>
          <p className="font-medium flex items-center gap-1"><FileText className="h-3.5 w-3.5" />{inspection.applicationNumber}</p>
        </div>
        <div>
          <label className="text-xs text-muted-foreground">{isTh ? "วันที่นัดหมาย" : "Scheduled Date"}</label>
          <p className="font-medium flex items-center gap-1">
            <CalendarIcon className="h-3.5 w-3.5" />
            {new Date(inspection.scheduledDate).toLocaleDateString(isTh ? "th-TH" : "en-US", { year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
        <div>
          <label className="text-xs text-muted-foreground">{isTh ? "เวลา" : "Time"}</label>
          <p className="font-medium flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {new Date(inspection.scheduledDate).toLocaleTimeString(isTh ? "th-TH" : "en-US", { hour: "2-digit", minute: "2-digit" })}
            {inspection.scheduledEndDate && ` - ${new Date(inspection.scheduledEndDate).toLocaleTimeString(isTh ? "th-TH" : "en-US", { hour: "2-digit", minute: "2-digit" })}`}
          </p>
        </div>
        <div>
          <label className="text-xs text-muted-foreground">{isTh ? "เจ้าหน้าที่ตรวจ" : "Inspector"}</label>
          <p className="font-medium flex items-center gap-1"><User className="h-3.5 w-3.5" />{inspection.inspectorName || "-"}</p>
        </div>
      </div>

      {inspection.location && (
        <div>
          <label className="text-xs text-muted-foreground">{isTh ? "สถานที่" : "Location"}</label>
          <p className="text-sm flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{inspection.location}</p>
          {(inspection.locationProvince || inspection.locationDistrict) && (
            <p className="text-xs text-muted-foreground ml-5">
              {[inspection.locationDistrict, inspection.locationProvince].filter(Boolean).join(", ")}
            </p>
          )}
        </div>
      )}

      {inspection.notes && (
        <div>
          <label className="text-xs text-muted-foreground">{isTh ? "หมายเหตุ" : "Notes"}</label>
          <p className="text-sm bg-muted/50 p-2 rounded whitespace-pre-wrap">{inspection.notes}</p>
        </div>
      )}

      {inspection.resultNotes && (
        <div>
          <label className="text-xs text-muted-foreground">{isTh ? "บันทึกผลตรวจ" : "Result Notes"}</label>
          <p className="text-sm bg-muted/50 p-2 rounded">{inspection.resultNotes}</p>
        </div>
      )}

      {inspection.applicantName && (
        <div>
          <label className="text-xs text-muted-foreground">{isTh ? "ผู้ยื่นคำขอ" : "Applicant"}</label>
          <p className="text-sm">{inspection.applicantName}</p>
        </div>
      )}

      <div className="text-xs text-muted-foreground pt-2 border-t">
        {isTh ? "สร้างเมื่อ" : "Created"}: {new Date(inspection.createdAt).toLocaleString(isTh ? "th-TH" : "en-US")}
        {inspection.completedAt && (
          <> | {isTh ? "เสร็จเมื่อ" : "Completed"}: {new Date(inspection.completedAt).toLocaleString(isTh ? "th-TH" : "en-US")}</>
        )}
      </div>
    </div>
  );
}
