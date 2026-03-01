import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "fs";
import { join } from "path";

const clientDir = join(__dirname, "..", "client", "src");
const serverDir = join(__dirname);

function readComponent(relativePath: string): string {
  return readFileSync(join(clientDir, relativePath), "utf-8");
}

function readServerFile(relativePath: string): string {
  return readFileSync(join(serverDir, relativePath), "utf-8");
}

describe("Phase 222: Inspection Enhancements - GPS Pin Picker, Dashboard, Photo Capture", () => {

  // ─── Feature 1: GPS Map Pin Picker in FieldInspectionPanel Schedule Dialog ───
  describe("GPS Map Pin Picker in Schedule Dialog", () => {
    const src = readComponent("components/FieldInspectionPanel.tsx");

    it("imports MapView component", () => {
      expect(src).toContain("MapView");
      expect(src).toContain("@/components/Map");
    });

    it("has showScheduleMap state for toggling map picker", () => {
      expect(src).toContain("showScheduleMap");
      expect(src).toContain("setShowScheduleMap");
    });

    it("has scheduleMapRef for map instance reference", () => {
      expect(src).toContain("scheduleMapRef");
    });

    it("has GPS coordinate fields in schedule form", () => {
      expect(src).toContain("locationLat");
      expect(src).toContain("locationLng");
    });

    it("has 'use current location' button using geolocation", () => {
      expect(src).toContain("navigator.geolocation");
      expect(src).toContain("getCurrentPosition");
    });

    it("renders MapView in the schedule dialog", () => {
      expect(src).toContain("<MapView");
      expect(src).toContain("onMapReady");
    });

    it("supports click-to-place marker on map", () => {
      expect(src).toContain("addListener");
      // Should update lat/lng on map click
      expect(src).toContain("setScheduleForm");
    });
  });

  // ─── Feature 2: Inspection Analytics Dashboard Enhancements ───
  describe("Inspection Analytics Dashboard Enhancements", () => {
    const src = readComponent("pages/InspectionAnalytics.tsx");

    it("imports MapView for GPS heatmap", () => {
      expect(src).toContain("MapView");
      expect(src).toContain("@/components/Map");
    });

    it("imports Download icon for CSV export", () => {
      expect(src).toContain("Download");
    });

    it("has CSV export function", () => {
      expect(src).toContain("handleExportCSV");
      expect(src).toContain("text/csv");
    });

    it("generates CSV with BOM for Thai encoding", () => {
      expect(src).toContain("\\uFEFF");
    });

    it("includes summary section in CSV", () => {
      expect(src).toContain("สรุปภาพรวม");
    });

    it("includes monthly trend in CSV", () => {
      expect(src).toContain("แนวโน้มรายเดือน");
    });

    it("includes province distribution in CSV", () => {
      expect(src).toContain("การกระจายตามจังหวัด");
    });

    it("includes inspector workload in CSV", () => {
      expect(src).toContain("ภาระงานเจ้าหน้าที่");
    });

    it("has export CSV button in header", () => {
      expect(src).toContain("ส่งออก CSV");
      expect(src).toContain("Export CSV");
    });

    it("renders GPS locations map when data available", () => {
      expect(src).toContain("gpsLocations");
      expect(src).toContain("แผนที่จุดตรวจสอบ");
      expect(src).toContain("Inspection Locations Map");
    });

    it("renders colored pins by inspection result", () => {
      expect(src).toContain("RESULT_PIN_COLORS");
      expect(src).toContain("AdvancedMarkerElement");
    });

    it("shows info window on marker click", () => {
      expect(src).toContain("InfoWindow");
      expect(src).toContain("infoWindow.open");
    });

    it("fits map bounds to all locations", () => {
      expect(src).toContain("fitBounds");
      expect(src).toContain("LatLngBounds");
    });

    it("shows result color legend below map", () => {
      expect(src).toContain("RESULT_COLORS");
      expect(src).toContain("RESULT_LABELS");
    });
  });

  // ─── Feature 2b: Backend GPS Locations Data ───
  describe("Backend GPS Locations in Analytics", () => {
    const dbSrc = readServerFile("db.ts");

    it("returns gpsLocations in getInspectionAnalytics", () => {
      expect(dbSrc).toContain("gpsLocations");
    });

    it("filters inspections with lat/lng for GPS locations", () => {
      expect(dbSrc).toContain("i.locationLat && i.locationLng");
    });

    it("includes applicationNumber in GPS location data", () => {
      expect(dbSrc).toContain("applicationNumber: i.applicationNumber");
    });

    it("includes result and status in GPS location data", () => {
      expect(dbSrc).toContain("result: i.result");
      expect(dbSrc).toContain("status: i.status");
    });

    it("provides empty gpsLocations array when no DB", () => {
      expect(dbSrc).toContain("gpsLocations: [],");
    });
  });

  // ─── Feature 3: Camera Photo Attachment in Inspection Result ───
  describe("Camera Photo Attachment in Inspection Result", () => {
    const src = readComponent("components/FieldInspectionPanel.tsx");

    it("has photo capture state", () => {
      expect(src).toContain("pendingPhotos");
      expect(src).toContain("setPendingPhotos");
    });

    it("has file input ref for camera", () => {
      expect(src).toContain("fileInputRef");
    });

    it("uses camera capture attribute for mobile", () => {
      expect(src).toContain('capture="environment"');
      expect(src).toContain('accept="image/*"');
    });

    it("compresses images on client side", () => {
      expect(src).toContain("canvas");
      expect(src).toContain("toDataURL");
    });

    it("shows thumbnail preview of captured photos", () => {
      expect(src).toContain("pendingPhotos.map");
      expect(src).toContain("URL.createObjectURL");
    });

    it("allows removing captured photos", () => {
      expect(src).toContain("removePhoto");
      expect(src).toContain("prev.filter");
    });

    it("uses uploadAttachment mutation for photo upload", () => {
      expect(src).toContain("uploadAttachmentMut");
      expect(src).toContain("inspection.uploadAttachment");
    });

    it("uploads photos after recording result", () => {
      // After successful result recording, photos are uploaded
      expect(src).toContain("uploadAttachmentMut.mutateAsync");
    });
  });

  // ─── Feature 3b: Inspection Reminder Scheduler ───
  describe("Inspection Reminder Scheduler", () => {
    it("scheduler file exists", () => {
      const exists = existsSync(join(serverDir, "inspectionReminderScheduler.ts"));
      expect(exists).toBe(true);
    });

    const src = readServerFile("inspectionReminderScheduler.ts");

    it("checks for inspections scheduled tomorrow", () => {
      expect(src).toContain("getUpcomingInspections");
    });

    it("creates notifications for upcoming inspections", () => {
      expect(src).toContain("createNotification");
    });

    it("sends push notifications for reminders", () => {
      expect(src).toContain("sendPushNotification");
    });

    it("notifies both inspector and applicant", () => {
      expect(src).toContain("inspectorId");
      expect(src).toContain("applicantId");
    });

    it("runs on a 6-hour interval", () => {
      expect(src).toContain("6 * 60 * 60 * 1000");
    });

    it("is registered in server startup", () => {
      const indexSrc = readFileSync(join(serverDir, "_core/index.ts"), "utf-8");
      expect(indexSrc).toContain("inspectionReminderScheduler");
    });
  });

  // ─── Individual Map Pins in FieldInspectionPanel ───
  describe("Individual Inspection Map Pins", () => {
    const src = readComponent("components/FieldInspectionPanel.tsx");

    it("shows mini map for inspections with GPS coordinates", () => {
      expect(src).toContain("locationLat");
      expect(src).toContain("locationLng");
      expect(src).toContain("<MapView");
    });

    it("has overview map showing all inspection locations", () => {
      // Should have multiple MapView instances - individual + overview
      const mapViewCount = (src.match(/<MapView/g) || []).length;
      expect(mapViewCount).toBeGreaterThanOrEqual(2);
    });
  });
});
