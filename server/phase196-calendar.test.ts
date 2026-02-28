import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";

// ─── Backend: Calendar DB Helpers ───
describe("Phase 196: Inspection Calendar - DB Helpers", () => {
  const dbCode = readFileSync(resolve(__dirname, "db.ts"), "utf-8");

  it("should export getInspectionsForCalendar function", () => {
    expect(dbCode).toContain("export async function getInspectionsForCalendar");
  });

  it("getInspectionsForCalendar should accept startDate, endDate, and optional inspectorId", () => {
    expect(dbCode).toContain("getInspectionsForCalendar(startDate: Date, endDate: Date, inspectorId?: number)");
  });

  it("should filter by date range using gte and lte", () => {
    const fnStart = dbCode.indexOf("function getInspectionsForCalendar");
    const fnEnd = dbCode.indexOf("}", dbCode.indexOf("orderBy(asc", fnStart));
    const fnBody = dbCode.substring(fnStart, fnEnd);
    expect(fnBody).toContain("gte(siteInspections.scheduledDate, startDate)");
    expect(fnBody).toContain("lte(siteInspections.scheduledDate, endDate)");
  });

  it("should optionally filter by inspectorId", () => {
    const fnStart = dbCode.indexOf("function getInspectionsForCalendar");
    const fnEnd = dbCode.indexOf("}", dbCode.indexOf("orderBy(asc", fnStart));
    const fnBody = dbCode.substring(fnStart, fnEnd);
    expect(fnBody).toContain("if (inspectorId)");
    expect(fnBody).toContain("eq(siteInspections.inspectorId, inspectorId)");
  });

  it("should export getInspectorWorkloadSummary function", () => {
    expect(dbCode).toContain("export async function getInspectorWorkloadSummary");
  });

  it("getInspectorWorkloadSummary should group by inspector and count statuses", () => {
    const fnStart = dbCode.indexOf("function getInspectorWorkloadSummary");
    const fnEnd = dbCode.indexOf("export async function", fnStart + 10);
    const fnBody = dbCode.substring(fnStart, fnEnd);
    expect(fnBody).toContain("workloadMap");
    expect(fnBody).toContain("inspectorId");
    expect(fnBody).toContain("total");
    expect(fnBody).toContain("scheduled");
    expect(fnBody).toContain("completed");
    expect(fnBody).toContain("cancelled");
  });

  it("should export getInspectionDaySummary function", () => {
    expect(dbCode).toContain("export async function getInspectionDaySummary");
  });

  it("getInspectionDaySummary should group by date", () => {
    const fnStart = dbCode.indexOf("function getInspectionDaySummary");
    const fnBody = dbCode.substring(fnStart, fnStart + 800);
    expect(fnBody).toContain("dayMap");
    expect(fnBody).toContain("dateKey");
    expect(fnBody).toContain("toISOString().split");
  });
});

// ─── Backend: Calendar Router Procedures ───
describe("Phase 196: Inspection Calendar - Router Procedures", () => {
  const routerCode = readFileSync(resolve(__dirname, "routers.ts"), "utf-8");

  it("should have inspection.calendar procedure", () => {
    expect(routerCode).toContain("calendar: protectedProcedure");
  });

  it("calendar procedure should accept startDate and endDate", () => {
    const calIdx = routerCode.indexOf("// ─── Calendar View ───");
    const calBlock = routerCode.substring(calIdx, calIdx + 300);
    expect(calBlock).toContain("startDate: z.date()");
    expect(calBlock).toContain("endDate: z.date()");
    expect(calBlock).toContain("inspectorId: z.number().optional()");
  });

  it("should have inspection.inspectorWorkload procedure", () => {
    expect(routerCode).toContain("inspectorWorkload: protectedProcedure");
  });

  it("should have inspection.daySummary procedure", () => {
    expect(routerCode).toContain("daySummary: protectedProcedure");
  });

  it("calendar procedure should call getInspectionsForCalendar", () => {
    expect(routerCode).toContain("getInspectionsForCalendar(input.startDate, input.endDate");
  });

  it("inspectorWorkload procedure should call getInspectorWorkloadSummary", () => {
    expect(routerCode).toContain("getInspectorWorkloadSummary(input.startDate, input.endDate)");
  });

  it("daySummary procedure should call getInspectionDaySummary", () => {
    expect(routerCode).toContain("getInspectionDaySummary(input.startDate, input.endDate)");
  });
});

// ─── Frontend: InspectionCalendar Page ───
describe("Phase 196: Inspection Calendar - Frontend Page", () => {
  const pageCode = readFileSync(resolve(__dirname, "../client/src/pages/InspectionCalendar.tsx"), "utf-8");

  it("should export default InspectionCalendar component", () => {
    expect(pageCode).toContain("export default function InspectionCalendar()");
  });

  it("should have month, week, and day view modes", () => {
    expect(pageCode).toContain("type ViewMode = \"month\" | \"week\" | \"day\"");
  });

  it("should use trpc.inspection.calendar.useQuery", () => {
    expect(pageCode).toContain("trpc.inspection.calendar.useQuery");
  });

  it("should use trpc.inspection.inspectorWorkload.useQuery", () => {
    expect(pageCode).toContain("trpc.inspection.inspectorWorkload.useQuery");
  });

  it("should have MonthView component", () => {
    expect(pageCode).toContain("function MonthView(");
  });

  it("should have WeekView component", () => {
    expect(pageCode).toContain("function WeekView(");
  });

  it("should have DayView component", () => {
    expect(pageCode).toContain("function DayView(");
  });

  it("should have InspectionDetailContent dialog", () => {
    expect(pageCode).toContain("function InspectionDetailContent(");
  });

  it("should have status filter dropdown", () => {
    expect(pageCode).toContain("statusFilter");
    expect(pageCode).toContain("setStatusFilter");
  });

  it("should have navigation controls (today, prev, next)", () => {
    expect(pageCode).toContain("goToday");
    expect(pageCode).toContain("goPrev");
    expect(pageCode).toContain("goNext");
  });

  it("should have Thai month names", () => {
    expect(pageCode).toContain("มกราคม");
    expect(pageCode).toContain("ธันวาคม");
  });

  it("should have inspector workload sidebar", () => {
    expect(pageCode).toContain("ภาระงานเจ้าหน้าที่");
    expect(pageCode).toContain("Inspector Workload");
  });

  it("should have status color legend", () => {
    expect(pageCode).toContain("STATUS_COLORS");
    expect(pageCode).toContain("สัญลักษณ์");
    expect(pageCode).toContain("Legend");
  });

  it("should have stats cards (total, scheduled, completed, cancelled)", () => {
    expect(pageCode).toContain("totalInspections");
    expect(pageCode).toContain("scheduledCount");
    expect(pageCode).toContain("completedCount");
    expect(pageCode).toContain("cancelledCount");
  });

  it("should group inspections by date for calendar display", () => {
    expect(pageCode).toContain("inspectionsByDate");
    expect(pageCode).toContain("formatDateKey");
  });
});

// ─── Routing & Navigation ───
describe("Phase 196: Inspection Calendar - Routing & Navigation", () => {
  const appCode = readFileSync(resolve(__dirname, "../client/src/App.tsx"), "utf-8");
  const layoutCode = readFileSync(resolve(__dirname, "../client/src/components/DashboardLayout.tsx"), "utf-8");
  const i18nCode = readFileSync(resolve(__dirname, "../client/src/lib/i18n.tsx"), "utf-8");

  it("should import InspectionCalendar in App.tsx", () => {
    expect(appCode).toContain("import InspectionCalendar from");
  });

  it("should have /inspections/calendar route in App.tsx", () => {
    expect(appCode).toContain("/inspections/calendar");
  });

  it("should have nav link in DashboardLayout", () => {
    expect(layoutCode).toContain("nav.inspectionCalendar");
    expect(layoutCode).toContain("/inspections/calendar");
  });

  it("should have CalendarIcon imported in DashboardLayout", () => {
    expect(layoutCode).toContain("Calendar as CalendarIcon");
  });

  it("should have i18n translation for nav.inspectionCalendar", () => {
    expect(i18nCode).toContain("nav.inspectionCalendar");
    expect(i18nCode).toContain("ปฏิทินตรวจพื้นที่");
    expect(i18nCode).toContain("Inspection Calendar");
  });
});
