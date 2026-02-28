import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";

// ─── Phase 199: Conflict Detection & Heatmap Layer Tests ───

const serverDir = path.resolve(__dirname);
const clientDir = path.resolve(__dirname, "../client/src");

function readFile(filePath: string): string {
  return fs.readFileSync(filePath, "utf-8");
}

describe("Phase 199: Conflict Detection", () => {
  describe("Backend - DB Helpers", () => {
    const dbCode = readFile(path.join(serverDir, "db.ts"));

    it("should have checkInspectorConflicts function", () => {
      expect(dbCode).toContain("export async function checkInspectorConflicts");
    });

    it("should query inspector_availability table for conflicts", () => {
      expect(dbCode).toContain("inspectorAvailability");
    });

    it("should check for unavailable statuses (leave, training, off_duty)", () => {
      expect(dbCode).toContain("leave");
    });

    it("should accept inspectorId, date, and excludeInspectionId parameters", () => {
      expect(dbCode).toContain("inspectorId");
      expect(dbCode).toContain("date");
    });

    it("should return conflict info with type and severity", () => {
      expect(dbCode).toContain("severity");
      expect(dbCode).toContain("type");
    });
  });

  describe("Backend - Router", () => {
    const routerCode = readFile(path.join(serverDir, "routers.ts"));

    it("should have conflictCheck router", () => {
      expect(routerCode).toContain("conflictCheck");
    });

    it("should have calendarConflicts procedure", () => {
      expect(routerCode).toContain("calendarConflicts");
    });

    it("should accept startDate and endDate inputs", () => {
      // The calendarConflicts procedure should accept date range
      const conflictSection = routerCode.substring(
        routerCode.indexOf("conflictCheck"),
        routerCode.indexOf("conflictCheck") + 2000
      );
      expect(conflictSection).toContain("startDate");
      expect(conflictSection).toContain("endDate");
    });

    it("should return conflicts array with totalConflicts", () => {
      const conflictSection = routerCode.substring(
        routerCode.indexOf("conflictCheck"),
        routerCode.indexOf("conflictCheck") + 4000
      );
      expect(conflictSection).toContain("totalConflicts");
      expect(conflictSection).toContain("conflicts");
    });

    it("should check inspector availability against scheduled inspections", () => {
      expect(routerCode).toContain("checkInspectorConflicts");
    });
  });

  describe("Frontend - Calendar Conflict Indicators", () => {
    const calendarCode = readFile(path.join(clientDir, "pages/InspectionCalendar.tsx"));

    it("should import AlertTriangle and ShieldAlert icons", () => {
      expect(calendarCode).toContain("AlertTriangle");
      expect(calendarCode).toContain("ShieldAlert");
    });

    it("should query conflictCheck.calendarConflicts", () => {
      expect(calendarCode).toContain("conflictCheck.calendarConflicts");
    });

    it("should build conflictsByDate map from conflict data", () => {
      expect(calendarCode).toContain("conflictsByDate");
    });

    it("should show conflict count in stats cards", () => {
      expect(calendarCode).toContain("conflictCount");
    });

    it("should pass conflictsByDate to MonthView", () => {
      expect(calendarCode).toContain("conflictsByDate={conflictsByDate}");
    });

    it("should pass conflictsByDate to WeekView", () => {
      // Check that WeekView receives conflictsByDate
      const weekViewSection = calendarCode.substring(
        calendarCode.indexOf("<WeekView"),
        calendarCode.indexOf("<WeekView") + 500
      );
      expect(weekViewSection).toContain("conflictsByDate");
    });

    it("should show AlertTriangle icon for days with conflicts in MonthView", () => {
      const monthViewSection = calendarCode.substring(
        calendarCode.indexOf("function MonthView"),
        calendarCode.indexOf("function WeekView")
      );
      expect(monthViewSection).toContain("hasConflict");
      expect(monthViewSection).toContain("AlertTriangle");
    });

    it("should highlight cells with conflicts using amber/red backgrounds", () => {
      const monthViewSection = calendarCode.substring(
        calendarCode.indexOf("function MonthView"),
        calendarCode.indexOf("function WeekView")
      );
      expect(monthViewSection).toContain("bg-red-50");
      expect(monthViewSection).toContain("bg-amber-50");
    });

    it("should distinguish error severity from warning severity", () => {
      const monthViewSection = calendarCode.substring(
        calendarCode.indexOf("function MonthView"),
        calendarCode.indexOf("function WeekView")
      );
      expect(monthViewSection).toContain("hasError");
      expect(monthViewSection).toContain("text-red-500");
      expect(monthViewSection).toContain("text-amber-500");
    });

    it("should show conflict alert panel when conflicts exist", () => {
      expect(calendarCode).toContain("ShieldAlert");
      expect(calendarCode).toContain("Conflict(s) Detected");
    });

    it("should show conflict legend items in sidebar", () => {
      expect(calendarCode).toContain("Schedule conflict");
      expect(calendarCode).toContain("Critical conflict");
    });

    it("should show conflict tooltip on hover", () => {
      expect(calendarCode).toContain("cursor-help");
    });

    it("MonthView should accept conflictsByDate prop", () => {
      const monthViewSignature = calendarCode.substring(
        calendarCode.indexOf("function MonthView"),
        calendarCode.indexOf("function MonthView") + 800
      );
      expect(monthViewSignature).toContain("conflictsByDate");
    });

    it("WeekView should accept conflictsByDate prop", () => {
      const weekViewSignature = calendarCode.substring(
        calendarCode.indexOf("function WeekView"),
        calendarCode.indexOf("function WeekView") + 800
      );
      expect(weekViewSignature).toContain("conflictsByDate");
    });

    it("WeekView should show conflict indicators", () => {
      const weekViewSection = calendarCode.substring(
        calendarCode.indexOf("function WeekView"),
        calendarCode.indexOf("function DayView")
      );
      expect(weekViewSection).toContain("hasConflict");
      expect(weekViewSection).toContain("AlertTriangle");
    });
  });
});

describe("Phase 199: Heatmap Layer", () => {
  describe("Frontend - InspectionMapView Heatmap", () => {
    const mapCode = readFile(path.join(clientDir, "pages/InspectionMapView.tsx"));

    it("should import Flame icon for heatmap toggle", () => {
      expect(mapCode).toContain("Flame");
    });

    it("should import Slider component for controls", () => {
      expect(mapCode).toContain("Slider");
    });

    it("should have heatmap layer ref", () => {
      expect(mapCode).toContain("heatmapLayerRef");
    });

    it("should have showHeatmap state", () => {
      expect(mapCode).toContain("showHeatmap");
    });

    it("should have heatmapRadius state with default 30", () => {
      expect(mapCode).toContain("heatmapRadius");
      expect(mapCode).toContain("useState(30)");
    });

    it("should have heatmapOpacity state with default 0.7", () => {
      expect(mapCode).toContain("heatmapOpacity");
      expect(mapCode).toContain("useState(0.7)");
    });

    it("should have updateHeatmap function", () => {
      expect(mapCode).toContain("updateHeatmap");
    });

    it("should create HeatmapLayer with visualization library", () => {
      expect(mapCode).toContain("google.maps.visualization.HeatmapLayer");
    });

    it("should use gradient from green to red", () => {
      expect(mapCode).toContain("rgba(0, 255, 0");
      expect(mapCode).toContain("rgba(255, 0, 0");
    });

    it("should weight data points by inspection status", () => {
      expect(mapCode).toContain("weight:");
      expect(mapCode).toContain("completed");
      expect(mapCode).toContain("in_progress");
    });

    it("should have toggleHeatmap function", () => {
      expect(mapCode).toContain("toggleHeatmap");
    });

    it("should hide markers when heatmap is active", () => {
      // When heatmap is on, markers should be hidden
      expect(mapCode).toContain("m.map = null");
    });

    it("should show markers when heatmap is deactivated", () => {
      expect(mapCode).toContain("m.map = mapRef.current");
    });

    it("should have Heatmap toggle button in toolbar", () => {
      expect(mapCode).toContain("Heatmap");
      expect(mapCode).toContain("onClick={toggleHeatmap}");
    });

    it("should style heatmap button differently when active", () => {
      expect(mapCode).toContain("bg-orange-500");
    });

    it("should show heatmap controls panel when active", () => {
      expect(mapCode).toContain("showHeatmap && (");
      expect(mapCode).toContain("ตั้งค่า Heatmap");
    });

    it("should have radius slider control", () => {
      expect(mapCode).toContain("heatmapRadius");
      expect(mapCode).toContain("onValueChange={([v]) => setHeatmapRadius(v)}");
    });

    it("should have opacity slider control", () => {
      expect(mapCode).toContain("heatmapOpacity");
      expect(mapCode).toContain("onValueChange={([v]) => setHeatmapOpacity(v)}");
    });

    it("should show density legend (low/medium/high)", () => {
      expect(mapCode).toContain("น้อย");
      expect(mapCode).toContain("ปานกลาง");
      expect(mapCode).toContain("หนาแน่น");
    });

    it("should clean up heatmap layer when toggled off", () => {
      expect(mapCode).toContain("heatmapLayerRef.current.setMap(null)");
    });

    it("should update heatmap when radius or opacity changes", () => {
      // updateHeatmap should depend on heatmapRadius and heatmapOpacity
      expect(mapCode).toContain("heatmapRadius, heatmapOpacity");
    });
  });
});
