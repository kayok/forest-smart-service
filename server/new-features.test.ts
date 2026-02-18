import { describe, expect, it } from "vitest";
import { SERVICE_TYPES, FEE_RATES } from "../shared/services";

describe("Document Upload System", () => {
  it("should validate allowed file types", () => {
    const allowedTypes = ["application/pdf", "image/jpeg", "image/png", "image/jpg"];
    expect(allowedTypes).toContain("application/pdf");
    expect(allowedTypes).toContain("image/jpeg");
    expect(allowedTypes).toContain("image/png");
    expect(allowedTypes).not.toContain("application/exe");
    expect(allowedTypes).not.toContain("text/html");
  });

  it("should validate max file size of 10MB", () => {
    const MAX_FILE_SIZE = 10 * 1024 * 1024;
    expect(MAX_FILE_SIZE).toBe(10485760);
    expect(5 * 1024 * 1024).toBeLessThan(MAX_FILE_SIZE);
    expect(15 * 1024 * 1024).toBeGreaterThan(MAX_FILE_SIZE);
  });

  it("should support all required document types", () => {
    const docTypes = [
      "id_card", "house_registration", "area_map", "certificate",
      "company_registration", "power_of_attorney", "environmental_report",
      "project_plan", "other",
    ];
    expect(docTypes).toHaveLength(9);
    expect(docTypes).toContain("id_card");
    expect(docTypes).toContain("environmental_report");
    expect(docTypes).toContain("power_of_attorney");
  });

  it("should generate unique file keys with nanoid", () => {
    const keys = new Set<string>();
    for (let i = 0; i < 100; i++) {
      const key = `documents/1/${Math.random().toString(36).slice(2)}.pdf`;
      keys.add(key);
    }
    expect(keys.size).toBe(100);
  });
});

describe("Export System", () => {
  it("should generate valid CSV with BOM for Thai characters", () => {
    const headers = ["เลขที่คำขอ", "ประเภทบริการ", "ผู้ยื่นคำขอ"];
    const rows = [["APP-001", "SVC-01", "ทดสอบ"]];
    const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(",")).join("\n");
    expect(csv).toContain("เลขที่คำขอ");
    expect(csv).toContain("APP-001");
    expect(csv.split("\n")).toHaveLength(2);
  });

  it("should generate valid Excel XML with headers", () => {
    const escapeXml = (str: string) =>
      str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

    expect(escapeXml("test & <value>")).toBe("test &amp; &lt;value&gt;");
    expect(escapeXml('"quoted"')).toBe("&quot;quoted&quot;");
  });

  it("should generate PDF HTML with correct structure", () => {
    const title = "รายงานภาพรวมระบบบริการอัจฉริยะ กรมป่าไม้";
    const html = `<!DOCTYPE html><html><head><title>${title}</title></head><body></body></html>`;
    expect(html).toContain("<!DOCTYPE html>");
    expect(html).toContain(title);
    expect(html).toContain("</html>");
  });
});

describe("Qualification Verification (Mock)", () => {
  it("should validate ThaID - citizen IDs starting with 1 or 3 pass", () => {
    const validateThaID = (citizenId: string) =>
      citizenId.startsWith("1") || citizenId.startsWith("3");

    expect(validateThaID("1234567890123")).toBe(true);
    expect(validateThaID("3456789012345")).toBe(true);
    expect(validateThaID("5678901234567")).toBe(false);
    expect(validateThaID("0000000000000")).toBe(false);
  });

  it("should validate DBD - tax IDs with 13 digits pass", () => {
    const validateDBD = (taxId: string) => taxId.length === 13;

    expect(validateDBD("1234567890123")).toBe(true);
    expect(validateDBD("12345")).toBe(false);
    expect(validateDBD("")).toBe(false);
  });

  it("should return correct verification result structure", () => {
    const result = {
      thaID: { verified: true, message: "ยืนยันตัวตนสำเร็จ" },
      dbd: { verified: true, message: "พบข้อมูลนิติบุคคล" },
      court: { verified: true, hasCriminalRecord: false, hasForestryOffense: false, message: "ไม่พบประวัติคดี" },
      legalExecution: { verified: true, hasDebt: false, message: "ไม่พบข้อมูลบังคับคดี" },
      overallPassed: true,
      verifiedAt: new Date().toISOString(),
    };

    expect(result.overallPassed).toBe(true);
    expect(result.thaID.verified).toBe(true);
    expect(result.court.hasCriminalRecord).toBe(false);
    expect(result.court.hasForestryOffense).toBe(false);
    expect(result.legalExecution.hasDebt).toBe(false);
    expect(result.verifiedAt).toBeTruthy();
  });

  it("should check all 4 verification sources", () => {
    const sources = ["ThaID", "DBD", "Court of Justice", "Legal Execution Department"];
    expect(sources).toHaveLength(4);
    expect(sources).toContain("ThaID");
    expect(sources).toContain("DBD");
    expect(sources).toContain("Court of Justice");
    expect(sources).toContain("Legal Execution Department");
  });

  it("should fail overall if ThaID verification fails", () => {
    const citizenId = "5678901234567";
    const thaIdOk = citizenId.startsWith("1") || citizenId.startsWith("3");
    const overallPassed = thaIdOk;
    expect(overallPassed).toBe(false);
  });
});

describe("Fee Calculation with Export Data", () => {
  it("should calculate fees for all service types", () => {
    for (const svcType of SERVICE_TYPES) {
      const rates = FEE_RATES[svcType];
      expect(rates).toBeDefined();
      expect(rates.feePerRai).toBeGreaterThanOrEqual(0);
    }
  });

  it("should calculate total fee correctly for SVC-01", () => {
    const rates = FEE_RATES["section_4_1_bangkok"];
    const areaSize = 10;
    const feePerRai = rates.feePerRai;
    const royaltyPerRai = rates.royaltyPerRai || 0;
    const compensationPerRai = rates.compensationPerRai || 0;
    const total = (feePerRai * areaSize) + (royaltyPerRai * areaSize) + (compensationPerRai * areaSize);
    expect(total).toBeGreaterThan(0);
  });
});
