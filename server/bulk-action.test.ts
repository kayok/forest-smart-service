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

describe("application.bulkUpdateStatus", () => {
  it("accepts array of ids and returns results", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    // Use non-existent IDs - should still return results structure
    const result = await caller.application.bulkUpdateStatus({
      ids: [999990, 999991, 999992],
      status: "under_review",
      comments: "Bulk test",
    });

    expect(result).toBeDefined();
    expect(typeof result.total).toBe("number");
    expect(typeof result.succeeded).toBe("number");
    expect(Array.isArray(result.results)).toBe(true);
    expect(result.total).toBe(3);
    expect(result.results.length).toBe(3);
  });

  it("returns correct structure for each result item", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.application.bulkUpdateStatus({
      ids: [999993],
      status: "under_review",
    });

    expect(result.results[0]).toHaveProperty("id");
    expect(result.results[0]).toHaveProperty("success");
    expect(typeof result.results[0].id).toBe("number");
    expect(typeof result.results[0].success).toBe("boolean");
  });

  it("requires at least 1 id", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.application.bulkUpdateStatus({
        ids: [],
        status: "under_review",
      })
    ).rejects.toThrow();
  });
});

describe("application.list", () => {
  it("returns array of applications", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.application.list({});

    expect(Array.isArray(result)).toBe(true);
  });

  it("accepts status filter", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.application.list({ status: "submitted" });

    expect(Array.isArray(result)).toBe(true);
  });

  it("accepts search filter", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.application.list({ search: "test" });

    expect(Array.isArray(result)).toBe(true);
  });
});
