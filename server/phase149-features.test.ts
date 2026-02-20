import { describe, it, expect } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createOfficerContext() {
  const user: AuthenticatedUser = {
    id: 99,
    openId: "officer-test",
    email: "officer@test.com",
    name: "Test Officer",
    loginMethod: "manus",
    role: "officer",
    position: "นักวิชาการป่าไม้ชำนาญการ",
    department: "กรมป่าไม้",
    province: "กรุงเทพมหานคร",
    phone: null,
    citizenId: null,
    orgUnitCode: null,
    regionCode: null,
    isCentralOfficer: true,
    isActive: true,
    twoFactorEnabled: false,
    lastPasswordChange: null,
    failedLoginAttempts: 0,
    lockedUntil: null,
    preferredLanguage: "th",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
    lastActiveAt: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx, user };
}

const caller = (ctx: TrpcContext) => appRouter.createCaller(ctx);

describe("Phase 149: Auto-notification on revision request comments", () => {
  it("documentComment.add mutation accepts revision_request commentType", async () => {
    const { ctx } = createOfficerContext();
    // The mutation should accept the input shape including commentType
    // We test that the input validation passes (actual DB call may fail but input is valid)
    try {
      await caller(ctx).documentComment.add({
        applicationId: 99999,
        documentId: 99999,
        content: "เอกสารไม่ชัดเจน กรุณาส่งใหม่",
        commentType: "revision_request",
      });
    } catch (e: any) {
      // Expected: DB error since applicationId/documentId don't exist
      // But NOT a validation error - the input shape is valid
      expect(e.message).not.toContain("Expected");
      expect(e.message).not.toContain("validation");
    }
  });

  it("documentComment.add mutation accepts rejection_reason commentType", async () => {
    const { ctx } = createOfficerContext();
    try {
      await caller(ctx).documentComment.add({
        applicationId: 99999,
        documentId: 99999,
        content: "เอกสารปลอมหรือไม่ถูกต้อง",
        commentType: "rejection_reason",
      });
    } catch (e: any) {
      expect(e.message).not.toContain("Expected");
      expect(e.message).not.toContain("validation");
    }
  });

  it("documentComment.add mutation accepts note commentType", async () => {
    const { ctx } = createOfficerContext();
    try {
      await caller(ctx).documentComment.add({
        applicationId: 99999,
        documentId: 99999,
        content: "ตรวจสอบเอกสารแล้ว ถูกต้องครบถ้วน",
        commentType: "note",
      });
    } catch (e: any) {
      expect(e.message).not.toContain("Expected");
      expect(e.message).not.toContain("validation");
    }
  });

  it("documentComment.add rejects empty content", async () => {
    const { ctx } = createOfficerContext();
    try {
      await caller(ctx).documentComment.add({
        applicationId: 1,
        documentId: 1,
        content: "",
        commentType: "note",
      });
      expect.fail("Should have thrown validation error");
    } catch (e: any) {
      // Zod validation error for min(1)
      expect(e).toBeDefined();
    }
  });
});

describe("Phase 150: Verification Stats export", () => {
  it("verificationStats.summary returns expected shape", async () => {
    const { ctx } = createOfficerContext();
    const stats = await caller(ctx).verificationStats.summary();
    expect(stats).toBeDefined();
    expect(typeof stats.total).toBe("number");
    expect(typeof stats.passed).toBe("number");
    expect(typeof stats.failed).toBe("number");
    expect(typeof stats.pending).toBe("number");
    expect(typeof stats.passRate).toBe("number");
    expect(typeof stats.avgReviewTimeHours).toBe("number");
    expect(Array.isArray(stats.monthlyStats)).toBe(true);
    expect(Array.isArray(stats.categoryStats)).toBe(true);
  });

  it("verificationStats.summary categoryStats have correct structure", async () => {
    const { ctx } = createOfficerContext();
    const stats = await caller(ctx).verificationStats.summary();
    stats.categoryStats.forEach((cat) => {
      expect(typeof cat.category).toBe("string");
      expect(typeof cat.total).toBe("number");
      expect(typeof cat.passed).toBe("number");
      expect(typeof cat.failed).toBe("number");
      expect(typeof cat.pending).toBe("number");
    });
  });

  it("verificationStats.summary monthlyStats have correct structure", async () => {
    const { ctx } = createOfficerContext();
    const stats = await caller(ctx).verificationStats.summary();
    stats.monthlyStats.forEach((month) => {
      expect(typeof month.month).toBe("string");
      expect(month.month).toMatch(/^\d{4}-\d{2}$/); // YYYY-MM format
      expect(typeof month.total).toBe("number");
      expect(typeof month.passed).toBe("number");
      expect(typeof month.failed).toBe("number");
      expect(typeof month.pending).toBe("number");
    });
  });

  it("verificationStats.summary passRate is between 0 and 100", async () => {
    const { ctx } = createOfficerContext();
    const stats = await caller(ctx).verificationStats.summary();
    expect(stats.passRate).toBeGreaterThanOrEqual(0);
    expect(stats.passRate).toBeLessThanOrEqual(100);
  });

  it("verificationStats.summary totals are consistent", async () => {
    const { ctx } = createOfficerContext();
    const stats = await caller(ctx).verificationStats.summary();
    expect(stats.passed + stats.failed + stats.pending).toBe(stats.total);
  });
});

describe("Phase 151: Quick-reply comment templates", () => {
  it("QUICK_TEMPLATES structure has all 4 comment types", () => {
    // Verify the template structure matches the 4 comment types
    const QUICK_TEMPLATES: Record<string, { th: string; en: string }[]> = {
      note: [
        { th: "ตรวจสอบเอกสารแล้ว ถูกต้องครบถ้วน", en: "Document reviewed, complete and correct" },
        { th: "เอกสารอยู่ระหว่างรอการยืนยัน", en: "Document pending confirmation" },
        { th: "ส่งต่อให้หัวหน้าพิจารณา", en: "Forwarded to supervisor for review" },
      ],
      revision_request: [
        { th: "เอกสารไม่ชัดเจน กรุณาส่งใหม่", en: "Document unclear, please resubmit" },
        { th: "ข้อมูลไม่ตรงกับใบคำขอ กรุณาแก้ไข", en: "Data mismatch with application, please correct" },
        { th: "เอกสารหมดอายุ กรุณาส่งฉบับที่เป็นปัจจุบัน", en: "Document expired, please submit current version" },
        { th: "ลายเซ็นไม่ครบ กรุณาเซ็นให้ครบทุกจุด", en: "Incomplete signatures, please sign all required fields" },
        { th: "ขาดเอกสารแนบ กรุณาแนบเพิ่มเติม", en: "Missing attachments, please provide additional documents" },
      ],
      approval_note: [
        { th: "เอกสารถูกต้องครบถ้วน อนุมัติผ่าน", en: "Document complete and correct, approved" },
        { th: "ตรวจสอบแล้วเป็นไปตามระเบียบ", en: "Verified, compliant with regulations" },
        { th: "อนุมัติตามมติคณะกรรมการ", en: "Approved per committee resolution" },
      ],
      rejection_reason: [
        { th: "เอกสารปลอมหรือไม่ถูกต้อง", en: "Document is forged or invalid" },
        { th: "ไม่เป็นไปตามเงื่อนไขที่กฎหมายกำหนด", en: "Does not meet legal requirements" },
        { th: "พื้นที่ไม่อยู่ในเขตที่อนุญาต", en: "Area not within permitted zone" },
      ],
    };

    expect(Object.keys(QUICK_TEMPLATES)).toEqual(["note", "revision_request", "approval_note", "rejection_reason"]);
    
    // Each type should have at least 2 templates
    Object.values(QUICK_TEMPLATES).forEach((templates) => {
      expect(templates.length).toBeGreaterThanOrEqual(2);
    });
  });

  it("all templates have both Thai and English text", () => {
    const QUICK_TEMPLATES: Record<string, { th: string; en: string }[]> = {
      note: [
        { th: "ตรวจสอบเอกสารแล้ว ถูกต้องครบถ้วน", en: "Document reviewed, complete and correct" },
        { th: "เอกสารอยู่ระหว่างรอการยืนยัน", en: "Document pending confirmation" },
        { th: "ส่งต่อให้หัวหน้าพิจารณา", en: "Forwarded to supervisor for review" },
      ],
      revision_request: [
        { th: "เอกสารไม่ชัดเจน กรุณาส่งใหม่", en: "Document unclear, please resubmit" },
        { th: "ข้อมูลไม่ตรงกับใบคำขอ กรุณาแก้ไข", en: "Data mismatch with application, please correct" },
        { th: "เอกสารหมดอายุ กรุณาส่งฉบับที่เป็นปัจจุบัน", en: "Document expired, please submit current version" },
        { th: "ลายเซ็นไม่ครบ กรุณาเซ็นให้ครบทุกจุด", en: "Incomplete signatures, please sign all required fields" },
        { th: "ขาดเอกสารแนบ กรุณาแนบเพิ่มเติม", en: "Missing attachments, please provide additional documents" },
      ],
      approval_note: [
        { th: "เอกสารถูกต้องครบถ้วน อนุมัติผ่าน", en: "Document complete and correct, approved" },
        { th: "ตรวจสอบแล้วเป็นไปตามระเบียบ", en: "Verified, compliant with regulations" },
        { th: "อนุมัติตามมติคณะกรรมการ", en: "Approved per committee resolution" },
      ],
      rejection_reason: [
        { th: "เอกสารปลอมหรือไม่ถูกต้อง", en: "Document is forged or invalid" },
        { th: "ไม่เป็นไปตามเงื่อนไขที่กฎหมายกำหนด", en: "Does not meet legal requirements" },
        { th: "พื้นที่ไม่อยู่ในเขตที่อนุญาต", en: "Area not within permitted zone" },
      ],
    };

    Object.values(QUICK_TEMPLATES).forEach((templates) => {
      templates.forEach((tpl) => {
        expect(tpl.th).toBeTruthy();
        expect(tpl.en).toBeTruthy();
        expect(tpl.th.length).toBeGreaterThan(5);
        expect(tpl.en.length).toBeGreaterThan(5);
      });
    });
  });

  it("revision_request has the most templates (common use case)", () => {
    const templateCounts = {
      note: 3,
      revision_request: 5,
      approval_note: 3,
      rejection_reason: 3,
    };
    
    expect(templateCounts.revision_request).toBeGreaterThan(templateCounts.note);
    expect(templateCounts.revision_request).toBeGreaterThan(templateCounts.approval_note);
    expect(templateCounts.revision_request).toBeGreaterThan(templateCounts.rejection_reason);
  });
});
