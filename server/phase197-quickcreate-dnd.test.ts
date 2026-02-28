import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";

// ─── Backend: Quick-Create & Reschedule DB Helpers ───
describe("Phase 197: Quick-Create & Reschedule - DB Helpers", () => {
  const dbCode = readFileSync(resolve(__dirname, "db.ts"), "utf-8");

  it("should export searchApplicationsForCalendar function", () => {
    expect(dbCode).toContain("export async function searchApplicationsForCalendar");
  });

  it("searchApplicationsForCalendar should accept search string and limit", () => {
    expect(dbCode).toContain("searchApplicationsForCalendar(search: string, limit = 20)");
  });

  it("searchApplicationsForCalendar should filter out completed/rejected/cancelled applications", () => {
    const fnStart = dbCode.indexOf("function searchApplicationsForCalendar");
    const fnEnd = dbCode.indexOf("export async function rescheduleInspection");
    const fnBody = dbCode.substring(fnStart, fnEnd);
    expect(fnBody).toContain("NOT IN ('rejected', 'cancelled', 'permit_issued', 'completed')");
  });

  it("searchApplicationsForCalendar should search by applicationNumber and applicantName", () => {
    const fnStart = dbCode.indexOf("function searchApplicationsForCalendar");
    const fnEnd = dbCode.indexOf("export async function rescheduleInspection");
    const fnBody = dbCode.substring(fnStart, fnEnd);
    expect(fnBody).toContain("like(applications.applicationNumber");
    expect(fnBody).toContain("like(applications.applicantName");
  });

  it("searchApplicationsForCalendar should return key fields for calendar selection", () => {
    const fnStart = dbCode.indexOf("function searchApplicationsForCalendar");
    const fnEnd = dbCode.indexOf("export async function rescheduleInspection");
    const fnBody = dbCode.substring(fnStart, fnEnd);
    expect(fnBody).toContain("applicationNumber:");
    expect(fnBody).toContain("applicantName:");
    expect(fnBody).toContain("applicantId:");
    expect(fnBody).toContain("serviceType:");
    expect(fnBody).toContain("locationProvince:");
    expect(fnBody).toContain("locationDistrict:");
  });

  it("should export rescheduleInspection function", () => {
    expect(dbCode).toContain("export async function rescheduleInspection");
  });

  it("rescheduleInspection should accept id, newDate, rescheduledBy, and optional reason", () => {
    expect(dbCode).toContain("rescheduleInspection(id: number, newDate: Date, rescheduledBy: number, reason?: string)");
  });

  it("rescheduleInspection should set status to rescheduled", () => {
    const fnStart = dbCode.indexOf("function rescheduleInspection");
    const fnBody = dbCode.substring(fnStart, fnStart + 800);
    expect(fnBody).toContain('status: "rescheduled"');
  });

  it("rescheduleInspection should update scheduledDate to newDate", () => {
    const fnStart = dbCode.indexOf("function rescheduleInspection");
    const fnBody = dbCode.substring(fnStart, fnStart + 800);
    expect(fnBody).toContain("scheduledDate: newDate");
  });

  it("rescheduleInspection should shift scheduledEndDate proportionally", () => {
    const fnStart = dbCode.indexOf("function rescheduleInspection");
    const fnBody = dbCode.substring(fnStart, fnStart + 1000);
    expect(fnBody).toContain("scheduledEndDate");
    expect(fnBody).toContain("diff");
  });

  it("rescheduleInspection should append reschedule note to notes field", () => {
    const fnStart = dbCode.indexOf("function rescheduleInspection");
    const fnBody = dbCode.substring(fnStart, fnStart + 1000);
    expect(fnBody).toContain("[เลื่อนนัด]");
  });

  it("rescheduleInspection should return success with old and new dates", () => {
    const fnStart = dbCode.indexOf("function rescheduleInspection");
    const fnBody = dbCode.substring(fnStart, fnStart + 1200);
    expect(fnBody).toContain("success: true");
    expect(fnBody).toContain("oldDate:");
    expect(fnBody).toContain("newDate");
    expect(fnBody).toContain("inspection");
  });
});

// ─── Backend: Router Procedures ───
describe("Phase 197: Quick-Create & Reschedule - Router Procedures", () => {
  const routerCode = readFileSync(resolve(__dirname, "routers.ts"), "utf-8");

  it("should have inspection.searchApplications procedure", () => {
    expect(routerCode).toContain("searchApplications: protectedProcedure");
  });

  it("searchApplications should accept search string", () => {
    const idx = routerCode.indexOf("searchApplications: protectedProcedure");
    const block = routerCode.substring(idx, idx + 200);
    expect(block).toContain("search: z.string().min(1)");
  });

  it("searchApplications should call searchApplicationsForCalendar", () => {
    expect(routerCode).toContain("searchApplicationsForCalendar(input.search)");
  });

  it("should have inspection.reschedule procedure", () => {
    expect(routerCode).toContain("reschedule: protectedProcedure");
  });

  it("reschedule should accept id, newDate, and optional reason", () => {
    const idx = routerCode.indexOf("reschedule: protectedProcedure");
    const block = routerCode.substring(idx, idx + 200);
    expect(block).toContain("id: z.number()");
    expect(block).toContain("newDate: z.date()");
    expect(block).toContain("reason: z.string().optional()");
  });

  it("reschedule should be a mutation", () => {
    const idx = routerCode.indexOf("reschedule: protectedProcedure");
    const block = routerCode.substring(idx, idx + 300);
    expect(block).toContain(".mutation(");
  });

  it("reschedule should call rescheduleInspection", () => {
    expect(routerCode).toContain("rescheduleInspection(input.id, input.newDate, ctx.user.id");
  });

  it("reschedule should create notification for applicant", () => {
    const idx = routerCode.indexOf("reschedule: protectedProcedure");
    const block = routerCode.substring(idx, idx + 800);
    expect(block).toContain("createNotification");
    expect(block).toContain("เลื่อนนัดตรวจพื้นที่");
    expect(block).toContain("Inspection Rescheduled");
  });

  it("reschedule should create audit log entry", () => {
    const idx = routerCode.indexOf("reschedule: protectedProcedure");
    const block = routerCode.substring(idx, idx + 2000);
    expect(block).toContain("createAuditLog");
    expect(block).toContain('action: "reschedule"');
    expect(block).toContain('resource: "inspection"');
  });

  it("reschedule audit log should include old and new dates", () => {
    const idx = routerCode.indexOf("reschedule: protectedProcedure");
    const block = routerCode.substring(idx, idx + 2000);
    expect(block).toContain("oldDate: result.oldDate");
    expect(block).toContain("newDate: input.newDate");
    expect(block).toContain("reason: input.reason");
  });

  it("imports should include searchApplicationsForCalendar and rescheduleInspection", () => {
    expect(routerCode).toContain("searchApplicationsForCalendar, rescheduleInspection,");
  });
});

// ─── Frontend: Quick-Create Dialog ───
describe("Phase 197: Quick-Create Dialog - Frontend", () => {
  const pageCode = readFileSync(resolve(__dirname, "../client/src/pages/InspectionCalendar.tsx"), "utf-8");

  it("should have QuickCreateDialog component", () => {
    expect(pageCode).toContain("function QuickCreateDialog(");
  });

  it("should have quickCreateOpen state", () => {
    expect(pageCode).toContain("quickCreateOpen");
    expect(pageCode).toContain("setQuickCreateOpen");
  });

  it("should have quickCreateDate state", () => {
    expect(pageCode).toContain("quickCreateDate");
    expect(pageCode).toContain("setQuickCreateDate");
  });

  it("should have application search input", () => {
    expect(pageCode).toContain("searchQuery");
    expect(pageCode).toContain("trpc.inspection.searchApplications.useQuery");
  });

  it("should have time selection inputs", () => {
    expect(pageCode).toContain("scheduledTime");
    expect(pageCode).toContain("endTime");
    expect(pageCode).toContain('type="time"');
  });

  it("should have notes field", () => {
    expect(pageCode).toContain("notes");
    expect(pageCode).toContain("Textarea");
  });

  it("should call inspection.create mutation on submit", () => {
    expect(pageCode).toContain("trpc.inspection.create.useMutation");
    expect(pageCode).toContain("createMutation.mutate");
  });

  it("should show search results dropdown", () => {
    expect(pageCode).toContain("searchResults");
    expect(pageCode).toContain("showResults");
  });

  it("should display selected application with badge", () => {
    expect(pageCode).toContain("selectedApp");
    expect(pageCode).toContain("selectedApp.applicationNumber");
  });

  it("should have Plus icon button on calendar cells for quick-create", () => {
    expect(pageCode).toContain("onQuickCreate");
    expect(pageCode).toContain("สร้างนัดตรวจใหม่");
    expect(pageCode).toContain("Create new inspection");
  });
});

// ─── Frontend: Drag-and-Drop Rescheduling ───
describe("Phase 197: Drag-and-Drop Rescheduling - Frontend", () => {
  const pageCode = readFileSync(resolve(__dirname, "../client/src/pages/InspectionCalendar.tsx"), "utf-8");

  it("should have draggedInspection state", () => {
    expect(pageCode).toContain("draggedInspection");
    expect(pageCode).toContain("setDraggedInspection");
  });

  it("should have dropTargetDate state", () => {
    expect(pageCode).toContain("dropTargetDate");
    expect(pageCode).toContain("setDropTargetDate");
  });

  it("should have rescheduleConfirmOpen dialog state", () => {
    expect(pageCode).toContain("rescheduleConfirmOpen");
    expect(pageCode).toContain("setRescheduleConfirmOpen");
  });

  it("should have rescheduleTarget state", () => {
    expect(pageCode).toContain("rescheduleTarget");
    expect(pageCode).toContain("setRescheduleTarget");
  });

  it("should have rescheduleReason state", () => {
    expect(pageCode).toContain("rescheduleReason");
    expect(pageCode).toContain("setRescheduleReason");
  });

  it("should have handleDragStart callback", () => {
    expect(pageCode).toContain("handleDragStart");
    expect(pageCode).toContain("e.dataTransfer.effectAllowed");
    expect(pageCode).toContain("e.dataTransfer.setData");
  });

  it("should have handleDragEnd callback", () => {
    expect(pageCode).toContain("handleDragEnd");
  });

  it("should have handleDragOver callback", () => {
    expect(pageCode).toContain("handleDragOver");
    expect(pageCode).toContain('e.dataTransfer.dropEffect = "move"');
  });

  it("should have handleDrop callback", () => {
    expect(pageCode).toContain("handleDrop");
  });

  it("should prevent dragging completed/cancelled inspections", () => {
    expect(pageCode).toContain('["completed", "cancelled"].includes(inspection.status)');
  });

  it("should show drop target visual feedback", () => {
    expect(pageCode).toContain("isDropTarget");
    expect(pageCode).toContain("ring-purple-400");
    expect(pageCode).toContain("bg-purple-100");
  });

  it("should show drop hint text", () => {
    expect(pageCode).toContain("วางที่นี่เพื่อเลื่อนนัด");
    expect(pageCode).toContain("Drop here to reschedule");
  });

  it("should have GripVertical drag handle icon", () => {
    expect(pageCode).toContain("GripVertical");
    expect(pageCode).toContain("cursor-grab");
    expect(pageCode).toContain("active:cursor-grabbing");
  });

  it("should use trpc.inspection.reschedule mutation", () => {
    expect(pageCode).toContain("trpc.inspection.reschedule.useMutation");
    expect(pageCode).toContain("rescheduleMutation.mutate");
  });

  it("should have reschedule confirmation dialog", () => {
    expect(pageCode).toContain("ยืนยันการเลื่อนนัด");
    expect(pageCode).toContain("Confirm Reschedule");
  });

  it("should show old and new dates in confirmation dialog", () => {
    expect(pageCode).toContain("rescheduleTarget.inspection.scheduledDate");
    expect(pageCode).toContain("rescheduleTarget.newDate");
    expect(pageCode).toContain("line-through");
  });

  it("should have reason input in confirmation dialog", () => {
    expect(pageCode).toContain("เหตุผลในการเลื่อน");
    expect(pageCode).toContain("Reason (optional)");
  });

  it("should invalidate calendar queries after reschedule", () => {
    expect(pageCode).toContain("utils.inspection.calendar.invalidate()");
    expect(pageCode).toContain("utils.inspection.inspectorWorkload.invalidate()");
  });

  it("should preserve original time when rescheduling to new date", () => {
    expect(pageCode).toContain("newDate.setHours(oldDate.getHours(), oldDate.getMinutes(), oldDate.getSeconds())");
  });

  it("should pass drag handlers to MonthView and WeekView", () => {
    expect(pageCode).toContain("onDragStart={handleDragStart}");
    expect(pageCode).toContain("onDragEnd={handleDragEnd}");
    expect(pageCode).toContain("onDragOver={handleDragOver}");
    expect(pageCode).toContain("onDragLeave={handleDragLeave}");
    expect(pageCode).toContain("onDrop={handleDrop}");
    expect(pageCode).toContain("dropTargetDate={dropTargetDate}");
    expect(pageCode).toContain("draggedInspection={draggedInspection}");
  });
});

// ─── Legend & UX Hints ───
describe("Phase 197: UX Hints in Legend", () => {
  const pageCode = readFileSync(resolve(__dirname, "../client/src/pages/InspectionCalendar.tsx"), "utf-8");

  it("should have drag hint in legend", () => {
    expect(pageCode).toContain("ลากย้ายเพื่อเลื่อนนัด");
    expect(pageCode).toContain("Drag to reschedule");
  });

  it("should have quick-create hint in legend", () => {
    expect(pageCode).toContain("คลิก + เพื่อสร้างนัดใหม่");
    expect(pageCode).toContain("Click + to create new");
  });

  it("should have description text about drag and click features", () => {
    expect(pageCode).toContain("ลากย้ายเพื่อเลื่อนนัด, คลิกวันว่างเพื่อสร้างนัดใหม่");
  });
});
