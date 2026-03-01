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

describe("Phase 221: Field Inspection Enhancements", () => {

  // ─── Feature 1: Quick Schedule Inspection Button in WorkflowProgress ───
  describe("Quick Schedule Inspection in WorkflowProgress", () => {
    const src = readComponent("components/WorkflowProgress.tsx");

    it("has quick schedule dialog state", () => {
      expect(src).toContain("quickScheduleDialog");
      expect(src).toContain("setQuickScheduleDialog");
    });

    it("has quick schedule form state with required fields", () => {
      expect(src).toContain("quickScheduleForm");
      expect(src).toContain("inspectorName");
      expect(src).toContain("scheduledDate");
      expect(src).toContain("scheduledTime");
      expect(src).toContain("location");
    });

    it("uses inspection.create mutation for scheduling", () => {
      expect(src).toContain("scheduleInspectionMut");
      expect(src).toContain("trpc.inspection.create.useMutation");
    });

    it("queries existing inspections for the application", () => {
      expect(src).toContain("trpc.inspection.byApplication.useQuery");
    });

    it("renders schedule button in field inspection hop-out panel", () => {
      // The button should open the quick schedule dialog
      expect(src).toContain("setQuickScheduleDialog(true)");
    });

    it("renders the Quick Schedule Inspection Dialog", () => {
      expect(src).toContain("Quick Schedule Inspection Dialog");
      expect(src).toContain("นัดหมายตรวจสอบพื้นที่");
    });

    it("validates required fields before submitting", () => {
      expect(src).toContain("!quickScheduleForm.inspectorName");
      expect(src).toContain("!quickScheduleForm.scheduledDate");
    });

    it("shows existing inspection summary in hop-out panel", () => {
      expect(src).toContain("inspections.slice(0, 2)");
      expect(src).toContain("inspections.length > 2");
    });
  });

  // ─── Feature 2: Inspection Reminder Scheduler ───
  describe("Inspection Reminder Scheduler", () => {
    it("scheduler file exists", () => {
      expect(existsSync(join(serverDir, "inspectionReminderScheduler.ts"))).toBe(true);
    });

    const src = readServerFile("inspectionReminderScheduler.ts");

    it("imports getUpcomingInspections from db", () => {
      expect(src).toContain("getUpcomingInspections");
    });

    it("imports createNotification from db", () => {
      expect(src).toContain("createNotification");
    });

    it("imports sendPushNotification from webPush", () => {
      expect(src).toContain("sendPushNotification");
    });

    it("defines 6-hour check interval", () => {
      expect(src).toContain("6 * 60 * 60 * 1000");
    });

    it("filters inspections in 24-30 hour window to avoid duplicates", () => {
      expect(src).toContain("24 * 60 * 60 * 1000");
      expect(src).toContain("30 * 60 * 60 * 1000");
    });

    it("sends notification to inspector", () => {
      expect(src).toContain("insp.inspectorId");
      expect(src).toContain("นัดตรวจสอบพื้นที่พรุ่งนี้");
    });

    it("sends notification to applicant", () => {
      expect(src).toContain("insp.applicantId");
      expect(src).toContain("เจ้าหน้าที่จะตรวจสอบพื้นที่พรุ่งนี้");
    });

    it("sends push notifications with proper tags", () => {
      expect(src).toContain("inspection-reminder-");
      expect(src).toContain("inspection-reminder-applicant-");
    });

    it("exports start and stop functions", () => {
      expect(src).toContain("export function startInspectionReminderScheduler");
      expect(src).toContain("export function stopInspectionReminderScheduler");
    });

    it("runs initial check after 30 second delay", () => {
      expect(src).toContain("30_000");
    });

    it("handles errors gracefully", () => {
      expect(src).toContain("[InspectionReminder] Check failed:");
      expect(src).toContain("[InspectionReminder] Failed to notify inspector");
    });
  });

  describe("Inspection Reminder registered in server startup", () => {
    const indexSrc = readFileSync(join(serverDir, "_core", "index.ts"), "utf-8");

    it("imports and starts inspection reminder scheduler", () => {
      expect(indexSrc).toContain("startInspectionReminderScheduler");
      expect(indexSrc).toContain("inspectionReminderScheduler");
    });

    it("has error handling for scheduler startup", () => {
      expect(indexSrc).toContain("[InspectionReminder] Failed to start scheduler");
    });
  });

  // ─── Feature 3: Google Maps in FieldInspectionPanel ───
  describe("Google Maps in FieldInspectionPanel", () => {
    const src = readComponent("components/FieldInspectionPanel.tsx");

    it("imports MapView component", () => {
      expect(src).toContain('from "@/components/Map"');
      expect(src).toContain("MapView");
    });

    it("renders mini map for individual inspections with GPS coordinates", () => {
      expect(src).toContain("insp.locationLat && insp.locationLng");
      expect(src).toContain("Mini Map for inspections with GPS coordinates");
    });

    it("creates AdvancedMarkerElement for individual inspection pins", () => {
      expect(src).toContain("google.maps.marker.AdvancedMarkerElement");
    });

    it("renders overview map showing all inspection locations", () => {
      expect(src).toContain("All Inspection Locations");
      expect(src).toContain("แผนที่จุดตรวจสอบทั้งหมด");
    });

    it("uses color-coded pins based on inspection status", () => {
      expect(src).toContain("statusColors");
      expect(src).toContain("PinElement");
    });

    it("fits map bounds to show all markers", () => {
      expect(src).toContain("fitBounds(bounds");
      expect(src).toContain("LatLngBounds");
    });

    it("only shows overview map when inspections have GPS data", () => {
      expect(src).toContain("inspections.some((i: any) => i.locationLat && i.locationLng)");
    });
  });

  // ─── Bug Fix: Document Preview Fullscreen ───
  describe("Document Preview Fullscreen Fix", () => {
    const src = readComponent("pages/Permits.tsx");

    it("has fullscreen preview toggle", () => {
      expect(src).toContain("previewFullPage");
      expect(src).toContain("setPreviewFullPage");
    });

    it("overrides Radix dialog transform positioning in fullscreen mode", () => {
      // Must override the default top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%]
      expect(src).toContain("!translate-x-0");
      expect(src).toContain("!translate-y-0");
      expect(src).toContain("!top-0");
      expect(src).toContain("!left-0");
    });

    it("uses !important overrides for fullscreen dimensions", () => {
      expect(src).toContain("!w-screen");
      expect(src).toContain("!h-screen");
      expect(src).toContain("!max-w-none");
      expect(src).toContain("!max-h-screen");
    });

    it("removes padding and margin in fullscreen mode", () => {
      expect(src).toContain("!m-0");
      expect(src).toContain("!p-0");
      expect(src).toContain("!gap-0");
    });

    it("removes border radius in fullscreen mode", () => {
      expect(src).toContain("!rounded-none");
    });
  });

  // ─── FieldInspectionPanel moved above WorkflowProgress ───
  describe("FieldInspectionPanel position in ApplicationDetail", () => {
    const src = readComponent("pages/ApplicationDetail.tsx");

    it("renders FieldInspectionPanel before WorkflowProgress in sidebar", () => {
      // Find the JSX usage (not the import) by searching for the component tags
      const fieldInspectionIdx = src.indexOf("<FieldInspectionPanel");
      const workflowProgressIdx = src.indexOf("<WorkflowProgress");
      expect(fieldInspectionIdx).toBeGreaterThan(-1);
      expect(workflowProgressIdx).toBeGreaterThan(-1);
      expect(fieldInspectionIdx).toBeLessThan(workflowProgressIdx);
    });
  });
});
