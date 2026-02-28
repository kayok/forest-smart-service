import { useState, useRef, useMemo, useCallback, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { MapView } from "@/components/Map";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Slider } from "@/components/ui/slider";
import {
  Map as MapIcon, Filter, List, MapPin, Calendar, User, Navigation,
  ChevronLeft, ChevronRight, Eye, X, Flame, Layers,
} from "lucide-react";

const STATUS_COLORS: Record<string, { marker: string; label: string; bg: string }> = {
  scheduled: { marker: "#3b82f6", label: "นัดหมาย", bg: "bg-blue-100 text-blue-700" },
  confirmed: { marker: "#8b5cf6", label: "ยืนยัน", bg: "bg-purple-100 text-purple-700" },
  in_progress: { marker: "#f59e0b", label: "กำลังตรวจ", bg: "bg-amber-100 text-amber-700" },
  completed: { marker: "#10b981", label: "เสร็จสิ้น", bg: "bg-emerald-100 text-emerald-700" },
  cancelled: { marker: "#ef4444", label: "ยกเลิก", bg: "bg-red-100 text-red-700" },
  rescheduled: { marker: "#6366f1", label: "เลื่อน", bg: "bg-indigo-100 text-indigo-700" },
};

export default function InspectionMapView() {
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null);
  const directionsRendererRef = useRef<google.maps.DirectionsRenderer | null>(null);
  const heatmapLayerRef = useRef<google.maps.visualization.HeatmapLayer | null>(null);

  const [dateRange, setDateRange] = useState(() => {
    const start = new Date();
    start.setDate(start.getDate() - 30);
    const end = new Date();
    end.setDate(end.getDate() + 60);
    return { start, end };
  });
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [inspectorFilter, setInspectorFilter] = useState<string>("all");
  const [showList, setShowList] = useState(true);
  const [selectedInspection, setSelectedInspection] = useState<any>(null);
  const [showRoute, setShowRoute] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [heatmapRadius, setHeatmapRadius] = useState(30);
  const [heatmapOpacity, setHeatmapOpacity] = useState(0.7);

  const { data: inspections = [] } = trpc.inspection.calendar.useQuery({
    startDate: dateRange.start,
    endDate: dateRange.end,
  });

  const { data: officers = [] } = trpc.workflow.getOfficers.useQuery();

  const filteredInspections = useMemo(() => {
    return inspections.filter((i: any) => {
      if (i.locationLat == null || i.locationLng == null) return false;
      if (statusFilter !== "all" && i.status !== statusFilter) return false;
      if (inspectorFilter !== "all" && String(i.inspectorId) !== inspectorFilter) return false;
      return true;
    });
  }, [inspections, statusFilter, inspectorFilter]);

  const clearMarkers = useCallback(() => {
    markersRef.current.forEach(m => m.map = null);
    markersRef.current = [];
  }, []);

  const clearRoute = useCallback(() => {
    if (directionsRendererRef.current) {
      directionsRendererRef.current.setMap(null);
      directionsRendererRef.current = null;
    }
    setShowRoute(false);
  }, []);

  // Heatmap layer management
  const updateHeatmap = useCallback(() => {
    if (!mapRef.current || !window.google) return;
    // Remove existing heatmap
    if (heatmapLayerRef.current) {
      heatmapLayerRef.current.setMap(null);
      heatmapLayerRef.current = null;
    }
    if (!showHeatmap) return;

    const heatmapData = filteredInspections.map((i: any) => ({
      location: new google.maps.LatLng(i.locationLat!, i.locationLng!),
      weight: i.status === "completed" ? 1 : i.status === "in_progress" ? 2 : 1.5,
    }));

    heatmapLayerRef.current = new google.maps.visualization.HeatmapLayer({
      data: heatmapData,
      map: mapRef.current,
      radius: heatmapRadius,
      opacity: heatmapOpacity,
      gradient: [
        "rgba(0, 255, 0, 0)",
        "rgba(0, 255, 0, 1)",
        "rgba(128, 255, 0, 1)",
        "rgba(255, 255, 0, 1)",
        "rgba(255, 200, 0, 1)",
        "rgba(255, 128, 0, 1)",
        "rgba(255, 0, 0, 1)",
      ],
    });
  }, [filteredInspections, showHeatmap, heatmapRadius, heatmapOpacity]);

  useEffect(() => {
    updateHeatmap();
  }, [updateHeatmap]);

  // Toggle heatmap - hide markers when heatmap is shown
  const toggleHeatmap = useCallback(() => {
    setShowHeatmap(prev => {
      const next = !prev;
      if (next) {
        // Hide markers when heatmap is on
        markersRef.current.forEach(m => m.map = null);
      } else {
        // Show markers when heatmap is off
        markersRef.current.forEach(m => m.map = mapRef.current);
      }
      return next;
    });
  }, []);

  const createMarkerContent = (status: string, isSelected: boolean) => {
    const color = STATUS_COLORS[status]?.marker || "#6b7280";
    const size = isSelected ? 36 : 28;
    const div = document.createElement("div");
    div.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${color}" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
    </svg>`;
    div.style.cursor = "pointer";
    if (isSelected) {
      div.style.filter = "drop-shadow(0 0 6px rgba(0,0,0,0.3))";
      div.style.transform = "scale(1.2)";
    }
    return div;
  };

  const updateMarkers = useCallback(() => {
    if (!mapRef.current || !window.google) return;
    clearMarkers();

    if (!infoWindowRef.current) {
      infoWindowRef.current = new google.maps.InfoWindow();
    }

    filteredInspections.forEach((insp: any) => {
      const marker = new google.maps.marker.AdvancedMarkerElement({
        map: mapRef.current!,
        position: { lat: insp.locationLat!, lng: insp.locationLng! },
        title: `${insp.applicationNumber} - ${insp.applicantName || ""}`,
        content: createMarkerContent(insp.status, selectedInspection?.id === insp.id),
      });

      marker.addListener("click", () => {
        setSelectedInspection(insp as any);
        const statusCfg = STATUS_COLORS[insp.status];
        const dateStr = new Date(insp.scheduledDate).toLocaleDateString("th-TH", {
          day: "numeric", month: "short", year: "numeric",
        });
        infoWindowRef.current!.setContent(`
          <div style="padding:8px;max-width:280px;font-family:sans-serif">
            <div style="font-weight:600;font-size:14px;margin-bottom:4px">${insp.applicationNumber}</div>
            <div style="font-size:12px;color:#666;margin-bottom:6px">${insp.applicantName || ""}</div>
            <div style="display:inline-block;padding:2px 8px;border-radius:12px;font-size:11px;background:${statusCfg?.marker || '#666'}22;color:${statusCfg?.marker || '#666'}">${statusCfg?.label || insp.status}</div>
            <div style="font-size:12px;margin-top:6px">📅 ${dateStr}</div>
            <div style="font-size:12px">👤 ${insp.inspectorName || "ไม่ระบุ"}</div>
            ${insp.location ? `<div style="font-size:12px">📍 ${insp.location}</div>` : ""}
          </div>
        `);
        infoWindowRef.current!.open({ anchor: marker, map: mapRef.current });
      });

      markersRef.current.push(marker);
    });

    // Fit bounds
    if (filteredInspections.length > 0) {
      const bounds = new google.maps.LatLngBounds();
      filteredInspections.forEach((i: any) => bounds.extend({ lat: i.locationLat!, lng: i.locationLng! }));
      if (filteredInspections.length === 1) {
        mapRef.current.setCenter({ lat: filteredInspections[0].locationLat!, lng: filteredInspections[0].locationLng! });
        mapRef.current.setZoom(14);
      } else {
        mapRef.current.fitBounds(bounds, 60);
      }
    }
  }, [filteredInspections, selectedInspection, clearMarkers]);

  useEffect(() => {
    if (mapRef.current) {
      updateMarkers();
    }
  }, [updateMarkers]);

  const handleMapReady = useCallback((map: google.maps.Map) => {
    mapRef.current = map;
    updateMarkers();
    if (showHeatmap) updateHeatmap();
  }, [updateMarkers, showHeatmap, updateHeatmap]);

  const focusInspection = (insp: any) => {
    setSelectedInspection(insp);
    if (mapRef.current && insp.locationLat && insp.locationLng) {
      mapRef.current.panTo({ lat: insp.locationLat, lng: insp.locationLng });
      mapRef.current.setZoom(15);
    }
  };

  const planRoute = useCallback(() => {
    if (!mapRef.current || !window.google || filteredInspections.length < 2) {
      toast.error("ต้องมีจุดตรวจอย่างน้อย 2 จุด");
      return;
    }
    clearRoute();
    const sorted = [...filteredInspections].sort((a: any, b: any) =>
      new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime()
    );
    const origin = { lat: sorted[0].locationLat!, lng: sorted[0].locationLng! };
    const destination = { lat: sorted[sorted.length - 1].locationLat!, lng: sorted[sorted.length - 1].locationLng! };
    const waypoints = sorted.slice(1, -1).map((i: any) => ({
      location: { lat: i.locationLat!, lng: i.locationLng! },
      stopover: true,
    }));

    const directionsService = new google.maps.DirectionsService();
    const renderer = new google.maps.DirectionsRenderer({
      map: mapRef.current,
      suppressMarkers: true,
      polylineOptions: { strokeColor: "#10b981", strokeWeight: 4, strokeOpacity: 0.8 },
    });
    directionsRendererRef.current = renderer;

    directionsService.route(
      {
        origin,
        destination,
        waypoints: waypoints.slice(0, 23), // Max 25 waypoints
        travelMode: google.maps.TravelMode.DRIVING,
        optimizeWaypoints: true,
      },
      (result, status) => {
        if (status === "OK" && result) {
          renderer.setDirections(result);
          setShowRoute(true);
          const route = result.routes[0];
          let totalDist = 0;
          let totalDur = 0;
          route.legs.forEach(leg => {
            totalDist += leg.distance?.value || 0;
            totalDur += leg.duration?.value || 0;
          });
          toast.success(`เส้นทาง: ${(totalDist / 1000).toFixed(1)} กม. | ${Math.round(totalDur / 60)} นาที`);
        } else {
          toast.error("ไม่สามารถคำนวณเส้นทางได้");
        }
      }
    );
  }, [filteredInspections, clearRoute]);

  const withLocationCount = filteredInspections.length;
  const totalInspections = inspections.length;

  return (
    <div className="p-4 md:p-6 space-y-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <MapIcon className="h-7 w-7 text-emerald-600" />
            แผนที่ตรวจพื้นที่
          </h1>
          <p className="text-muted-foreground mt-1">
            แสดง {withLocationCount} จุดจากทั้งหมด {totalInspections} นัดตรวจ
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant={showList ? "default" : "outline"} size="sm" onClick={() => setShowList(!showList)}>
            <List className="h-4 w-4 mr-1" /> รายการ
          </Button>
          <Button variant={showHeatmap ? "default" : "outline"} size="sm" onClick={toggleHeatmap}
            className={showHeatmap ? "bg-orange-500 hover:bg-orange-600" : ""}>
            <Flame className="h-4 w-4 mr-1" /> Heatmap
          </Button>
          <Button variant="outline" size="sm" onClick={planRoute} disabled={withLocationCount < 2}>
            <Navigation className="h-4 w-4 mr-1" /> วางแผนเส้นทาง
          </Button>
          {showRoute && (
            <Button variant="outline" size="sm" onClick={clearRoute}>
              <X className="h-4 w-4 mr-1" /> ล้างเส้นทาง
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">ทุกสถานะ</SelectItem>
            {Object.entries(STATUS_COLORS).map(([k, v]) => (
              <SelectItem key={k} value={k}>{v.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={inspectorFilter} onValueChange={setInspectorFilter}>
          <SelectTrigger className="w-[220px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">ทุกเจ้าหน้าที่</SelectItem>
            {officers.map((o: any) => (
              <SelectItem key={o.id} value={String(o.id)}>{o.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex items-center gap-2">
          <Input
            type="date"
            className="w-[150px]"
            value={dateRange.start.toISOString().split("T")[0]}
            onChange={(e) => setDateRange(prev => ({ ...prev, start: new Date(e.target.value) }))}
          />
          <span className="text-muted-foreground">—</span>
          <Input
            type="date"
            className="w-[150px]"
            value={dateRange.end.toISOString().split("T")[0]}
            onChange={(e) => setDateRange(prev => ({ ...prev, end: new Date(e.target.value) }))}
          />
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3">
        {Object.entries(STATUS_COLORS).map(([key, cfg]) => (
          <div key={key} className="flex items-center gap-1.5 text-xs">
            <svg width="12" height="12" viewBox="0 0 24 24" fill={cfg.marker}><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/></svg>
            <span>{cfg.label}</span>
          </div>
        ))}
      </div>

      {/* Heatmap Controls */}
      {showHeatmap && (
        <Card className="border-orange-200 bg-orange-50 dark:bg-orange-950/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Flame className="h-4 w-4 text-orange-500" />
              <span className="text-sm font-medium">ตั้งค่า Heatmap</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">รัศมี (Radius): {heatmapRadius}px</label>
                <Slider
                  value={[heatmapRadius]}
                  onValueChange={([v]) => setHeatmapRadius(v)}
                  min={10}
                  max={80}
                  step={5}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">ความโปร่งใส (Opacity): {(heatmapOpacity * 100).toFixed(0)}%</label>
                <Slider
                  value={[heatmapOpacity]}
                  onValueChange={([v]) => setHeatmapOpacity(v)}
                  min={0.1}
                  max={1}
                  step={0.1}
                  className="w-full"
                />
              </div>
            </div>
            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-1 text-xs">
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span>น้อย</span>
              </div>
              <div className="flex items-center gap-1 text-xs">
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <span>ปานกลาง</span>
              </div>
              <div className="flex items-center gap-1 text-xs">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <span>หนาแน่น</span>
              </div>
              <span className="text-xs text-muted-foreground ml-auto">แสดงความหนาแน่นของจุดตรวจพื้นที่</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Map + List */}
      <div className="flex gap-4">
        {/* Map */}
        <div className={`${showList ? "flex-1" : "w-full"} relative`}>
          <MapView
            className="h-[600px] rounded-lg border"
            initialCenter={{ lat: 13.7563, lng: 100.5018 }}
            initialZoom={6}
            onMapReady={handleMapReady}
          />
        </div>

        {/* Side List */}
        {showList && (
          <div className="w-80 shrink-0 hidden lg:block">
            <Card className="h-[600px] overflow-hidden">
              <CardContent className="p-0 h-full flex flex-col">
                <div className="p-3 border-b bg-muted/30">
                  <p className="text-sm font-medium">นัดตรวจ ({withLocationCount})</p>
                </div>
                <div className="flex-1 overflow-y-auto">
                  {filteredInspections.length === 0 && (
                    <div className="p-6 text-center text-muted-foreground text-sm">
                      <MapPin className="h-8 w-8 mx-auto mb-2 opacity-40" />
                      ไม่พบนัดตรวจที่มีพิกัด
                    </div>
                  )}
                  {filteredInspections.map((insp: any) => {
                    const cfg = STATUS_COLORS[insp.status];
                    return (
                      <button
                        key={insp.id}
                        className={`w-full text-left p-3 border-b hover:bg-muted/50 transition-colors ${selectedInspection?.id === insp.id ? "bg-emerald-50 border-l-2 border-l-emerald-500" : ""}`}
                        onClick={() => focusInspection(insp)}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="font-mono text-xs font-medium">{insp.applicationNumber}</div>
                            <div className="text-sm truncate">{insp.applicantName || "—"}</div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                              <Calendar className="h-3 w-3" />
                              {new Date(insp.scheduledDate).toLocaleDateString("th-TH", { day: "numeric", month: "short" })}
                            </div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <User className="h-3 w-3" />
                              {insp.inspectorName || "ไม่ระบุ"}
                            </div>
                          </div>
                          <Badge className={`text-[10px] shrink-0 ${cfg?.bg || ""}`}>{cfg?.label || insp.status}</Badge>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
