import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, MapPin,
  User, FileText, Eye, LayoutGrid, List, BarChart3,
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

  const { data: inspections = [], isLoading } = trpc.inspection.calendar.useQuery({
    startDate: dateRange.start,
    endDate: dateRange.end,
  });

  const { data: workload = [] } = trpc.inspection.inspectorWorkload.useQuery({
    startDate: dateRange.start,
    endDate: dateRange.end,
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
            {isTh ? "ตารางนัดหมายตรวจสอบพื้นที่ทั้งหมด" : "All field inspection schedules"}
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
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
                  statusColors={STATUS_COLORS}
                  onSelectInspection={setSelectedInspection}
                  onSelectDate={(d) => { setCurrentDate(d); setViewMode("day"); }}
                />
              ) : viewMode === "week" ? (
                <WeekView
                  currentDate={currentDate} dayNames={dayNames}
                  inspectionsByDate={inspectionsByDate}
                  statusColors={STATUS_COLORS}
                  statusLabels={statusLabels}
                  isTh={isTh}
                  onSelectInspection={setSelectedInspection}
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
    </div>
  );
}

// ─── Month View ───
function MonthView({
  year, month, dayNames, inspectionsByDate, statusColors, onSelectInspection, onSelectDate,
}: {
  year: number; month: number; dayNames: string[];
  inspectionsByDate: Map<string, any[]>;
  statusColors: Record<string, string>;
  onSelectInspection: (i: any) => void;
  onSelectDate: (d: Date) => void;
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
          const isToday = dateKey === todayKey;

          return (
            <div
              key={idx}
              className={`border-r border-b min-h-[100px] p-1 cursor-pointer hover:bg-accent/50 transition-colors ${isToday ? "bg-emerald-50 dark:bg-emerald-950/20" : ""}`}
              onClick={() => onSelectDate(new Date(year, month, day))}
            >
              <div className={`text-xs font-medium mb-1 ${isToday ? "bg-emerald-600 text-white w-6 h-6 rounded-full flex items-center justify-center" : "text-muted-foreground"}`}>
                {day}
              </div>
              <div className="space-y-0.5">
                {dayInspections.slice(0, 3).map((insp: any) => (
                  <div
                    key={insp.id}
                    className={`text-[10px] px-1 py-0.5 rounded text-white truncate cursor-pointer ${statusColors[insp.status] || "bg-gray-500"}`}
                    onClick={(e) => { e.stopPropagation(); onSelectInspection(insp); }}
                    title={insp.applicationNumber}
                  >
                    {insp.applicationNumber}
                  </div>
                ))}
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
  currentDate, dayNames, inspectionsByDate, statusColors, statusLabels, isTh, onSelectInspection,
}: {
  currentDate: Date; dayNames: string[];
  inspectionsByDate: Map<string, any[]>;
  statusColors: Record<string, string>;
  statusLabels: Record<string, string>;
  isTh: boolean;
  onSelectInspection: (i: any) => void;
}) {
  const weekDates = getWeekDates(currentDate);
  const todayKey = formatDateKey(new Date());

  return (
    <div className="space-y-0">
      {weekDates.map((date, idx) => {
        const dateKey = formatDateKey(date);
        const dayInspections = inspectionsByDate.get(dateKey) || [];
        const isToday = dateKey === todayKey;

        return (
          <div key={idx} className={`border-b last:border-b-0 ${isToday ? "bg-emerald-50 dark:bg-emerald-950/20" : ""}`}>
            <div className="flex items-start gap-4 p-3">
              <div className="w-16 flex-shrink-0 text-center">
                <div className="text-xs text-muted-foreground">{dayNames[idx]}</div>
                <div className={`text-lg font-bold ${isToday ? "text-emerald-600" : ""}`}>{date.getDate()}</div>
              </div>
              <div className="flex-1 space-y-2">
                {dayInspections.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-2">{isTh ? "ไม่มีนัดหมาย" : "No inspections"}</p>
                ) : (
                  dayInspections.map((insp: any) => (
                    <div
                      key={insp.id}
                      className="flex items-center gap-3 p-2 rounded-lg border hover:bg-accent/50 cursor-pointer transition-colors"
                      onClick={() => onSelectInspection(insp)}
                    >
                      <div className={`w-1 h-10 rounded-full ${statusColors[insp.status] || "bg-gray-500"}`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{insp.applicationNumber}</span>
                          <Badge variant="outline" className="text-[10px]">{statusLabels[insp.status]}</Badge>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                          <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{new Date(insp.scheduledDate).toLocaleTimeString(isTh ? "th-TH" : "en-US", { hour: "2-digit", minute: "2-digit" })}</span>
                          {insp.inspectorName && <span className="flex items-center gap-1"><User className="h-3 w-3" />{insp.inspectorName}</span>}
                          {insp.location && <span className="flex items-center gap-1 truncate"><MapPin className="h-3 w-3" />{insp.location}</span>}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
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
}: {
  currentDate: Date; inspections: any[];
  statusColors: Record<string, string>;
  statusLabels: Record<string, string>;
  resultLabels: Record<string, string>;
  isTh: boolean;
  onSelectInspection: (i: any) => void;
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
      {inspections.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <CalendarIcon className="h-12 w-12 mb-3 opacity-50" />
          <p className="text-lg font-medium">{isTh ? "ไม่มีนัดหมายวันนี้" : "No inspections today"}</p>
          <p className="text-sm">{currentDate.toLocaleDateString(isTh ? "th-TH" : "en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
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
                  {hourInspections.map((insp: any) => (
                    <div
                      key={insp.id}
                      className={`p-3 rounded-lg text-white cursor-pointer hover:opacity-90 transition-opacity ${statusColors[insp.status] || "bg-gray-500"}`}
                      onClick={() => onSelectInspection(insp)}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-sm">{insp.applicationNumber}</span>
                        <span className="text-xs opacity-80">{statusLabels[insp.status]}</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs mt-1 opacity-90">
                        {insp.inspectorName && <span className="flex items-center gap-1"><User className="h-3 w-3" />{insp.inspectorName}</span>}
                        {insp.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{insp.location}</span>}
                      </div>
                    </div>
                  ))}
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
          <p className="text-sm bg-muted/50 p-2 rounded">{inspection.notes}</p>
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
