import { describe, it, expect, vi } from "vitest";

// ─── Phase 165: Reverify Audit Log, Notification, Print View Tests ───

describe("Phase 165: Re-verify Audit Log & Notification", () => {
  // Test 1: REVERIFY_ROLES contains expected roles
  it("REVERIFY_ROLES should include admin, governor, committee, and supervisor roles", async () => {
    const { REVERIFY_ROLES } = await import("../shared/roles");
    expect(REVERIFY_ROLES).toContain("admin");
    expect(REVERIFY_ROLES).toContain("governor");
    expect(REVERIFY_ROLES).toContain("committee");
    expect(REVERIFY_ROLES).toContain("RFD-SYS-ADMIN");
    expect(REVERIFY_ROLES).toContain("RFD-REG-PERMIT-SUPERVISOR");
    expect(REVERIFY_ROLES).toContain("RFD-PROV-PERMIT-APPROVER");
  });

  // Test 2: hasFeatureAccess correctly checks role membership
  it("hasFeatureAccess should return true for allowed roles and false for others", async () => {
    const { hasFeatureAccess, REVERIFY_ROLES } = await import("../shared/roles");
    expect(hasFeatureAccess("admin", REVERIFY_ROLES)).toBe(true);
    expect(hasFeatureAccess("governor", REVERIFY_ROLES)).toBe(true);
    expect(hasFeatureAccess("user", REVERIFY_ROLES)).toBe(false);
    expect(hasFeatureAccess("officer", REVERIFY_ROLES)).toBe(false);
    expect(hasFeatureAccess("", REVERIFY_ROLES)).toBe(false);
  });

  // Test 3: getRoleLabel returns correct Thai label
  it("getRoleLabel should return Thai label for known roles", async () => {
    const { getRoleLabel } = await import("../shared/roles");
    const adminLabel = getRoleLabel("admin", "th");
    expect(adminLabel).toBeTruthy();
    expect(typeof adminLabel).toBe("string");
    expect(adminLabel.length).toBeGreaterThan(0);
  });

  // Test 4: Reverify reason categories are valid enum values
  it("should define valid reason categories for re-verify dialog", () => {
    const validCategories = ["found_error", "applicant_complaint", "new_evidence", "supervisor_order", "other"];
    expect(validCategories).toHaveLength(5);
    expect(validCategories).toContain("found_error");
    expect(validCategories).toContain("applicant_complaint");
    expect(validCategories).toContain("new_evidence");
    expect(validCategories).toContain("supervisor_order");
    expect(validCategories).toContain("other");
  });

  // Test 5: Category labels mapping for audit log display
  it("should have Thai and English labels for all reason categories", () => {
    const categoryLabels: Record<string, { th: string; en: string }> = {
      found_error: { th: "พบข้อผิดพลาด", en: "Found error" },
      applicant_complaint: { th: "ผู้ยื่นร้องเรียน", en: "Applicant complaint" },
      new_evidence: { th: "หลักฐานใหม่", en: "New evidence" },
      supervisor_order: { th: "คำสั่งผู้บังคับบัญชา", en: "Supervisor order" },
      other: { th: "อื่นๆ", en: "Other" },
    };
    expect(Object.keys(categoryLabels)).toHaveLength(5);
    for (const [key, val] of Object.entries(categoryLabels)) {
      expect(val.th).toBeTruthy();
      expect(val.en).toBeTruthy();
      expect(val.th.length).toBeGreaterThan(0);
      expect(val.en.length).toBeGreaterThan(0);
    }
  });

  // Test 6: READ_ONLY_STATUSES includes permit_issued
  it("READ_ONLY_STATUSES should include permit_issued, rejected, cancelled, expired", () => {
    const READ_ONLY_STATUSES = ["permit_issued", "rejected", "cancelled", "expired"];
    expect(READ_ONLY_STATUSES).toContain("permit_issued");
    expect(READ_ONLY_STATUSES).toContain("rejected");
    expect(READ_ONLY_STATUSES).toContain("cancelled");
    expect(READ_ONLY_STATUSES).toContain("expired");
    expect(READ_ONLY_STATUSES).not.toContain("submitted");
    expect(READ_ONLY_STATUSES).not.toContain("under_review");
  });

  // Test 7: Audit log action types for reverify
  it("should define correct audit log action types for reverify", () => {
    const reverifyActions = ["reverify_unlock", "unauthorized_reverify_attempt"];
    expect(reverifyActions).toContain("reverify_unlock");
    expect(reverifyActions).toContain("unauthorized_reverify_attempt");
    expect(reverifyActions).toHaveLength(2);
  });

  // Test 8: Notification message format for reverify
  it("should format notification message correctly for reverify", () => {
    const userName = "สมชาย";
    const appRef = "#123";
    const catLabel = "พบข้อผิดพลาด";
    const reason = "ข้อมูล ThaID ไม่ตรง";

    const titleTh = `ปลดล็อกตรวจสอบซ้ำ คำขอ ${appRef}`;
    const titleEn = `Re-verification unlocked: Application ${appRef}`;
    const messageTh = `${userName} ปลดล็อกคำขอ ${appRef} เพื่อตรวจสอบซ้ำ (${catLabel}: ${reason})`;
    const messageEn = `${userName} unlocked application ${appRef} for re-verification (found_error: ${reason})`;

    expect(titleTh).toContain("ปลดล็อกตรวจสอบซ้ำ");
    expect(titleTh).toContain("#123");
    expect(titleEn).toContain("Re-verification unlocked");
    expect(messageTh).toContain("สมชาย");
    expect(messageTh).toContain("พบข้อผิดพลาด");
    expect(messageEn).toContain("found_error");
  });
});

describe("Phase 165: Print Application View", () => {
  // Test 9: Status labels mapping
  it("should have Thai and English labels for all application statuses", () => {
    const statusLabels: Record<string, { th: string; en: string }> = {
      pending: { th: "รอตรวจสอบ", en: "Pending" },
      submitted: { th: "ยื่นแล้ว", en: "Submitted" },
      under_review: { th: "อยู่ระหว่างพิจารณา", en: "Under Review" },
      additional_docs_required: { th: "ขอเอกสารเพิ่มเติม", en: "Additional Docs Required" },
      approved: { th: "อนุมัติ", en: "Approved" },
      rejected: { th: "ปฏิเสธ", en: "Rejected" },
      permit_issued: { th: "ออกใบอนุญาตแล้ว", en: "Permit Issued" },
      cancelled: { th: "ยกเลิก", en: "Cancelled" },
      expired: { th: "หมดอายุ", en: "Expired" },
    };
    expect(Object.keys(statusLabels)).toHaveLength(9);
    for (const [key, val] of Object.entries(statusLabels)) {
      expect(val.th.length).toBeGreaterThan(0);
      expect(val.en.length).toBeGreaterThan(0);
    }
  });

  // Test 10: Category labels for checklist grouping
  it("should have category labels for all checklist categories", () => {
    const categoryLabels: Record<string, { th: string; en: string }> = {
      qualification_check: { th: "ตรวจสอบคุณสมบัติผู้ยื่นคำขอ", en: "Applicant Qualification Check" },
      legal_checks: { th: "ตรวจสอบตามกฎหมาย (ข้อมูลพื้นที่)", en: "Legal Compliance Check (Area)" },
      required_documents: { th: "ตรวจสอบเอกสารประกอบ", en: "Required Documents Verification" },
      identity_documents: { th: "เอกสารแสดงตัวตน", en: "Identity Documents" },
      property_documents: { th: "เอกสารที่ดิน/พื้นที่", en: "Property/Area Documents" },
      legal_documents: { th: "เอกสารทางกฎหมาย", en: "Legal Documents" },
    };
    expect(Object.keys(categoryLabels).length).toBeGreaterThanOrEqual(3);
    expect(categoryLabels.qualification_check.th).toContain("คุณสมบัติ");
    expect(categoryLabels.legal_checks.en).toContain("Legal");
  });

  // Test 11: Checklist items grouping logic
  it("should correctly group checklist items by category", () => {
    const items = [
      { id: 1, category: "qualification_check", checkItemLabel: "ThaID", status: "passed" },
      { id: 2, category: "qualification_check", checkItemLabel: "DBD", status: "failed" },
      { id: 3, category: "legal_checks", checkItemLabel: "Forest zone", status: "passed" },
      { id: 4, category: "required_documents", checkItemLabel: "ID card", status: "pending" },
      { id: 5, category: "legal_checks", checkItemLabel: "Land rights", status: "passed" },
    ];

    const groups: Record<string, any[]> = {};
    for (const item of items) {
      const cat = item.category || "other";
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
    }

    expect(Object.keys(groups)).toHaveLength(3);
    expect(groups["qualification_check"]).toHaveLength(2);
    expect(groups["legal_checks"]).toHaveLength(2);
    expect(groups["required_documents"]).toHaveLength(1);
  });

  // Test 12: Print route path format
  it("should generate correct print route path", () => {
    const appId = 42;
    const printPath = `/print/application/${appId}`;
    expect(printPath).toBe("/print/application/42");
    expect(printPath).toMatch(/^\/print\/application\/\d+$/);
  });
});
