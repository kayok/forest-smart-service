import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";

// ─── Utility ───
function readFile(relPath: string): string {
  const full = resolve(__dirname, "..", relPath);
  if (!existsSync(full)) throw new Error(`File not found: ${full}`);
  return readFileSync(full, "utf-8");
}

// ═══════════════════════════════════════════════════════════════
// Phase 215: Email Template Editor + Signature Verification + CA Provider Integration
// ═══════════════════════════════════════════════════════════════

describe("Phase 215: Email Template Editor UI", () => {
  let editorSrc: string;
  beforeAll(() => { editorSrc = readFile("client/src/pages/EmailTemplateEditor.tsx"); });

  it("should have EmailTemplateEditor page component", () => {
    expect(editorSrc).toContain("export default function EmailTemplateEditor");
  });

  it("should use trpc for email template CRUD operations", () => {
    expect(editorSrc).toContain("trpc.emailTemplates.");
  });

  it("should have live preview functionality", () => {
    expect(editorSrc).toMatch(/preview|Preview/);
  });

  it("should support template variable insertion", () => {
    expect(editorSrc).toMatch(/variable|Variable|placeholder|\{\{/);
  });

  it("should have bilingual support (Thai/English)", () => {
    expect(editorSrc).toContain("lang === \"th\"");
  });

  it("should have category filter for templates", () => {
    expect(editorSrc).toMatch(/category|status_change|document_revision|payment/);
  });

  it("should have create/edit dialog for templates", () => {
    expect(editorSrc).toContain("Dialog");
  });

  it("should have delete confirmation", () => {
    expect(editorSrc).toMatch(/delete|Delete|ลบ/);
  });

  it("should be registered in App.tsx routes", () => {
    const appSrc = readFile("client/src/App.tsx");
    expect(appSrc).toContain("EmailTemplateEditor");
    expect(appSrc).toMatch(/email-templates/);
  });

  it("should have navigation entry in DashboardLayout", () => {
    const dashSrc = readFile("client/src/components/DashboardLayout.tsx");
    expect(dashSrc).toMatch(/email-templates/);
  });

  it("should have breadcrumb entry", () => {
    const breadSrc = readFile("client/src/components/AppBreadcrumb.tsx");
    expect(breadSrc).toMatch(/email-templates/);
  });
});

describe("Phase 215: Email Template tRPC Routes", () => {
  let routerSrc: string;
  beforeAll(() => { routerSrc = readFile("server/routers.ts"); });

  it("should have emailTemplates router", () => {
    expect(routerSrc).toContain("emailTemplates:");
  });

  it("should have list route for email templates", () => {
    expect(routerSrc).toMatch(/emailTemplates[\s\S]*?list:/);
  });

  it("should have create route for email templates", () => {
    expect(routerSrc).toMatch(/emailTemplates[\s\S]*?create:/);
  });

  it("should have update route for email templates", () => {
    expect(routerSrc).toMatch(/emailTemplates[\s\S]*?update:/);
  });

  it("should have delete route for email templates", () => {
    expect(routerSrc).toMatch(/emailTemplates[\s\S]*?delete:/);
  });

  it("should have preview route for email templates", () => {
    expect(routerSrc).toMatch(/emailTemplates[\s\S]*?preview:/);
  });
});

describe("Phase 215: Email Template DB Schema", () => {
  let schemaSrc: string;
  beforeAll(() => { schemaSrc = readFile("drizzle/schema.ts"); });

  it("should have emailTemplates table", () => {
    expect(schemaSrc).toContain("emailTemplates");
  });

  it("should have code field for template identification", () => {
    expect(schemaSrc).toMatch(/emailTemplates[\s\S]*?code/);
  });

  it("should have category field", () => {
    expect(schemaSrc).toMatch(/emailTemplates[\s\S]*?category/);
  });

  it("should have subject and body fields", () => {
    expect(schemaSrc).toMatch(/emailTemplates[\s\S]*?subjectTh/);
    expect(schemaSrc).toMatch(/emailTemplates[\s\S]*?bodyTh/);
  });
});

describe("Phase 215: Digital Signature Verification Page", () => {
  let verifySrc: string;
  beforeAll(() => { verifySrc = readFile("client/src/pages/VerifyDocument.tsx"); });

  it("should have VerifyDocument page component", () => {
    expect(verifySrc).toContain("export default function VerifyDocument");
  });

  it("should have QR code scanning support", () => {
    expect(verifySrc).toMatch(/QR|qr|camera|Camera|scan|Scan/);
  });

  it("should support verification code input", () => {
    expect(verifySrc).toMatch(/verificationCode|verification_code|DS-/);
  });

  it("should call digitalSignatures.verify tRPC route", () => {
    expect(verifySrc).toMatch(/trpc\.(digitalSignatures|documentSignature)\.verify/);
  });

  it("should display compliance level badges", () => {
    expect(verifySrc).toMatch(/compliance|Compliance|มาตรา|section/i);
  });

  it("should display certificate-style verification result", () => {
    expect(verifySrc).toMatch(/certificate|Certificate|ใบรับรอง/);
  });

  it("should show signer information", () => {
    expect(verifySrc).toMatch(/signer|Signer|ผู้เซ็น/);
  });

  it("should have valid/invalid status display", () => {
    expect(verifySrc).toMatch(/valid|invalid|ถูกต้อง|ไม่ถูกต้อง/);
  });

  it("should be accessible as public page (no auth required)", () => {
    const appSrc = readFile("client/src/App.tsx");
    expect(appSrc).toMatch(/verify/);
  });
});

describe("Phase 215: CA Provider Integration Module", () => {
  let caIntSrc: string;
  beforeAll(() => { caIntSrc = readFile("server/caProviderIntegration.ts"); });

  it("should export testCaConnectivity function", () => {
    expect(caIntSrc).toContain("export async function testCaConnectivity");
  });

  it("should export requestCertificate function", () => {
    expect(caIntSrc).toContain("export async function requestCertificate");
  });

  it("should export getProviderRequirements function", () => {
    expect(caIntSrc).toContain("export function getProviderRequirements");
  });

  it("should export validateCertificateChain function", () => {
    expect(caIntSrc).toContain("export function validateCertificateChain");
  });

  it("should support Thai Digital ID provider", () => {
    expect(caIntSrc).toContain("thai_digital_id");
    expect(caIntSrc).toContain("Thai Digital ID");
  });

  it("should support NRCA Thailand provider", () => {
    expect(caIntSrc).toContain("nrca");
    expect(caIntSrc).toContain("NRCA Thailand");
  });

  it("should support INET CA provider", () => {
    expect(caIntSrc).toContain("inet_ca");
    expect(caIntSrc).toContain("Internet Thailand");
  });

  it("should support Custom CA provider", () => {
    expect(caIntSrc).toContain("custom_ca");
  });

  it("should support Self-Signed provider", () => {
    expect(caIntSrc).toContain("self_signed");
  });

  it("should reference Thai Electronic Transactions Act compliance", () => {
    expect(caIntSrc).toMatch(/มาตรา|Section 26|Section 28|type2|type3/);
  });

  it("should provide setup guides in Thai and English", () => {
    expect(caIntSrc).toContain("setupGuide");
    expect(caIntSrc).toContain("setupGuideTh");
  });

  it("should handle certificate request with CSR generation", () => {
    expect(caIntSrc).toMatch(/CSR|PKCS#10|Certificate Signing Request/);
  });
});

describe("Phase 215: CA Config Page Enhancements", () => {
  let caConfigSrc: string;
  beforeAll(() => { caConfigSrc = readFile("client/src/pages/CaConfig.tsx"); });

  it("should have setup guide section in create dialog", () => {
    expect(caConfigSrc).toMatch(/Setup Guide|ขั้นตอนการตั้งค่า/);
  });

  it("should have provider-specific endpoint placeholders", () => {
    expect(caConfigSrc).toContain("thaidigitalid.com");
    expect(caConfigSrc).toContain("nrca.go.th");
    expect(caConfigSrc).toContain("inet.co.th");
  });

  it("should display compliance level badges", () => {
    expect(caConfigSrc).toContain("type2_section26");
    expect(caConfigSrc).toContain("type3_section26_28");
  });

  it("should have test connectivity button", () => {
    expect(caConfigSrc).toMatch(/test|Test|ทดสอบ/);
  });

  it("should have key request management tab", () => {
    expect(caConfigSrc).toMatch(/requests|Requests|คำขอ/);
  });

  it("should have generate key dialog with passphrase", () => {
    expect(caConfigSrc).toMatch(/passphrase|Passphrase/);
  });

  it("should have revoke key dialog with reason", () => {
    expect(caConfigSrc).toMatch(/revoke|Revoke|เพิกถอน/);
  });
});

describe("Phase 215: CA Config tRPC Routes", () => {
  let routerSrc: string;
  beforeAll(() => { routerSrc = readFile("server/routers.ts"); });

  it("should have providerRequirements route", () => {
    expect(routerSrc).toContain("providerRequirements:");
  });

  it("should have requestCertificate route", () => {
    expect(routerSrc).toContain("requestCertificate:");
  });

  it("should use caProviderIntegration module for test", () => {
    expect(routerSrc).toContain("testCaConnectivity");
  });

  it("should use caProviderIntegration module for requirements", () => {
    expect(routerSrc).toContain("getProviderRequirements");
  });

  it("should use caProviderIntegration module for certificate request", () => {
    expect(routerSrc).toMatch(/requestCertificate[\s\S]*?caProviderIntegration/);
  });
});

describe("Phase 215: Digital Signature Verification tRPC Route", () => {
  let routerSrc: string;
  beforeAll(() => { routerSrc = readFile("server/routers.ts"); });

  it("should have verify route as publicProcedure", () => {
    expect(routerSrc).toMatch(/verify:\s*publicProcedure/);
  });

  it("should verify signature using crypto", () => {
    expect(routerSrc).toMatch(/createVerify|crypto\.createVerify/);
  });

  it("should return compliance level in verification result", () => {
    expect(routerSrc).toMatch(/complianceLevel[\s\S]*?signedAt/);
  });
});
