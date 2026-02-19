import { MapView } from "@/components/Map";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Map, TreePine, Layers, Info, ZoomIn, ZoomOut, LocateFixed } from "lucide-react";
import { useRef, useState, useCallback } from "react";

// Sample forest reserve boundary data (simplified polygons for demonstration)
const FOREST_RESERVES = [
  {
    id: "mae_chaem",
    name: "ป่าสงวนแห่งชาติป่าแม่แจ่ม",
    nameEn: "Mae Chaem National Forest Reserve",
    province: "เชียงใหม่",
    center: { lat: 18.4972, lng: 98.3731 },
    area: 625000,
    color: "#16a34a",
    boundary: [
      { lat: 18.55, lng: 98.30 }, { lat: 18.55, lng: 98.44 },
      { lat: 18.44, lng: 98.44 }, { lat: 18.44, lng: 98.30 },
    ],
  },
  {
    id: "mae_yom",
    name: "ป่าสงวนแห่งชาติป่าแม่ยม",
    nameEn: "Mae Yom National Forest Reserve",
    province: "แพร่",
    center: { lat: 18.15, lng: 100.15 },
    area: 412000,
    color: "#15803d",
    boundary: [
      { lat: 18.20, lng: 100.10 }, { lat: 18.20, lng: 100.20 },
      { lat: 18.10, lng: 100.20 }, { lat: 18.10, lng: 100.10 },
    ],
  },
  {
    id: "salween",
    name: "ป่าสงวนแห่งชาติป่าสาลวิน",
    nameEn: "Salween National Forest Reserve",
    province: "แม่ฮ่องสอน",
    center: { lat: 17.95, lng: 97.95 },
    area: 870000,
    color: "#166534",
    boundary: [
      { lat: 18.05, lng: 97.85 }, { lat: 18.05, lng: 98.05 },
      { lat: 17.85, lng: 98.05 }, { lat: 17.85, lng: 97.85 },
    ],
  },
  {
    id: "thung_salaeng",
    name: "ป่าสงวนแห่งชาติป่าทุ่งแสลงหลวง",
    nameEn: "Thung Salaeng Luang National Forest Reserve",
    province: "พิษณุโลก",
    center: { lat: 16.8333, lng: 100.8833 },
    area: 789000,
    color: "#14532d",
    boundary: [
      { lat: 16.90, lng: 100.80 }, { lat: 16.90, lng: 100.96 },
      { lat: 16.76, lng: 100.96 }, { lat: 16.76, lng: 100.80 },
    ],
  },
  {
    id: "phu_khiao",
    name: "ป่าสงวนแห่งชาติป่าภูเขียว",
    nameEn: "Phu Khiao National Forest Reserve",
    province: "ชัยภูมิ",
    center: { lat: 16.40, lng: 101.75 },
    area: 156000,
    color: "#22c55e",
    boundary: [
      { lat: 16.45, lng: 101.70 }, { lat: 16.45, lng: 101.80 },
      { lat: 16.35, lng: 101.80 }, { lat: 16.35, lng: 101.70 },
    ],
  },
  {
    id: "khao_luang",
    name: "ป่าสงวนแห่งชาติป่าเขาหลวง",
    nameEn: "Khao Luang National Forest Reserve",
    province: "นครศรีธรรมราช",
    center: { lat: 8.4167, lng: 99.7833 },
    area: 356000,
    color: "#4ade80",
    boundary: [
      { lat: 8.47, lng: 99.73 }, { lat: 8.47, lng: 99.83 },
      { lat: 8.36, lng: 99.83 }, { lat: 8.36, lng: 99.73 },
    ],
  },
  {
    id: "kaeng_krachan",
    name: "ป่าสงวนแห่งชาติป่าแก่งกระจาน",
    nameEn: "Kaeng Krachan National Forest Reserve",
    province: "เพชรบุรี",
    center: { lat: 12.80, lng: 99.45 },
    area: 290000,
    color: "#059669",
    boundary: [
      { lat: 12.88, lng: 99.38 }, { lat: 12.88, lng: 99.52 },
      { lat: 12.72, lng: 99.52 }, { lat: 12.72, lng: 99.38 },
    ],
  },
  {
    id: "dong_yai",
    name: "ป่าสงวนแห่งชาติป่าดงใหญ่",
    nameEn: "Dong Yai National Forest Reserve",
    province: "บุรีรัมย์",
    center: { lat: 14.50, lng: 103.00 },
    area: 313000,
    color: "#10b981",
    boundary: [
      { lat: 14.56, lng: 102.93 }, { lat: 14.56, lng: 103.07 },
      { lat: 14.44, lng: 103.07 }, { lat: 14.44, lng: 102.93 },
    ],
  },
];

type Props = {
  province?: string;
  onLocationSelect?: (lat: number, lng: number) => void;
  selectedLocation?: { lat: number; lng: number } | null;
  compact?: boolean;
};

export function ForestMapOverlay({ province, onLocationSelect, selectedLocation, compact = false }: Props) {
  const { language } = useI18n();
  const mapRef = useRef<google.maps.Map | null>(null);
  const polygonsRef = useRef<google.maps.Polygon[]>([]);
  const markerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(null);
  const [showOverlay, setShowOverlay] = useState(true);
  const [selectedReserve, setSelectedReserve] = useState<typeof FOREST_RESERVES[0] | null>(null);

  const handleMapReady = useCallback((map: google.maps.Map) => {
    mapRef.current = map;

    // Draw forest reserve boundaries
    FOREST_RESERVES.forEach((reserve) => {
      const polygon = new google.maps.Polygon({
        paths: reserve.boundary,
        strokeColor: reserve.color,
        strokeOpacity: 0.8,
        strokeWeight: 2,
        fillColor: reserve.color,
        fillOpacity: 0.25,
        map: showOverlay ? map : undefined,
      });

      polygon.addListener("click", (e: google.maps.MapMouseEvent) => {
        setSelectedReserve(reserve);
        
        // Also allow pin placement on forest reserve areas
        if (e.latLng && onLocationSelect) {
          const lat = e.latLng.lat();
          const lng = e.latLng.lng();
          onLocationSelect(lat, lng);

          // Update marker
          if (markerRef.current) {
            markerRef.current.position = { lat, lng };
          } else {
            const pinDiv = document.createElement("div");
            pinDiv.innerHTML = `<div style="width: 24px; height: 24px; background: #dc2626; border: 3px solid white; border-radius: 50%; box-shadow: 0 2px 6px rgba(0,0,0,0.4);"></div>`;
            markerRef.current = new google.maps.marker.AdvancedMarkerElement({
              map,
              position: { lat, lng },
              content: pinDiv,
            });
          }
        }
      });

      polygonsRef.current.push(polygon);

      // Add label marker at center
      const labelDiv = document.createElement("div");
      labelDiv.innerHTML = `<div style="background: ${reserve.color}; color: white; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: 600; white-space: nowrap; box-shadow: 0 1px 3px rgba(0,0,0,0.3);">${language === "th" ? reserve.name.replace("ป่าสงวนแห่งชาติ", "") : reserve.nameEn.replace(" National Forest Reserve", "")}</div>`;

      new google.maps.marker.AdvancedMarkerElement({
        map,
        position: reserve.center,
        content: labelDiv,
      });
    });

    // Click to select location
    map.addListener("click", (e: google.maps.MapMouseEvent) => {
      if (e.latLng && onLocationSelect) {
        const lat = e.latLng.lat();
        const lng = e.latLng.lng();
        onLocationSelect(lat, lng);

        // Update marker
        if (markerRef.current) {
          markerRef.current.position = { lat, lng };
        } else {
          const pinDiv = document.createElement("div");
          pinDiv.innerHTML = `<div style="width: 24px; height: 24px; background: #dc2626; border: 3px solid white; border-radius: 50%; box-shadow: 0 2px 6px rgba(0,0,0,0.4);"></div>`;
          markerRef.current = new google.maps.marker.AdvancedMarkerElement({
            map,
            position: { lat, lng },
            content: pinDiv,
          });
        }

        // Check if inside any forest reserve
        const insideReserve = FOREST_RESERVES.find((reserve) => {
          const poly = new google.maps.Polygon({ paths: reserve.boundary });
          return google.maps.geometry.poly.containsLocation(e.latLng!, poly);
        });

        if (insideReserve) {
          setSelectedReserve(insideReserve);
        } else {
          setSelectedReserve(null);
        }
      }
    });

    // If province is provided, try to center on matching reserve
    if (province) {
      const match = FOREST_RESERVES.find(
        (r) => r.province === province || r.province.includes(province)
      );
      if (match) {
        map.panTo(match.center);
        map.setZoom(10);
      }
    }

    // If selectedLocation is provided, add marker
    if (selectedLocation) {
      const pinDiv = document.createElement("div");
      pinDiv.innerHTML = `<div style="width: 24px; height: 24px; background: #dc2626; border: 3px solid white; border-radius: 50%; box-shadow: 0 2px 6px rgba(0,0,0,0.4);"></div>`;
      markerRef.current = new google.maps.marker.AdvancedMarkerElement({
        map,
        position: selectedLocation,
        content: pinDiv,
      });
    }
  }, [province, selectedLocation, onLocationSelect, showOverlay, language]);

  const toggleOverlay = () => {
    setShowOverlay(!showOverlay);
    polygonsRef.current.forEach((p) => {
      p.setMap(showOverlay ? null : mapRef.current);
    });
  };

  const formatArea = (rai: number) => {
    if (rai >= 1000000) return `${(rai / 1000000).toFixed(2)} ${language === "th" ? "ล้านไร่" : "M Rai"}`;
    return `${rai.toLocaleString()} ${language === "th" ? "ไร่" : "Rai"}`;
  };

  return (
    <Card className={compact ? "" : ""}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Map className="h-4 w-4 text-green-600" />
            {language === "th" ? "แผนที่แนวเขตป่าสงวน" : "Forest Reserve Boundary Map"}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant={showOverlay ? "default" : "outline"}
              size="sm"
              onClick={toggleOverlay}
              className={`h-7 text-xs gap-1 ${showOverlay ? "bg-green-600 hover:bg-green-700 text-white" : ""}`}
            >
              <Layers className="h-3 w-3" />
              {language === "th" ? "แนวเขต" : "Boundaries"}
            </Button>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          {language === "th"
            ? "คลิกบนแผนที่เพื่อเลือกตำแหน่งพื้นที่ขอใช้ประโยชน์ พื้นที่สีเขียวคือเขตป่าสงวนแห่งชาติ"
            : "Click on the map to select your area location. Green areas indicate National Forest Reserves."}
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className={`rounded-xl overflow-hidden border ${compact ? "h-[300px]" : "h-[400px]"}`}>
          <MapView
            initialCenter={{ lat: 13.7563, lng: 100.5018 }}
            initialZoom={6}
            onMapReady={handleMapReady}
          />
        </div>

        {/* Selected Reserve Info */}
        {selectedReserve && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <TreePine className="h-4 w-4 text-green-700 mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-green-900">
                  {language === "th" ? selectedReserve.name : selectedReserve.nameEn}
                </p>
                <div className="flex flex-wrap gap-2 mt-1.5">
                  <Badge variant="secondary" className="text-[10px] bg-green-100 text-green-800">
                    {selectedReserve.province}
                  </Badge>
                  <Badge variant="secondary" className="text-[10px] bg-green-100 text-green-800">
                    {formatArea(selectedReserve.area)}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Selected Location */}
        {selectedLocation && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-center gap-2">
              <LocateFixed className="h-4 w-4 text-blue-600 shrink-0" />
              <div className="text-sm">
                <span className="font-medium text-blue-900">
                  {language === "th" ? "ตำแหน่งที่เลือก: " : "Selected Location: "}
                </span>
                <span className="text-blue-700">
                  {selectedLocation.lat.toFixed(6)}, {selectedLocation.lng.toFixed(6)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Legend */}
        <div className="flex flex-wrap gap-3 text-[11px] text-muted-foreground pt-1">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm bg-green-500/30 border border-green-600" />
            {language === "th" ? "เขตป่าสงวนแห่งชาติ" : "National Forest Reserve"}
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-600 border-2 border-white shadow-sm" />
            {language === "th" ? "ตำแหน่งที่เลือก" : "Selected Location"}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
