import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { join } from "path";

// ============================================================
// Phase 201: Permit Redesign — Official Government Format Tests
// ============================================================

const PERMITS_PATH = join(__dirname, "../client/src/pages/Permits.tsx");
const DIGITAL_LICENSE_PATH = join(__dirname, "../client/src/pages/DigitalLicense.tsx");
const VERIFY_PERMIT_PATH = join(__dirname, "../client/src/pages/VerifyPermit.tsx");
const DB_PATH = join(__dirname, "db.ts");
const ROUTERS_PATH = join(__dirname, "routers.ts");

const permitsCode = readFileSync(PERMITS_PATH, "utf-8");
const digitalLicenseCode = readFileSync(DIGITAL_LICENSE_PATH, "utf-8");
const verifyPermitCode = readFileSync(VERIFY_PERMIT_PATH, "utf-8");
const dbCode = readFileSync(DB_PATH, "utf-8");
const routersCode = readFileSync(ROUTERS_PATH, "utf-8");

// ============================================================
// 1. Garuda Emblem Integration
// ============================================================
describe("Garuda Emblem in Official Documents", () => {
  it("should use Garuda emblem in Permits page", () => {
    expect(permitsCode).toContain("GARUDA_URL");
    expect(permitsCode).toContain("ตราครุฑ");
  });

  it("should use Garuda emblem in DigitalLicense page", () => {
    expect(digitalLicenseCode).toContain("GARUDA_URL");
    expect(digitalLicenseCode).toContain("ตราครุฑ");
  });

  it("should use Garuda emblem in VerifyPermit page", () => {
    expect(verifyPermitCode).toContain("GARUDA_URL");
    expect(verifyPermitCode).toContain("ตราครุฑ");
  });
});

// ============================================================
// 2. Official Form Numbers (ป.84, ป.ส.)
// ============================================================
describe("Official Form Numbers", () => {
  it("should define FORM_NUMBERS mapping in Permits page", () => {
    expect(permitsCode).toContain("FORM_NUMBERS");
    expect(permitsCode).toContain("ป.๘๔-๓");
    expect(permitsCode).toContain("ป.๘๔-๔");
    expect(permitsCode).toContain("ป.ส.๑๗");
    expect(permitsCode).toContain("ป.ส.๒๓");
    expect(permitsCode).toContain("ป.ส.๒๔");
  });

  it("should define FORM_NUMBERS mapping in DigitalLicense page", () => {
    expect(digitalLicenseCode).toContain("FORM_NUMBERS");
    expect(digitalLicenseCode).toContain("ป.๘๔-๓");
    expect(digitalLicenseCode).toContain("ป.ส.๑๗");
  });

  it("should define FORM_NUMBERS mapping in VerifyPermit page", () => {
    expect(verifyPermitCode).toContain("FORM_NUMBERS");
    expect(verifyPermitCode).toContain("ป.๘๔-๓");
    expect(verifyPermitCode).toContain("ป.ส.๒๓");
  });

  it("should map all service types to form numbers", () => {
    const serviceTypes = [
      "section_4_1_bangkok",
      "section_4_1_regional",
      "section_13_1",
      "section_16",
      "section_17",
      "section_18",
      "section_20",
    ];
    for (const st of serviceTypes) {
      expect(permitsCode).toContain(st);
    }
  });
});

// ============================================================
// 3. Official Permit Titles
// ============================================================
describe("Official Permit Titles", () => {
  it("should define PERMIT_TITLES for Thai language", () => {
    expect(permitsCode).toContain("PERMIT_TITLES");
    expect(permitsCode).toContain("ใบอนุญาตทำประโยชน์ในเขตป่า");
    expect(permitsCode).toContain("หนังสืออนุญาตให้ส่วนราชการใช้พื้นที่ป่าสงวนแห่งชาติ");
    expect(permitsCode).toContain("หนังสืออนุญาตให้เข้าทำประโยชน์");
    expect(permitsCode).toContain("หนังสืออนุญาตให้เข้าไปศึกษาหรือวิจัยทางวิชาการ");
    expect(permitsCode).toContain("หนังสืออนุญาตให้ปลูกสร้างสวนป่า");
  });

  it("should define PERMIT_TITLES for English language", () => {
    expect(permitsCode).toContain("Forest Area Utilization Permit");
    expect(permitsCode).toContain("Government Agency National Forest Reserve Use Permit");
    expect(permitsCode).toContain("Academic Research Permit");
    expect(permitsCode).toContain("Plantation Permit");
  });

  it("should define PERMIT_TITLES in DigitalLicense", () => {
    expect(digitalLicenseCode).toContain("PERMIT_TITLES");
    expect(digitalLicenseCode).toContain("ใบอนุญาตทำประโยชน์ในเขตป่า");
  });

  it("should define PERMIT_TITLES in VerifyPermit", () => {
    expect(verifyPermitCode).toContain("PERMIT_TITLES");
    expect(verifyPermitCode).toContain("ใบอนุญาตทำประโยชน์ในเขตป่า");
  });
});

// ============================================================
// 4. Government Document Structure
// ============================================================
describe("Government Document Structure", () => {
  it("should include Royal Forest Department header", () => {
    expect(permitsCode).toContain("กรมป่าไม้");
    expect(permitsCode).toContain("กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม");
  });

  it("should include permit conditions section", () => {
    expect(permitsCode).toContain("เงื่อนไข");
    expect(permitsCode).toContain("ต้องปฏิบัติตามเงื่อนไข");
    expect(permitsCode).toContain("ห้ามโอนสิทธิ์");
  });

  it("should include signature section", () => {
    expect(permitsCode).toContain("ลงนาม");
    expect(permitsCode).toContain("ผู้อนุญาต");
  });

  it("should include boundary/area table for relevant permits", () => {
    expect(permitsCode).toContain("อาณาเขต");
    expect(permitsCode).toContain("ทิศเหนือ");
    expect(permitsCode).toContain("ทิศใต้");
    expect(permitsCode).toContain("ทิศตะวันออก");
    expect(permitsCode).toContain("ทิศตะวันตก");
  });

  it("should include legal references", () => {
    expect(permitsCode).toContain("พระราชบัญญัติ");
  });
});

// ============================================================
// 5. Thai Date Formatting
// ============================================================
describe("Thai Date Formatting", () => {
  it("should have toThaiDate helper in Permits", () => {
    expect(permitsCode).toContain("toThaiDate");
    expect(permitsCode).toContain("th-TH");
  });

  it("should have toThaiDate helper in DigitalLicense", () => {
    expect(digitalLicenseCode).toContain("toThaiDate");
    expect(digitalLicenseCode).toContain("th-TH");
  });

  it("should have toThaiDate helper in VerifyPermit", () => {
    expect(verifyPermitCode).toContain("toThaiDate");
    expect(verifyPermitCode).toContain("th-TH");
  });
});

// ============================================================
// 6. Print/PDF Generation
// ============================================================
describe("Print and PDF Generation", () => {
  it("should have generatePermitHTML function", () => {
    expect(permitsCode).toContain("generatePermitHTML");
  });

  it("should include Garuda in print template", () => {
    // The generatePermitHTML should reference the Garuda image
    expect(permitsCode).toContain("GARUDA_URL");
  });

  it("should have print button functionality", () => {
    expect(permitsCode).toContain("พิมพ์");
    expect(permitsCode).toContain("print");
  });

  it("should generate receipt HTML", () => {
    expect(permitsCode).toContain("generateReceiptHTML");
  });
});

// ============================================================
// 7. Digital License Card Design
// ============================================================
describe("Digital License Card Design", () => {
  it("should show government branding in digital card", () => {
    expect(digitalLicenseCode).toContain("กรมป่าไม้");
    expect(digitalLicenseCode).toContain("กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม");
  });

  it("should show permit status (active/expired)", () => {
    expect(digitalLicenseCode).toContain("isExpired");
    expect(digitalLicenseCode).toContain("ใช้งานได้");
    expect(digitalLicenseCode).toContain("หมดอายุ");
  });

  it("should show QR code for verification", () => {
    expect(digitalLicenseCode).toContain("QrCode");
    expect(digitalLicenseCode).toContain("สแกนเพื่อตรวจสอบ");
  });

  it("should show key conditions summary", () => {
    expect(digitalLicenseCode).toContain("เงื่อนไขสำคัญ");
    expect(digitalLicenseCode).toContain("ต้องปฏิบัติตามเงื่อนไข");
    expect(digitalLicenseCode).toContain("ห้ามโอนสิทธิ์");
  });

  it("should show digital signature info when available", () => {
    expect(digitalLicenseCode).toContain("digitalSignatureHash");
    expect(digitalLicenseCode).toContain("ลงนามดิจิทัลแล้ว");
  });

  it("should have share and verify buttons", () => {
    expect(digitalLicenseCode).toContain("Share2");
    expect(digitalLicenseCode).toContain("แชร์");
    expect(digitalLicenseCode).toContain("ตรวจสอบ");
  });
});

// ============================================================
// 8. Verify Permit Page Design
// ============================================================
describe("Verify Permit Page Design", () => {
  it("should show official government header", () => {
    expect(verifyPermitCode).toContain("ระบบตรวจสอบใบอนุญาต");
    expect(verifyPermitCode).toContain("กรมป่าไม้");
    expect(verifyPermitCode).toContain("กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม");
  });

  it("should show official document preview when verified", () => {
    expect(verifyPermitCode).toContain("ใบอนุญาตถูกต้อง");
    expect(verifyPermitCode).toContain("ลายเซ็นดิจิทัลถูกต้อง");
  });

  it("should show detailed error when not found", () => {
    expect(verifyPermitCode).toContain("ไม่พบใบอนุญาต");
    expect(verifyPermitCode).toContain("สาเหตุที่เป็นไปได้");
    expect(verifyPermitCode).toContain("รหัสตรวจสอบไม่ถูกต้อง");
    expect(verifyPermitCode).toContain("ใบอนุญาตถูกเพิกถอนแล้ว");
  });

  it("should show digital signature information section", () => {
    expect(verifyPermitCode).toContain("ข้อมูลลายเซ็นดิจิทัล");
    expect(verifyPermitCode).toContain("ลงนามโดย");
    expect(verifyPermitCode).toContain("รหัสตรวจสอบ");
  });
});

// ============================================================
// 9. Backend Enriched Permit Data
// ============================================================
describe("Backend Enriched Permit Data", () => {
  it("should have getPermitWithApplicationDetails DB helper", () => {
    expect(dbCode).toContain("getPermitWithApplicationDetails");
  });

  it("should have getAllPermitsWithApplicationDetails DB helper", () => {
    expect(dbCode).toContain("getAllPermitsWithApplicationDetails");
  });

  it("should have enriched permit list procedure in router", () => {
    expect(routersCode).toContain("listEnriched");
  });

  it("should have enriched permit detail procedure in router", () => {
    expect(routersCode).toContain("getEnriched");
  });
});

// ============================================================
// 10. Service Type Coverage
// ============================================================
describe("Service Type Coverage", () => {
  const allServiceTypes = [
    "section_4_1_bangkok",
    "section_4_1_regional",
    "section_13_1",
    "section_16",
    "section_17",
    "section_18",
    "section_20",
  ];

  it("should have SERVICE_LABELS for all service types in Permits", () => {
    for (const st of allServiceTypes) {
      expect(permitsCode).toContain(st);
    }
  });

  it("should have SERVICE_LABELS for all service types in DigitalLicense", () => {
    for (const st of allServiceTypes) {
      expect(digitalLicenseCode).toContain(st);
    }
  });

  it("should have SERVICE_LABELS for all service types in VerifyPermit", () => {
    for (const st of allServiceTypes) {
      expect(verifyPermitCode).toContain(st);
    }
  });
});

// ============================================================
// 11. Bilingual Support
// ============================================================
describe("Bilingual Support", () => {
  it("should support Thai and English in Permits", () => {
    expect(permitsCode).toContain("isTh");
    expect(permitsCode).toContain("language");
  });

  it("should support Thai and English in DigitalLicense", () => {
    expect(digitalLicenseCode).toContain("isEn");
    expect(digitalLicenseCode).toContain("isTh");
  });

  it("should support Thai and English in VerifyPermit", () => {
    expect(verifyPermitCode).toContain("isEn");
    expect(verifyPermitCode).toContain("isTh");
  });
});

// ============================================================
// 12. Legal References
// ============================================================
describe("Legal References in Permits", () => {
  it("should reference relevant laws for forest permits", () => {
    expect(permitsCode).toContain("พระราชบัญญัติ");
  });

  it("should include permit conditions based on real regulations", () => {
    expect(permitsCode).toContain("ต้องปฏิบัติตามเงื่อนไข");
    expect(permitsCode).toContain("ห้ามโอนสิทธิ์");
    expect(permitsCode).toContain("รายงานผล");
    expect(permitsCode).toContain("ฟื้นฟูสภาพป่า");
  });
});
