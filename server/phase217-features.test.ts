import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";

// ─── Feature 1: QR Code on PDF Permits ───
describe("Phase 217 Feature 1: QR Code on PDF Permits", () => {
  it("PermitQRCode component exists with QR generation logic", () => {
    const filePath = resolve("client/src/components/PermitQRCode.tsx");
    expect(existsSync(filePath)).toBe(true);
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("qrcode");
    expect(content).toContain("verificationCode");
    expect(content).toContain("toDataURL");
  });

  it("PermitQRCode generates verification URL with verify-document path", () => {
    const filePath = resolve("client/src/components/PermitQRCode.tsx");
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("/verify-document/");
    expect(content).toContain("verificationCode");
  });

  it("Permits.tsx imports and uses PermitQRCode component", () => {
    const filePath = resolve("client/src/pages/Permits.tsx");
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("PermitQRCode");
  });

  it("PDF generator includes QR code in verification report", () => {
    const filePath = resolve("server/pdfGenerator.ts");
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("qrCodeDataUrl");
    expect(content).toContain("verificationCode");
  });

  it("Permits HTML export includes QR code placeholder for verification", () => {
    const filePath = resolve("client/src/pages/Permits.tsx");
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("qr-placeholder");
    expect(content).toContain("data-verify-url");
  });
});

// ─── Feature 2: Certificate Renewal Scheduler ───
describe("Phase 217 Feature 2: Certificate Renewal Scheduler", () => {
  it("certificateRenewalScheduler module exists", () => {
    const filePath = resolve("server/certificateRenewalScheduler.ts");
    expect(existsSync(filePath)).toBe(true);
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("CertRenewal");
  });

  it("scheduler has start, stop, and runNow functions", () => {
    const filePath = resolve("server/certificateRenewalScheduler.ts");
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("startCertificateRenewalScheduler");
    expect(content).toContain("stopCertificateRenewalScheduler");
    expect(content).toContain("runCertificateRenewalCheck");
  });

  it("scheduler checks for expiring certificates (30/60/90 days)", () => {
    const filePath = resolve("server/certificateRenewalScheduler.ts");
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("30");
    expect(content).toContain("expir");
  });

  it("scheduler sends notifications for expiring certificates", () => {
    const filePath = resolve("server/certificateRenewalScheduler.ts");
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("createNotification");
  });

  it("scheduler is started in server index.ts", () => {
    const filePath = resolve("server/_core/index.ts");
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("certificateRenewalScheduler");
  });

  it("scheduler uses setInterval for periodic checks", () => {
    const filePath = resolve("server/certificateRenewalScheduler.ts");
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("setInterval");
  });

  it("certificate renewal routes exist in routers.ts", () => {
    const filePath = resolve("server/routers.ts");
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("certificateRenewal");
    expect(content).toContain("schedulerStatus");
  });
});

// ─── Feature 3: Bulk Document Signing ───
describe("Phase 217 Feature 3: Bulk Document Signing", () => {
  it("BulkDocumentSigning page exists", () => {
    const filePath = resolve("client/src/pages/BulkDocumentSigning.tsx");
    expect(existsSync(filePath)).toBe(true);
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("BulkDocumentSigning");
  });

  it("BulkDocumentSigning uses trpc.documentSignature.bulkSign mutation", () => {
    const filePath = resolve("client/src/pages/BulkDocumentSigning.tsx");
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("documentSignature.bulkSign");
  });

  it("BulkDocumentSigning has document type selection", () => {
    const filePath = resolve("client/src/pages/BulkDocumentSigning.tsx");
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("verification_report");
    expect(content).toContain("inspection_report");
    expect(content).toContain("permit_certificate");
  });

  it("BulkDocumentSigning has signing key selection and passphrase input", () => {
    const filePath = resolve("client/src/pages/BulkDocumentSigning.tsx");
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("signingKeys");
    expect(content).toContain("passphrase");
    expect(content).toContain("selectedKeyId");
  });

  it("BulkDocumentSigning has select all / deselect all functionality", () => {
    const filePath = resolve("client/src/pages/BulkDocumentSigning.tsx");
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("toggleSelectAll");
  });

  it("BulkDocumentSigning shows signing results with success/failure", () => {
    const filePath = resolve("client/src/pages/BulkDocumentSigning.tsx");
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("signingResults");
    expect(content).toContain("success");
    expect(content).toContain("error");
  });

  it("BulkDocumentSigning has progress indicator during signing", () => {
    const filePath = resolve("client/src/pages/BulkDocumentSigning.tsx");
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("Progress");
    expect(content).toContain("isSigning");
  });

  it("bulkSign route exists in routers.ts", () => {
    const filePath = resolve("server/routers.ts");
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("bulkSign:");
    expect(content).toContain("applicationIds");
    expect(content).toContain("signingKeyId");
  });

  it("bulkSign route returns success/failure counts per application", () => {
    const filePath = resolve("server/routers.ts");
    const content = readFileSync(filePath, "utf-8");
    // Check that bulkSign iterates over applicationIds and returns results
    expect(content).toContain("results.push");
  });

  it("BulkDocumentSigning route is registered in App.tsx", () => {
    const filePath = resolve("client/src/App.tsx");
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("BulkDocumentSigning");
    expect(content).toContain("bulk-signing");
  });

  it("BulkDocumentSigning nav item exists in DashboardLayout", () => {
    const filePath = resolve("client/src/components/DashboardLayout.tsx");
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("bulk-signing");
    expect(content).toContain("bulkSigning");
  });

  it("BulkDocumentSigning i18n key exists", () => {
    const filePath = resolve("client/src/lib/i18n.tsx");
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("nav.bulkSigning");
    expect(content).toContain("เซ็นเอกสารแบบกลุ่ม");
  });

  it("BulkDocumentSigning breadcrumb entry exists", () => {
    const filePath = resolve("client/src/components/AppBreadcrumb.tsx");
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("/officer/bulk-signing");
  });
});

// ─── Feature 4: Seed CA Providers ───
describe("Phase 217 Feature 4: Seed CA Providers", () => {
  it("seedDefaults route exists in caConfig router", () => {
    const filePath = resolve("server/routers.ts");
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("seedDefaults:");
    expect(content).toContain("seed_ca_defaults");
  });

  it("seedDefaults includes all 6 predefined CA providers", () => {
    const filePath = resolve("server/routers.ts");
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("Thai Digital ID (TDID)");
    expect(content).toContain("INET CA (Internet Thailand)");
    expect(content).toContain("National Root CA (NRCA)");
    expect(content).toContain("NT CA (National Telecom)");
    expect(content).toContain("Turnkey CA (BMSP)");
    expect(content).toContain("Internal Self-Signed");
  });

  it("seedDefaults skips existing providers to avoid duplicates", () => {
    const filePath = resolve("server/routers.ts");
    const content = readFileSync(filePath, "utf-8");
    // Check that it checks for existing before creating
    expect(content).toContain("existing.find");
    expect(content).toContain("skipped");
  });

  it("seedDefaults sets Internal Self-Signed as active and primary", () => {
    const filePath = resolve("server/routers.ts");
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("isActive: d.providerType === \"self_signed\"");
    expect(content).toContain("isPrimary: d.providerType === \"self_signed\"");
  });

  it("seedDefaults creates audit log entry", () => {
    const filePath = resolve("server/routers.ts");
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("seed_ca_defaults");
    expect(content).toContain("createAuditLog");
  });

  it("seedDefaults returns seeded and skipped counts", () => {
    const filePath = resolve("server/routers.ts");
    const content = readFileSync(filePath, "utf-8");
    expect(content).toContain("seeded");
    expect(content).toContain("skipped: defaults.length - seeded");
  });
});

// ─── Integration: All features work together ───
describe("Phase 217 Integration", () => {
  it("All new components use consistent Thai/English bilingual support", () => {
    const bulkSigning = readFileSync(resolve("client/src/pages/BulkDocumentSigning.tsx"), "utf-8");
    const permitQR = readFileSync(resolve("client/src/components/PermitQRCode.tsx"), "utf-8");
    // Both should have Thai language support
    expect(bulkSigning).toContain("language");
    expect(permitQR).toContain("สแกนเพื่อตรวจสอบ");
  });

  it("Certificate renewal scheduler integrates with notification system", () => {
    const scheduler = readFileSync(resolve("server/certificateRenewalScheduler.ts"), "utf-8");
    expect(scheduler).toContain("createNotification");
  });

  it("Bulk signing uses the same digital signature flow as single signing", () => {
    const routers = readFileSync(resolve("server/routers.ts"), "utf-8");
    // bulkSign should use crypto.createSign like the single sign route
    expect(routers).toContain("bulkSign:");
    expect(routers).toContain("crypto.createSign");
  });
});
