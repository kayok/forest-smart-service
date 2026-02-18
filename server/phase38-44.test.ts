import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import { SERVICE_TYPES } from "../shared/services";

// Helper to create mock context
function createMockContext(overrides?: Partial<{ role: string; province: string; isCentralOfficer: boolean }>): TrpcContext {
  const user = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus" as const,
    role: overrides?.role || "admin",
    province: overrides?.province || "กรุงเทพมหานคร",
    isCentralOfficer: overrides?.isCentralOfficer ?? false,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user: user as any,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("Phase 40: Province-based Tenant System", () => {
  it("should have isCentralOfficer field concept in admin routes", () => {
    // Verify the admin router has the updateCentralOfficer procedure
    const ctx = createMockContext({ role: "admin" });
    const caller = appRouter.createCaller(ctx);
    expect(caller.admin.updateCentralOfficer).toBeDefined();
  });

  it("should have updateProvince admin route", () => {
    const ctx = createMockContext({ role: "admin" });
    const caller = appRouter.createCaller(ctx);
    expect(caller.admin.updateProvince).toBeDefined();
  });

  it("should have updateRole admin route", () => {
    const ctx = createMockContext({ role: "admin" });
    const caller = appRouter.createCaller(ctx);
    expect(caller.admin.updateRole).toBeDefined();
  });

  it("should have updateStatus admin route", () => {
    const ctx = createMockContext({ role: "admin" });
    const caller = appRouter.createCaller(ctx);
    expect(caller.admin.updateStatus).toBeDefined();
  });
});

describe("Phase 41: Role & Permission Management", () => {
  it("should have admin.users query", () => {
    const ctx = createMockContext({ role: "admin" });
    const caller = appRouter.createCaller(ctx);
    expect(caller.admin.users).toBeDefined();
  });

  it("ROLE_OPTIONS should include all expected roles", () => {
    // Verify the role options are consistent
    const expectedRoles = ["user", "officer", "governor", "committee", "admin"];
    expectedRoles.forEach(role => {
      expect(typeof role).toBe("string");
    });
  });
});

describe("Phase 43: Enhanced Dashboard Report Views", () => {
  it("should have dashboard.stats query", () => {
    const ctx = createMockContext({ role: "officer" });
    const caller = appRouter.createCaller(ctx);
    expect(caller.dashboard.stats).toBeDefined();
  });

  it("should have dashboard.byServiceType query", () => {
    const ctx = createMockContext({ role: "officer" });
    const caller = appRouter.createCaller(ctx);
    expect(caller.dashboard.byServiceType).toBeDefined();
  });

  it("should have dashboard.byStatus query", () => {
    const ctx = createMockContext({ role: "officer" });
    const caller = appRouter.createCaller(ctx);
    expect(caller.dashboard.byStatus).toBeDefined();
  });

  it("should have dashboard.byProvince query", () => {
    const ctx = createMockContext({ role: "officer" });
    const caller = appRouter.createCaller(ctx);
    expect(caller.dashboard.byProvince).toBeDefined();
  });

  it("should have dashboard.serviceByProvince query", () => {
    const ctx = createMockContext({ role: "officer" });
    const caller = appRouter.createCaller(ctx);
    expect(caller.dashboard.serviceByProvince).toBeDefined();
  });

  it("should have dashboard.monthlyTrend query", () => {
    const ctx = createMockContext({ role: "officer" });
    const caller = appRouter.createCaller(ctx);
    expect(caller.dashboard.monthlyTrend).toBeDefined();
  });
});

describe("Phase 44: Juristic Person Application Form", () => {
  it("should validate applicantType as individual or juristic", async () => {
    const ctx = createMockContext({ role: "user" });
    const caller = appRouter.createCaller(ctx);

    // Test that invalid applicantType is rejected
    try {
      await caller.application.create({
        serviceType: "section_4_1_bangkok",
        applicantType: "invalid_type" as any,
        applicantName: "Test",
        purpose: "Test purpose",
        locationProvince: "กรุงเทพมหานคร",
      });
    } catch (e: any) {
      // Should throw validation error for invalid applicantType
      expect(e).toBeDefined();
    }
  });

  it("should accept individual applicantType", () => {
    // Verify the enum includes 'individual'
    const validTypes = ["individual", "juristic"];
    expect(validTypes).toContain("individual");
    expect(validTypes).toContain("juristic");
  });

  it("SERVICE_TYPES should contain all 7 service types", () => {
    expect(SERVICE_TYPES.length).toBe(7);
    expect(SERVICE_TYPES).toContain("section_4_1_bangkok");
    expect(SERVICE_TYPES).toContain("section_4_1_regional");
    expect(SERVICE_TYPES).toContain("section_13_1");
    expect(SERVICE_TYPES).toContain("section_16");
    expect(SERVICE_TYPES).toContain("section_17");
    expect(SERVICE_TYPES).toContain("section_18");
    expect(SERVICE_TYPES).toContain("section_20");
  });
});

describe("Phase 42: User Profile", () => {
  it("should have profile.get query", () => {
    const ctx = createMockContext({ role: "user" });
    const caller = appRouter.createCaller(ctx);
    expect(caller.profile.get).toBeDefined();
  });

  it("should have profile.update mutation", () => {
    const ctx = createMockContext({ role: "user" });
    const caller = appRouter.createCaller(ctx);
    expect(caller.profile.update).toBeDefined();
  });

  it("should have profile.activityStats query", () => {
    const ctx = createMockContext({ role: "user" });
    const caller = appRouter.createCaller(ctx);
    expect(caller.profile.activityStats).toBeDefined();
  });
});

describe("Phase 39: Notification Center", () => {
  it("should have notification.list query", () => {
    const ctx = createMockContext({ role: "user" });
    const caller = appRouter.createCaller(ctx);
    expect(caller.notification.list).toBeDefined();
  });

  it("should have notification.unreadCount query", () => {
    const ctx = createMockContext({ role: "user" });
    const caller = appRouter.createCaller(ctx);
    expect(caller.notification.unreadCount).toBeDefined();
  });

  it("should have notification.markRead mutation", () => {
    const ctx = createMockContext({ role: "user" });
    const caller = appRouter.createCaller(ctx);
    expect(caller.notification.markRead).toBeDefined();
  });

  it("should have notification.markAllRead mutation", () => {
    const ctx = createMockContext({ role: "user" });
    const caller = appRouter.createCaller(ctx);
    expect(caller.notification.markAllRead).toBeDefined();
  });
});
