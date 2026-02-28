import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";

// ─── Phase 200: Dashboard Analytics Tests ───

const serverDir = path.resolve(__dirname);
const clientDir = path.resolve(__dirname, "../client/src");

function readFile(filePath: string): string {
  return fs.readFileSync(filePath, "utf-8");
}

describe("Phase 200: Dashboard Analytics", () => {
  describe("Backend - DB Helper: getInspectionAnalytics", () => {
    const dbCode = readFile(path.join(serverDir, "db.ts"));

    it("should export getInspectionAnalytics function", () => {
      expect(dbCode).toContain("export async function getInspectionAnalytics");
    });

    it("should accept optional startDate and endDate parameters", () => {
      const fnStart = dbCode.indexOf("export async function getInspectionAnalytics");
      const fnSignature = dbCode.substring(fnStart, fnStart + 200);
      expect(fnSignature).toContain("startDate?: Date");
      expect(fnSignature).toContain("endDate?: Date");
    });

    it("should return summary with total, completed, scheduled, inProgress, cancelled", () => {
      expect(dbCode).toContain("summary:");
      expect(dbCode).toContain("total, completed, scheduled, inProgress, cancelled");
    });

    it("should calculate passRate from completed inspections", () => {
      expect(dbCode).toContain("passRate");
      expect(dbCode).toContain("passedCount / completed");
    });

    it("should calculate avgPerMonth", () => {
      expect(dbCode).toContain("avgPerMonth");
    });

    it("should calculate avgCompletionDays", () => {
      expect(dbCode).toContain("avgCompletionDays");
    });

    it("should return monthlyTrend with month, total, completed, passed, failed", () => {
      expect(dbCode).toContain("monthlyTrend:");
      expect(dbCode).toContain("DATE_FORMAT(scheduledDate, '%Y-%m')");
    });

    it("should return resultDistribution grouped by result", () => {
      expect(dbCode).toContain("resultDistribution:");
    });

    it("should return statusDistribution grouped by status", () => {
      expect(dbCode).toContain("statusDistribution:");
    });

    it("should return provinceDistribution with passed/failed counts", () => {
      expect(dbCode).toContain("provinceDistribution:");
    });

    it("should return inspectorWorkload sorted by total desc", () => {
      expect(dbCode).toContain("inspectorWorkload:");
      expect(dbCode).toContain("sort((a, b) => b.total - a.total)");
    });

    it("should return weekdayDistribution using DAYOFWEEK", () => {
      expect(dbCode).toContain("weekdayDistribution:");
      expect(dbCode).toContain("DAYOFWEEK(scheduledDate)");
    });

    it("should handle empty database gracefully", () => {
      const fnStart = dbCode.indexOf("export async function getInspectionAnalytics");
      const fnBody = dbCode.substring(fnStart, fnStart + 500);
      expect(fnBody).toContain("if (!db) return");
    });

    it("should filter by date range when provided", () => {
      expect(dbCode).toContain("gte(siteInspections.scheduledDate, startDate)");
      expect(dbCode).toContain("lte(siteInspections.scheduledDate, endDate)");
    });
  });

  describe("Backend - Router: inspectionAnalytics", () => {
    const routerCode = readFile(path.join(serverDir, "routers.ts"));

    it("should have inspectionAnalytics router", () => {
      expect(routerCode).toContain("inspectionAnalytics: router(");
    });

    it("should have overview procedure", () => {
      expect(routerCode).toContain("overview: protectedProcedure");
    });

    it("should accept optional startDate and endDate", () => {
      const analyticsStart = routerCode.indexOf("inspectionAnalytics:");
      const section = routerCode.substring(analyticsStart, analyticsStart + 500);
      expect(section).toContain("startDate: z.date().optional()");
      expect(section).toContain("endDate: z.date().optional()");
    });

    it("should call getInspectionAnalytics", () => {
      expect(routerCode).toContain("getInspectionAnalytics");
    });

    it("should import getInspectionAnalytics from db", () => {
      const importSection = routerCode.substring(0, routerCode.indexOf("} from \"./db\"") + 20);
      expect(importSection).toContain("getInspectionAnalytics");
    });
  });

  describe("Frontend - InspectionAnalytics Page", () => {
    const pageCode = readFile(path.join(clientDir, "pages/InspectionAnalytics.tsx"));

    it("should import recharts components", () => {
      expect(pageCode).toContain("BarChart");
      expect(pageCode).toContain("LineChart");
      expect(pageCode).toContain("PieChart");
      expect(pageCode).toContain("RadarChart");
      expect(pageCode).toContain("ComposedChart");
      expect(pageCode).toContain("ResponsiveContainer");
    });

    it("should have time range filter with options", () => {
      expect(pageCode).toContain("timeRange");
      expect(pageCode).toContain("3m");
      expect(pageCode).toContain("6m");
      expect(pageCode).toContain("1y");
      expect(pageCode).toContain("ytd");
    });

    it("should query inspectionAnalytics.overview", () => {
      expect(pageCode).toContain("trpc.inspectionAnalytics.overview.useQuery");
    });

    it("should display KPI cards for total, completed, pass rate, avg/month", () => {
      expect(pageCode).toContain("KPICard");
      expect(pageCode).toContain("ทั้งหมด");
      expect(pageCode).toContain("เสร็จสิ้น");
      expect(pageCode).toContain("อัตราผ่าน");
      expect(pageCode).toContain("เฉลี่ย/เดือน");
    });

    it("should display additional KPI cards for scheduled, in progress, cancelled, avg duration", () => {
      expect(pageCode).toContain("รอดำเนินการ");
      expect(pageCode).toContain("กำลังดำเนินการ");
      expect(pageCode).toContain("ยกเลิก");
      expect(pageCode).toContain("เวลาเฉลี่ย");
    });

    it("should have monthly trend chart with ComposedChart", () => {
      expect(pageCode).toContain("แนวโน้มรายเดือน");
      expect(pageCode).toContain("monthlyData");
    });

    it("should have status distribution pie chart", () => {
      expect(pageCode).toContain("statusData");
      expect(pageCode).toContain("สถานะ");
    });

    it("should have result distribution pie chart", () => {
      expect(pageCode).toContain("resultData");
      expect(pageCode).toContain("ผลการตรวจ");
    });

    it("should have weekday radar chart", () => {
      expect(pageCode).toContain("weekdayData");
      expect(pageCode).toContain("การกระจายตามวัน");
      expect(pageCode).toContain("RadarChart");
    });

    it("should have inspector workload horizontal bar chart", () => {
      expect(pageCode).toContain("workloadData");
      expect(pageCode).toContain("ภาระงานเจ้าหน้าที่");
      expect(pageCode).toContain("layout=\"vertical\"");
    });

    it("should have province distribution chart", () => {
      expect(pageCode).toContain("provinceData");
      expect(pageCode).toContain("การกระจายตามจังหวัด");
    });

    it("should show loading skeletons while data loads", () => {
      expect(pageCode).toContain("isLoading");
      expect(pageCode).toContain("Skeleton");
      expect(pageCode).toContain("ChartSkeleton");
    });

    it("should handle empty data states", () => {
      expect(pageCode).toContain("ยังไม่มีข้อมูล");
    });

    it("should have custom tooltip component", () => {
      expect(pageCode).toContain("CustomTooltip");
    });

    it("should define STATUS_COLORS and RESULT_COLORS", () => {
      expect(pageCode).toContain("STATUS_COLORS");
      expect(pageCode).toContain("RESULT_COLORS");
    });

    it("should define Thai labels for statuses and results", () => {
      expect(pageCode).toContain("STATUS_LABELS");
      expect(pageCode).toContain("RESULT_LABELS");
      expect(pageCode).toContain("นัดหมาย");
      expect(pageCode).toContain("ผ่าน");
      expect(pageCode).toContain("ไม่ผ่าน");
    });

    it("should define WEEKDAY_LABELS in Thai", () => {
      expect(pageCode).toContain("WEEKDAY_LABELS");
      expect(pageCode).toContain("จ.");
      expect(pageCode).toContain("อ.");
    });

    it("should use memoized data transformations", () => {
      expect(pageCode).toContain("useMemo");
    });
  });

  describe("Navigation & Routing", () => {
    it("should have route for /inspections/analytics in App.tsx", () => {
      const appCode = readFile(path.join(clientDir, "App.tsx"));
      expect(appCode).toContain("/inspections/analytics");
      expect(appCode).toContain("InspectionAnalytics");
    });

    it("should have nav item in DashboardLayout", () => {
      const layoutCode = readFile(path.join(clientDir, "components/DashboardLayout.tsx"));
      expect(layoutCode).toContain("nav.inspectionAnalytics");
      expect(layoutCode).toContain("/inspections/analytics");
    });

    it("should have i18n key for nav.inspectionAnalytics", () => {
      const i18nCode = readFile(path.join(clientDir, "lib/i18n.tsx"));
      expect(i18nCode).toContain("nav.inspectionAnalytics");
      expect(i18nCode).toContain("วิเคราะห์การตรวจพื้นที่");
      expect(i18nCode).toContain("Inspection Analytics");
    });

    it("should use TrendingUp icon for analytics nav item", () => {
      const layoutCode = readFile(path.join(clientDir, "components/DashboardLayout.tsx"));
      const analyticsLine = layoutCode.split("\n").find(l => l.includes("inspectionAnalytics"));
      expect(analyticsLine).toContain("TrendingUp");
    });
  });
});
