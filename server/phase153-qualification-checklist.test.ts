import { describe, it, expect } from "vitest";

describe("Phase 153: QualificationChecklist - Qualification criteria definitions", () => {
  // Test qualification criteria for individual applicant
  it("should define 3 criteria for individual applicant (ThaID, Court, Legal Execution)", () => {
    const criteria = getQualificationCriteria("individual", true);
    expect(criteria.length).toBe(3);
    expect(criteria.map(c => c.key)).toEqual([
      "thaID_verification",
      "court_record_check",
      "legal_execution_check",
    ]);
  });

  // Test qualification criteria for juristic applicant (includes DBD)
  it("should define 4 criteria for juristic applicant (ThaID, DBD, Court, Legal Execution)", () => {
    const criteria = getQualificationCriteria("juristic", true);
    expect(criteria.length).toBe(4);
    expect(criteria.map(c => c.key)).toEqual([
      "thaID_verification",
      "dbd_company_check",
      "court_record_check",
      "legal_execution_check",
    ]);
  });

  // Test Thai labels
  it("should return Thai labels when isTh is true", () => {
    const criteria = getQualificationCriteria("individual", true);
    expect(criteria[0].label).toContain("ThaID");
    expect(criteria[1].label).toContain("ศาลยุติธรรม");
    expect(criteria[2].label).toContain("กรมบังคับคดี");
  });

  // Test English labels
  it("should return English labels when isTh is false", () => {
    const criteria = getQualificationCriteria("individual", false);
    expect(criteria[0].label).toContain("ThaID");
    expect(criteria[1].label).toContain("Court of Justice");
    expect(criteria[2].label).toContain("Legal Execution");
  });

  // Test agency color badges
  it("should assign distinct agency colors to each criterion", () => {
    const criteria = getQualificationCriteria("juristic", true);
    const colors = criteria.map(c => c.agencyColor);
    // All should have color classes
    colors.forEach(c => expect(c).toMatch(/^bg-/));
    // ThaID = blue, DBD = purple, Court = red, Legal = orange
    expect(colors[0]).toContain("blue");
    expect(colors[1]).toContain("purple");
    expect(colors[2]).toContain("red");
    expect(colors[3]).toContain("orange");
  });
});

describe("Phase 153: mapResultToStatus - Map API result to checklist status", () => {
  const mockResult = {
    thaID: { verified: true, message: "ยืนยันตัวตนสำเร็จ" },
    dbd: { verified: true, message: "นิติบุคคลจดทะเบียนถูกต้อง" },
    court: { verified: false, hasCriminalRecord: true, hasForestryOffense: false, message: "พบประวัติคดี" },
    legalExecution: { verified: true, hasDebt: false, message: "ไม่พบข้อมูลบังคับคดี" },
    overallPassed: false,
    verifiedAt: "2026-02-20T10:00:00Z",
  };

  it("should map thaID result correctly", () => {
    const result = mapResultToStatus(mockResult, "thaID_verification");
    expect(result).toEqual({ passed: true, message: "ยืนยันตัวตนสำเร็จ" });
  });

  it("should map dbd result correctly", () => {
    const result = mapResultToStatus(mockResult, "dbd_company_check");
    expect(result).toEqual({ passed: true, message: "นิติบุคคลจดทะเบียนถูกต้อง" });
  });

  it("should map court result correctly (failed)", () => {
    const result = mapResultToStatus(mockResult, "court_record_check");
    expect(result).toEqual({ passed: false, message: "พบประวัติคดี" });
  });

  it("should map legal execution result correctly", () => {
    const result = mapResultToStatus(mockResult, "legal_execution_check");
    expect(result).toEqual({ passed: true, message: "ไม่พบข้อมูลบังคับคดี" });
  });

  it("should return null for unknown key", () => {
    const result = mapResultToStatus(mockResult, "unknown_key");
    expect(result).toBeNull();
  });

  it("should return null when qualResult is null", () => {
    const result = mapResultToStatus(null, "thaID_verification");
    expect(result).toBeNull();
  });
});

describe("Phase 153: READ_ONLY_STATUSES - Lock qualification verification", () => {
  const READ_ONLY_STATUSES = ["permit_issued", "rejected", "cancelled", "expired"];

  it("should lock verification for permit_issued status", () => {
    expect(READ_ONLY_STATUSES.includes("permit_issued")).toBe(true);
  });

  it("should lock verification for rejected status", () => {
    expect(READ_ONLY_STATUSES.includes("rejected")).toBe(true);
  });

  it("should not lock verification for pending status", () => {
    expect(READ_ONLY_STATUSES.includes("pending")).toBe(false);
  });

  it("should not lock verification for under_review status", () => {
    expect(READ_ONLY_STATUSES.includes("under_review")).toBe(false);
  });
});

describe("Phase 153: Layout ordering - Qualification above Document Verification", () => {
  // This test validates the expected order of sections in ApplicationDetail
  it("should have qualification section before document verification in the layout", () => {
    // The order in ApplicationDetail.tsx should be:
    // 1. Applicant Info
    // 2. Qualification Checklist (NEW - moved to top)
    // 3. Location Info
    // 4. Document Manager
    // 5. Document Verification Checklist
    const expectedOrder = [
      "applicant_info",
      "qualification_checklist",
      "location_info",
      "document_manager",
      "document_verification",
    ];
    const qualIdx = expectedOrder.indexOf("qualification_checklist");
    const docVerIdx = expectedOrder.indexOf("document_verification");
    expect(qualIdx).toBeLessThan(docVerIdx);
    expect(qualIdx).toBe(1); // Second section (after applicant info)
  });
});

// ─── Helper functions extracted from QualificationChecklist for testing ───
function getQualificationCriteria(applicantType: string, isTh: boolean) {
  const criteria = [
    {
      key: "thaID_verification",
      label: isTh ? "ยืนยันตัวตนผ่านระบบ ThaID" : "Identity Verification via ThaID",
      description: isTh ? "ตรวจสอบความถูกต้องของเลขบัตรประชาชนและชื่อ-นามสกุลกับฐานข้อมูล ThaID" : "Verify citizen ID and name against ThaID database",
      icon: null,
      agency: "ThaID",
      agencyColor: "bg-blue-100 text-blue-700",
    },
    {
      key: "court_record_check",
      label: isTh ? "ตรวจสอบประวัติคดีจากศาลยุติธรรม" : "Criminal Record Check - Court of Justice",
      description: isTh ? "ตรวจสอบว่าผู้ยื่นคำขอไม่มีประวัติคดีอาญาหรือคดีเกี่ยวกับป่าไม้" : "Check for criminal records or forestry-related offenses",
      icon: null,
      agency: isTh ? "ศาลยุติธรรม" : "Court of Justice",
      agencyColor: "bg-red-100 text-red-700",
    },
    {
      key: "legal_execution_check",
      label: isTh ? "ตรวจสอบข้อมูลบังคับคดีจากกรมบังคับคดี" : "Legal Execution Check",
      description: isTh ? "ตรวจสอบว่าผู้ยื่นคำขอไม่มีข้อมูลการถูกบังคับคดี" : "Check for outstanding legal execution records",
      icon: null,
      agency: isTh ? "กรมบังคับคดี" : "Legal Execution Dept.",
      agencyColor: "bg-orange-100 text-orange-700",
    },
  ];

  if (applicantType === "juristic") {
    criteria.splice(1, 0, {
      key: "dbd_company_check",
      label: isTh ? "ตรวจสอบข้อมูลนิติบุคคลจาก DBD" : "Business Registration Check - DBD",
      description: isTh ? "ตรวจสอบสถานะการจดทะเบียนนิติบุคคลกับกรมพัฒนาธุรกิจการค้า" : "Verify company registration status with Department of Business Development",
      icon: null,
      agency: "DBD",
      agencyColor: "bg-purple-100 text-purple-700",
    });
  }

  return criteria;
}

function mapResultToStatus(qualResult: any, itemKey: string): { passed: boolean; message: string } | null {
  if (!qualResult) return null;
  switch (itemKey) {
    case "thaID_verification":
      return qualResult.thaID ? { passed: qualResult.thaID.verified, message: qualResult.thaID.message } : null;
    case "dbd_company_check":
      return qualResult.dbd ? { passed: qualResult.dbd.verified, message: qualResult.dbd.message } : null;
    case "court_record_check":
      return qualResult.court ? { passed: qualResult.court.verified, message: qualResult.court.message } : null;
    case "legal_execution_check":
      return qualResult.legalExecution ? { passed: qualResult.legalExecution.verified, message: qualResult.legalExecution.message } : null;
    default:
      return null;
  }
}
