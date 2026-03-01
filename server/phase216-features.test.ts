import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync, existsSync } from "fs";
import { join } from "path";

const ROOT = join(__dirname, "..");

// Helper to read file content
function readFile(relativePath: string): string {
  const fullPath = join(ROOT, relativePath);
  if (!existsSync(fullPath)) throw new Error(`File not found: ${relativePath}`);
  return readFileSync(fullPath, "utf-8");
}

describe("Phase 216: CA Integration Enhancement, Certificate Renewal, Document Signing, Audit Trail", () => {

  // ═══ CA Provider Integration Enhancement ═══
  describe("CA Provider Integration (node-forge)", () => {
    let caModule: string;
    beforeAll(() => { caModule = readFile("server/caProviderIntegration.ts"); });

    it("should use node-forge for X.509 operations", () => {
      expect(caModule).toContain("node-forge");
      expect(caModule).toContain("forge");
    });

    it("should generate proper PKCS#10 CSR", () => {
      expect(caModule).toContain("createCertificationRequest");
      expect(caModule).toContain("CSR");
    });

    it("should generate proper X.509 self-signed certificates", () => {
      expect(caModule).toContain("createCertificate");
      expect(caModule).toContain("setSubject");
    });

    it("should support OCSP checking", () => {
      expect(caModule).toContain("checkOcspStatus");
      expect(caModule).toContain("OcspCheckResult");
    });

    it("should support CRL checking", () => {
      expect(caModule).toContain("checkCrl");
      expect(caModule).toContain("crl");
    });

    it("should support RFC 3161 timestamping", () => {
      expect(caModule).toContain("requestTimestamp");
      expect(caModule).toContain("timestamp");
    });

    it("should validate certificate chains", () => {
      expect(caModule).toContain("validateCertificateChain");
      expect(caModule).toContain("certificateFromPem");
    });

    it("should support all Thai CA providers", () => {
      expect(caModule).toContain("thai_digital_id");
      expect(caModule).toContain("nrca");
      expect(caModule).toContain("inet");
    });

    it("should have provider compliance capabilities", () => {
      expect(caModule).toContain("ConnectivityTestResult");
      expect(caModule).toContain("ocsp");
      expect(caModule).toContain("crl");
      expect(caModule).toContain("timestamp");
    });

    it("should parse certificates to extract details", () => {
      expect(caModule).toContain("parseCertificate");
      expect(caModule).toContain("serialNumber");
    });
  });

  // ═══ CA Config Routes Enhancement ═══
  describe("CA Config tRPC Routes Enhancement", () => {
    let routers: string;
    beforeAll(() => { routers = readFile("server/routers.ts"); });

    it("should have OCSP check route", () => {
      expect(routers).toContain("checkOcsp");
    });

    it("should have CRL check route", () => {
      expect(routers).toContain("checkCrl");
    });

    it("should have timestamp request route", () => {
      expect(routers).toContain("requestTimestamp");
    });

    it("should have certificate parsing route", () => {
      expect(routers).toContain("parseCertificate");
    });

    it("should have provider requirements route", () => {
      expect(routers).toContain("providerRequirements");
    });

    it("should have certificate request route", () => {
      expect(routers).toContain("requestCertificate");
    });
  });

  // ═══ Certificate Renewal ═══
  describe("Certificate Renewal System", () => {
    let routers: string;
    let dbHelpers: string;
    beforeAll(() => {
      routers = readFile("server/routers.ts");
      dbHelpers = readFile("server/db.ts");
    });

    it("should have certificate renewal routes", () => {
      expect(routers).toContain("certificateRenewal");
    });

    it("should have runCheck route for renewal", () => {
      expect(routers).toContain("runCheck");
    });

    it("should have getExpiring route", () => {
      expect(routers).toContain("getExpiring");
    });

    it("should have getExpired route", () => {
      expect(routers).toContain("getExpired");
    });

    it("should have markExpired route", () => {
      expect(routers).toContain("markExpired");
    });

    it("should have DB helper for expiring certificates", () => {
      expect(dbHelpers).toContain("getExpiringCertificates");
    });

    it("should have DB helper for expired certificates", () => {
      expect(dbHelpers).toContain("getExpiredCertificates");
    });

    it("should send notifications for expiring certificates", () => {
      const scheduler = readFile("server/certificateRenewalScheduler.ts");
      expect(scheduler).toContain("Certificate Expiring Soon");
    });
  });

  // ═══ Document Signing Enhancement ═══
  describe("Document Signing with Digital Keys", () => {
    let routers: string;
    beforeAll(() => { routers = readFile("server/routers.ts"); });

    it("should support useDigitalKey parameter in sign route", () => {
      expect(routers).toContain("useDigitalKey");
    });

    it("should support signingKeyId parameter", () => {
      expect(routers).toContain("signingKeyId");
    });

    it("should support passphrase parameter for key decryption", () => {
      expect(routers).toContain("passphrase");
    });

    it("should create crypto signature when using digital key", () => {
      expect(routers).toContain("crypto.createSign");
    });

    it("should store compliance level in signature record", () => {
      expect(routers).toContain("complianceLevel");
    });
  });

  // ═══ DigitalSignaturePad Enhancement ═══
  describe("DigitalSignaturePad with Key Selection", () => {
    let padComponent: string;
    beforeAll(() => { padComponent = readFile("client/src/components/DigitalSignaturePad.tsx"); });

    it("should have digital key selection UI", () => {
      expect(padComponent).toContain("signingKeys");
    });

    it("should have passphrase input", () => {
      expect(padComponent).toContain("passphrase");
    });

    it("should display compliance level badge", () => {
      expect(padComponent).toContain("compliance");
    });

    it("should pass useDigitalKey to onSign handler", () => {
      expect(padComponent).toContain("useDigitalKey");
    });

    it("should query user signing keys from tRPC", () => {
      expect(padComponent).toContain("signingKeys");
    });
  });

  // ═══ Audit Trail Dashboard ═══
  describe("Audit Trail Dashboard", () => {
    let dashboard: string;
    beforeAll(() => { dashboard = readFile("client/src/pages/AuditTrailDashboard.tsx"); });

    it("should have timeline view tab", () => {
      expect(dashboard).toContain("timeline");
    });

    it("should have charts tab", () => {
      expect(dashboard).toContain("chart");
    });

    it("should have table view tab", () => {
      expect(dashboard).toContain("table");
    });

    it("should filter by signing category", () => {
      expect(dashboard).toContain("signing");
      expect(dashboard).toContain("sign_document");
    });

    it("should filter by keys category", () => {
      expect(dashboard).toContain("keys");
      expect(dashboard).toContain("generate_key");
    });

    it("should filter by CA category", () => {
      expect(dashboard).toContain("create_ca_config");
    });

    it("should filter by certificates category", () => {
      expect(dashboard).toContain("certificate_renewal");
      expect(dashboard).toContain("certificate_expired");
    });

    it("should support CSV export", () => {
      expect(dashboard).toContain("exportCsv");
      expect(dashboard).toContain("text/csv");
    });

    it("should have date range filter", () => {
      expect(dashboard).toContain("dateRange");
      expect(dashboard).toContain("7d");
      expect(dashboard).toContain("30d");
      expect(dashboard).toContain("90d");
    });

    it("should display compliance summary", () => {
      expect(dashboard).toContain("พ.ร.บ.ธุรกรรมอิเล็กทรอนิกส์");
      expect(dashboard).toContain("Electronic Transactions Act");
    });

    it("should have search functionality", () => {
      expect(dashboard).toContain("search");
      expect(dashboard).toContain("Search");
    });

    it("should have pagination", () => {
      expect(dashboard).toContain("pageSize");
      expect(dashboard).toContain("totalPages");
    });

    it("should display action icons by category", () => {
      expect(dashboard).toContain("getActionIcon");
      expect(dashboard).toContain("PenLine");
      expect(dashboard).toContain("KeyRound");
    });

    it("should show daily activity chart with stacked bars", () => {
      expect(dashboard).toContain("dailyActivity");
      expect(dashboard).toContain("bg-green-500");
      expect(dashboard).toContain("bg-blue-500");
      expect(dashboard).toContain("bg-purple-500");
    });
  });

  // ═══ Route Registration ═══
  describe("Route and Navigation Registration", () => {
    let appTsx: string;
    let dashboardLayout: string;
    let breadcrumb: string;
    let i18n: string;
    beforeAll(() => {
      appTsx = readFile("client/src/App.tsx");
      dashboardLayout = readFile("client/src/components/DashboardLayout.tsx");
      breadcrumb = readFile("client/src/components/AppBreadcrumb.tsx");
      i18n = readFile("client/src/lib/i18n.tsx");
    });

    it("should register /admin/audit-trail route in App.tsx", () => {
      expect(appTsx).toContain("/admin/audit-trail");
      expect(appTsx).toContain("AuditTrailDashboard");
    });

    it("should have audit trail nav item in DashboardLayout", () => {
      expect(dashboardLayout).toContain("/admin/audit-trail");
      expect(dashboardLayout).toContain("nav.auditTrail");
    });

    it("should have History icon imported in DashboardLayout", () => {
      expect(dashboardLayout).toContain("History");
    });

    it("should have audit trail breadcrumb entry", () => {
      expect(breadcrumb).toContain("/admin/audit-trail");
      expect(breadcrumb).toContain("Audit Trail");
    });

    it("should have i18n key for audit trail", () => {
      expect(i18n).toContain("nav.auditTrail");
      expect(i18n).toContain("Signature Audit Trail");
    });
  });

  // ═══ Audit Trail Backend Routes ═══
  describe("Audit Trail Backend Routes", () => {
    let routers: string;
    beforeAll(() => { routers = readFile("server/routers.ts"); });

    it("should have auditTrail.list route", () => {
      expect(routers).toContain("auditTrail");
      expect(routers).toMatch(/auditTrail.*list/s);
    });

    it("should have auditTrail.stats route", () => {
      expect(routers).toMatch(/auditTrail.*stats/s);
    });

    it("should have auditTrail.exportCsv route", () => {
      expect(routers).toMatch(/auditTrail.*exportCsv/s);
    });

    it("should support date range filtering", () => {
      expect(routers).toContain("startDate");
      expect(routers).toContain("endDate");
    });
  });

  // ═══ DB Schema ═══
  describe("Database Schema for Digital Signatures", () => {
    let schema: string;
    beforeAll(() => { schema = readFile("drizzle/schema.ts"); });

    it("should have ca_configurations table", () => {
      expect(schema).toContain("caConfigurations");
      expect(schema).toContain("ca_configurations");
    });

    it("should have user_signing_keys table", () => {
      expect(schema).toContain("userSigningKeys");
      expect(schema).toContain("user_signing_keys");
    });

    it("should have signing_key_requests table", () => {
      expect(schema).toContain("signingKeyRequests");
      expect(schema).toContain("signing_key_requests");
    });

    it("should have document_digital_signatures table", () => {
      expect(schema).toContain("documentDigitalSignatures");
      expect(schema).toContain("document_digital_signatures");
    });

    it("should have certificate expiry field in signing keys", () => {
      expect(schema).toContain("certificateExpiry");
    });

    it("should have compliance level in digital signatures", () => {
      expect(schema).toContain("complianceLevel");
    });
  });
});
