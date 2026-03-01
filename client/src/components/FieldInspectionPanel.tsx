import { useState, useRef, useCallback, useEffect } from "react";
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
  AlertTriangle, Loader2, Plus, FileText, Camera, Navigation, Map as MapIcon, Pen,
  // Wifi/WifiOff/RefreshCw/CloudUpload imported below with offline queue
} from "lucide-react";
import SignaturePad from "@/components/SignaturePad";
import { MapView } from "@/components/Map";
import { InspectionGallery } from "@/components/InspectionGallery";
import { useOfflineQueue } from "@/hooks/useOnlineStatus";
import { addToQueue } from "@/lib/offlineInspectionQueue";
import OfflineSyncBanner from "@/components/OfflineSyncBanner";
import { WifiOff } from "lucide-react";
import InspectionPdfButton from "@/components/InspectionPdfButton";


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
    locationLat: "",
    locationLng: "",
  });
  const [showScheduleMap, setShowScheduleMap] = useState(false);
  const [showResultMap, setShowResultMap] = useState(false);
  const scheduleMapRef = useRef<google.maps.Map | null>(null);
  const scheduleMarkerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(null);
  const resultMapRef = useRef<google.maps.Map | null>(null);
  const resultMarkerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(null);
  const [resultForm, setResultForm] = useState({
    result: "passed" as "passed" | "failed" | "conditional",
    findings: "",
    conditions: "",
    recommendations: "",
    gpsLat: "",
    gpsLng: "",
  });

  // Photo capture state
  const [pendingPhotos, setPendingPhotos] = useState<{ file: File; preview: string; label: string }[]>([]);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Digital signature state
  const [showSignaturePad, setShowSignaturePad] = useState(false);
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);

  const compressImage = useCallback(async (file: File, maxWidth = 1920, quality = 0.8): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          let w = img.width, h = img.height;
          if (w > maxWidth) { h = (h * maxWidth) / w; w = maxWidth; }
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          if (!ctx) { reject(new Error("Canvas not supported")); return; }
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL("image/jpeg", quality);
          resolve(dataUrl.split(",")[1]); // Return base64 without prefix
        };
        img.onerror = reject;
        img.src = e.target?.result as string;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }, []);

  const handlePhotoCapture = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const newPhotos = Array.from(files).map(file => ({
      file,
      preview: URL.createObjectURL(file),
      label: "ภาพประกอบ",
    }));
    setPendingPhotos(prev => [...prev, ...newPhotos]);
    // Auto-capture GPS when taking photo
    if (navigator.geolocation && !resultForm.gpsLat) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setResultForm(p => ({
            ...p,
            gpsLat: pos.coords.latitude.toFixed(6),
            gpsLng: pos.coords.longitude.toFixed(6),
          }));
        },
        () => {}, // Silently fail
        { enableHighAccuracy: true, timeout: 5000 }
      );
    }
    // Reset input so same file can be selected again
    e.target.value = "";
  }, [resultForm.gpsLat]);

  const removePhoto = useCallback((index: number) => {
    setPendingPhotos(prev => {
      const removed = prev[index];
      if (removed) URL.revokeObjectURL(removed.preview);
      return prev.filter((_, i) => i !== index);
    });
  }, []);

  const uploadPhotosForInspection = useCallback(async (inspectionId: number) => {
    if (pendingPhotos.length === 0) return;
    setUploadingPhotos(true);
    try {
      for (const photo of pendingPhotos) {
        const base64 = await compressImage(photo.file);
        await uploadAttachmentMut.mutateAsync({
          inspectionId,
          fileName: photo.file.name || `photo-${Date.now()}.jpg`,
          fileBase64: base64,
          fileType: "image/jpeg",
          fileSize: photo.file.size,
        });
      }
      toast.success(`อัปโหลดรูปภาพ ${pendingPhotos.length} รูปสำเร็จ`);
      pendingPhotos.forEach(p => URL.revokeObjectURL(p.preview));
      setPendingPhotos([]);
    } catch (err: any) {
      toast.error(`อัปโหลดรูปภาพล้มเหลว: ${err.message || "Unknown error"}`);
    } finally {
      setUploadingPhotos(false);
    }
  }, [pendingPhotos, compressImage]);

  // Queries
  const { data: inspections, refetch } = trpc.inspection.byApplication.useQuery({ applicationId });

  // Mutations - using existing inspection.create and inspection.update procedures
  const scheduleMut = trpc.inspection.create.useMutation({
    onSuccess: () => {
      refetch();
      setScheduleDialog(false);
      setScheduleForm({ inspectorName: "", inspectorTitle: "", scheduledDate: "", scheduledTime: "09:00", location: "", notes: "", locationLat: "", locationLng: "" });
      setShowScheduleMap(false);
      scheduleMarkerRef.current = null;
      toast.success("นัดหมายตรวจสอบพื้นที่สำเร็จ");
    },
    onError: (e: any) => toast.error(e.message),
  });

  const uploadAttachmentMut = trpc.inspection.uploadAttachment.useMutation();

  const updateMut = trpc.inspection.update.useMutation({
    onSuccess: async (_data, variables) => {
      // Upload pending photos after successful result recording
      if (pendingPhotos.length > 0 && variables.id) {
        await uploadPhotosForInspection(variables.id);
      }
      refetch();
      setResultDialog(null);
      setResultForm({ result: "passed", findings: "", conditions: "", recommendations: "", gpsLat: "", gpsLng: "" });
      setPendingPhotos([]);
      setShowResultMap(false);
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
      locationLat: scheduleForm.locationLat ? parseFloat(scheduleForm.locationLat) : undefined,
      locationLng: scheduleForm.locationLng ? parseFloat(scheduleForm.locationLng) : undefined,
    });
  };

  // Offline queue hook
  const { isOnline: networkOnline, pendingCount: offlinePendingCount, refreshCount: refreshOfflineCount } = useOfflineQueue();

  const handleRecordResult = async () => {
    if (!resultDialog) return;
    if (!resultForm.findings.trim()) {
      toast.error("กรุณากรอกผลการตรวจสอบ");
      return;
    }

    // If offline, save to IndexedDB queue
    if (!navigator.onLine) {
      try {
        // Compress photos to base64 for offline storage
        const offlinePhotos: { base64: string; fileName: string; fileType: string; fileSize: number }[] = [];
        for (const photo of pendingPhotos) {
          const base64 = await compressImage(photo.file);
          offlinePhotos.push({
            base64,
            fileName: photo.file.name || `photo-${Date.now()}.jpg`,
            fileType: "image/jpeg",
            fileSize: photo.file.size,
          });
        }
        const inspectorName = inspections?.find((i: any) => i.id === resultDialog)?.inspectorName || "";
        await addToQueue({
          inspectionId: resultDialog,
          applicationId,
          result: resultForm.result,
          findings: resultForm.findings,
          conditions: resultForm.conditions || undefined,
          recommendations: resultForm.recommendations || undefined,
          gpsLat: resultForm.gpsLat ? parseFloat(resultForm.gpsLat) : undefined,
          gpsLng: resultForm.gpsLng ? parseFloat(resultForm.gpsLng) : undefined,
          photos: offlinePhotos,
          signatureDataUrl: signatureDataUrl || undefined,
          signedByName: signatureDataUrl ? inspectorName : undefined,
        });
        await refreshOfflineCount();
        setResultDialog(null);
        setResultForm({ result: "passed", findings: "", conditions: "", recommendations: "", gpsLat: "", gpsLng: "" });
        setPendingPhotos([]);
        setSignatureDataUrl(null);
        setShowSignaturePad(false);
        toast.success("บันทึกผลออฟไลน์สำเร็จ", {
          description: "ข้อมูลจะถูกซิงค์อัตโนมัติเมื่อกลับมาออนไลน์",
        });
        return;
      } catch (err: any) {
        toast.error("ไม่สามารถบันทึกออฟไลน์ได้: " + (err?.message || "Unknown error"));
        return;
      }
    }

    // Online flow: Upload signature to S3 if provided
    let signatureUrl: string | undefined;
    if (signatureDataUrl) {
      try {
        // Convert base64 to blob and upload via attachment
        const resp = await uploadAttachmentMut.mutateAsync({
          inspectionId: resultDialog,
          fileName: `signature-${Date.now()}.png`,
          fileBase64: signatureDataUrl,
          fileType: "image/png",
          fileSize: Math.round(signatureDataUrl.length * 0.75),
        });
        signatureUrl = (resp as any)?.url || signatureDataUrl;
      } catch {
        // Fallback: store data URL directly
        signatureUrl = signatureDataUrl;
      }
    }
    updateMut.mutate({
      id: resultDialog,
      status: "completed",
      result: resultForm.result,
      resultNotes: `${resultForm.findings}${resultForm.conditions ? `\nเงื่อนไข: ${resultForm.conditions}` : ""}${resultForm.recommendations ? `\nข้อเสนอแนะ: ${resultForm.recommendations}` : ""}`,
      locationLat: resultForm.gpsLat ? parseFloat(resultForm.gpsLat) : undefined,
      locationLng: resultForm.gpsLng ? parseFloat(resultForm.gpsLng) : undefined,
      signatureUrl,
      signedByName: signatureUrl ? (inspections?.find((i: any) => i.id === resultDialog)?.inspectorName || "") : undefined,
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
        {/* Offline Sync Banner */}
        {isOfficer && (
          <OfflineSyncBanner onSyncComplete={() => refetch()} />
        )}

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

              {/* Digital Signature Display */}
              {(insp as any).signatureUrl && (
                <div className="bg-emerald-50/50 border border-emerald-200 rounded-lg p-3 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                    <Pen className="h-3 w-3" />
                    ลายเซ็นผู้ตรวจสอบ
                  </div>
                  <div className="bg-white rounded border p-2">
                    <img
                      src={(insp as any).signatureUrl}
                      alt="ลายเซ็น"
                      className="max-h-16 mx-auto"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                    <span>ลงนามโดย: {(insp as any).signedByName || insp.inspectorName || "-"}</span>
                    {(insp as any).signedAt && (
                      <span>{new Date((insp as any).signedAt).toLocaleDateString("th-TH", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
                    )}
                  </div>
                </div>
              )}

              {/* Photo Gallery */}
              <InspectionGallery
                inspectionId={insp.id}
                inspectionLabel={`นัดตรวจสอบ #${insp.id}`}
              />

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

              {/* PDF Report Button for completed inspections */}
              {insp.status === "completed" && (
                <InspectionPdfButton
                  inspection={insp}
                  className="w-full text-xs"
                  variant="outline"
                  size="sm"
                />
              )}

              {/* Action buttons */}
              {isOfficer && insp.status === "scheduled" && (
                <div className="flex gap-2 pt-1">
                  <Button
                    size="sm" variant="default"
                    onClick={() => setResultDialog(insp.id)}
                    className="gap-1 text-xs flex-1"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    {!navigator.onLine ? (
                      <><WifiOff className="h-3 w-3" /> บันทึกผล (ออฟไลน์)</>
                    ) : (
                      "บันทึกผล"
                    )}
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
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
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

            {/* GPS Map Pin Picker */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                  พิกัดสถานที่ (GPS)
                </Label>
                <div className="flex gap-1.5">
                  <Button
                    type="button" variant="outline" size="sm"
                    className="h-7 text-xs gap-1"
                    onClick={() => {
                      if (!navigator.geolocation) { toast.error("เบราว์เซอร์ไม่รองรับ GPS"); return; }
                      navigator.geolocation.getCurrentPosition(
                        (pos) => {
                          const lat = pos.coords.latitude.toFixed(6);
                          const lng = pos.coords.longitude.toFixed(6);
                          setScheduleForm(p => ({ ...p, locationLat: lat, locationLng: lng }));
                          toast.success("ได้รับตำแหน่ง GPS แล้ว");
                          // Update map marker if map is open
                          if (scheduleMapRef.current) {
                            const position = { lat: parseFloat(lat), lng: parseFloat(lng) };
                            scheduleMapRef.current.panTo(position);
                            scheduleMapRef.current.setZoom(15);
                            if (scheduleMarkerRef.current) {
                              scheduleMarkerRef.current.position = position;
                            }
                          }
                        },
                        (err) => toast.error(`ไม่สามารถรับตำแหน่ง: ${err.message}`),
                        { enableHighAccuracy: true, timeout: 10000 }
                      );
                    }}
                  >
                    <Navigation className="h-3 w-3" /> ตำแหน่งปัจจุบัน
                  </Button>
                  <Button
                    type="button" variant="outline" size="sm"
                    className="h-7 text-xs gap-1"
                    onClick={() => setShowScheduleMap(p => !p)}
                  >
                    <MapIcon className="h-3 w-3" /> {showScheduleMap ? "ซ่อนแผนที่" : "ปักหมุดบนแผนที่"}
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">ละติจูด</Label>
                  <Input
                    type="number" step="any"
                    value={scheduleForm.locationLat}
                    onChange={e => setScheduleForm(p => ({ ...p, locationLat: e.target.value }))}
                    placeholder="13.7563"
                    className="h-8 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">ลองจิจูด</Label>
                  <Input
                    type="number" step="any"
                    value={scheduleForm.locationLng}
                    onChange={e => setScheduleForm(p => ({ ...p, locationLng: e.target.value }))}
                    placeholder="100.5018"
                    className="h-8 text-sm"
                  />
                </div>
              </div>
              {showScheduleMap && (
                <div className="rounded-lg overflow-hidden border border-border h-[200px] relative">
                  <MapView
                    onMapReady={(map) => {
                      scheduleMapRef.current = map;
                      const defaultCenter = {
                        lat: scheduleForm.locationLat ? parseFloat(scheduleForm.locationLat) : 13.7563,
                        lng: scheduleForm.locationLng ? parseFloat(scheduleForm.locationLng) : 100.5018,
                      };
                      map.setCenter(defaultCenter);
                      map.setZoom(scheduleForm.locationLat ? 15 : 6);

                      // Create draggable marker
                      google.maps.importLibrary("marker").then((lib: any) => {
                        const { AdvancedMarkerElement } = lib;
                        const marker = new AdvancedMarkerElement({
                          position: scheduleForm.locationLat ? defaultCenter : null,
                          map,
                          gmpDraggable: true,
                          title: "ลากเพื่อปรับตำแหน่ง",
                        });
                        scheduleMarkerRef.current = marker;

                        // Update coords on drag end
                        marker.addListener("dragend", () => {
                          const pos = marker.position as google.maps.LatLng;
                          if (pos) {
                            const lat = typeof pos.lat === "function" ? pos.lat() : (pos as any).lat;
                            const lng = typeof pos.lng === "function" ? pos.lng() : (pos as any).lng;
                            setScheduleForm(p => ({ ...p, locationLat: lat.toFixed(6), locationLng: lng.toFixed(6) }));
                          }
                        });

                        // Click on map to place/move marker
                        map.addListener("click", (e: google.maps.MapMouseEvent) => {
                          if (e.latLng) {
                            marker.position = e.latLng;
                            marker.map = map;
                            setScheduleForm(p => ({
                              ...p,
                              locationLat: e.latLng!.lat().toFixed(6),
                              locationLng: e.latLng!.lng().toFixed(6),
                            }));
                          }
                        });
                      });
                    }}
                  />
                  <div className="absolute bottom-2 left-2 bg-background/90 backdrop-blur-sm rounded px-2 py-1 text-[10px] text-muted-foreground">
                    คลิกบนแผนที่เพื่อปักหมุด หรือลากหมุดเพื่อปรับตำแหน่ง
                  </div>
                </div>
              )}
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
            {/* Photo Capture Section */}
            <div className="space-y-2">
              <Label className="flex items-center gap-1">
                <Camera className="h-3.5 w-3.5" /> รูปภาพประกอบการตรวจสอบ
              </Label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                multiple
                className="hidden"
                onChange={handlePhotoCapture}
              />
              <div className="flex flex-wrap gap-2">
                {pendingPhotos.map((photo, idx) => (
                  <div key={idx} className="relative group">
                    <img
                      src={photo.preview}
                      alt={photo.label}
                      className="h-16 w-16 object-cover rounded-lg border"
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(idx)}
                      className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      ×
                    </button>
                    <p className="text-[10px] text-center text-muted-foreground truncate w-16 mt-0.5">{photo.label}</p>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-16 w-16 border-2 border-dashed rounded-lg flex flex-col items-center justify-center gap-0.5 text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                >
                  <Camera className="h-5 w-5" />
                  <span className="text-[10px]">ถ่ายรูป</span>
                </button>
              </div>
              {pendingPhotos.length > 0 && (
                <p className="text-xs text-muted-foreground">
                  {pendingPhotos.length} รูป พร้อมอัปโหลดเมื่อบันทึกผล
                </p>
              )}
            </div>
          </div>

          {/* Digital Signature Section */}
          <div className="space-y-2 border-t pt-4">
            <Label className="flex items-center gap-2">
              <Pen className="h-4 w-4 text-emerald-600" />
              ลายเซ็นเจ้าหน้าที่ผู้ตรวจสอบ
            </Label>
            {signatureDataUrl ? (
              <div className="space-y-2">
                <div className="border rounded-lg p-3 bg-white">
                  <img src={signatureDataUrl} alt="ลายเซ็น" className="max-h-24 mx-auto" />
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-emerald-600 border-emerald-200 bg-emerald-50">
                    <CheckCircle2 className="h-3 w-3 mr-1" /> ลงลายเซ็นแล้ว
                  </Badge>
                  <Button
                    type="button" variant="ghost" size="sm"
                    onClick={() => { setSignatureDataUrl(null); setShowSignaturePad(true); }}
                    className="text-xs"
                  >
                    เปลี่ยนลายเซ็น
                  </Button>
                </div>
              </div>
            ) : showSignaturePad ? (
              <SignaturePad
                onSave={(dataUrl) => {
                  setSignatureDataUrl(dataUrl);
                  setShowSignaturePad(false);
                  toast.success("บันทึกลายเซ็นเรียบร้อย");
                }}
                onCancel={() => setShowSignaturePad(false)}
                width={460}
                height={200}
              />
            ) : (
              <Button
                type="button" variant="outline" size="sm"
                onClick={() => setShowSignaturePad(true)}
                className="gap-1.5 border-emerald-200 text-emerald-700 hover:bg-emerald-50"
              >
                <Pen className="h-3.5 w-3.5" />
                เพิ่มลายเซ็น
              </Button>
            )}
            <p className="text-xs text-muted-foreground">
              ลายเซ็นจะถูกบันทึกพร้อมผลการตรวจสอบเพื่อรับรองความถูกต้อง
            </p>
          </div>

          {/* Offline notice in dialog */}
          {!networkOnline && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 flex items-center gap-2 text-xs">
              <WifiOff className="h-4 w-4 text-amber-600 shrink-0" />
              <span className="text-amber-700">ออฟไลน์ - ผลจะถูกบันทึกไว้ในเครื่องและซิงค์อัตโนมัติเมื่อกลับมาออนไลน์</span>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => { setResultDialog(null); setSignatureDataUrl(null); setShowSignaturePad(false); }}>ยกเลิก</Button>
            <Button onClick={handleRecordResult} disabled={updateMut.isPending || uploadingPhotos} className="gap-1">
              {updateMut.isPending || uploadingPhotos ? (
                "กำลังบันทึก..."
              ) : !networkOnline ? (
                <><WifiOff className="h-3.5 w-3.5" /> บันทึกออฟไลน์</>
              ) : (
                "บันทึกผล"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
