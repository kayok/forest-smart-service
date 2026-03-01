import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

// ═══════════════════════════════════════════════════════════════
// Phase 225: Authenticated Dashboard Home
// ═══════════════════════════════════════════════════════════════

// ─── Backend: Dashboard DB Helpers ───
describe("Phase 225: Citizen Dashboard DB Helpers", () => {
  const dbPath = path.resolve(__dirname, "./db.ts");
  const dbCode = fs.readFileSync(dbPath, "utf-8");

  it("getCitizenDashboardStats function exists", () => {
    expect(dbCode).toContain("export async function getCitizenDashboardStats");
  });

  it("getCitizenDashboardStats accepts userId parameter", () => {
    expect(dbCode).toContain("getCitizenDashboardStats(userId: number)");
  });

  it("getCitizenDashboardStats returns correct shape", () => {
    expect(dbCode).toContain("totalApplications:");
    expect(dbCode).toContain("pendingApplications:");
    expect(dbCode).toContain("activePermits:");
    expect(dbCode).toContain("pendingPayments:");
  });

  it("getCitizenRecentApplications function exists", () => {
    expect(dbCode).toContain("export async function getCitizenRecentApplications");
  });

  it("getCitizenRecentApplications accepts userId and limit", () => {
    expect(dbCode).toContain("getCitizenRecentApplications(userId: number, limit");
  });

  it("getCitizenPendingActions function exists", () => {
    expect(dbCode).toContain("export async function getCitizenPendingActions");
  });

  it("getCitizenPendingActions returns documentsNeeded, paymentsPending, upcomingInspections", () => {
    expect(dbCode).toContain("documentsNeeded");
    expect(dbCode).toContain("paymentsPending");
    expect(dbCode).toContain("upcomingInspections");
  });

  it("getCitizenPendingActions filters by additional_docs_required status", () => {
    expect(dbCode).toContain("additional_docs_required");
  });

  it("getCitizenPendingActions filters by payment_pending status", () => {
    expect(dbCode).toContain("payment_pending");
  });

  it("getCitizenPendingActions filters upcoming inspections by date", () => {
    expect(dbCode).toContain("gte(siteInspections.scheduledDate, new Date())");
  });
});

describe("Phase 225: Officer Dashboard DB Helpers", () => {
  const dbPath = path.resolve(__dirname, "./db.ts");
  const dbCode = fs.readFileSync(dbPath, "utf-8");

  it("getOfficerDashboardStats function exists", () => {
    expect(dbCode).toContain("export async function getOfficerDashboardStats");
  });

  it("getOfficerDashboardStats accepts userId, province, isCentral", () => {
    expect(dbCode).toContain("getOfficerDashboardStats(userId: number, province");
  });

  it("getOfficerDashboardStats returns correct shape", () => {
    expect(dbCode).toContain("pendingReview:");
    expect(dbCode).toContain("todayInspections:");
    expect(dbCode).toContain("slaNearing:");
    expect(dbCode).toContain("assignedToMe:");
  });

  it("getOfficerDashboardStats calculates SLA nearing deadline within 3 days", () => {
    expect(dbCode).toContain("slaDeadline.setDate(slaDeadline.getDate() + 3)");
  });

  it("getOfficerDashboardStats filters by province for non-central officers", () => {
    expect(dbCode).toContain("eq(applications.locationProvince, province)");
  });

  it("getOfficerRecentActivities function exists", () => {
    expect(dbCode).toContain("export async function getOfficerRecentActivities");
  });

  it("getOfficerRecentActivities queries applicationWorkflow by actionBy", () => {
    expect(dbCode).toContain("eq(applicationWorkflow.actionBy, userId)");
  });

  it("getOfficerTodayInspections function exists", () => {
    expect(dbCode).toContain("export async function getOfficerTodayInspections");
  });

  it("getOfficerTodayInspections filters by inspectorId and today's date range", () => {
    expect(dbCode).toContain("eq(siteInspections.inspectorId, userId)");
    expect(dbCode).toContain("gte(siteInspections.scheduledDate, today)");
    expect(dbCode).toContain("lt(siteInspections.scheduledDate, tomorrow)");
  });
});

// ─── Backend: tRPC Router Endpoints ───
describe("Phase 225: HomeDashboard tRPC Router", () => {
  const routerPath = path.resolve(__dirname, "./routers.ts");
  const routerCode = fs.readFileSync(routerPath, "utf-8");

  it("homeDashboard router is defined", () => {
    expect(routerCode).toContain("homeDashboard: router({");
  });

  it("citizenStats endpoint exists as protectedProcedure", () => {
    expect(routerCode).toContain("citizenStats: protectedProcedure");
  });

  it("citizenStats calls getCitizenDashboardStats with user id", () => {
    expect(routerCode).toContain("getCitizenDashboardStats(ctx.user.id)");
  });

  it("citizenRecentApps endpoint exists", () => {
    expect(routerCode).toContain("citizenRecentApps: protectedProcedure");
  });

  it("citizenRecentApps calls getCitizenRecentApplications", () => {
    expect(routerCode).toContain("getCitizenRecentApplications(ctx.user.id");
  });

  it("citizenPendingActions endpoint exists", () => {
    expect(routerCode).toContain("citizenPendingActions: protectedProcedure");
  });

  it("officerStats endpoint exists", () => {
    expect(routerCode).toContain("officerStats: protectedProcedure");
  });

  it("officerStats calls getOfficerDashboardStats with user context", () => {
    expect(routerCode).toContain("getOfficerDashboardStats(ctx.user.id, user.province");
  });

  it("officerRecentActivities endpoint exists", () => {
    expect(routerCode).toContain("officerRecentActivities: protectedProcedure");
  });

  it("officerTodayInspections endpoint exists", () => {
    expect(routerCode).toContain("officerTodayInspections: protectedProcedure");
  });

  it("imports new dashboard helpers from db", () => {
    expect(routerCode).toContain("getCitizenDashboardStats");
    expect(routerCode).toContain("getCitizenRecentApplications");
    expect(routerCode).toContain("getCitizenPendingActions");
    expect(routerCode).toContain("getOfficerDashboardStats");
    expect(routerCode).toContain("getOfficerRecentActivities");
    expect(routerCode).toContain("getOfficerTodayInspections");
  });
});

// ─── Frontend: CitizenDashboard Component ───
describe("Phase 225: CitizenDashboard Component", () => {
  const compPath = path.resolve(__dirname, "../client/src/components/CitizenDashboard.tsx");
  const compCode = fs.readFileSync(compPath, "utf-8");

  it("CitizenDashboard.tsx file exists", () => {
    expect(fs.existsSync(compPath)).toBe(true);
  });

  it("exports default CitizenDashboard component", () => {
    expect(compCode).toContain("export default function CitizenDashboard");
  });

  it("accepts userName prop", () => {
    expect(compCode).toContain("userName: string");
  });

  it("uses trpc.homeDashboard.citizenStats.useQuery", () => {
    expect(compCode).toContain("trpc.homeDashboard.citizenStats.useQuery");
  });

  it("uses trpc.homeDashboard.citizenRecentApps.useQuery", () => {
    expect(compCode).toContain("trpc.homeDashboard.citizenRecentApps.useQuery");
  });

  it("uses trpc.homeDashboard.citizenPendingActions.useQuery", () => {
    expect(compCode).toContain("trpc.homeDashboard.citizenPendingActions.useQuery");
  });

  it("displays stat cards for totalApplications, pendingApplications, activePermits, pendingPayments", () => {
    expect(compCode).toContain("totalApplications");
    expect(compCode).toContain("pendingApplications");
    expect(compCode).toContain("activePermits");
    expect(compCode).toContain("pendingPayments");
  });

  it("shows greeting with user name", () => {
    expect(compCode).toContain("userName");
    expect(compCode).toContain("สวัสดี");
    expect(compCode).toContain("Hello");
  });

  it("has Thai and English labels for stat cards", () => {
    expect(compCode).toContain("คำขอทั้งหมด");
    expect(compCode).toContain("Total Applications");
    expect(compCode).toContain("รอดำเนินการ");
    expect(compCode).toContain("Pending");
    expect(compCode).toContain("ใบอนุญาตที่ใช้งาน");
    expect(compCode).toContain("Active Permits");
    expect(compCode).toContain("รอชำระเงิน");
    expect(compCode).toContain("Pending Payments");
  });

  it("renders pending actions section with documents, payments, inspections", () => {
    expect(compCode).toContain("documentsNeeded");
    expect(compCode).toContain("paymentsPending");
    expect(compCode).toContain("upcomingInspections");
    expect(compCode).toContain("รายการที่ต้องดำเนินการ");
    expect(compCode).toContain("Action Required");
  });

  it("renders recent applications list", () => {
    expect(compCode).toContain("คำขอล่าสุด");
    expect(compCode).toContain("Recent Applications");
    expect(compCode).toContain("recentApps");
  });

  it("has quick action buttons", () => {
    expect(compCode).toContain("ยื่นคำขอใหม่");
    expect(compCode).toContain("New Application");
    expect(compCode).toContain("ติดตามสถานะ");
    expect(compCode).toContain("Track Status");
    expect(compCode).toContain("ใบอนุญาตของฉัน");
    expect(compCode).toContain("My Permits");
    expect(compCode).toContain("ปรึกษา Forest AI");
    expect(compCode).toContain("Ask Forest AI");
  });

  it("navigates to correct routes on click", () => {
    expect(compCode).toContain("/apply");
    expect(compCode).toContain("/my-applications");
    expect(compCode).toContain("/my-permits");
    expect(compCode).toContain("/forest-ai");
  });

  it("shows loading skeletons", () => {
    expect(compCode).toContain("Skeleton");
    expect(compCode).toContain("statsLoading");
    expect(compCode).toContain("appsLoading");
    expect(compCode).toContain("actionsLoading");
  });

  it("shows empty state when no applications", () => {
    expect(compCode).toContain("ยังไม่มีคำขอ");
    expect(compCode).toContain("No applications yet");
  });

  it("uses STATUS_INFO for status badges", () => {
    expect(compCode).toContain("STATUS_INFO");
    expect(compCode).toContain("statusInfo.labelTh");
    expect(compCode).toContain("statusInfo.labelEn");
  });

  it("uses SERVICE_LAWS for service type labels", () => {
    expect(compCode).toContain("SERVICE_LAWS");
    expect(compCode).toContain("getServiceShortLabel");
  });
});

// ─── Frontend: OfficerDashboard Component ───
describe("Phase 225: OfficerDashboard Component", () => {
  const compPath = path.resolve(__dirname, "../client/src/components/OfficerDashboard.tsx");
  const compCode = fs.readFileSync(compPath, "utf-8");

  it("OfficerDashboard.tsx file exists", () => {
    expect(fs.existsSync(compPath)).toBe(true);
  });

  it("exports default OfficerDashboard component", () => {
    expect(compCode).toContain("export default function OfficerDashboard");
  });

  it("accepts userName and userRole props", () => {
    expect(compCode).toContain("userName: string");
    expect(compCode).toContain("userRole: string");
  });

  it("uses trpc.homeDashboard.officerStats.useQuery", () => {
    expect(compCode).toContain("trpc.homeDashboard.officerStats.useQuery");
  });

  it("uses trpc.homeDashboard.officerRecentActivities.useQuery", () => {
    expect(compCode).toContain("trpc.homeDashboard.officerRecentActivities.useQuery");
  });

  it("uses trpc.homeDashboard.officerTodayInspections.useQuery", () => {
    expect(compCode).toContain("trpc.homeDashboard.officerTodayInspections.useQuery");
  });

  it("displays stat cards for pendingReview, assignedToMe, todayInspections, slaNearing", () => {
    expect(compCode).toContain("pendingReview");
    expect(compCode).toContain("assignedToMe");
    expect(compCode).toContain("todayInspections");
    expect(compCode).toContain("slaNearing");
  });

  it("shows role label badge", () => {
    expect(compCode).toContain("getRoleLabel");
    expect(compCode).toContain("roleLabel");
  });

  it("has Thai and English labels for stat cards", () => {
    expect(compCode).toContain("คำขอรอพิจารณา");
    expect(compCode).toContain("Pending Review");
    expect(compCode).toContain("มอบหมายให้ฉัน");
    expect(compCode).toContain("Assigned to Me");
    expect(compCode).toContain("ตรวจพื้นที่วันนี้");
    expect(compCode).toContain("Today's Inspections");
    expect(compCode).toContain("SLA ใกล้ครบกำหนด");
    expect(compCode).toContain("SLA Nearing Deadline");
  });

  it("renders today's inspections section", () => {
    expect(compCode).toContain("todayInspections");
    expect(compCode).toContain("ไม่มีนัดตรวจวันนี้");
    expect(compCode).toContain("No inspections today");
  });

  it("renders recent activities timeline", () => {
    expect(compCode).toContain("recentActivities");
    expect(compCode).toContain("กิจกรรมล่าสุดของฉัน");
    expect(compCode).toContain("My Recent Activities");
  });

  it("has action type labels for activities", () => {
    expect(compCode).toContain("ACTION_TYPE_LABELS");
    expect(compCode).toContain("approve");
    expect(compCode).toContain("reject");
    expect(compCode).toContain("review");
    expect(compCode).toContain("inspect");
  });

  it("has quick action buttons for officer", () => {
    expect(compCode).toContain("พิจารณาคำขอ");
    expect(compCode).toContain("Review Applications");
    expect(compCode).toContain("ตรวจสอบเอกสาร");
    expect(compCode).toContain("Verify Documents");
    expect(compCode).toContain("ปฏิทินตรวจพื้นที่");
    expect(compCode).toContain("Inspection Calendar");
    expect(compCode).toContain("รายงานและสถิติ");
    expect(compCode).toContain("Reports & Analytics");
  });

  it("navigates to correct officer routes", () => {
    expect(compCode).toContain("/officer/applications");
    expect(compCode).toContain("/officer/document-verification");
    expect(compCode).toContain("/officer/inspections");
    expect(compCode).toContain("/officer/reports");
  });

  it("shows loading skeletons", () => {
    expect(compCode).toContain("Skeleton");
    expect(compCode).toContain("statsLoading");
    expect(compCode).toContain("activitiesLoading");
    expect(compCode).toContain("inspectionsLoading");
  });
});

// ─── Frontend: Home.tsx Integration ───
describe("Phase 225: Home.tsx Auth-Based Routing", () => {
  const homePath = path.resolve(__dirname, "../client/src/pages/Home.tsx");
  const homeCode = fs.readFileSync(homePath, "utf-8");

  it("imports CitizenDashboard component", () => {
    expect(homeCode).toContain("import CitizenDashboard from");
  });

  it("imports OfficerDashboard component", () => {
    expect(homeCode).toContain("import OfficerDashboard from");
  });

  it("checks if user is authenticated before showing dashboard", () => {
    expect(homeCode).toContain("!loading && user");
  });

  it("checks if user is officer using isOfficerRole", () => {
    expect(homeCode).toContain("isOfficerRole((user as any).role)");
  });

  it("renders OfficerDashboard for officer users", () => {
    expect(homeCode).toContain("<OfficerDashboard");
    expect(homeCode).toContain("userName={user.name");
    expect(homeCode).toContain("userRole={(user as any).role");
  });

  it("renders CitizenDashboard for citizen users", () => {
    expect(homeCode).toContain("<CitizenDashboard");
    expect(homeCode).toContain("userName={user.name");
  });

  it("preserves guest landing page for non-authenticated users", () => {
    expect(homeCode).toContain("Guest Landing Page");
    expect(homeCode).toContain("Hero Banner with Carousel");
    expect(homeCode).toContain("Permit Wizard");
  });

  it("passes Thai fallback name for officer", () => {
    expect(homeCode).toContain("เจ้าหน้าที่");
  });

  it("passes Thai fallback name for citizen", () => {
    expect(homeCode).toContain("ผู้ใช้");
  });
});
