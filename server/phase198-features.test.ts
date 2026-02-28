import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

const schemaCode = fs.readFileSync(path.join(__dirname, "../drizzle/schema.ts"), "utf-8");
const dbCode = fs.readFileSync(path.join(__dirname, "./db.ts"), "utf-8");
const routerCode = fs.readFileSync(path.join(__dirname, "./routers.ts"), "utf-8");
const appCode = fs.readFileSync(path.join(__dirname, "../client/src/App.tsx"), "utf-8");
const dashLayoutCode = fs.readFileSync(path.join(__dirname, "../client/src/components/DashboardLayout.tsx"), "utf-8");
const i18nCode = fs.readFileSync(path.join(__dirname, "../client/src/lib/i18n.tsx"), "utf-8");

// ─── Feature 1: Recurring Inspections ───
describe("Feature 1: Recurring Inspections - Schema", () => {
  it("should have recurring_inspections table", () => {
    expect(schemaCode).toContain("recurring_inspections");
    expect(schemaCode).toContain("recurringInspections");
  });

  it("should have required columns", () => {
    expect(schemaCode).toContain("applicationId");
    expect(schemaCode).toContain("applicationNumber");
    expect(schemaCode).toContain("inspectorId");
    expect(schemaCode).toContain("frequency");
    expect(schemaCode).toContain("nextScheduledDate");
    expect(schemaCode).toContain("isActive");
  });

  it("should have frequency enum with correct values", () => {
    expect(schemaCode).toContain('"weekly"');
    expect(schemaCode).toContain('"biweekly"');
    expect(schemaCode).toContain('"monthly"');
    expect(schemaCode).toContain('"quarterly"');
    expect(schemaCode).toContain('"yearly"');
  });

  it("should export types", () => {
    expect(schemaCode).toContain("RecurringInspection");
    expect(schemaCode).toContain("InsertRecurringInspection");
  });
});

describe("Feature 1: Recurring Inspections - DB Helpers", () => {
  it("should have createRecurringInspection function", () => {
    expect(dbCode).toContain("export async function createRecurringInspection");
  });

  it("should have getRecurringInspections function", () => {
    expect(dbCode).toContain("export async function getRecurringInspections");
  });

  it("should have getRecurringInspectionById function", () => {
    expect(dbCode).toContain("export async function getRecurringInspectionById");
  });

  it("should have updateRecurringInspection function", () => {
    expect(dbCode).toContain("export async function updateRecurringInspection");
  });

  it("should have deleteRecurringInspection function", () => {
    expect(dbCode).toContain("export async function deleteRecurringInspection");
  });

  it("should have getDueRecurringInspections function", () => {
    expect(dbCode).toContain("export async function getDueRecurringInspections");
  });

  it("should have calculateNextDate function", () => {
    expect(dbCode).toContain("export function calculateNextDate");
  });

  it("calculateNextDate should handle all frequencies", () => {
    expect(dbCode).toContain('case "weekly"');
    expect(dbCode).toContain('case "biweekly"');
    expect(dbCode).toContain('case "monthly"');
    expect(dbCode).toContain('case "quarterly"');
    expect(dbCode).toContain('case "yearly"');
  });
});

describe("Feature 1: Recurring Inspections - Router", () => {
  it("should have recurringInspection router", () => {
    expect(routerCode).toContain("recurringInspection: router({");
  });

  it("should have list procedure", () => {
    const idx = routerCode.indexOf("recurringInspection: router({");
    const block = routerCode.substring(idx, idx + 300);
    expect(block).toContain("list: protectedProcedure");
  });

  it("should have getById procedure", () => {
    expect(routerCode).toContain("getById: protectedProcedure.input(z.object({ id: z.number() })).query");
  });

  it("should have create procedure", () => {
    const idx = routerCode.indexOf("recurringInspection: router({");
    const block = routerCode.substring(idx, idx + 2000);
    expect(block).toContain("create: protectedProcedure");
    expect(block).toContain("frequency: z.enum");
  });

  it("should have update procedure", () => {
    const idx = routerCode.indexOf("recurringInspection: router({");
    const block = routerCode.substring(idx, idx + 4000);
    expect(block).toContain("update: protectedProcedure");
  });

  it("should have delete procedure", () => {
    const idx = routerCode.indexOf("recurringInspection: router({");
    const block = routerCode.substring(idx, idx + 4000);
    expect(block).toContain("delete: protectedProcedure");
  });

  it("should have generateDue procedure", () => {
    expect(routerCode).toContain("generateDue: protectedProcedure.mutation");
  });

  it("generateDue should create inspections from due rules", () => {
    const idx = routerCode.indexOf("generateDue:");
    const block = routerCode.substring(idx, idx + 1500);
    expect(block).toContain("getDueRecurringInspections");
    expect(block).toContain("createSiteInspection");
    expect(block).toContain("calculateNextDate");
  });

  it("should create audit logs for recurring inspection operations", () => {
    const idx = routerCode.indexOf("recurringInspection: router({");
    const block = routerCode.substring(idx, idx + 5000);
    expect(block).toContain('resource: "recurring_inspection"');
    expect(block).toContain('action: "create"');
    expect(block).toContain('action: "update"');
    expect(block).toContain('action: "delete"');
    expect(block).toContain('action: "generate_due"');
  });
});

// ─── Feature 2: Inspector Availability ───
describe("Feature 2: Inspector Availability - Schema", () => {
  it("should have inspector_availability table", () => {
    expect(schemaCode).toContain("inspector_availability");
    expect(schemaCode).toContain("inspectorAvailability");
  });

  it("should have required columns", () => {
    expect(schemaCode).toContain("inspectorId");
    expect(schemaCode).toContain("startTime");
    expect(schemaCode).toContain("endTime");
  });

  it("should have status enum with correct values", () => {
    const idx = schemaCode.indexOf("inspector_availability");
    const block = schemaCode.substring(idx, idx + 500);
    expect(block).toContain('"available"');
    expect(block).toContain('"busy"');
    expect(block).toContain('"leave"');
    expect(block).toContain('"training"');
    expect(block).toContain('"field_work"');
  });

  it("should export types", () => {
    expect(schemaCode).toContain("InspectorAvailabilityType");
    expect(schemaCode).toContain("InsertInspectorAvailability");
  });
});

describe("Feature 2: Inspector Availability - DB Helpers", () => {
  it("should have setInspectorAvailability function", () => {
    expect(dbCode).toContain("export async function setInspectorAvailability");
  });

  it("should have getInspectorAvailabilityRange function", () => {
    expect(dbCode).toContain("export async function getInspectorAvailabilityRange");
  });

  it("should have deleteInspectorAvailability function", () => {
    expect(dbCode).toContain("export async function deleteInspectorAvailability");
  });

  it("should have bulkSetInspectorAvailability function", () => {
    expect(dbCode).toContain("export async function bulkSetInspectorAvailability");
  });

  it("setInspectorAvailability should upsert (check existing)", () => {
    const idx = dbCode.indexOf("export async function setInspectorAvailability");
    const block = dbCode.substring(idx, idx + 1200);
    expect(block).toContain("existing");
    expect(block).toContain("update");
    expect(block).toContain("insert");
  });
});

describe("Feature 2: Inspector Availability - Router", () => {
  it("should have inspectorAvailability router", () => {
    expect(routerCode).toContain("inspectorAvailability: router({");
  });

  it("should have list procedure with date range", () => {
    const idx = routerCode.indexOf("inspectorAvailability: router({");
    const block = routerCode.substring(idx, idx + 500);
    expect(block).toContain("list: protectedProcedure");
    expect(block).toContain("startDate: z.date()");
    expect(block).toContain("endDate: z.date()");
  });

  it("should have set procedure", () => {
    const idx = routerCode.indexOf("inspectorAvailability: router({");
    const block = routerCode.substring(idx, idx + 2000);
    expect(block).toContain("set: protectedProcedure");
    expect(block).toContain('status: z.enum(["available", "busy", "leave", "training", "field_work"])');
  });

  it("should have bulkSet procedure", () => {
    const idx = routerCode.indexOf("inspectorAvailability: router({");
    const block = routerCode.substring(idx, idx + 3000);
    expect(block).toContain("bulkSet: protectedProcedure");
    expect(block).toContain("entries: z.array");
  });

  it("should have delete procedure", () => {
    const idx = routerCode.indexOf("inspectorAvailability: router({");
    const block = routerCode.substring(idx, idx + 3500);
    expect(block).toContain("delete: protectedProcedure");
  });

  it("should create audit logs for availability operations", () => {
    const idx = routerCode.indexOf("inspectorAvailability: router({");
    const block = routerCode.substring(idx, idx + 3500);
    expect(block).toContain('resource: "inspector_availability"');
    expect(block).toContain('action: "set"');
    expect(block).toContain('action: "bulk_set"');
    expect(block).toContain('action: "delete"');
  });
});

// ─── Feature 3: Map View Integration ───
describe("Feature 3: Inspection Map View - Frontend", () => {
  const mapCode = fs.readFileSync(path.join(__dirname, "../client/src/pages/InspectionMapView.tsx"), "utf-8");

  it("should import MapView component", () => {
    expect(mapCode).toContain('import { MapView } from "@/components/Map"');
  });

  it("should use trpc inspection.calendar query", () => {
    expect(mapCode).toContain("trpc.inspection.calendar.useQuery");
  });

  it("should have status filter", () => {
    expect(mapCode).toContain("statusFilter");
    expect(mapCode).toContain("setStatusFilter");
  });

  it("should have inspector filter", () => {
    expect(mapCode).toContain("inspectorFilter");
    expect(mapCode).toContain("setInspectorFilter");
  });

  it("should have date range filter", () => {
    expect(mapCode).toContain("dateRange");
    expect(mapCode).toContain("setDateRange");
  });

  it("should create markers for inspections", () => {
    expect(mapCode).toContain("AdvancedMarkerElement");
    expect(mapCode).toContain("markersRef");
  });

  it("should have info window for marker click", () => {
    expect(mapCode).toContain("InfoWindow");
    expect(mapCode).toContain("infoWindowRef");
  });

  it("should have route planning feature", () => {
    expect(mapCode).toContain("planRoute");
    expect(mapCode).toContain("DirectionsService");
    expect(mapCode).toContain("DirectionsRenderer");
  });

  it("should have side list of inspections", () => {
    expect(mapCode).toContain("showList");
    expect(mapCode).toContain("focusInspection");
  });

  it("should filter out inspections without coordinates", () => {
    expect(mapCode).toContain("locationLat == null || i.locationLng == null");
  });

  it("should have status color coding for markers", () => {
    expect(mapCode).toContain("STATUS_COLORS");
    expect(mapCode).toContain("scheduled");
    expect(mapCode).toContain("completed");
    expect(mapCode).toContain("in_progress");
  });

  it("should fit bounds to show all markers", () => {
    expect(mapCode).toContain("fitBounds");
    expect(mapCode).toContain("LatLngBounds");
  });
});

// ─── Navigation & Routing ───
describe("Navigation & Routing", () => {
  it("should have routes for all 3 new pages", () => {
    expect(appCode).toContain("/inspections/recurring");
    expect(appCode).toContain("/inspections/availability");
    expect(appCode).toContain("/inspections/map");
  });

  it("should import all 3 new page components", () => {
    expect(appCode).toContain('import RecurringInspections from "./pages/RecurringInspections"');
    expect(appCode).toContain('import InspectorAvailability from "./pages/InspectorAvailability"');
    expect(appCode).toContain('import InspectionMapView from "./pages/InspectionMapView"');
  });

  it("should have nav items in DashboardLayout", () => {
    expect(dashLayoutCode).toContain("/inspections/recurring");
    expect(dashLayoutCode).toContain("/inspections/availability");
    expect(dashLayoutCode).toContain("/inspections/map");
  });

  it("should have i18n keys for nav items", () => {
    expect(i18nCode).toContain("nav.recurringInspections");
    expect(i18nCode).toContain("nav.inspectorAvailability");
    expect(i18nCode).toContain("nav.inspectionMap");
  });

  it("should have Thai translations for nav items", () => {
    expect(i18nCode).toContain("นัดตรวจซ้ำ");
    expect(i18nCode).toContain("ตารางเจ้าหน้าที่");
    expect(i18nCode).toContain("แผนที่ตรวจพื้นที่");
  });
});

// ─── Recurring Inspections Frontend ───
describe("Feature 1: Recurring Inspections - Frontend", () => {
  const recurringCode = fs.readFileSync(path.join(__dirname, "../client/src/pages/RecurringInspections.tsx"), "utf-8");

  it("should use trpc recurringInspection.list query", () => {
    expect(recurringCode).toContain("trpc.recurringInspection.list.useQuery");
  });

  it("should have create mutation", () => {
    expect(recurringCode).toContain("trpc.recurringInspection.create.useMutation");
  });

  it("should have update mutation", () => {
    expect(recurringCode).toContain("trpc.recurringInspection.update.useMutation");
  });

  it("should have delete mutation", () => {
    expect(recurringCode).toContain("trpc.recurringInspection.delete.useMutation");
  });

  it("should have generateDue mutation", () => {
    expect(recurringCode).toContain("trpc.recurringInspection.generateDue.useMutation");
  });

  it("should have frequency labels", () => {
    expect(recurringCode).toContain("FREQUENCY_LABELS");
    expect(recurringCode).toContain("รายสัปดาห์");
    expect(recurringCode).toContain("รายเดือน");
  });

  it("should have create dialog", () => {
    expect(recurringCode).toContain("CreateRecurringDialog");
  });

  it("should have edit dialog", () => {
    expect(recurringCode).toContain("EditRecurringDialog");
  });

  it("should have active/inactive filter", () => {
    expect(recurringCode).toContain("filterActive");
  });

  it("should show stats cards", () => {
    expect(recurringCode).toContain("กฎทั้งหมด");
    expect(recurringCode).toContain("ใช้งานอยู่");
    expect(recurringCode).toContain("ถึงกำหนดสร้าง");
  });
});

// ─── Inspector Availability Frontend ───
describe("Feature 2: Inspector Availability - Frontend", () => {
  const availCode = fs.readFileSync(path.join(__dirname, "../client/src/pages/InspectorAvailability.tsx"), "utf-8");

  it("should use trpc inspectorAvailability.list query", () => {
    expect(availCode).toContain("trpc.inspectorAvailability.list.useQuery");
  });

  it("should have set mutation", () => {
    expect(availCode).toContain("trpc.inspectorAvailability.set.useMutation");
  });

  it("should have weekly calendar grid", () => {
    expect(availCode).toContain("weekDates");
    expect(availCode).toContain("weekStart");
    expect(availCode).toContain("weekEnd");
  });

  it("should have status configuration", () => {
    expect(availCode).toContain("STATUS_CONFIG");
    expect(availCode).toContain("available");
    expect(availCode).toContain("busy");
    expect(availCode).toContain("leave");
    expect(availCode).toContain("training");
    expect(availCode).toContain("field_work");
  });

  it("should show inspection count per cell", () => {
    expect(availCode).toContain("getInspectionCount");
    expect(availCode).toContain("trpc.inspection.calendar.useQuery");
  });

  it("should have edit dialog for setting availability", () => {
    expect(availCode).toContain("editDialog");
    expect(availCode).toContain("handleSave");
  });

  it("should have week navigation", () => {
    expect(availCode).toContain("prevWeek");
    expect(availCode).toContain("nextWeek");
    expect(availCode).toContain("goToday");
  });

  it("should have inspector filter", () => {
    expect(availCode).toContain("selectedInspector");
    expect(availCode).toContain("filteredInspectors");
  });

  it("should have Thai day names", () => {
    expect(availCode).toContain("DAYS_TH");
    expect(availCode).toContain("อา.");
    expect(availCode).toContain("จ.");
  });
});

// ─── DB Import Verification ───
describe("DB Imports in Router", () => {
  it("should import recurring inspection functions", () => {
    expect(routerCode).toContain("createRecurringInspection");
    expect(routerCode).toContain("getRecurringInspections");
    expect(routerCode).toContain("getRecurringInspectionById");
    expect(routerCode).toContain("updateRecurringInspection");
    expect(routerCode).toContain("deleteRecurringInspection");
    expect(routerCode).toContain("getDueRecurringInspections");
    expect(routerCode).toContain("calculateNextDate");
  });

  it("should import inspector availability functions", () => {
    expect(routerCode).toContain("setInspectorAvailability");
    expect(routerCode).toContain("getInspectorAvailabilityRange");
    expect(routerCode).toContain("deleteInspectorAvailability");
    expect(routerCode).toContain("bulkSetInspectorAvailability");
  });
});
