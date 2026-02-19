import { useState, useMemo, useRef, useCallback, useEffect } from "react";
import { SortDateFilter, type SortOrder } from "@/components/SortDateFilter";
import { SavedFilters, type FilterPreset } from "@/components/SavedFilters";
import { ExportFilteredData } from "@/components/ExportFilteredData";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { MapView } from "@/components/Map";
import {
  MapPin, Calendar, Search, Plus, Clock, CheckCircle2, XCircle,
  AlertTriangle, Eye, ChevronLeft, ChevronRight, User, FileText, Filter,
  Map as MapIcon, List, BarChart3, CalendarDays, Bell, Loader2,
  Upload, Image as ImageIcon, File, Trash2, Paperclip, Download, X,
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

const MARKER_COLORS: Record<string, string> = {
  scheduled: "#3b82f6",
  confirmed: "#6366f1",
  in_progress: "#eab308",
  completed: "#22c55e",
  cancelled: "#ef4444",
  rescheduled: "#f97316",
};

export default function SiteInspections() {
  const { t, language } = useI18n();
  const isTh = language === "th";

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});
  const [page, setPage] = useState(1);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [selectedInspection, setSelectedInspection] = useState<any>(null);
  const [showUpdateDialog, setShowUpdateDialog] = useState(false);
  const [activeTab, setActiveTab] = useState("list");
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  // Create form state
  const [createForm, setCreateForm] = useState({
    applicationNumber: "", applicationId: 0, applicantId: 0, applicantName: "",
    scheduledDate: "", scheduledEndDate: "", location: "",
    locationProvince: "", locationDistrict: "", notes: "",
    locationLat: 0, locationLng: 0,
  });

  // Update form state
  const [updateForm, setUpdateForm] = useState({
    status: "", result: "", resultNotes: "", notes: "",
  });
  const [pendingFiles, setPendingFiles] = useState<{ file: File; preview?: string }[]>([]);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [annotatingImage, setAnnotatingImage] = useState<{ file: File; preview: string; index: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Map refs
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);
  const createMapRef = useRef<google.maps.Map | null>(null);
  const createMarkerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(null);

  const { data, isLoading, refetch } = trpc.inspection.list.useQuery({
    status: statusFilter !== "all" ? statusFilter : undefined,
    search: search || undefined,
    startDate: dateRange.from || undefined,
    endDate: dateRange.to ? new Date(new Date(dateRange.to).setHours(23, 59, 59, 999)) : undefined,
    page, pageSize: 20,
  });

  // Fetch applications that may need inspection (under_review, officer_approved, etc.)
  const { data: appList } = trpc.application.list.useQuery({
    status: undefined, // get all statuses
  });
  const availableApps = useMemo(() => {
    if (!appList) return [];
    const apps = Array.isArray(appList) ? appList : (appList as any)?.applications || [];
    return apps.filter((a: any) => ["submitted", "under_review", "officer_approved", "governor_review", "committee_review"].includes(a.status));
  }, [appList]);
  const [appSearchTerm, setAppSearchTerm] = useState("");
  const filteredApps = useMemo(() => {
    if (!appSearchTerm) return availableApps.slice(0, 10);
    const term = appSearchTerm.toLowerCase();
    return availableApps.filter((a: any) =>
      (a.applicationNumber || "").toLowerCase().includes(term) ||
      (a.applicantName || "").toLowerCase().includes(term)
    ).slice(0, 10);
  }, [availableApps, appSearchTerm]);

  const upcomingQuery = trpc.inspection.upcoming.useQuery({ days: 7 });

  const reminderMutation = trpc.inspection.sendReminders.useMutation({
    onSuccess: (data) => {
      toast.success(isTh ? `ส่งแจ้งเตือนสำเร็จ ${data.sent} รายการ` : `Sent ${data.sent} reminders successfully`);
    },
    onError: (err) => toast.error(isTh ? "เกิดข้อผิดพลาด" : "Error", { description: err.message }),
  });

  const createMutation = trpc.inspection.create.useMutation({
    onSuccess: () => {
      toast.success(isTh ? "สร้างนัดหมายสำเร็จ" : "Inspection scheduled successfully");
      setShowCreateDialog(false);
      setCreateForm({ applicationNumber: "", applicationId: 0, applicantId: 0, applicantName: "", scheduledDate: "", scheduledEndDate: "", location: "", locationProvince: "", locationDistrict: "", notes: "", locationLat: 0, locationLng: 0 });
      refetch();
    },
    onError: (err) => toast.error(isTh ? "เกิดข้อผิดพลาด" : "Error", { description: err.message }),
  });

  const updateMutation = trpc.inspection.update.useMutation({
    onSuccess: () => {
      toast.success(isTh ? "อัปเดตสำเร็จ" : "Updated successfully");
      setShowUpdateDialog(false);
      setPendingFiles([]);
      refetch();
    },
    onError: (err) => toast.error(isTh ? "เกิดข้อผิดพลาด" : "Error", { description: err.message }),
  });

  const uploadAttachmentMutation = trpc.inspection.uploadAttachment.useMutation({
    onError: (err) => toast.error(isTh ? "อัปโหลดไฟล์ล้มเหลว" : "File upload failed", { description: err.message }),
  });

  const deleteAttachmentMutation = trpc.inspection.deleteAttachment.useMutation({
    onSuccess: () => {
      toast.success(isTh ? "ลบไฟล์สำเร็จ" : "File deleted");
    },
    onError: (err) => toast.error(isTh ? "ลบไฟล์ล้มเหลว" : "Delete failed", { description: err.message }),
  });

  const rawInspections = data?.inspections || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / 20);
  const upcoming = upcomingQuery.data || [];

  // Client-side sort
  const inspections = useMemo(() => {
    const sorted = [...rawInspections];
    sorted.sort((a: any, b: any) => {
      const da = new Date(a.scheduledDate || a.createdAt).getTime();
      const db = new Date(b.scheduledDate || b.createdAt).getTime();
      return sortOrder === "newest" ? db - da : da - db;
    });
    return sorted;
  }, [rawInspections, sortOrder]);

  const handleCreate = () => {
    if (!createForm.applicationNumber || !createForm.scheduledDate) {
      toast.error(isTh ? "กรุณากรอกข้อมูลให้ครบ" : "Please fill required fields");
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
      locationLat: createForm.locationLat || undefined,
      locationLng: createForm.locationLng || undefined,
      notes: createForm.notes || undefined,
    });
  };

  const processFiles = (fileList: FileList | File[]) => {
    const maxSize = 10 * 1024 * 1024; // 10MB
    const newFiles: { file: File; preview?: string }[] = [];
    for (const file of Array.from(fileList)) {
      if (file.size > maxSize) {
        toast.error(isTh ? `ไฟล์ ${file.name} ใหญ่เกิน 10MB` : `File ${file.name} exceeds 10MB`);
        continue;
      }
      const preview = file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined;
      newFiles.push({ file, preview });
    }
    setPendingFiles(prev => [...prev, ...newFiles]);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    processFiles(e.target.files);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); };
  const handleDragLeave = (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation(); setIsDragging(false);
    if (e.dataTransfer.files?.length) processFiles(e.dataTransfer.files);
  };

  // Image Annotation
  const [annotationTool, setAnnotationTool] = useState<"pen" | "text" | "arrow">("pen");
  const [annotationColor, setAnnotationColor] = useState("#ef4444");
  const [isDrawing, setIsDrawing] = useState(false);
  const [annotationText, setAnnotationText] = useState("");

  const startAnnotation = (index: number) => {
    const pf = pendingFiles[index];
    if (pf?.preview) setAnnotatingImage({ file: pf.file, preview: pf.preview, index });
  };

  const saveAnnotation = () => {
    if (!canvasRef.current || !annotatingImage) return;
    canvasRef.current.toBlob((blob) => {
      if (!blob) return;
      const newFile = new window.File([blob], annotatingImage.file.name, { type: "image/png" });
      const newPreview = URL.createObjectURL(blob);
      setPendingFiles(prev => {
        const updated = [...prev];
        if (updated[annotatingImage.index]?.preview) URL.revokeObjectURL(updated[annotatingImage.index].preview!);
        updated[annotatingImage.index] = { file: newFile, preview: newPreview };
        return updated;
      });
      setAnnotatingImage(null);
      toast.success(isTh ? "บันทึกการวาดแล้ว" : "Annotation saved");
    }, "image/png");
  };

  useEffect(() => {
    if (!annotatingImage || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const img = new window.Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
    };
    img.src = annotatingImage.preview;
  }, [annotatingImage]);

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    if (annotationTool === "text") {
      const text = prompt(isTh ? "พิมพ์ข้อความ:" : "Enter text:");
      if (text) {
        ctx.font = `bold ${Math.max(20, canvasRef.current.width / 30)}px sans-serif`;
        ctx.fillStyle = annotationColor;
        ctx.strokeStyle = "white";
        ctx.lineWidth = 3;
        ctx.strokeText(text, x, y);
        ctx.fillText(text, x, y);
      }
      return;
    }
    if (annotationTool === "arrow") {
      setIsDrawing(true);
      (canvasRef.current as any)._arrowStart = { x, y };
      return;
    }
    // pen
    setIsDrawing(true);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = annotationColor;
    ctx.lineWidth = Math.max(3, canvasRef.current.width / 200);
    ctx.lineCap = "round";
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !canvasRef.current || annotationTool !== "pen") return;
    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    ctx.lineTo((e.clientX - rect.left) * scaleX, (e.clientY - rect.top) * scaleY);
    ctx.stroke();
  };

  const handleCanvasMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !canvasRef.current) return;
    setIsDrawing(false);
    if (annotationTool === "arrow") {
      const ctx = canvasRef.current.getContext("2d");
      if (!ctx) return;
      const rect = canvasRef.current.getBoundingClientRect();
      const scaleX = canvasRef.current.width / rect.width;
      const scaleY = canvasRef.current.height / rect.height;
      const start = (canvasRef.current as any)._arrowStart;
      const endX = (e.clientX - rect.left) * scaleX;
      const endY = (e.clientY - rect.top) * scaleY;
      if (start) {
        ctx.strokeStyle = annotationColor;
        ctx.lineWidth = Math.max(3, canvasRef.current.width / 200);
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(endX, endY);
        ctx.stroke();
        // Arrowhead
        const angle = Math.atan2(endY - start.y, endX - start.x);
        const headLen = Math.max(15, canvasRef.current.width / 40);
        ctx.beginPath();
        ctx.moveTo(endX, endY);
        ctx.lineTo(endX - headLen * Math.cos(angle - Math.PI / 6), endY - headLen * Math.sin(angle - Math.PI / 6));
        ctx.moveTo(endX, endY);
        ctx.lineTo(endX - headLen * Math.cos(angle + Math.PI / 6), endY - headLen * Math.sin(angle + Math.PI / 6));
        ctx.stroke();
      }
    }
  };

  const removePendingFile = (index: number) => {
    setPendingFiles(prev => {
      const removed = prev[index];
      if (removed?.preview) URL.revokeObjectURL(removed.preview);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleUpdate = async () => {
    if (!selectedInspection) return;
    // First upload any pending files
    if (pendingFiles.length > 0) {
      setUploadingFiles(true);
      try {
        for (const pf of pendingFiles) {
          const reader = new FileReader();
          const base64 = await new Promise<string>((resolve, reject) => {
            reader.onload = () => {
              const result = reader.result as string;
              resolve(result.split(",")[1]); // Remove data:...;base64, prefix
            };
            reader.onerror = reject;
            reader.readAsDataURL(pf.file);
          });
          await uploadAttachmentMutation.mutateAsync({
            inspectionId: selectedInspection.id,
            fileName: pf.file.name,
            fileBase64: base64,
            fileType: pf.file.type || "application/octet-stream",
            fileSize: pf.file.size,
          });
        }
        setPendingFiles([]);
      } catch {
        setUploadingFiles(false);
        return; // Stop if upload fails
      }
      setUploadingFiles(false);
    }
    // Then update the inspection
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
    return date.toLocaleDateString(isTh ? "th-TH" : "en-US", {
      year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
    });
  };

  // Map: add markers for inspections with coordinates
  const handleMainMapReady = useCallback((map: google.maps.Map) => {
    mapRef.current = map;
    updateMapMarkers();
  }, []);

  const updateMapMarkers = useCallback(() => {
    if (!mapRef.current) return;
    // Clear existing markers
    markersRef.current.forEach(m => (m.map = null));
    markersRef.current = [];

    const inspWithCoords = inspections.filter((i: any) => i.locationLat && i.locationLng);
    if (inspWithCoords.length === 0) return;

    const bounds = new google.maps.LatLngBounds();
    inspWithCoords.forEach((insp: any) => {
      const position = { lat: Number(insp.locationLat), lng: Number(insp.locationLng) };
      bounds.extend(position);

      // Create custom marker pin
      const pinEl = document.createElement("div");
      pinEl.style.cssText = `width:32px;height:32px;border-radius:50%;background:${MARKER_COLORS[insp.status] || "#6b7280"};border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);cursor:pointer;display:flex;align-items:center;justify-content:center;`;
      pinEl.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>`;

      const marker = new google.maps.marker.AdvancedMarkerElement({
        map: mapRef.current!,
        position,
        title: insp.applicationNumber,
        content: pinEl,
      });

      marker.addListener("click", () => {
        setSelectedInspection(insp);
        setShowDetailDialog(true);
      });

      markersRef.current.push(marker);
    });

    if (inspWithCoords.length > 1) {
      mapRef.current.fitBounds(bounds, 50);
    } else {
      mapRef.current.setCenter(bounds.getCenter());
      mapRef.current.setZoom(14);
    }
  }, [inspections]);

  // Update markers when data changes
  useMemo(() => {
    if (mapRef.current && inspections.length > 0) {
      updateMapMarkers();
    }
  }, [inspections, updateMapMarkers]);

  // Create dialog map: click to set location
  const handleCreateMapReady = useCallback((map: google.maps.Map) => {
    createMapRef.current = map;
    map.addListener("click", (e: google.maps.MapMouseEvent) => {
      if (!e.latLng) return;
      const lat = e.latLng.lat();
      const lng = e.latLng.lng();
      setCreateForm(p => ({ ...p, locationLat: lat, locationLng: lng }));

      // Update or create marker
      if (createMarkerRef.current) {
        createMarkerRef.current.position = { lat, lng };
      } else {
        createMarkerRef.current = new google.maps.marker.AdvancedMarkerElement({
          map,
          position: { lat, lng },
        });
      }

      // Reverse geocode to get address
      const geocoder = new google.maps.Geocoder();
      geocoder.geocode({ location: { lat, lng } }, (results, status) => {
        if (status === "OK" && results?.[0]) {
          const addr = results[0];
          setCreateForm(p => ({ ...p, location: addr.formatted_address }));
          // Try to extract province/district
          const components = addr.address_components;
          const province = components.find(c => c.types.includes("administrative_area_level_1"))?.long_name || "";
          const district = components.find(c => c.types.includes("administrative_area_level_2"))?.long_name || "";
          setCreateForm(p => ({ ...p, locationProvince: province, locationDistrict: district }));
        }
      });
    });
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {isTh ? "นัดหมายตรวจพื้นที่" : "Site Inspections"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isTh ? "จัดการนัดหมายและบันทึกผลการตรวจพื้นที่" : "Manage inspection schedules and record results"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-2" onClick={() => reminderMutation.mutate()} disabled={reminderMutation.isPending}>
            {reminderMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bell className="h-4 w-4" />}
            {isTh ? "ส่งแจ้งเตือน" : "Reminders"}
          </Button>
        <Dialog open={showCreateDialog} onOpenChange={(open) => {
          setShowCreateDialog(open);
          if (!open) {
            createMarkerRef.current = null;
            createMapRef.current = null;
          }
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              {isTh ? "สร้างนัดหมาย" : "Schedule Inspection"}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{isTh ? "สร้างนัดหมายตรวจพื้นที่" : "Schedule Site Inspection"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {/* Application Selector */}
              <div>
                <Label className="flex items-center gap-2 mb-2">
                  <FileText className="h-4 w-4 text-green-600" />
                  {isTh ? "เลือกคำขอที่ต้องตรวจพื้นที่" : "Select Application for Inspection"}
                </Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    className="pl-9"
                    placeholder={isTh ? "ค้นหาเลขคำขอหรือชื่อผู้ยื่น..." : "Search application number or applicant name..."}
                    value={appSearchTerm}
                    onChange={e => setAppSearchTerm(e.target.value)}
                  />
                </div>
                {filteredApps.length > 0 && (
                  <div className="mt-2 border rounded-lg max-h-[180px] overflow-y-auto divide-y">
                    {filteredApps.map((app: any) => (
                      <button
                        key={app.id}
                        type="button"
                        className={`w-full text-left px-3 py-2 hover:bg-accent/50 transition-colors text-sm ${
                          createForm.applicationId === app.id ? "bg-green-50 dark:bg-green-950/30 border-l-2 border-green-500" : ""
                        }`}
                        onClick={() => {
                          setCreateForm(p => ({
                            ...p,
                            applicationId: app.id,
                            applicationNumber: app.applicationNumber || "",
                            applicantId: app.userId || app.applicantId || 0,
                            applicantName: app.applicantName || "",
                            locationProvince: app.province || p.locationProvince,
                            locationDistrict: app.district || p.locationDistrict,
                          }));
                          setAppSearchTerm("");
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-foreground">{app.applicationNumber}</span>
                          <Badge variant="outline" className="text-[10px]">{app.status}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {app.applicantName}{app.province ? ` • ${app.province}` : ""}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
                {availableApps.length === 0 && (
                  <p className="text-xs text-muted-foreground mt-1">{isTh ? "ไม่พบคำขอที่รอตรวจพื้นที่" : "No applications pending inspection"}</p>
                )}
              </div>

              {/* Selected application info */}
              {createForm.applicationId > 0 && (
                <div className="p-3 rounded-lg bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-green-800 dark:text-green-200">{createForm.applicationNumber}</p>
                      <p className="text-xs text-green-600 dark:text-green-400">{createForm.applicantName}</p>
                    </div>
                    <Button variant="ghost" size="sm" className="text-xs h-7" onClick={() => setCreateForm(p => ({ ...p, applicationId: 0, applicationNumber: "", applicantId: 0, applicantName: "" }))}>
                      {isTh ? "เปลี่ยน" : "Change"}
                    </Button>
                  </div>
                </div>
              )}

              {/* Manual entry fallback */}
              {createForm.applicationId === 0 && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>{isTh ? "เลขคำขอ *" : "Application No. *"}</Label>
                    <Input value={createForm.applicationNumber} onChange={e => setCreateForm(p => ({ ...p, applicationNumber: e.target.value }))} placeholder="APP-XXXXXXXX" />
                  </div>
                  <div>
                    <Label>{isTh ? "ชื่อผู้ยื่นคำขอ" : "Applicant Name"}</Label>
                    <Input value={createForm.applicantName} onChange={e => setCreateForm(p => ({ ...p, applicantName: e.target.value }))} />
                  </div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{isTh ? "วันเวลานัด *" : "Scheduled Date *"}</Label>
                  <Input type="datetime-local" value={createForm.scheduledDate} onChange={e => setCreateForm(p => ({ ...p, scheduledDate: e.target.value }))} />
                </div>
                <div>
                  <Label>{isTh ? "วันเวลาสิ้นสุด" : "End Date"}</Label>
                  <Input type="datetime-local" value={createForm.scheduledEndDate} onChange={e => setCreateForm(p => ({ ...p, scheduledEndDate: e.target.value }))} />
                </div>
              </div>

              {/* Map for picking location */}
              <div>
                <Label className="flex items-center gap-2 mb-2">
                  <MapPin className="h-4 w-4 text-green-600" />
                  {isTh ? "เลือกตำแหน่งบนแผนที่ (คลิกเพื่อปักหมุด)" : "Select location on map (click to pin)"}
                </Label>
                <div className="rounded-lg overflow-hidden border">
                  <MapView
                    className="h-[250px]"
                    initialCenter={{ lat: 13.7563, lng: 100.5018 }}
                    initialZoom={6}
                    onMapReady={handleCreateMapReady}
                  />
                </div>
                {createForm.locationLat !== 0 && (
                  <p className="text-xs text-muted-foreground mt-1">
                    📍 {createForm.locationLat.toFixed(6)}, {createForm.locationLng.toFixed(6)}
                    {createForm.location && ` — ${createForm.location}`}
                  </p>
                )}
              </div>

              <div>
                <Label>{isTh ? "สถานที่" : "Location"}</Label>
                <Input value={createForm.location} onChange={e => setCreateForm(p => ({ ...p, location: e.target.value }))} placeholder={isTh ? "ระบุสถานที่ตรวจ" : "Inspection location"} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{isTh ? "จังหวัด" : "Province"}</Label>
                  <Input value={createForm.locationProvince} onChange={e => setCreateForm(p => ({ ...p, locationProvince: e.target.value }))} />
                </div>
                <div>
                  <Label>{isTh ? "อำเภอ" : "District"}</Label>
                  <Input value={createForm.locationDistrict} onChange={e => setCreateForm(p => ({ ...p, locationDistrict: e.target.value }))} />
                </div>
              </div>
              <div>
                <Label>{isTh ? "หมายเหตุ" : "Notes"}</Label>
                <Textarea value={createForm.notes} onChange={e => setCreateForm(p => ({ ...p, notes: e.target.value }))} rows={3} />
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">{isTh ? "ยกเลิก" : "Cancel"}</Button></DialogClose>
              <Button onClick={handleCreate} disabled={createMutation.isPending}>
                {createMutation.isPending ? (isTh ? "กำลังสร้าง..." : "Creating...") : (isTh ? "สร้างนัดหมาย" : "Schedule")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {/* Upcoming Inspections */}
      {upcoming.length > 0 && (
        <Card className="border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2 text-amber-800 dark:text-amber-200">
              <Clock className="h-5 w-5" />
              {isTh ? `นัดหมายใน 7 วันข้างหน้า (${upcoming.length})` : `Upcoming in 7 days (${upcoming.length})`}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {upcoming.slice(0, 6).map((insp: any) => (
                <div key={insp.id} className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg border cursor-pointer hover:border-amber-400 transition-colors"
                  onClick={() => { setSelectedInspection(insp); setShowDetailDialog(true); }}>
                  <div className="h-10 w-10 rounded-full bg-amber-100 dark:bg-amber-900 flex items-center justify-center shrink-0">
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

      {/* Sort & Date Filter + Saved Filters + Export */}
      <div className="mb-3 space-y-2">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <SortDateFilter
            sortOrder={sortOrder}
            onSortChange={(v) => { setSortOrder(v); setPage(1); }}
            dateRange={dateRange}
            onDateRangeChange={(r) => { setDateRange(r); setPage(1); }}
            language={language}
          />
          <ExportFilteredData
            data={data?.inspections || []}
            columns={[
              { key: "applicationNumber", label: isTh ? "เลขคำขอ" : "App No." },
              { key: "applicantName", label: isTh ? "ชื่อผู้ยื่น" : "Applicant" },
              { key: "scheduledDate", label: isTh ? "วันนัด" : "Scheduled" },
              { key: "location", label: isTh ? "สถานที่" : "Location" },
              { key: "status", label: isTh ? "สถานะ" : "Status" },
              { key: "result", label: isTh ? "ผล" : "Result" },
            ]}
            filename="site_inspections"
            language={language}
            dateRange={dateRange}
            rowMapper={(i: any) => [
              i.applicationNumber || "",
              i.applicantName || "",
              i.scheduledDate ? new Date(i.scheduledDate).toLocaleDateString(isTh ? "th-TH" : "en-US") : "",
              i.location || "",
              STATUS_CONFIG[i.status]?.[isTh ? "label" : "labelEn"] || i.status || "",
              RESULT_CONFIG[i.result]?.[isTh ? "label" : "labelEn"] || i.result || "",
            ]}
          />
        </div>
        <SavedFilters
          storageKey="site-inspections"
          currentFilters={{ status: statusFilter, search }}
          currentDateRange={dateRange}
          currentSortOrder={sortOrder}
          onApplyPreset={(preset: FilterPreset) => {
            if (preset.filters.status) setStatusFilter(preset.filters.status);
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
            setPage(1);
          }}
          language={language}
        />
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder={isTh ? "ค้นหาเลขคำขอ / ชื่อ..." : "Search application no. / name..."} value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} className="pl-10" />
            </div>
            <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); setPage(1); }}>
              <SelectTrigger className="w-full sm:w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{isTh ? "ทุกสถานะ" : "All Status"}</SelectItem>
                {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                  <SelectItem key={key} value={key}>{isTh ? cfg.label : cfg.labelEn}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tabs: List / Map */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="list" className="gap-2">
            <List className="h-4 w-4" />
            {isTh ? "รายการ" : "List"}
          </TabsTrigger>
          <TabsTrigger value="map" className="gap-2">
            <MapIcon className="h-4 w-4" />
            {isTh ? "แผนที่" : "Map"}
          </TabsTrigger>
          <TabsTrigger value="calendar" className="gap-2">
            <CalendarDays className="h-4 w-4" />
            {isTh ? "ปฏิทิน" : "Calendar"}
          </TabsTrigger>
        </TabsList>

        {/* List View */}
        <TabsContent value="list">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{isTh ? "รายการนัดหมาย" : "Inspections"}</span>
                <Badge variant="secondary">{total} {isTh ? "รายการ" : "items"}</Badge>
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
                  <p>{isTh ? "ไม่พบนัดหมาย" : "No inspections found"}</p>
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
                                {isTh ? statusCfg.label : statusCfg.labelEn}
                              </Badge>
                              {resultCfg && insp.result !== "pending" && (
                                <Badge className={`text-xs ${resultCfg.color}`}>
                                  {isTh ? resultCfg.label : resultCfg.labelEn}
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
                                  <span className="truncate max-w-[200px]">{insp.location}</span>
                                </span>
                              )}
                              {insp.locationLat && insp.locationLng && (
                                <span className="text-xs text-green-600">📍 GPS</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <Button variant="outline" size="sm" onClick={() => { setSelectedInspection(insp); setShowDetailDialog(true); }}>
                            <Eye className="h-4 w-4 mr-1" />
                            {isTh ? "ดู" : "View"}
                          </Button>
                          {insp.status !== "completed" && insp.status !== "cancelled" && (
                            <Button size="sm" onClick={() => {
                              setSelectedInspection(insp);
                              setUpdateForm({ status: insp.status, result: insp.result || "pending", resultNotes: insp.resultNotes || "", notes: insp.notes || "" });
                              setShowUpdateDialog(true);
                            }}>
                              <FileText className="h-4 w-4 mr-1" />
                              {isTh ? "อัปเดต" : "Update"}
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
                    {isTh ? `หน้า ${page} จาก ${totalPages}` : `Page ${page} of ${totalPages}`}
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
        </TabsContent>

        {/* Calendar View */}
        <TabsContent value="calendar">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <CalendarDays className="h-5 w-5 text-green-600" />
                  {isTh ? "ปฏิทินนัดหมาย" : "Inspection Calendar"}
                </span>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => {
                    setCalendarMonth(p => {
                      const d = new Date(p.year, p.month - 1, 1);
                      return { year: d.getFullYear(), month: d.getMonth() };
                    });
                  }}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm font-medium min-w-[140px] text-center">
                    {new Date(calendarMonth.year, calendarMonth.month, 1).toLocaleDateString(isTh ? "th-TH" : "en-US", { year: "numeric", month: "long" })}
                  </span>
                  <Button variant="outline" size="sm" onClick={() => {
                    setCalendarMonth(p => {
                      const d = new Date(p.year, p.month + 1, 1);
                      return { year: d.getFullYear(), month: d.getMonth() };
                    });
                  }}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => {
                    const now = new Date();
                    setCalendarMonth({ year: now.getFullYear(), month: now.getMonth() });
                  }}>
                    {isTh ? "วันนี้" : "Today"}
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {(() => {
                const year = calendarMonth.year;
                const month = calendarMonth.month;
                const firstDay = new Date(year, month, 1).getDay();
                const daysInMonth = new Date(year, month + 1, 0).getDate();
                const today = new Date();
                const isToday = (d: number) => today.getFullYear() === year && today.getMonth() === month && today.getDate() === d;

                // Group inspections by day
                const inspByDay: Record<number, any[]> = {};
                inspections.forEach((insp: any) => {
                  const d = new Date(insp.scheduledDate);
                  if (d.getFullYear() === year && d.getMonth() === month) {
                    const day = d.getDate();
                    if (!inspByDay[day]) inspByDay[day] = [];
                    inspByDay[day].push(insp);
                  }
                });

                const dayNames = isTh
                  ? ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"]
                  : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

                const cells: React.ReactNode[] = [];
                // Empty cells for days before first day
                for (let i = 0; i < firstDay; i++) {
                  cells.push(<div key={`empty-${i}`} className="min-h-[80px] sm:min-h-[100px] border border-transparent" />);
                }
                // Day cells
                for (let d = 1; d <= daysInMonth; d++) {
                  const dayInsps = inspByDay[d] || [];
                  const isTodayCell = isToday(d);
                  cells.push(
                    <div key={d} className={`min-h-[80px] sm:min-h-[100px] border rounded-lg p-1.5 transition-colors ${
                      isTodayCell ? "bg-green-50 dark:bg-green-950/30 border-green-300 dark:border-green-700" : "border-border hover:bg-muted/30"
                    }`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-sm font-medium ${isTodayCell ? "text-green-700 dark:text-green-300" : ""}`}>{d}</span>
                        {dayInsps.length > 0 && (
                          <Badge variant="secondary" className="text-[10px] h-5 px-1.5">{dayInsps.length}</Badge>
                        )}
                      </div>
                      <div className="space-y-0.5">
                        {dayInsps.slice(0, 3).map((insp: any) => {
                          const cfg = STATUS_CONFIG[insp.status] || STATUS_CONFIG.scheduled;
                          return (
                            <div key={insp.id}
                              className="text-[10px] sm:text-xs px-1.5 py-0.5 rounded cursor-pointer truncate hover:opacity-80 transition-opacity"
                              style={{ backgroundColor: `${MARKER_COLORS[insp.status]}20`, color: MARKER_COLORS[insp.status] }}
                              onClick={() => { setSelectedInspection(insp); setShowDetailDialog(true); }}
                              title={`${insp.applicationNumber} - ${isTh ? cfg.label : cfg.labelEn}`}
                            >
                              {insp.applicationNumber?.slice(-6)}
                            </div>
                          );
                        })}
                        {dayInsps.length > 3 && (
                          <span className="text-[10px] text-muted-foreground pl-1">+{dayInsps.length - 3} {isTh ? "อีก" : "more"}</span>
                        )}
                      </div>
                    </div>
                  );
                }

                return (
                  <div>
                    <div className="grid grid-cols-7 gap-1 mb-2">
                      {dayNames.map(name => (
                        <div key={name} className="text-center text-xs font-medium text-muted-foreground py-2">{name}</div>
                      ))}
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                      {cells}
                    </div>
                  </div>
                );
              })()}

              {/* Calendar Legend */}
              <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t">
                {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                  <div key={key} className="flex items-center gap-1.5 text-xs">
                    <div className="w-3 h-3 rounded" style={{ backgroundColor: `${MARKER_COLORS[key]}40`, border: `1px solid ${MARKER_COLORS[key]}` }} />
                    <span className="text-muted-foreground">{isTh ? cfg.label : cfg.labelEn}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Map View */}
        <TabsContent value="map">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapIcon className="h-5 w-5 text-green-600" />
                {isTh ? "แผนที่ตำแหน่งตรวจพื้นที่" : "Inspection Locations Map"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {inspections.filter((i: any) => i.locationLat && i.locationLng).length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <MapPin className="h-10 w-10 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">{isTh ? "ยังไม่มีนัดหมายที่มีพิกัดตำแหน่ง" : "No inspections with GPS coordinates yet"}</p>
                  <p className="text-xs mt-1">{isTh ? "สร้างนัดหมายใหม่แล้วปักหมุดบนแผนที่" : "Create a new inspection and pin location on map"}</p>
                </div>
              ) : (
                <div className="rounded-lg overflow-hidden border">
                  <MapView
                    className="h-[500px]"
                    initialCenter={{ lat: 13.7563, lng: 100.5018 }}
                    initialZoom={6}
                    onMapReady={handleMainMapReady}
                  />
                </div>
              )}

              {/* Map Legend */}
              <div className="flex flex-wrap gap-3 mt-4">
                {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                  <div key={key} className="flex items-center gap-1.5 text-xs">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: MARKER_COLORS[key] }} />
                    <span className="text-muted-foreground">{isTh ? cfg.label : cfg.labelEn}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Detail Dialog */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{isTh ? "รายละเอียดนัดหมาย" : "Inspection Details"}</DialogTitle>
          </DialogHeader>
          {selectedInspection && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground text-xs">{isTh ? "เลขคำขอ" : "Application No."}</Label>
                  <p className="font-medium">{selectedInspection.applicationNumber}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">{isTh ? "สถานะ" : "Status"}</Label>
                  <Badge className={STATUS_CONFIG[selectedInspection.status]?.color || ""}>
                    {isTh ? STATUS_CONFIG[selectedInspection.status]?.label : STATUS_CONFIG[selectedInspection.status]?.labelEn}
                  </Badge>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">{isTh ? "วันนัดหมาย" : "Scheduled Date"}</Label>
                  <p>{formatDate(selectedInspection.scheduledDate)}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">{isTh ? "ผู้ยื่นคำขอ" : "Applicant"}</Label>
                  <p>{selectedInspection.applicantName || "-"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">{isTh ? "ผู้ตรวจ" : "Inspector"}</Label>
                  <p>{selectedInspection.inspectorName || "-"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">{isTh ? "สถานที่" : "Location"}</Label>
                  <p>{selectedInspection.location || "-"}</p>
                </div>
              </div>

              {/* Mini map for detail */}
              {selectedInspection.locationLat && selectedInspection.locationLng && (
                <div className="rounded-lg overflow-hidden border">
                  <MapView
                    className="h-[200px]"
                    initialCenter={{ lat: Number(selectedInspection.locationLat), lng: Number(selectedInspection.locationLng) }}
                    initialZoom={14}
                    onMapReady={(map) => {
                      new google.maps.marker.AdvancedMarkerElement({
                        map,
                        position: { lat: Number(selectedInspection.locationLat), lng: Number(selectedInspection.locationLng) },
                        title: selectedInspection.applicationNumber,
                      });
                    }}
                  />
                </div>
              )}

              {selectedInspection.result && selectedInspection.result !== "pending" && (
                <div className="p-3 bg-muted rounded-lg">
                  <Label className="text-muted-foreground text-xs">{isTh ? "ผลการตรวจ" : "Result"}</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className={RESULT_CONFIG[selectedInspection.result]?.color || ""}>
                      {isTh ? RESULT_CONFIG[selectedInspection.result]?.label : RESULT_CONFIG[selectedInspection.result]?.labelEn}
                    </Badge>
                  </div>
                  {selectedInspection.resultNotes && <p className="text-sm mt-2">{selectedInspection.resultNotes}</p>}
                </div>
              )}
              {selectedInspection.notes && (
                <div>
                  <Label className="text-muted-foreground text-xs">{isTh ? "หมายเหตุ" : "Notes"}</Label>
                  <p className="text-sm">{selectedInspection.notes}</p>
                </div>
              )}

              {/* Attachments Section */}
              <InspectionAttachmentsView inspectionId={selectedInspection.id} isTh={isTh} />
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Update Dialog */}
      <Dialog open={showUpdateDialog} onOpenChange={setShowUpdateDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{isTh ? "อัปเดตนัดหมาย" : "Update Inspection"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>{isTh ? "สถานะ" : "Status"}</Label>
              <Select value={updateForm.status} onValueChange={v => setUpdateForm(p => ({ ...p, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                    <SelectItem key={key} value={key}>{isTh ? cfg.label : cfg.labelEn}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {updateForm.status === "completed" && (
              <div>
                <Label>{isTh ? "ผลการตรวจ" : "Result"}</Label>
                <Select value={updateForm.result} onValueChange={v => setUpdateForm(p => ({ ...p, result: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(RESULT_CONFIG).filter(([k]) => k !== "pending").map(([key, cfg]) => (
                      <SelectItem key={key} value={key}>{isTh ? cfg.label : cfg.labelEn}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div>
              <Label>{isTh ? "บันทึกผล" : "Result Notes"}</Label>
              <Textarea value={updateForm.resultNotes} onChange={e => setUpdateForm(p => ({ ...p, resultNotes: e.target.value }))} rows={3} placeholder={isTh ? "รายละเอียดผลการตรวจ..." : "Inspection result details..."} />
            </div>
            <div>
              <Label>{isTh ? "หมายเหตุ" : "Notes"}</Label>
              <Textarea value={updateForm.notes} onChange={e => setUpdateForm(p => ({ ...p, notes: e.target.value }))} rows={2} />
            </div>

            {/* File Upload Section */}
            <div>
              <Label className="flex items-center gap-1.5 mb-2">
                <Paperclip className="h-4 w-4" />
                {isTh ? "แนบรูปภาพ/ไฟล์" : "Attach Images/Files"}
              </Label>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
                onChange={handleFileSelect}
                className="hidden"
              />
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${
                  isDragging
                    ? "border-green-500 bg-green-50/50 dark:bg-green-950/30 scale-[1.02]"
                    : "border-muted-foreground/25 hover:border-green-500/50 hover:bg-green-50/30 dark:hover:bg-green-950/20"
                }`}
              >
                <Upload className={`h-6 w-6 mx-auto mb-1 transition-colors ${isDragging ? "text-green-600" : "text-muted-foreground/50"}`} />
                <p className="text-sm text-muted-foreground">
                  {isDragging
                    ? (isTh ? "ปล่อยเพื่ออัปโหลด" : "Drop to upload")
                    : (isTh ? "ลากไฟล์มาวางที่นี่ หรือคลิกเพื่อเลือก" : "Drag files here or click to select")}
                </p>
                <p className="text-xs text-muted-foreground/60 mt-0.5">
                  {isTh ? "รูปภาพ, PDF, Word, Excel (สูงสุด 10MB/ไฟล์)" : "Images, PDF, Word, Excel (max 10MB/file)"}
                </p>
              </div>

              {/* Pending files preview */}
              {pendingFiles.length > 0 && (
                <div className="mt-3 space-y-2">
                  {pendingFiles.map((pf, idx) => (
                    <div key={idx} className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg">
                      {pf.preview ? (
                        <img src={pf.preview} alt={pf.file.name} className="h-10 w-10 object-cover rounded" />
                      ) : (
                        <div className="h-10 w-10 bg-muted rounded flex items-center justify-center">
                          <File className="h-5 w-5 text-muted-foreground" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm truncate">{pf.file.name}</p>
                        <p className="text-xs text-muted-foreground">{(pf.file.size / 1024).toFixed(1)} KB</p>
                      </div>
                      {pf.preview && (
                        <Button variant="ghost" size="sm" onClick={() => startAnnotation(idx)} className="h-7 px-2 text-blue-600 hover:text-blue-700 text-xs gap-1">
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/></svg>
                          {isTh ? "วาด" : "Draw"}
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => removePendingFile(idx)} className="h-7 w-7 p-0 text-destructive hover:text-destructive">
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Image Annotation Dialog */}
            {annotatingImage && (
              <div className="fixed inset-0 z-[100] bg-black/70 flex items-center justify-center p-4">
                <div className="bg-background rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
                  <div className="flex items-center justify-between p-3 border-b">
                    <h3 className="font-semibold text-sm">{isTh ? "วาดเครื่องหมายบนรูปภาพ" : "Annotate Image"}</h3>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 bg-muted rounded-lg p-0.5">
                        {(["pen", "arrow", "text"] as const).map(tool => (
                          <button key={tool} onClick={() => setAnnotationTool(tool)}
                            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${annotationTool === tool ? "bg-background shadow text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                            {tool === "pen" ? (isTh ? "ปากกา" : "Pen") : tool === "arrow" ? (isTh ? "ลูกศร" : "Arrow") : (isTh ? "ข้อความ" : "Text")}
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-1">
                        {["#ef4444", "#22c55e", "#3b82f6", "#eab308", "#000000"].map(c => (
                          <button key={c} onClick={() => setAnnotationColor(c)}
                            className={`w-5 h-5 rounded-full border-2 transition-transform ${annotationColor === c ? "border-foreground scale-125" : "border-transparent"}`}
                            style={{ backgroundColor: c }} />
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 overflow-auto p-3">
                    <canvas ref={canvasRef}
                      onMouseDown={handleCanvasMouseDown}
                      onMouseMove={handleCanvasMouseMove}
                      onMouseUp={handleCanvasMouseUp}
                      className="max-w-full h-auto cursor-crosshair border rounded-lg mx-auto block" />
                  </div>
                  <div className="flex justify-end gap-2 p-3 border-t">
                    <Button variant="outline" size="sm" onClick={() => setAnnotatingImage(null)}>{isTh ? "ยกเลิก" : "Cancel"}</Button>
                    <Button size="sm" onClick={saveAnnotation} className="bg-green-600 hover:bg-green-700 text-white">{isTh ? "บันทึกการวาด" : "Save Annotation"}</Button>
                  </div>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <DialogClose asChild><Button variant="outline">{isTh ? "ยกเลิก" : "Cancel"}</Button></DialogClose>
            <Button onClick={handleUpdate} disabled={updateMutation.isPending || uploadingFiles}>
              {uploadingFiles ? (
                <><Loader2 className="h-4 w-4 animate-spin mr-1" />{isTh ? "กำลังอัปโหลด..." : "Uploading..."}</>
              ) : updateMutation.isPending ? (
                isTh ? "กำลังบันทึก..." : "Saving..."
              ) : (
                <><Paperclip className="h-4 w-4 mr-1" />{isTh ? "บันทึก" : "Save"}{pendingFiles.length > 0 && ` (${pendingFiles.length} ${isTh ? "ไฟล์" : "files"})`}</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Attachment Viewer Component ───
function InspectionAttachmentsView({ inspectionId, isTh }: { inspectionId: number; isTh: boolean }) {
  const { data: attachments, isLoading, refetch } = trpc.inspection.getAttachments.useQuery({ inspectionId });
  const deleteMutation = trpc.inspection.deleteAttachment.useMutation({
    onSuccess: () => { toast.success(isTh ? "ลบไฟล์สำเร็จ" : "File deleted"); refetch(); },
    onError: (err) => toast.error(isTh ? "ลบไฟล์ล้มเหลว" : "Delete failed", { description: err.message }),
  });
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  if (isLoading) return <div className="text-sm text-muted-foreground">{isTh ? "กำลังโหลดไฟล์แนบ..." : "Loading attachments..."}</div>;
  if (!attachments || attachments.length === 0) return null;

  const isImage = (type: string) => type.startsWith("image/");

  return (
    <div>
      <Label className="text-muted-foreground text-xs flex items-center gap-1">
        <Paperclip className="h-3 w-3" />
        {isTh ? `ไฟล์แนบ (${attachments.length})` : `Attachments (${attachments.length})`}
      </Label>
      <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2">
        {attachments.map((att: any) => (
          <div key={att.id} className="group relative border rounded-lg overflow-hidden bg-muted/30">
            {isImage(att.fileType) ? (
              <img
                src={att.fileUrl}
                alt={att.fileName}
                className="w-full h-24 object-cover cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => setPreviewUrl(att.fileUrl)}
              />
            ) : (
              <div
                className="w-full h-24 flex flex-col items-center justify-center cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => window.open(att.fileUrl, "_blank")}
              >
                <File className="h-8 w-8 text-muted-foreground" />
                <p className="text-xs text-muted-foreground mt-1 px-1 truncate max-w-full">{att.fileName}</p>
              </div>
            )}
            <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
              <a
                href={att.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-6 w-6 bg-black/60 rounded flex items-center justify-center text-white hover:bg-black/80"
              >
                <Download className="h-3 w-3" />
              </a>
              <button
                onClick={(e) => { e.stopPropagation(); deleteMutation.mutate({ id: att.id }); }}
                className="h-6 w-6 bg-red-600/80 rounded flex items-center justify-center text-white hover:bg-red-600"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
            <div className="px-1.5 py-1 text-[10px] text-muted-foreground truncate">
              {att.uploadedByName || ""} · {att.createdAt ? new Date(att.createdAt).toLocaleDateString("th-TH") : ""}
            </div>
          </div>
        ))}
      </div>

      {/* Image Preview Modal */}
      {previewUrl && (
        <Dialog open={!!previewUrl} onOpenChange={() => setPreviewUrl(null)}>
          <DialogContent className="max-w-3xl p-2">
            <img src={previewUrl} alt="Preview" className="w-full h-auto max-h-[80vh] object-contain rounded" />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
