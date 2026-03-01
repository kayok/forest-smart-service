import { useState, useRef, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  TreePine, Calendar, User, MapPin, CheckCircle2, XCircle, Clock,
  AlertTriangle, Loader2, Plus, FileText, Camera, Navigation, Map as MapIcon,
} from "lucide-react";
import { MapView } from "@/components/Map";


const INSPECTION_STATUS: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  scheduled: { label: "นัดหมายแล้ว", color: "bg-blue-100 text-blue-700", icon: <Calendar className="h-3.5 w-3.5" /> },
  in_progress: { label: "กำลังตรวจสอบ", color: "bg-amber-100 text-amber-700", icon: <Loader2 className="h-3.5 w-3.5 animate-spin" /> },
  completed: { label: "ตรวจสอบเสร็จ", color: "bg-emerald-100 text-emerald-700", icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
  cancelled: { label: "ยกเลิก", color: "bg-red-100 text-red-700", icon: <XCircle className="h-3.5 w-3.5" /> },
  pending: { label: "รอดำเนินการ", color: "bg-gray-100 text-gray-700", icon: <Clock className="h-3.5 w-3.5" /> },
};

const RESULT_STATUS: Record<string, { label: string; color: string }> = {
  passed: { label: "ผ่าน", color: "bg-emerald-100 text-emerald-700" },
  failed: { label: "ไม่ผ่าน", color: "bg-red-100 text-red-700" },
  conditional: { label: "ผ่านแบบมีเงื่อนไข", color: "bg-amber-100 text-amber-700" },
};

interface Props {
  applicationId: number;
  isOfficer?: boolean;
  isAdmin?: boolean;
}

export default function FieldInspectionPanel({ applicationId, isOfficer, isAdmin }: Props) {
  const { language } = useI18n();
  const [scheduleDialog, setScheduleDialog] = useState(false);
  const [resultDialog, setResultDialog] = useState<number | null>(null);
  const [scheduleForm, setScheduleForm] = useState({
    inspectorName: "",
    inspectorTitle: "",
    scheduledDate: "",
    scheduledTime: "09:00",
    location: "",
    notes: "",
  });
  const [resultForm, setResultForm] = useState({
    result: "passed" as "passed" | "failed" | "conditional",
    findings: "",
    conditions: "",
    recommendations: "",
    gpsLat: "",
    gpsLng: "",
  });

  // Queries
  const { data: inspections, refetch } = trpc.inspection.byApplication.useQuery({ applicationId });

  // Mutations - using existing inspection.create and inspection.update procedures
  const scheduleMut = trpc.inspection.create.useMutation({
    onSuccess: () => {
      refetch();
      setScheduleDialog(false);
      setScheduleForm({ inspectorName: "", inspectorTitle: "", scheduledDate: "", scheduledTime: "09:00", location: "", notes: "" });
      toast.success("นัดหมายตรวจสอบพื้นที่สำเร็จ");
    },
    onError: (e: any) => toast.error(e.message),
  });

  const updateMut = trpc.inspection.update.useMutation({
    onSuccess: () => {
      refetch();
      setResultDialog(null);
      setResultForm({ result: "passed", findings: "", conditions: "", recommendations: "", gpsLat: "", gpsLng: "" });
      toast.success("บันทึกสำเร็จ");
    },
    onError: (e: any) => toast.error(e.message),
  });

  const handleSchedule = () => {
    if (!scheduleForm.inspectorName || !scheduleForm.scheduledDate) {
      toast.error("กรุณากรอกชื่อผู้ตรวจสอบและวันที่");
      return;
    }
    const scheduledDate = new Date(`${scheduleForm.scheduledDate}T${scheduleForm.scheduledTime}:00`);
    scheduleMut.mutate({
      applicationId,
      applicationNumber: `APP-${applicationId}`,
      applicantId: 0,
      applicantName: scheduleForm.inspectorName,
      scheduledDate,
      location: scheduleForm.location || undefined,
      notes: scheduleForm.notes || undefined,
    });
  };

  const handleRecordResult = () => {
    if (!resultDialog) return;
    if (!resultForm.findings.trim()) {
      toast.error("กรุณากรอกผลการตรวจสอบ");
      return;
    }
    updateMut.mutate({
      id: resultDialog,
      status: "completed",
      result: resultForm.result,
      resultNotes: `${resultForm.findings}${resultForm.conditions ? `\nเงื่อนไข: ${resultForm.conditions}` : ""}${resultForm.recommendations ? `\nข้อเสนอแนะ: ${resultForm.recommendations}` : ""}`,
      locationLat: resultForm.gpsLat ? parseFloat(resultForm.gpsLat) : undefined,
      locationLng: resultForm.gpsLng ? parseFloat(resultForm.gpsLng) : undefined,
    });
  };

  const latestInspection = inspections?.[0];
  const hasActiveInspection = latestInspection && (latestInspection.status === "scheduled" || latestInspection.status === "in_progress");

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <TreePine className="h-5 w-5 text-emerald-600" />
            ตรวจสอบพื้นที่
          </CardTitle>
          {isOfficer && !hasActiveInspection && (
            <Button size="sm" onClick={() => setScheduleDialog(true)} className="gap-1 text-xs">
              <Plus className="h-3.5 w-3.5" /> นัดหมายตรวจสอบ
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {(!inspections || inspections.length === 0) && (
          <div className="text-center py-4 text-sm text-muted-foreground">
            <TreePine className="h-8 w-8 mx-auto mb-2 opacity-30" />
            ยังไม่มีการนัดหมายตรวจสอบพื้นที่
          </div>
        )}

        {inspections?.map((insp: any) => {
          const status = INSPECTION_STATUS[insp.status] || INSPECTION_STATUS.pending;
          const result = insp.result ? RESULT_STATUS[insp.result] : null;

          return (
            <div key={insp.id} className="border rounded-lg p-3 space-y-2">
              <div className="flex items-center justify-between">
                <Badge className={`${status.color} gap-1`}>
                  {status.icon} {status.label}
                </Badge>
                {result && (
                  <Badge className={`${result.color}`}>
                    {result.label}
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <User className="h-3.5 w-3.5" />
                  <span>{insp.inspectorName}</span>
                </div>
                {insp.inspectorTitle && (
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <FileText className="h-3.5 w-3.5" />
                    <span>{insp.inspectorTitle}</span>
                  </div>
                )}
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{new Date(insp.scheduledDate).toLocaleDateString("th-TH", { year: "numeric", month: "short", day: "numeric" })}</span>
                </div>
                {insp.location && (
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" />
                    <span className="truncate">{insp.location}</span>
                  </div>
                )}
              </div>

              {insp.findings && (
                <div className="bg-muted/50 rounded p-2 text-sm">
                  <p className="font-medium text-xs mb-1">ผลการตรวจสอบ:</p>
                  <p className="text-muted-foreground text-xs">{insp.findings}</p>
                </div>
              )}

              {insp.conditions && (
                <div className="bg-amber-50 rounded p-2 text-sm">
                  <p className="font-medium text-xs mb-1 text-amber-700">เงื่อนไข:</p>
                  <p className="text-amber-600 text-xs">{insp.conditions}</p>
                </div>
              )}

              {insp.gpsLat && insp.gpsLng && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Navigation className="h-3 w-3" />
                  GPS: {insp.gpsLat}, {insp.gpsLng}
                </div>
              )}

              {/* Mini Map for inspections with GPS coordinates */}
              {insp.locationLat && insp.locationLng && (
                <div className="rounded-lg overflow-hidden border border-emerald-200">
                  <MapView
                    className="h-36 w-full"
                    initialCenter={{ lat: insp.locationLat, lng: insp.locationLng }}
                    initialZoom={14}
                    onMapReady={(map) => {
                      new google.maps.marker.AdvancedMarkerElement({
                        map,
                        position: { lat: insp.locationLat, lng: insp.locationLng },
                        title: insp.location || `${language === "th" ? "จุดตรวจสอบ" : "Inspection Point"}`,
                      });
                    }}
                  />
                </div>
              )}

              {/* Action buttons */}
              {isOfficer && insp.status === "scheduled" && (
                <div className="flex gap-2 pt-1">
                  <Button
                    size="sm" variant="default"
                    onClick={() => setResultDialog(insp.id)}
                    className="gap-1 text-xs flex-1"
                  >
                    <FileText className="h-3.5 w-3.5" /> บันทึกผล
                  </Button>
                  <Button
                    size="sm" variant="outline"
                    onClick={() => {
                      if (confirm("ยืนยันยกเลิกการนัดหมาย?")) {
                        updateMut.mutate({ id: insp.id, status: "cancelled", notes: "ยกเลิกโดยเจ้าหน้าที่" });
                      }
                    }}
                    className="gap-1 text-xs"
                  >
                    <XCircle className="h-3.5 w-3.5" /> ยกเลิก
                  </Button>
                </div>
              )}
            </div>
          );
        })}
        {/* Overview Map showing all inspection locations */}
        {inspections && inspections.some((i: any) => i.locationLat && i.locationLng) && (
          <div className="mt-3 space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
              <MapIcon className="h-4 w-4" />
              {language === "th" ? "แผนที่จุดตรวจสอบทั้งหมด" : "All Inspection Locations"}
            </div>
            <div className="rounded-lg overflow-hidden border border-emerald-200">
              <MapView
                className="h-48 w-full"
                initialCenter={{
                  lat: inspections.find((i: any) => i.locationLat)?.locationLat || 13.7563,
                  lng: inspections.find((i: any) => i.locationLng)?.locationLng || 100.5018,
                }}
                initialZoom={10}
                onMapReady={(map) => {
                  const bounds = new google.maps.LatLngBounds();
                  let hasMarkers = false;
                  inspections.forEach((insp: any) => {
                    if (insp.locationLat && insp.locationLng) {
                      const pos = { lat: insp.locationLat, lng: insp.locationLng };
                      const statusColors: Record<string, string> = {
                        scheduled: "#3b82f6", confirmed: "#22c55e", in_progress: "#f59e0b",
                        completed: "#10b981", cancelled: "#ef4444",
                      };
                      const pinColor = statusColors[insp.status] || "#6b7280";
                      const pin = new google.maps.marker.PinElement({
                        background: pinColor,
                        borderColor: pinColor,
                        glyphColor: "white",
                      });
                      new google.maps.marker.AdvancedMarkerElement({
                        map,
                        position: pos,
                        title: `${insp.applicationNumber} - ${insp.inspectorName || ""}`,
                        content: pin.element,
                      });
                      bounds.extend(pos);
                      hasMarkers = true;
                    }
                  });
                  if (hasMarkers) {
                    map.fitBounds(bounds, 40);
                  }
                }}
              />
            </div>
          </div>
        )}
      </CardContent>

      {/* Schedule Dialog */}
      <Dialog open={scheduleDialog} onOpenChange={setScheduleDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-emerald-600" />
              นัดหมายตรวจสอบพื้นที่
            </DialogTitle>
            <DialogDescription>กรอกข้อมูลการนัดหมายตรวจสอบพื้นที่</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>ชื่อผู้ตรวจสอบ <span className="text-red-500">*</span></Label>
              <Input
                value={scheduleForm.inspectorName}
                onChange={e => setScheduleForm(p => ({ ...p, inspectorName: e.target.value }))}
                placeholder="ชื่อ-นามสกุล ผู้ตรวจสอบ"
              />
            </div>
            <div className="space-y-1.5">
              <Label>ตำแหน่ง</Label>
              <Input
                value={scheduleForm.inspectorTitle}
                onChange={e => setScheduleForm(p => ({ ...p, inspectorTitle: e.target.value }))}
                placeholder="เช่น นักวิชาการป่าไม้ชำนาญการ"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>วันที่ <span className="text-red-500">*</span></Label>
                <Input
                  type="date"
                  value={scheduleForm.scheduledDate}
                  onChange={e => setScheduleForm(p => ({ ...p, scheduledDate: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>เวลา</Label>
                <Input
                  type="time"
                  value={scheduleForm.scheduledTime}
                  onChange={e => setScheduleForm(p => ({ ...p, scheduledTime: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>สถานที่ตรวจสอบ</Label>
              <Input
                value={scheduleForm.location}
                onChange={e => setScheduleForm(p => ({ ...p, location: e.target.value }))}
                placeholder="ระบุสถานที่ตรวจสอบ"
              />
            </div>
            <div className="space-y-1.5">
              <Label>หมายเหตุ</Label>
              <Textarea
                value={scheduleForm.notes}
                onChange={e => setScheduleForm(p => ({ ...p, notes: e.target.value }))}
                placeholder="หมายเหตุเพิ่มเติม..."
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setScheduleDialog(false)}>ยกเลิก</Button>
            <Button onClick={handleSchedule} disabled={scheduleMut.isPending}>
              {scheduleMut.isPending ? "กำลังบันทึก..." : "นัดหมาย"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Record Result Dialog */}
      <Dialog open={!!resultDialog} onOpenChange={() => setResultDialog(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-emerald-600" />
              บันทึกผลตรวจสอบพื้นที่
            </DialogTitle>
            <DialogDescription>กรอกผลการตรวจสอบพื้นที่</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>ผลการตรวจสอบ <span className="text-red-500">*</span></Label>
              <Select value={resultForm.result} onValueChange={v => setResultForm(p => ({ ...p, result: v as any }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="passed">
                    <span className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" /> ผ่าน
                    </span>
                  </SelectItem>
                  <SelectItem value="failed">
                    <span className="flex items-center gap-2">
                      <XCircle className="h-4 w-4 text-red-600" /> ไม่ผ่าน
                    </span>
                  </SelectItem>
                  <SelectItem value="conditional">
                    <span className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-amber-600" /> ผ่านแบบมีเงื่อนไข
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>รายละเอียดผลการตรวจสอบ <span className="text-red-500">*</span></Label>
              <Textarea
                value={resultForm.findings}
                onChange={e => setResultForm(p => ({ ...p, findings: e.target.value }))}
                placeholder="อธิบายผลการตรวจสอบพื้นที่..."
                rows={4}
              />
            </div>
            {resultForm.result === "conditional" && (
              <div className="space-y-1.5">
                <Label>เงื่อนไข</Label>
                <Textarea
                  value={resultForm.conditions}
                  onChange={e => setResultForm(p => ({ ...p, conditions: e.target.value }))}
                  placeholder="ระบุเงื่อนไขที่ต้องปฏิบัติ..."
                  rows={3}
                />
              </div>
            )}
            <div className="space-y-1.5">
              <Label>ข้อเสนอแนะ</Label>
              <Textarea
                value={resultForm.recommendations}
                onChange={e => setResultForm(p => ({ ...p, recommendations: e.target.value }))}
                placeholder="ข้อเสนอแนะเพิ่มเติม..."
                rows={2}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1"><Navigation className="h-3.5 w-3.5" /> ละติจูด (GPS)</Label>
                <Input
                  type="number" step="any"
                  value={resultForm.gpsLat}
                  onChange={e => setResultForm(p => ({ ...p, gpsLat: e.target.value }))}
                  placeholder="13.7563"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1"><Navigation className="h-3.5 w-3.5" /> ลองจิจูด (GPS)</Label>
                <Input
                  type="number" step="any"
                  value={resultForm.gpsLng}
                  onChange={e => setResultForm(p => ({ ...p, gpsLng: e.target.value }))}
                  placeholder="100.5018"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResultDialog(null)}>ยกเลิก</Button>
            <Button onClick={handleRecordResult} disabled={updateMut.isPending}>
              {updateMut.isPending ? "กำลังบันทึก..." : "บันทึกผล"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
