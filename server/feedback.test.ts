import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId = 1): TrpcContext {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `user-${userId}`,
    email: `user${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as unknown as TrpcContext["res"],
  };
}

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as unknown as TrpcContext["res"],
  };
}

describe("feedback router", () => {
  it("feedback.submit requires authentication", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.feedback.submit({
        applicationId: 1,
        rating: 5,
      })
    ).rejects.toThrow();
  });

  it("feedback.submit validates rating range (min 1)", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    await expect(
      caller.feedback.submit({
        applicationId: 1,
        rating: 0,
      })
    ).rejects.toThrow();
  });

  it("feedback.submit validates rating range (max 5)", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    await expect(
      caller.feedback.submit({
        applicationId: 1,
        rating: 6,
      })
    ).rejects.toThrow();
  });

  it("feedback.submit validates category enum", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    await expect(
      caller.feedback.submit({
        applicationId: 1,
        rating: 4,
        category: "invalid_category" as any,
      })
    ).rejects.toThrow();
  });

  it("feedback.submit accepts valid category values", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    const validCategories = ["service_quality", "speed", "officer_attitude", "system_usability", "overall"];
    for (const cat of validCategories) {
      // Input validation should pass (may fail at DB level but not at zod level)
      try {
        await caller.feedback.submit({
          applicationId: 99999,
          rating: 4,
          category: cat as any,
        });
      } catch (e: any) {
        // Should not be a ZodError
        expect(e.code).not.toBe("BAD_REQUEST");
      }
    }
  });

  it("feedback.myFeedback requires authentication", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(caller.feedback.myFeedback()).rejects.toThrow();
  });

  it("feedback.stats requires authentication", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(caller.feedback.stats()).rejects.toThrow();
  });

  it("feedback.byApplication requires authentication", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.feedback.byApplication({ applicationId: 1 })
    ).rejects.toThrow();
  });

  it("feedback.list requires authentication", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(caller.feedback.list()).rejects.toThrow();
  });
});

describe("notificationPrefs router", () => {
  it("notificationPrefs.get requires authentication", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(caller.notificationPrefs.get()).rejects.toThrow();
  });

  it("notificationPrefs.updateLineNotify requires authentication", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.notificationPrefs.updateLineNotify({
        enabled: true,
        token: "test-token",
      })
    ).rejects.toThrow();
  });

  it("notificationPrefs.updateLineNotify validates input", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    // Should accept valid input (may fail at DB level)
    try {
      await caller.notificationPrefs.updateLineNotify({
        enabled: true,
        token: "valid-token-123",
      });
    } catch (e: any) {
      // Should not be a validation error
      expect(e.code).not.toBe("BAD_REQUEST");
    }
  });
});
