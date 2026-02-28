import { useState, useMemo, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  ChevronLeft, ChevronRight, Clock, User, Calendar,
  Sun, Briefcase, BookOpen, MapPin, CheckCircle,
} from "lucide-react";

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: any }> = {
  available: { label: "ว่าง", color: "text-emerald-700", bg: "bg-emerald-100", icon: CheckCircle },
  busy: { label: "ไม่ว่าง", color: "text-red-700", bg: "bg-red-100", icon: Clock },
  leave: { label: "ลา", color: "text-amber-700", bg: "bg-amber-100", icon: Sun },
  training: { label: "อบรม", color: "text-blue-700", bg: "bg-blue-100", icon: BookOpen },
  field_work: { label: "ลงพื้นที่", color: "text-purple-700", bg: "bg-purple-100", icon: MapPin },
};

const DAYS_TH = ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."];

export default function InspectorAvailability() {
  const [currentDate, setCurrentDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay()); // Start of week
    return d;
  });
  const [selectedInspector, setSelectedInspector] = useState<number | undefined>();
  const [editDialog, setEditDialog] = useState<{ inspectorId: number; inspectorName: string; date: Date } | null>(null);
  const [editStatus, setEditStatus] = useState<string>("available");
  const [editStartTime, setEditStartTime] = useState("09:00");
  const [editEndTime, setEditEndTime] = useState("17:00");
  const [editNotes, setEditNotes] = useState("");

  const weekStart = useMemo(() => {
    const d = new Date(currentDate);
    d.setHours(0, 0, 0, 0);
    return d;
  }, [currentDate]);

  const weekEnd = useMemo(() => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + 6);
    d.setHours(23, 59, 59, 999);
    return d;
  }, [weekStart]);

  const weekDates = useMemo(() => {
    const dates: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart);
      d.setDate(d.getDate() + i);
      dates.push(d);
    }
    return dates;
  }, [weekStart]);

  const { data: officers = [] } = trpc.workflow.getOfficers.useQuery();
  const { data: availability = [], refetch } = trpc.inspectorAvailability.list.useQuery({
    startDate: weekStart,
    endDate: weekEnd,
    inspectorId: selectedInspector,
  });

  const { data: inspections = [] } = trpc.inspection.calendar.useQuery({
    startDate: weekStart,
    endDate: weekEnd,
  });

  const setMut = trpc.inspectorAvailability.set.useMutation({
    onSuccess: () => { toast.success("บันทึกสำเร็จ"); refetch(); setEditDialog(null); },
    onError: (e) => toast.error(e.message),
  });

  const inspectors = useMemo(() => {
    const inspRoles = ["officer", "inspector", "admin", "supervisor"];
    return officers.filter((o: any) => inspRoles.includes(o.role));
  }, [officers]);

  const filteredInspectors = selectedInspector
    ? inspectors.filter((i: any) => i.id === selectedInspector)
    : inspectors;

  const getAvailability = useCallback((inspectorId: number, date: Date) => {
    const dateStr = date.toISOString().split("T")[0];
    return availability.find((a: any) => {
      const aDate = new Date(a.date).toISOString().split("T")[0];
      return a.inspectorId === inspectorId && aDate === dateStr;
    });
  }, [availability]);

  const getInspectionCount = useCallback((inspectorId: number, date: Date) => {
    const dateStr = date.toISOString().split("T")[0];
    return inspections.filter((i: any) => {
      const iDate = new Date(i.scheduledDate).toISOString().split("T")[0];
      return i.inspectorId === inspectorId && iDate === dateStr;
    }).length;
  }, [inspections]);

  const prevWeek = () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() - 7);
    setCurrentDate(d);
  };

  const nextWeek = () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + 7);
    setCurrentDate(d);
  };

  const goToday = () => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay());
    setCurrentDate(d);
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toISOString().split("T")[0] === today.toISOString().split("T")[0];
  };

  const openEdit = (inspectorId: number, inspectorName: string, date: Date) => {
    const existing = getAvailability(inspectorId, date);
    setEditStatus(existing?.status || "available");
    setEditStartTime(existing?.startTime || "09:00");
    setEditEndTime(existing?.endTime || "17:00");
    setEditNotes(existing?.notes || "");
    setEditDialog({ inspectorId, inspectorName, date });
  };

  const handleSave = () => {
    if (!editDialog) return;
    setMut.mutate({
      inspectorId: editDialog.inspectorId,
      inspectorName: editDialog.inspectorName,
      date: editDialog.date,
      status: editStatus as any,
      startTime: editStartTime || undefined,
      endTime: editEndTime || undefined,
      notes: editNotes || undefined,
    });
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Clock className="h-7 w-7 text-emerald-600" />
            ตารางเจ้าหน้าที่ตรวจ
          </h1>
          <p className="text-muted-foreground mt-1">จัดการตารางว่าง/ไม่ว่างของเจ้าหน้าที่ตรวจสอบพื้นที่</p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row items-start md:items-center gap-3">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={prevWeek}><ChevronLeft className="h-4 w-4" /></Button>
          <Button variant="outline" size="sm" onClick={goToday}>วันนี้</Button>
          <Button variant="outline" size="icon" onClick={nextWeek}><ChevronRight className="h-4 w-4" /></Button>
          <span className="text-sm font-medium ml-2">
            {weekStart.toLocaleDateString("th-TH", { day: "numeric", month: "short" })} - {weekEnd.toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" })}
          </span>
        </div>
        <Select value={selectedInspector ? String(selectedInspector) : "all"} onValueChange={(v) => setSelectedInspector(v === "all" ? undefined : Number(v))}>
          <SelectTrigger className="w-[250px]"><SelectValue placeholder="ทุกเจ้าหน้าที่" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">ทุกเจ้าหน้าที่</SelectItem>
            {inspectors.map((o: any) => (
              <SelectItem key={o.id} value={String(o.id)}>{o.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3">
        {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
          <div key={key} className="flex items-center gap-1.5 text-xs">
            <div className={`w-3 h-3 rounded ${cfg.bg}`} />
            <span>{cfg.label}</span>
          </div>
        ))}
        <div className="flex items-center gap-1.5 text-xs">
          <div className="w-3 h-3 rounded bg-gray-100 border border-dashed border-gray-300" />
          <span>ไม่ได้ตั้งค่า</span>
        </div>
      </div>

      {/* Calendar Grid */}
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="border-b">
                <th className="p-3 text-left text-sm font-medium w-48 sticky left-0 bg-background z-10">
                  <div className="flex items-center gap-1"><User className="h-4 w-4" /> เจ้าหน้าที่</div>
                </th>
                {weekDates.map((date, i) => (
                  <th key={i} className={`p-3 text-center text-sm font-medium ${isToday(date) ? "bg-emerald-50" : ""}`}>
                    <div className="text-xs text-muted-foreground">{DAYS_TH[date.getDay()]}</div>
                    <div className={`text-lg ${isToday(date) ? "text-emerald-600 font-bold" : ""}`}>{date.getDate()}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredInspectors.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-muted-foreground">
                    <User className="h-10 w-10 mx-auto mb-2 opacity-40" />
                    ไม่พบเจ้าหน้าที่
                  </td>
                </tr>
              )}
              {filteredInspectors.map((inspector: any) => (
                <tr key={inspector.id} className="border-b hover:bg-muted/30">
                  <td className="p-3 sticky left-0 bg-background z-10">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-xs font-bold">
                        {(inspector.name || "?").charAt(0)}
                      </div>
                      <div>
                        <div className="text-sm font-medium truncate max-w-[120px]">{inspector.name}</div>
                        <div className="text-xs text-muted-foreground">{inspector.role}</div>
                      </div>
                    </div>
                  </td>
                  {weekDates.map((date, i) => {
                    const avail = getAvailability(inspector.id, date);
                    const inspCount = getInspectionCount(inspector.id, date);
                    const cfg = avail ? STATUS_CONFIG[avail.status] : null;
                    const IconComp = cfg?.icon;
                    return (
                      <td
                        key={i}
                        className={`p-1.5 text-center cursor-pointer transition-colors hover:bg-muted/50 ${isToday(date) ? "bg-emerald-50/50" : ""}`}
                        onClick={() => openEdit(inspector.id, inspector.name, date)}
                      >
                        <div className={`rounded-lg p-2 min-h-[60px] flex flex-col items-center justify-center gap-1 ${cfg ? cfg.bg : "bg-gray-50 border border-dashed border-gray-200"}`}>
                          {cfg && IconComp && <IconComp className={`h-4 w-4 ${cfg.color}`} />}
                          <span className={`text-xs font-medium ${cfg ? cfg.color : "text-gray-400"}`}>
                            {cfg ? cfg.label : "—"}
                          </span>
                          {avail?.startTime && avail?.endTime && (
                            <span className="text-[10px] text-muted-foreground">{avail.startTime}-{avail.endTime}</span>
                          )}
                          {inspCount > 0 && (
                            <Badge variant="secondary" className="text-[10px] px-1 py-0">
                              <Calendar className="h-2.5 w-2.5 mr-0.5" />{inspCount}
                            </Badge>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={!!editDialog} onOpenChange={() => setEditDialog(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-emerald-600" />
              ตั้งค่าสถานะ
            </DialogTitle>
            <DialogDescription>
              {editDialog?.inspectorName} — {editDialog?.date.toLocaleDateString("th-TH", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>สถานะ</Label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                {Object.entries(STATUS_CONFIG).map(([key, cfg]) => {
                  const IconComp = cfg.icon;
                  return (
                    <button
                      key={key}
                      className={`flex items-center gap-2 p-2.5 rounded-lg border-2 text-sm transition-all ${editStatus === key ? "border-emerald-500 bg-emerald-50" : "border-transparent bg-muted/50 hover:bg-muted"}`}
                      onClick={() => setEditStatus(key)}
                    >
                      <IconComp className={`h-4 w-4 ${cfg.color}`} />
                      {cfg.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>เวลาเริ่ม</Label>
                <Input type="time" value={editStartTime} onChange={(e) => setEditStartTime(e.target.value)} />
              </div>
              <div>
                <Label>เวลาสิ้นสุด</Label>
                <Input type="time" value={editEndTime} onChange={(e) => setEditEndTime(e.target.value)} />
              </div>
            </div>

            <div>
              <Label>หมายเหตุ</Label>
              <Textarea value={editNotes} onChange={(e) => setEditNotes(e.target.value)} rows={2} placeholder="เช่น ลาพักร้อน, อบรม GIS..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialog(null)}>ยกเลิก</Button>
            <Button onClick={handleSave} disabled={setMut.isPending} className="bg-emerald-600 hover:bg-emerald-700">
              บันทึก
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
