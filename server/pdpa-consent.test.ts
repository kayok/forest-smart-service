import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(overrides?: Partial<AuthenticatedUser>): TrpcContext {
  const user: AuthenticatedUser = {
    id: 999,
    openId: "test-pdpa-user",
    email: "pdpa@test.com",
    name: "PDPA Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
    ...overrides,
  };
  return {
    user,
    req: {
      protocol: "https",
      ip: "127.0.0.1",
      headers: {
        "user-agent": "vitest-test-agent",
        "x-forwarded-for": "127.0.0.1",
      },
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

function createGuestContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      ip: "127.0.0.1",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("pdpaConsent router", () => {
  describe("pdpaConsent.record", () => {
    it("accepts valid consent input shape", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      // Test that the procedure accepts valid input
      const result = await caller.pdpaConsent.record({
        consentType: "all",
        accepted: true,
      });
      expect(result).toBeDefined();
      expect(result).toHaveProperty("version");
    });

    it("accepts individual consent types", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.pdpaConsent.record({
        consentType: "privacy_policy",
        accepted: true,
      });
      expect(result).toBeDefined();
    });

    it("records declined consent", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.pdpaConsent.record({
        consentType: "data_collection",
        accepted: false,
      });
      expect(result).toBeDefined();
    });

    it("rejects unauthenticated users", async () => {
      const ctx = createGuestContext();
      const caller = appRouter.createCaller(ctx);
      await expect(
        caller.pdpaConsent.record({ consentType: "all", accepted: true })
      ).rejects.toThrow();
    });

    it("rejects invalid consent types", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      await expect(
        // @ts-expect-error - intentionally passing invalid type
        caller.pdpaConsent.record({ consentType: "invalid_type", accepted: true })
      ).rejects.toThrow();
    });
  });

  describe("pdpaConsent.status", () => {
    it("returns consent status for authenticated user", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const status = await caller.pdpaConsent.status();
      expect(status).toBeDefined();
    });

    it("rejects unauthenticated users", async () => {
      const ctx = createGuestContext();
      const caller = appRouter.createCaller(ctx);
      await expect(caller.pdpaConsent.status()).rejects.toThrow();
    });
  });

  describe("pdpaConsent.history", () => {
    it("returns consent history for authenticated user", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const history = await caller.pdpaConsent.history();
      expect(history).toBeDefined();
      expect(Array.isArray(history)).toBe(true);
    });

    it("rejects unauthenticated users", async () => {
      const ctx = createGuestContext();
      const caller = appRouter.createCaller(ctx);
      await expect(caller.pdpaConsent.history()).rejects.toThrow();
    });
  });

  describe("pdpaConsent.revoke", () => {
    it("revokes all consents when no type specified", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.pdpaConsent.revoke();
      expect(result).toBeDefined();
    });

    it("revokes specific consent type", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.pdpaConsent.revoke({ consentType: "data_collection" });
      expect(result).toBeDefined();
    });

    it("rejects unauthenticated users", async () => {
      const ctx = createGuestContext();
      const caller = appRouter.createCaller(ctx);
      await expect(caller.pdpaConsent.revoke()).rejects.toThrow();
    });
  });
});
