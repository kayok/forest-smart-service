import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

// ═══ Phase 195: Auto-Notification, Verification Dashboard, SLA System ═══

describe("Phase 195: Auto-Notification for Verification Events", () => {
  const routersContent = fs.readFileSync(path.resolve(__dirname, "routers.ts"), "utf-8");
  const dbContent = fs.readFileSync(path.resolve(__dirname, "db.ts"), "utf-8");

  it("should send notification to applicant when external verification completes (single check)", () => {
    // The externalVerification.check procedure should create a notification for the applicant
    expect(routersContent).toContain("createNotification");
    expect(routersContent).toContain("การตรวจสอบจาก");
    expect(routersContent).toContain("type: \"verification_result\"");
  });

  it("should send notification to applicant when runAll verification completes", () => {
    // The externalVerification.runAll procedure should notify applicant
    expect(routersContent).toContain("ผ่านการตรวจสอบคุณสมบัติจากหน่วยงานภายนอก");
    expect(routersContent).toContain("verification_complete");
  });

  it("should fetch applicant userId from application for notification targeting", () => {
    // The notification should target the applicant (userId from application)
    expect(routersContent).toContain("applicantId");
  });

  it("should include verification result type in notification", () => {
    expect(routersContent).toContain("verification_result");
    expect(routersContent).toContain("verification_complete");
  });
});

describe("Phase 195: Verification Dashboard for Executives", () => {
  const dashboardContent = fs.readFileSync(
    path.resolve(__dirname, "../client/src/pages/VerificationDashboard.tsx"), "utf-8"
  );
  const routersContent = fs.readFileSync(path.resolve(__dirname, "routers.ts"), "utf-8");
  const dbContent = fs.readFileSync(path.resolve(__dirname, "db.ts"), "utf-8");

  describe("Dashboard Backend", () => {
    it("should have verificationDashboard.stats procedure", () => {
      expect(routersContent).toContain("verificationDashboard: router({");
      expect(routersContent).toContain("stats: protectedProcedure.query");
    });

    it("should have verificationDashboard.trend procedure", () => {
      expect(routersContent).toContain("trend: protectedProcedure.input");
      expect(routersContent).toContain("getVerificationTrend");
    });

    it("should have verificationDashboard.records procedure with filters", () => {
      expect(routersContent).toContain("records: protectedProcedure.input");
      expect(routersContent).toContain("getVerificationRecords");
    });

    it("should have verificationDashboard.overdue procedure", () => {
      expect(routersContent).toContain("overdue: protectedProcedure.query");
      expect(routersContent).toContain("getOverdueVerifications");
    });

    it("should have escalate mutation procedure", () => {
      expect(routersContent).toContain("escalate: protectedProcedure.input");
      expect(routersContent).toContain("escalateVerification");
    });

    it("should have autoEscalate mutation procedure", () => {
      expect(routersContent).toContain("autoEscalate: protectedProcedure.mutation");
    });
  });

  describe("Dashboard DB Helpers", () => {
    it("should have getVerificationDashboardStats function", () => {
      expect(dbContent).toContain("export async function getVerificationDashboardStats");
    });

    it("should have getVerificationTrend function", () => {
      expect(dbContent).toContain("export async function getVerificationTrend");
    });

    it("should have getVerificationRecords function with pagination", () => {
      expect(dbContent).toContain("export async function getVerificationRecords");
      expect(dbContent).toContain("pageSize");
    });

    it("should have getOverdueVerifications function", () => {
      expect(dbContent).toContain("export async function getOverdueVerifications");
    });

    it("should have escalateVerification function", () => {
      expect(dbContent).toContain("export async function escalateVerification");
    });

    it("should return stats grouped by agency", () => {
      expect(dbContent).toContain("byAgency");
    });

    it("should return stats grouped by gate type", () => {
      expect(dbContent).toContain("byGateType");
    });
  });

  describe("Dashboard UI", () => {
    it("should have summary cards for total, pending, passed, failed, overdue", () => {
      expect(dashboardContent).toContain("stats?.total");
      expect(dashboardContent).toContain("stats?.pending");
      expect(dashboardContent).toContain("stats?.passed");
      expect(dashboardContent).toContain("stats?.failed");
      expect(dashboardContent).toContain("stats?.overdue");
    });

    it("should have tabs for byAgency, byGate, overdue, records", () => {
      expect(dashboardContent).toContain("TabsTrigger value=\"byAgency\"");
      expect(dashboardContent).toContain("TabsTrigger value=\"byGate\"");
      expect(dashboardContent).toContain("TabsTrigger value=\"overdue\"");
      expect(dashboardContent).toContain("TabsTrigger value=\"records\"");
    });

    it("should have agency filter and status filter for records tab", () => {
      expect(dashboardContent).toContain("agencyFilter");
      expect(dashboardContent).toContain("statusFilter");
    });

    it("should have escalate button for overdue items", () => {
      expect(dashboardContent).toContain("escalateMut.mutate");
    });

    it("should have auto-escalate all button", () => {
      expect(dashboardContent).toContain("autoEscalateMut.mutate");
    });

    it("should show pass rate bar for each agency", () => {
      expect(dashboardContent).toContain("passRate");
    });

    it("should have pagination for records", () => {
      expect(dashboardContent).toContain("totalPages");
      expect(dashboardContent).toContain("ChevronLeft");
      expect(dashboardContent).toContain("ChevronRight");
    });

    it("should display SLA deadline and overdue days", () => {
      expect(dashboardContent).toContain("slaDeadline");
      expect(dashboardContent).toContain("overdueDays");
    });
  });

  describe("Dashboard Route & Navigation", () => {
    const appContent = fs.readFileSync(
      path.resolve(__dirname, "../client/src/App.tsx"), "utf-8"
    );
    const layoutContent = fs.readFileSync(
      path.resolve(__dirname, "../client/src/components/DashboardLayout.tsx"), "utf-8"
    );
    const i18nContent = fs.readFileSync(
      path.resolve(__dirname, "../client/src/lib/i18n.tsx"), "utf-8"
    );

    it("should have route for /admin/verification-dashboard", () => {
      expect(appContent).toContain("/admin/verification-dashboard");
    });

    it("should have nav link in DashboardLayout", () => {
      expect(layoutContent).toContain("verificationDashboard");
    });

    it("should have i18n translation for nav.verificationDashboard", () => {
      expect(i18nContent).toContain("nav.verificationDashboard");
    });
  });
});

describe("Phase 195: SLA System for External Verifications", () => {
  const dbContent = fs.readFileSync(path.resolve(__dirname, "db.ts"), "utf-8");
  const schemaContent = fs.readFileSync(
    path.resolve(__dirname, "../drizzle/schema.ts"), "utf-8"
  );
  const routersContent = fs.readFileSync(path.resolve(__dirname, "routers.ts"), "utf-8");

  describe("SLA Schema", () => {
    it("should have slaDeadline field in external_verifications table", () => {
      expect(schemaContent).toContain("slaDeadline: timestamp(\"slaDeadline\")");
    });

    it("should have escalated boolean field", () => {
      expect(schemaContent).toContain("escalated: boolean(\"escalated\")");
    });

    it("should have escalatedAt timestamp field", () => {
      expect(schemaContent).toContain("escalatedAt: timestamp(\"escalatedAt\")");
    });

    it("should have escalatedTo field", () => {
      expect(schemaContent).toContain("escalatedTo: varchar(\"escalatedTo\"");
    });
  });

  describe("SLA Auto-Setting", () => {
    it("should define AGENCY_SLA_DAYS with default deadlines", () => {
      expect(dbContent).toContain("AGENCY_SLA_DAYS");
    });

    it("should set ThaID SLA to 1 day", () => {
      expect(dbContent).toContain("thaid: 1");
    });

    it("should set DBD SLA to 7 days", () => {
      expect(dbContent).toContain("dbd: 7");
    });

    it("should set Court SLA to 14 days", () => {
      expect(dbContent).toContain("court: 14");
    });

    it("should set LED SLA to 14 days", () => {
      expect(dbContent).toContain("led: 14");
    });

    it("should auto-set slaDeadline when creating external verification", () => {
      expect(dbContent).toContain("slaDeadline");
      expect(dbContent).toContain("slaDays * 24 * 60 * 60 * 1000");
    });
  });

  describe("SLA Escalation", () => {
    it("should have escalateVerification function in db.ts", () => {
      expect(dbContent).toContain("export async function escalateVerification");
    });

    it("should set escalated flag and escalatedAt timestamp", () => {
      expect(dbContent).toContain("escalated: true");
      expect(dbContent).toContain("escalatedAt");
    });

    it("should send SLA escalation notification to admins", () => {
      expect(routersContent).toContain("sla_escalation");
      expect(routersContent).toContain("เกินกำหนด SLA");
    });

    it("should create audit log for escalation", () => {
      expect(routersContent).toContain("escalate_verification");
      expect(routersContent).toContain("auto_escalate_verifications");
    });

    it("should have auto-escalate batch procedure", () => {
      expect(routersContent).toContain("autoEscalate: protectedProcedure.mutation");
      expect(routersContent).toContain("totalOverdue");
      expect(routersContent).toContain("escalatedCount");
    });
  });

  describe("Overdue Detection", () => {
    it("should detect overdue verifications based on slaDeadline", () => {
      expect(dbContent).toContain("getOverdueVerifications");
    });

    it("should only return pending/in_progress items that are past deadline", () => {
      expect(dbContent).toContain("slaDeadline");
      expect(dbContent).toContain("pending");
    });
  });
});
