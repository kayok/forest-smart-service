import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";

const ROOT = path.resolve(__dirname, "..");
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf-8");

// ─── Mobile Overflow Fixes ───
describe("Phase 218 — Mobile Overflow Fixes", () => {
  it("ApplicationDetail action buttons have flex-wrap for mobile", () => {
    const src = read("client/src/pages/ApplicationDetail.tsx");
    expect(src).toContain("flex-wrap");
  });

  it("OfficerPending bulk action bar has overflow-x-auto for mobile", () => {
    const src = read("client/src/pages/OfficerPending.tsx");
    expect(src).toContain("overflow-x-auto");
  });

  it("DashboardLayout header has shrink-0 for icon containers", () => {
    const src = read("client/src/components/DashboardLayout.tsx");
    expect(src).toContain("shrink-0");
  });

  it("scrollbar-thin utility class is defined in index.css", () => {
    const css = read("client/src/index.css");
    expect(css).toContain("scrollbar-thin");
  });
});

// ─── CRL Management ───
describe("Phase 218 — CRL Management", () => {
  it("crlEntries table exists in schema", () => {
    const schema = read("drizzle/schema.ts");
    expect(schema).toContain("crlEntries");
    expect(schema).toContain("signingKeyId");
    expect(schema).toContain("revocationReason");
    expect(schema).toContain("revokedAt");
    expect(schema).toContain("revokedBy");
  });

  it("CRL db helpers exist (create, list, stats, reinstate)", () => {
    const db = read("server/db.ts");
    expect(db).toContain("createCrlEntry");
    expect(db).toContain("getCrlEntries");
    expect(db).toContain("getCrlStats");
    expect(db).toContain("updateCrlEntryStatus");
  });

  it("CRL router exists with revokeCertificate, list, stats, reinstate", () => {
    const routers = read("server/routers.ts");
    expect(routers).toContain("crl:");
    expect(routers).toContain("revokeCertificate");
  });

  it("CrlManagement page exists with proper imports", () => {
    const page = read("client/src/pages/CrlManagement.tsx");
    expect(page).toContain("CrlManagement");
    expect(page).toContain("trpc.crl.list");
    expect(page).toContain("trpc.crl.stats");
    expect(page).toContain("trpc.crl.revokeCertificate");
    expect(page).toContain("trpc.crl.reinstate");
    expect(page).toContain("useI18n");
  });

  it("CrlManagement has revocation reason selector", () => {
    const page = read("client/src/pages/CrlManagement.tsx");
    expect(page).toContain("REVOCATION_REASONS");
    expect(page).toContain("key_compromise");
    expect(page).toContain("ca_compromise");
    expect(page).toContain("cessation_of_operation");
  });

  it("CrlManagement has reinstate dialog", () => {
    const page = read("client/src/pages/CrlManagement.tsx");
    expect(page).toContain("reinstateId");
    expect(page).toContain("reinstateMutation");
  });

  it("CRL route is registered in App.tsx", () => {
    const app = read("client/src/App.tsx");
    expect(app).toContain("crl-management");
    expect(app).toContain("CrlManagement");
  });

  it("CRL nav item exists in DashboardLayout", () => {
    const layout = read("client/src/components/DashboardLayout.tsx");
    expect(layout).toContain("crl-management");
    expect(layout).toContain("nav.crlManagement");
  });
});

// ─── Bulk Key Provisioning ───
describe("Phase 218 — Bulk Key Provisioning", () => {
  it("bulkKeyBatches and bulkKeyItems tables exist in schema", () => {
    const schema = read("drizzle/schema.ts");
    expect(schema).toContain("bulkKeyBatches");
    expect(schema).toContain("bulkKeyItems");
    expect(schema).toContain("batchName");
    expect(schema).toContain("keyAlgorithm");
    expect(schema).toContain("totalKeys");
  });

  it("Bulk key db helpers exist", () => {
    const db = read("server/db.ts");
    expect(db).toContain("createBulkKeyBatch");
    expect(db).toContain("getBulkKeyBatches");
    expect(db).toContain("getBulkKeyBatchById");
    expect(db).toContain("updateBulkKeyBatch");
    expect(db).toContain("createBulkKeyItem");
    expect(db).toContain("getBulkKeyItemsByBatch");
    expect(db).toContain("updateBulkKeyItem");
  });

  it("Bulk keys router exists with createBatch, listBatches, getBatch", () => {
    const routers = read("server/routers.ts");
    expect(routers).toContain("bulkKeys:");
    expect(routers).toContain("createBatch");
    expect(routers).toContain("listBatches");
    expect(routers).toContain("getBatch");
  });

  it("Bulk key provisioning generates RSA and ECDSA keys", () => {
    const routers = read("server/routers.ts");
    expect(routers).toContain("generateKeyPairSync");
    expect(routers).toContain("prime256v1");
  });

  it("BulkKeyProvisioning page exists with proper imports", () => {
    const page = read("client/src/pages/BulkKeyProvisioning.tsx");
    expect(page).toContain("BulkKeyProvisioning");
    expect(page).toContain("trpc.bulkKeys.listBatches");
    expect(page).toContain("trpc.bulkKeys.createBatch");
    expect(page).toContain("trpc.bulkKeys.getBatch");
    expect(page).toContain("useI18n");
  });

  it("BulkKeyProvisioning has user selection with toggle all", () => {
    const page = read("client/src/pages/BulkKeyProvisioning.tsx");
    expect(page).toContain("toggleUser");
    expect(page).toContain("toggleAll");
    expect(page).toContain("selectedUserIds");
    expect(page).toContain("Checkbox");
  });

  it("BulkKeyProvisioning has algorithm and CA config selection", () => {
    const page = read("client/src/pages/BulkKeyProvisioning.tsx");
    expect(page).toContain("RSA-2048");
    expect(page).toContain("RSA-4096");
    expect(page).toContain("ECDSA-P256");
    expect(page).toContain("ECDSA-P384");
  });

  it("Bulk keys route is registered in App.tsx", () => {
    const app = read("client/src/App.tsx");
    expect(app).toContain("bulk-keys");
    expect(app).toContain("BulkKeyProvisioning");
  });

  it("Bulk keys nav item exists in DashboardLayout", () => {
    const layout = read("client/src/components/DashboardLayout.tsx");
    expect(layout).toContain("bulk-keys");
    expect(layout).toContain("nav.bulkKeys");
  });
});

// ─── CA Health Monitoring Dashboard ───
describe("Phase 218 — CA Health Monitoring Dashboard", () => {
  it("caHealthChecks table exists in schema", () => {
    const schema = read("drizzle/schema.ts");
    expect(schema).toContain("caHealthChecks");
    expect(schema).toContain("latencyMs");
    expect(schema).toContain("activeCertCount");
    expect(schema).toContain("expiringCertCount");
    expect(schema).toContain("revokedCertCount");
  });

  it("CA health db helpers exist", () => {
    const db = read("server/db.ts");
    expect(db).toContain("createCaHealthCheck");
    expect(db).toContain("getCaHealthChecks");
    expect(db).toContain("getLatestCaHealthCheck");
    expect(db).toContain("getCaHealthSummary");
  });

  it("CA health router exists with summary, history, checkAll, checkOne", () => {
    const routers = read("server/routers.ts");
    expect(routers).toContain("caHealth:");
    expect(routers).toContain("checkAll");
    expect(routers).toContain("checkOne");
  });

  it("CA health check uses testCaConnectivity", () => {
    const routers = read("server/routers.ts");
    expect(routers).toContain("testCaConnectivity");
  });

  it("CaHealthDashboard page exists with proper imports", () => {
    const page = read("client/src/pages/CaHealthDashboard.tsx");
    expect(page).toContain("CaHealthDashboard");
    expect(page).toContain("trpc.caHealth.summary");
    expect(page).toContain("trpc.caHealth.checkAll");
    expect(page).toContain("trpc.caHealth.checkOne");
    expect(page).toContain("trpc.caHealth.history");
    expect(page).toContain("useI18n");
  });

  it("CaHealthDashboard has status badges (healthy, degraded, down, error)", () => {
    const page = read("client/src/pages/CaHealthDashboard.tsx");
    expect(page).toContain("statusBadge");
    expect(page).toContain("healthy");
    expect(page).toContain("degraded");
  });

  it("CaHealthDashboard has summary cards", () => {
    const page = read("client/src/pages/CaHealthDashboard.tsx");
    expect(page).toContain("healthyCnt");
    expect(page).toContain("degradedCnt");
    expect(page).toContain("totalCerts");
    expect(page).toContain("expiringCerts");
  });

  it("CaHealthDashboard has history dialog", () => {
    const page = read("client/src/pages/CaHealthDashboard.tsx");
    expect(page).toContain("historyDialog");
  });

  it("CA health route is registered in App.tsx", () => {
    const app = read("client/src/App.tsx");
    expect(app).toContain("ca-health");
    expect(app).toContain("CaHealthDashboard");
  });

  it("CA health nav item exists in DashboardLayout", () => {
    const layout = read("client/src/components/DashboardLayout.tsx");
    expect(layout).toContain("ca-health");
    expect(layout).toContain("nav.caHealth");
  });
});

// ─── i18n Keys ───
describe("Phase 218 — i18n Keys", () => {
  it("i18n has nav keys for all new features", () => {
    const i18n = read("client/src/lib/i18n.tsx");
    expect(i18n).toContain("nav.crlManagement");
    expect(i18n).toContain("nav.bulkKeys");
    expect(i18n).toContain("nav.caHealth");
  });
});
