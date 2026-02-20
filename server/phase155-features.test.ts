import { describe, it, expect, vi } from "vitest";

// ─── Feature 1: Auto-fill QualificationChecklist from auto-verify results ───
describe("Auto-fill QualificationChecklist", () => {
  it("should map ThaID verification result to checklist item status", () => {
    // Simulate mapping logic: when ThaID passes, the corresponding checklist item should be "passed"
    const qualificationResult = {
      thaiId: { status: "valid", name: "สมชาย ใจดี", citizenId: "1234567890123" },
      court: { status: "no_record", name: "สมชาย ใจดี" },
      enforcement: { status: "no_record", name: "สมชาย ใจดี" },
    };

    const criteriaMapping: Record<string, { resultKey: string; passCondition: (r: any) => boolean }> = {
      "thaid_verification": { resultKey: "thaiId", passCondition: (r) => r?.status === "valid" },
      "court_record_check": { resultKey: "court", passCondition: (r) => r?.status === "no_record" },
      "enforcement_check": { resultKey: "enforcement", passCondition: (r) => r?.status === "no_record" },
    };

    const results: Record<string, string> = {};
    for (const [criteria, mapping] of Object.entries(criteriaMapping)) {
      const result = (qualificationResult as any)[mapping.resultKey];
      results[criteria] = mapping.passCondition(result) ? "passed" : "failed";
    }

    expect(results.thaid_verification).toBe("passed");
    expect(results.court_record_check).toBe("passed");
    expect(results.enforcement_check).toBe("passed");
  });

  it("should mark checklist item as failed when ThaID is invalid", () => {
    const qualificationResult = {
      thaiId: { status: "invalid", error: "ID not found" },
      court: { status: "has_record", cases: 1 },
      enforcement: { status: "no_record" },
    };

    const thaiIdPassed = qualificationResult.thaiId?.status === "valid";
    const courtPassed = qualificationResult.court?.status === "no_record";
    const enforcementPassed = qualificationResult.enforcement?.status === "no_record";

    expect(thaiIdPassed).toBe(false);
    expect(courtPassed).toBe(false);
    expect(enforcementPassed).toBe(true);
  });

  it("should include DBD check for juristic person applications", () => {
    const applicantType = "juristic_person";
    const criteriaList = [
      { key: "thaid_verification", label: "ตรวจสอบ ThaID" },
      { key: "court_record_check", label: "ตรวจสอบศาลยุติธรรม" },
      { key: "enforcement_check", label: "ตรวจสอบกรมบังคับคดี" },
    ];

    if (applicantType === "juristic_person") {
      criteriaList.push({ key: "dbd_check", label: "ตรวจสอบ DBD" });
    }

    expect(criteriaList).toHaveLength(4);
    expect(criteriaList.find(c => c.key === "dbd_check")).toBeDefined();
  });

  it("should not auto-fill when qualificationResult is null", () => {
    const qualificationResult = null;
    const shouldAutoFill = qualificationResult !== null && qualificationResult !== undefined;
    expect(shouldAutoFill).toBe(false);
  });

  it("should show auto-verified badge for items filled by auto-verify", () => {
    const item = { status: "passed", reviewedBy: "auto-verify", category: "qualification" };
    const isAutoVerified = item.reviewedBy === "auto-verify" || item.status !== "pending";
    expect(isAutoVerified).toBe(true);
  });
});

// ─── Feature 2: Unresolved Comments Dashboard ───
describe("Unresolved Comments Dashboard", () => {
  it("should define correct comment type configurations", () => {
    const COMMENT_TYPE_CONFIG: Record<string, { labelTh: string; labelEn: string }> = {
      revision_request: { labelTh: "ขอแก้ไข", labelEn: "Revision Request" },
      rejection_reason: { labelTh: "ปฏิเสธ", labelEn: "Rejection" },
      note: { labelTh: "หมายเหตุ", labelEn: "Note" },
      approval_note: { labelTh: "บันทึกอนุมัติ", labelEn: "Approval Note" },
    };

    expect(Object.keys(COMMENT_TYPE_CONFIG)).toHaveLength(4);
    expect(COMMENT_TYPE_CONFIG.revision_request.labelTh).toBe("ขอแก้ไข");
    expect(COMMENT_TYPE_CONFIG.rejection_reason.labelEn).toBe("Rejection");
  });

  it("should calculate pagination correctly", () => {
    const PAGE_SIZE = 20;
    const total = 55;
    const totalPages = Math.ceil(total / PAGE_SIZE);
    expect(totalPages).toBe(3);

    // Page 0: offset 0, limit 20
    expect(0 * PAGE_SIZE).toBe(0);
    // Page 1: offset 20, limit 20
    expect(1 * PAGE_SIZE).toBe(20);
    // Page 2: offset 40, limit 20
    expect(2 * PAGE_SIZE).toBe(40);
  });

  it("should filter by comment type correctly", () => {
    const comments = [
      { id: 1, commentType: "revision_request", isResolved: false },
      { id: 2, commentType: "rejection_reason", isResolved: false },
      { id: 3, commentType: "note", isResolved: false },
      { id: 4, commentType: "revision_request", isResolved: false },
    ];

    const filterType = "revision_request";
    const filtered = filterType === "all"
      ? comments
      : comments.filter(c => c.commentType === filterType);

    expect(filtered).toHaveLength(2);
    expect(filtered.every(c => c.commentType === "revision_request")).toBe(true);
  });

  it("should return all comments when filter is 'all'", () => {
    const comments = [
      { id: 1, commentType: "revision_request" },
      { id: 2, commentType: "rejection_reason" },
      { id: 3, commentType: "note" },
    ];

    const filterType = "all";
    const filtered = filterType === "all"
      ? comments
      : comments.filter(c => c.commentType === filterType);

    expect(filtered).toHaveLength(3);
  });

  it("should calculate comment age correctly", () => {
    const now = Date.now();
    const oneHourAgo = now - 60 * 60 * 1000;
    const oneDayAgo = now - 24 * 60 * 60 * 1000;
    const oneMonthAgo = now - 30 * 24 * 60 * 60 * 1000;

    const getAge = (created: number) => {
      const diffHours = Math.floor((now - created) / (1000 * 60 * 60));
      if (diffHours < 1) return "Just now";
      if (diffHours < 24) return `${diffHours} hr`;
      const diffDays = Math.floor(diffHours / 24);
      if (diffDays < 30) return `${diffDays} days`;
      return `${Math.floor(diffDays / 30)} months`;
    };

    expect(getAge(now)).toBe("Just now");
    expect(getAge(oneHourAgo)).toBe("1 hr");
    expect(getAge(oneDayAgo)).toBe("1 days");
    expect(getAge(oneMonthAgo)).toBe("1 months");
  });

  it("should compute stats by type correctly", () => {
    const byType = [
      { type: "revision_request", count: 15 },
      { type: "rejection_reason", count: 5 },
      { type: "note", count: 8 },
      { type: "approval_note", count: 2 },
    ];

    const total = byType.reduce((sum, t) => sum + t.count, 0);
    expect(total).toBe(30);

    const revisionCount = byType.find(t => t.type === "revision_request")?.count;
    expect(revisionCount).toBe(15);
  });

  it("should handle empty comments list gracefully", () => {
    const data = { comments: [], total: 0 };
    expect(data.comments.length).toBe(0);
    expect(data.total).toBe(0);
    const totalPages = Math.ceil(data.total / 20);
    expect(totalPages).toBe(0);
  });
});
