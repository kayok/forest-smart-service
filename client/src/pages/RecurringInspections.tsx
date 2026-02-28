import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import {
  CalendarClock, Plus, Trash2, Edit, RefreshCw, Play,
  Calendar, Clock, MapPin, FileText, User, Repeat,
} from "lucide-react";

const FREQUENCY_LABELS: Record<string, { th: string; en: string }> = {
  weekly: { th: "รายสัปดาห์", en: "Weekly" },
  biweekly: { th: "ทุก 2 สัปดาห์", en: "Biweekly" },
  monthly: { th: "รายเดือน", en: "Monthly" },
  quarterly: { th: "รายไตรมาส", en: "Quarterly" },
  yearly: { th: "รายปี", en: "Yearly" },
};

const DAY_NAMES = ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"];

type RecurringRule = {
  id: number;
  applicationId: number;
  applicationNumber: string;
  inspectorId: number;
  inspectorName: string | null;
  applicantName: string | null;
  frequency: string;
  dayOfWeek: number | null;
  dayOfMonth: number | null;
  startDate: Date;
  endDate: Date | null;
  nextScheduledDate: Date;
  location: string | null;
  notes: string | null;
  isActive: boolean;
  totalGenerated: number;
  lastGeneratedAt: Date | null;
};

export default function RecurringInspections() {
  const [showCreate, setShowCreate] = useState(false);
  const [editRule, setEditRule] = useState<RecurringRule | null>(null);
  const [filterActive, setFilterActive] = useState<boolean | undefined>(true);
  const [searchApp, setSearchApp] = useState("");

  const { data: rules = [], refetch } = trpc.recurringInspection.list.useQuery(
    filterActive !== undefined ? { isActive: filterActive } : undefined
  );

  const { data: apps = [] } = trpc.inspection.searchApplications.useQuery(
    { search: searchApp },
    { enabled: searchApp.length >= 2 }
  );

  const createMut = trpc.recurringInspection.create.useMutation({
    onSuccess: () => { toast.success("สร้างนัดตรวจซ้ำสำเร็จ"); refetch(); setShowCreate(false); },
    onError: (e) => toast.error(e.message),
  });

  const updateMut = trpc.recurringInspection.update.useMutation({
    onSuccess: () => { toast.success("อัปเดตสำเร็จ"); refetch(); setEditRule(null); },
    onError: (e) => toast.error(e.message),
  });

  const deleteMut = trpc.recurringInspection.delete.useMutation({
    onSuccess: () => { toast.success("ลบสำเร็จ"); refetch(); },
    onError: (e) => toast.error(e.message),
  });

  const generateMut = trpc.recurringInspection.generateDue.useMutation({
    onSuccess: (d) => { toast.success(`สร้างนัดตรวจ ${d.generated} รายการ`); refetch(); },
    onError: (e) => toast.error(e.message),
  });

  const activeCount = useMemo(() => rules.filter((r: any) => r.isActive).length, [rules]);
  const dueCount = useMemo(() => rules.filter((r: any) => r.isActive && new Date(r.nextScheduledDate) <= new Date()).length, [rules]);

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <CalendarClock className="h-7 w-7 text-emerald-600" />
            นัดตรวจซ้ำอัตโนมัติ
          </h1>
          <p className="text-muted-foreground mt-1">ตั้งค่านัดตรวจพื้นที่ซ้ำอัตโนมัติตามรอบเวลาที่กำหนด</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => generateMut.mutate()} disabled={generateMut.isPending}>
            <Play className="h-4 w-4 mr-1" />
            สร้างนัดที่ถึงกำหนด ({dueCount})
          </Button>
          <Button onClick={() => setShowCreate(true)} className="bg-emerald-600 hover:bg-emerald-700">
            <Plus className="h-4 w-4 mr-1" />
            สร้างกฎนัดตรวจซ้ำ
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-100 rounded-lg"><Repeat className="h-5 w-5 text-emerald-600" /></div>
              <div>
                <p className="text-sm text-muted-foreground">กฎทั้งหมด</p>
                <p className="text-2xl font-bold">{rules.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg"><Play className="h-5 w-5 text-blue-600" /></div>
              <div>
                <p className="text-sm text-muted-foreground">ใช้งานอยู่</p>
                <p className="text-2xl font-bold">{activeCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 rounded-lg"><Clock className="h-5 w-5 text-amber-600" /></div>
              <div>
                <p className="text-sm text-muted-foreground">ถึงกำหนดสร้าง</p>
                <p className="text-2xl font-bold">{dueCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg"><FileText className="h-5 w-5 text-purple-600" /></div>
              <div>
                <p className="text-sm text-muted-foreground">นัดตรวจที่สร้างแล้ว</p>
                <p className="text-2xl font-bold">{rules.reduce((s: number, r: any) => s + (r.totalGenerated || 0), 0)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        <Button variant={filterActive === true ? "default" : "outline"} size="sm" onClick={() => setFilterActive(true)}>ใช้งานอยู่</Button>
        <Button variant={filterActive === false ? "default" : "outline"} size="sm" onClick={() => setFilterActive(false)}>หยุดใช้งาน</Button>
        <Button variant={filterActive === undefined ? "default" : "outline"} size="sm" onClick={() => setFilterActive(undefined)}>ทั้งหมด</Button>
      </div>

      {/* Rules List */}
      <div className="grid gap-4">
        {rules.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              <CalendarClock className="h-12 w-12 mx-auto mb-4 opacity-40" />
              <p>ยังไม่มีกฎนัดตรวจซ้ำ</p>
              <Button variant="outline" className="mt-4" onClick={() => setShowCreate(true)}>
                <Plus className="h-4 w-4 mr-1" /> สร้างกฎแรก
              </Button>
            </CardContent>
          </Card>
        )}
        {rules.map((rule: any) => (
          <Card key={rule.id} className={`${!rule.isActive ? "opacity-60" : ""}`}>
            <CardContent className="pt-4 pb-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant={rule.isActive ? "default" : "secondary"}>
                      {rule.isActive ? "ใช้งาน" : "หยุด"}
                    </Badge>
                    <Badge variant="outline">{FREQUENCY_LABELS[rule.frequency]?.th || rule.frequency}</Badge>
                    <span className="font-mono text-sm font-medium">{rule.applicationNumber}</span>
                    {rule.applicantName && <span className="text-sm text-muted-foreground">• {rule.applicantName}</span>}
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <User className="h-3.5 w-3.5" /> {rule.inspectorName || "ไม่ระบุ"}
                    </span>
                    {rule.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" /> {rule.location}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      ถัดไป: {new Date(rule.nextScheduledDate).toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                    {rule.dayOfWeek != null && (
                      <span>วัน{DAY_NAMES[rule.dayOfWeek]}</span>
                    )}
                    {rule.dayOfMonth != null && (
                      <span>วันที่ {rule.dayOfMonth} ของเดือน</span>
                    )}
                    <span>สร้างแล้ว {rule.totalGenerated} ครั้ง</span>
                  </div>
                  {rule.notes && <p className="text-sm text-muted-foreground italic">{rule.notes}</p>}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setEditRule(rule)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" className="text-red-600" onClick={() => {
                    if (confirm("ต้องการลบกฎนี้?")) deleteMut.mutate({ id: rule.id });
                  }}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Create Dialog */}
      <CreateRecurringDialog
        open={showCreate}
        onClose={() => setShowCreate(false)}
        apps={apps}
        searchApp={searchApp}
        setSearchApp={setSearchApp}
        onSubmit={(data) => createMut.mutate(data)}
        isPending={createMut.isPending}
      />

      {/* Edit Dialog */}
      {editRule && (
        <EditRecurringDialog
          open={!!editRule}
          onClose={() => setEditRule(null)}
          rule={editRule}
          onSubmit={(data) => updateMut.mutate(data)}
          isPending={updateMut.isPending}
        />
      )}
    </div>
  );
}

function CreateRecurringDialog({ open, onClose, apps, searchApp, setSearchApp, onSubmit, isPending }: {
  open: boolean; onClose: () => void;
  apps: any[]; searchApp: string; setSearchApp: (v: string) => void;
  onSubmit: (data: any) => void; isPending: boolean;
}) {
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [frequency, setFrequency] = useState("monthly");
  const [dayOfWeek, setDayOfWeek] = useState<number | undefined>();
  const [dayOfMonth, setDayOfMonth] = useState<number | undefined>();
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState("");
  const [notes, setNotes] = useState("");

  const { data: officers = [] } = trpc.workflow.getOfficers.useQuery();
  const [inspectorId, setInspectorId] = useState<number | undefined>();

  const handleSubmit = () => {
    if (!selectedApp || !inspectorId) {
      toast.error("กรุณาเลือกคำขอและเจ้าหน้าที่");
      return;
    }
    const inspector = officers.find((o: any) => o.id === inspectorId);
    const sd = new Date(startDate);
    onSubmit({
      applicationId: selectedApp.id,
      applicationNumber: selectedApp.applicationNumber,
      inspectorId,
      inspectorName: inspector?.name,
      applicantId: selectedApp.applicantId || selectedApp.userId,
      applicantName: selectedApp.applicantName || selectedApp.fullName,
      frequency,
      dayOfWeek: (frequency === "weekly" || frequency === "biweekly") ? dayOfWeek : undefined,
      dayOfMonth: (frequency === "monthly" || frequency === "quarterly") ? dayOfMonth : undefined,
      startDate: sd,
      endDate: endDate ? new Date(endDate) : undefined,
      nextScheduledDate: sd,
      location: selectedApp.location,
      locationProvince: selectedApp.province,
      locationDistrict: selectedApp.district,
      notes: notes || undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarClock className="h-5 w-5 text-emerald-600" />
            สร้างกฎนัดตรวจซ้ำ
          </DialogTitle>
          <DialogDescription>ตั้งค่าการนัดตรวจพื้นที่ซ้ำอัตโนมัติตามรอบเวลาที่กำหนด</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>ค้นหาคำขอ</Label>
            <Input placeholder="พิมพ์เลขคำขอหรือชื่อ..." value={searchApp} onChange={(e) => setSearchApp(e.target.value)} />
            {apps.length > 0 && !selectedApp && (
              <div className="border rounded-md mt-1 max-h-40 overflow-y-auto">
                {apps.map((a: any) => (
                  <button key={a.id} className="w-full text-left px-3 py-2 hover:bg-accent text-sm" onClick={() => setSelectedApp(a)}>
                    <span className="font-mono font-medium">{a.applicationNumber}</span> — {a.fullName || a.applicantName}
                  </button>
                ))}
              </div>
            )}
            {selectedApp && (
              <div className="mt-1 p-2 bg-emerald-50 rounded-md text-sm flex items-center justify-between">
                <span><span className="font-mono font-medium">{selectedApp.applicationNumber}</span> — {selectedApp.fullName || selectedApp.applicantName}</span>
                <Button variant="ghost" size="sm" onClick={() => setSelectedApp(null)}>เปลี่ยน</Button>
              </div>
            )}
          </div>

          <div>
            <Label>เจ้าหน้าที่ตรวจ</Label>
            <Select value={inspectorId ? String(inspectorId) : ""} onValueChange={(v) => setInspectorId(Number(v))}>
              <SelectTrigger><SelectValue placeholder="เลือกเจ้าหน้าที่" /></SelectTrigger>
              <SelectContent>
                {officers.map((o: any) => (
                  <SelectItem key={o.id} value={String(o.id)}>{o.name} ({o.role})</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>ความถี่</Label>
            <Select value={frequency} onValueChange={setFrequency}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(FREQUENCY_LABELS).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v.th}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {(frequency === "weekly" || frequency === "biweekly") && (
            <div>
              <Label>วันในสัปดาห์</Label>
              <Select value={dayOfWeek !== undefined ? String(dayOfWeek) : ""} onValueChange={(v) => setDayOfWeek(Number(v))}>
                <SelectTrigger><SelectValue placeholder="เลือกวัน" /></SelectTrigger>
                <SelectContent>
                  {DAY_NAMES.map((d, i) => (
                    <SelectItem key={i} value={String(i)}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {(frequency === "monthly" || frequency === "quarterly") && (
            <div>
              <Label>วันที่ในเดือน</Label>
              <Input type="number" min={1} max={31} value={dayOfMonth || ""} onChange={(e) => setDayOfMonth(Number(e.target.value))} placeholder="1-31" />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>วันเริ่มต้น</Label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div>
              <Label>วันสิ้นสุด (ไม่บังคับ)</Label>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>

          <div>
            <Label>หมายเหตุ</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="หมายเหตุเพิ่มเติม..." rows={2} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>ยกเลิก</Button>
          <Button onClick={handleSubmit} disabled={isPending} className="bg-emerald-600 hover:bg-emerald-700">
            {isPending ? <RefreshCw className="h-4 w-4 animate-spin mr-1" /> : <Plus className="h-4 w-4 mr-1" />}
            สร้าง
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function EditRecurringDialog({ open, onClose, rule, onSubmit, isPending }: {
  open: boolean; onClose: () => void;
  rule: RecurringRule; onSubmit: (data: any) => void; isPending: boolean;
}) {
  const [frequency, setFrequency] = useState(rule.frequency);
  const [dayOfWeek, setDayOfWeek] = useState(rule.dayOfWeek ?? undefined);
  const [dayOfMonth, setDayOfMonth] = useState(rule.dayOfMonth ?? undefined);
  const [endDate, setEndDate] = useState(rule.endDate ? new Date(rule.endDate).toISOString().split("T")[0] : "");
  const [notes, setNotes] = useState(rule.notes || "");
  const [isActive, setIsActive] = useState(rule.isActive);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit className="h-5 w-5 text-blue-600" />
            แก้ไขกฎนัดตรวจซ้ำ
          </DialogTitle>
          <DialogDescription>คำขอ {rule.applicationNumber}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label>สถานะ</Label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">{isActive ? "ใช้งาน" : "หยุด"}</span>
              <Switch checked={isActive} onCheckedChange={setIsActive} />
            </div>
          </div>

          <div>
            <Label>ความถี่</Label>
            <Select value={frequency} onValueChange={setFrequency}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(FREQUENCY_LABELS).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v.th}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {(frequency === "weekly" || frequency === "biweekly") && (
            <div>
              <Label>วันในสัปดาห์</Label>
              <Select value={dayOfWeek !== undefined ? String(dayOfWeek) : ""} onValueChange={(v) => setDayOfWeek(Number(v))}>
                <SelectTrigger><SelectValue placeholder="เลือกวัน" /></SelectTrigger>
                <SelectContent>
                  {DAY_NAMES.map((d, i) => (
                    <SelectItem key={i} value={String(i)}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {(frequency === "monthly" || frequency === "quarterly") && (
            <div>
              <Label>วันที่ในเดือน</Label>
              <Input type="number" min={1} max={31} value={dayOfMonth || ""} onChange={(e) => setDayOfMonth(Number(e.target.value))} placeholder="1-31" />
            </div>
          )}

          <div>
            <Label>วันสิ้นสุด</Label>
            <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>

          <div>
            <Label>หมายเหตุ</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>ยกเลิก</Button>
          <Button onClick={() => onSubmit({
            id: rule.id, frequency, isActive,
            dayOfWeek: (frequency === "weekly" || frequency === "biweekly") ? dayOfWeek : undefined,
            dayOfMonth: (frequency === "monthly" || frequency === "quarterly") ? dayOfMonth : undefined,
            endDate: endDate ? new Date(endDate) : undefined,
            notes: notes || undefined,
          })} disabled={isPending} className="bg-blue-600 hover:bg-blue-700">
            {isPending ? <RefreshCw className="h-4 w-4 animate-spin mr-1" /> : null}
            บันทึก
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
