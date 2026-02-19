import { describe, expect, it } from "vitest";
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

describe("Verification Checklist", () => {
  it("checklist.get returns empty array for non-existent application", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.checklist.get({ applicationId: 999999 });
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(0);
  });

  it("checklist.initialize creates checklist items for an application", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const items = [
      { applicationId: 999998, checkItemKey: "id_card", checkItemLabel: "บัตรประจำตัวประชาชน", category: "identity_docs" },
      { applicationId: 999998, checkItemKey: "house_reg", checkItemLabel: "ทะเบียนบ้าน", category: "identity_docs" },
      { applicationId: 999998, checkItemKey: "area_map", checkItemLabel: "แผนที่แสดงพื้นที่", category: "service_docs" },
    ];
    // initializeChecklist returns the checklist items array, not { success: true }
    const result = await caller.checklist.initialize({ applicationId: 999998, items });
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(3);
    expect(result[0].checkItemKey).toBeDefined();
  });

  it("checklist.get returns initialized items with correct structure", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.checklist.get({ applicationId: 999998 });
    expect(result.length).toBe(3);
    // Items may have been updated by previous test runs, so check structure not status
    expect(["pending", "passed", "failed"]).toContain(result[0].status);
    expect(result[0].checkItemKey).toBeDefined();
    expect(result[0].category).toBeDefined();
    expect(result[0].applicationId).toBe(999998);
  });

  it("checklist.updateItem marks item as passed with reviewer info", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    // Get items first
    const items = await caller.checklist.get({ applicationId: 999998 });
    expect(items.length).toBeGreaterThan(0);
    const firstItem = items[0];

    // updateChecklistItem returns the updated item row, not { success: true }
    const result = await caller.checklist.updateItem({
      id: firstItem.id,
      status: "passed",
      remarks: "เอกสารครบถ้วน",
    });
    expect(result).toBeDefined();
    expect(result?.status).toBe("passed");
    expect(result?.reviewerName).toBe("Test Officer");
    expect(result?.reviewerPosition).toBe("นักวิชาการป่าไม้ชำนาญการ");
    expect(result?.remarks).toBe("เอกสารครบถ้วน");
    expect(result?.reviewedAt).toBeDefined();
  });

  it("checklist.updateItem marks item as failed", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const items = await caller.checklist.get({ applicationId: 999998 });
    const secondItem = items[1];

    const result = await caller.checklist.updateItem({
      id: secondItem.id,
      status: "failed",
      remarks: "เอกสารไม่ชัดเจน",
    });
    expect(result).toBeDefined();
    expect(result?.status).toBe("failed");
    expect(result?.remarks).toBe("เอกสารไม่ชัดเจน");
  });

  it("checklist.batchUpdate updates multiple items at once", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const items = await caller.checklist.get({ applicationId: 999998 });
    const pendingItems = items.filter((i: any) => i.status === "pending");

    if (pendingItems.length > 0) {
      // batchUpdateChecklistItems returns array of updated ids
      const result = await caller.checklist.batchUpdate({
        ids: pendingItems.map((i: any) => i.id),
        status: "passed",
        remarks: "Batch verified",
      });
      expect(Array.isArray(result)).toBe(true);

      const updated = await caller.checklist.get({ applicationId: 999998 });
      for (const item of pendingItems) {
        const u = updated.find((i: any) => i.id === item.id);
        expect(u?.status).toBe("passed");
        expect(u?.reviewerName).toBe("Test Officer");
      }
    }
  });

  it("checklist.initialize does not duplicate items for same application", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    // Try to initialize again for the same application
    const items = [
      { applicationId: 999998, checkItemKey: "id_card", checkItemLabel: "บัตรประจำตัวประชาชน", category: "identity_docs" },
    ];
    const result = await caller.checklist.initialize({ applicationId: 999998, items });
    expect(Array.isArray(result)).toBe(true);

    // Should still have 3 items, not 4
    const allItems = await caller.checklist.get({ applicationId: 999998 });
    expect(allItems.length).toBe(3);
  });
});

describe("Verification Checklist - Reset", () => {
  // Use a separate applicationId to avoid conflicts with the main tests
  const RESET_APP_ID = 999997;

  it("setup: initialize and fail items for reset tests", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const items = [
      { applicationId: RESET_APP_ID, checkItemKey: "reset_doc_1", checkItemLabel: "เอกสารทดสอบ 1", category: "identity_docs" },
      { applicationId: RESET_APP_ID, checkItemKey: "reset_doc_2", checkItemLabel: "เอกสารทดสอบ 2", category: "identity_docs" },
      { applicationId: RESET_APP_ID, checkItemKey: "reset_doc_3", checkItemLabel: "เอกสารทดสอบ 3", category: "service_docs" },
    ];
    await caller.checklist.initialize({ applicationId: RESET_APP_ID, items });

    // Mark all as failed
    const allItems = await caller.checklist.get({ applicationId: RESET_APP_ID });
    for (const item of allItems) {
      await caller.checklist.updateItem({ id: item.id, status: "failed", remarks: "ไม่ผ่าน" });
    }
    const failedItems = await caller.checklist.get({ applicationId: RESET_APP_ID });
    expect(failedItems.every((i: any) => i.status === "failed")).toBe(true);
  });

  it("checklist.resetItem resets a failed item back to pending", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const items = await caller.checklist.get({ applicationId: RESET_APP_ID });
    const failedItem = items.find((i: any) => i.status === "failed");
    expect(failedItem).toBeDefined();

    const result = await caller.checklist.resetItem({
      id: failedItem!.id,
      reason: "เอกสารไม่ชัดเจน กรุณาส่งใหม่",
    });
    expect(result).toBeDefined();
    expect(result?.status).toBe("pending");
    expect(result?.reviewerId).toBeNull();
    expect(result?.reviewerName).toBeNull();
    expect(result?.reviewerPosition).toBeNull();
    expect(result?.reviewedAt).toBeNull();
    expect(result?.remarks).toContain("รีเซ็ตโดย");
    expect(result?.remarks).toContain("เอกสารไม่ชัดเจน");
  });

  it("checklist.resetItem without reason still records who reset", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const items = await caller.checklist.get({ applicationId: RESET_APP_ID });
    const failedItem = items.find((i: any) => i.status === "failed");
    expect(failedItem).toBeDefined();

    const result = await caller.checklist.resetItem({ id: failedItem!.id });
    expect(result?.status).toBe("pending");
    expect(result?.remarks).toContain("รีเซ็ตโดย Test Officer");
  });

  it("checklist.batchReset resets all failed items at once", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);

    // Re-fail the items that were reset
    const items = await caller.checklist.get({ applicationId: RESET_APP_ID });
    const pendingItems = items.filter((i: any) => i.status === "pending");
    for (const item of pendingItems) {
      await caller.checklist.updateItem({ id: item.id, status: "failed", remarks: "ไม่ผ่านอีกครั้ง" });
    }

    // Now batch reset all failed
    const allItems = await caller.checklist.get({ applicationId: RESET_APP_ID });
    const failedIds = allItems.filter((i: any) => i.status === "failed").map((i: any) => i.id);
    expect(failedIds.length).toBeGreaterThan(0);

    const result = await caller.checklist.batchReset({
      ids: failedIds,
      reason: "ให้ผู้ยื่นแก้ไขทั้งหมดและส่งใหม่",
    });
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(failedIds.length);

    // Verify all are now pending
    const updated = await caller.checklist.get({ applicationId: RESET_APP_ID });
    for (const item of updated) {
      expect(item.status).toBe("pending");
      expect(item.reviewerId).toBeNull();
    }
  });
});
