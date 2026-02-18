import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createTestContext(role: string = "officer"): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-officer",
    email: "officer@rfd.go.th",
    name: "Test Officer",
    loginMethod: "manus",
    role: role as any,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("reports router", () => {
  it("reports.summary returns expected shape", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.reports.summary();

    expect(result).toBeDefined();
    expect(typeof result.totalApplications).toBe("number");
    expect(typeof result.totalPermits).toBe("number");
    expect(typeof result.totalRevenue).toBe("number");
    expect(typeof result.approvalRate).toBe("number");
    expect(typeof result.avgProcessingDays).toBe("number");
    expect(result.totalApplications).toBeGreaterThanOrEqual(0);
    expect(result.approvalRate).toBeGreaterThanOrEqual(0);
    expect(result.approvalRate).toBeLessThanOrEqual(100);
  });

  it("reports.byProvince returns array", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.reports.byProvince();

    expect(Array.isArray(result)).toBe(true);
    if (result.length > 0) {
      expect(result[0]).toHaveProperty("province");
      expect(result[0]).toHaveProperty("count");
      expect(typeof result[0].count).toBe("number");
    }
  });

  it("reports.byStatus returns array with status and count", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.reports.byStatus();

    expect(Array.isArray(result)).toBe(true);
    if (result.length > 0) {
      expect(result[0]).toHaveProperty("status");
      expect(result[0]).toHaveProperty("count");
    }
  });

  it("reports.byMonth returns array", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.reports.byMonth();

    expect(Array.isArray(result)).toBe(true);
    if (result.length > 0) {
      expect(result[0]).toHaveProperty("month");
      expect(result[0]).toHaveProperty("count");
    }
  });

  it("reports.byMonth accepts optional date range", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.reports.byMonth({
      startDate: "2025-01-01",
      endDate: "2025-12-31",
    });

    expect(Array.isArray(result)).toBe(true);
  });

  it("reports.byServiceAndProvince returns array", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.reports.byServiceAndProvince();

    expect(Array.isArray(result)).toBe(true);
    if (result.length > 0) {
      expect(result[0]).toHaveProperty("serviceType");
      expect(result[0]).toHaveProperty("province");
      expect(result[0]).toHaveProperty("count");
    }
  });

  it("reports.revenueByMonth returns array", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.reports.revenueByMonth();

    expect(Array.isArray(result)).toBe(true);
    if (result.length > 0) {
      expect(result[0]).toHaveProperty("month");
      expect(result[0]).toHaveProperty("total");
      expect(result[0]).toHaveProperty("count");
    }
  });
});

describe("application.timeline", () => {
  it("returns array for valid applicationId", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.application.timeline({ id: 1 });

    expect(Array.isArray(result)).toBe(true);
    if (result.length > 0) {
      expect(result[0]).toHaveProperty("id");
      expect(result[0]).toHaveProperty("action");
      expect(result[0]).toHaveProperty("createdAt");
    }
  });

  it("returns empty array for non-existent applicationId", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.application.timeline({ id: 999999 });

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(0);
  });
});
