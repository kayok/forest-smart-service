import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createUserContext(overrides: Partial<AuthenticatedUser> = {}): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "citizen",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
    phone: null,
    citizenId: null,
    department: null,
    position: null,
    province: null,
    orgUnitCode: null,
    regionCode: null,
    isCentralOfficer: false,
    isActive: true,
    twoFactorEnabled: false,
    lastPasswordChange: null,
    failedLoginAttempts: 0,
    lockedUntil: null,
    preferredLanguage: "th",
    ...overrides,
  } as AuthenticatedUser;

  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as TrpcContext["res"],
  };
}

describe("Chat Province-based Access Control", () => {
  describe("conversations endpoint", () => {
    it("should call getConversationsForUser for citizen role", async () => {
      const ctx = createUserContext({ id: 100, role: "citizen" as any });
      const caller = appRouter.createCaller(ctx);
      // Should not throw - citizens use getConversationsForUser
      const result = await caller.chat.conversations();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should call getConversationsForOfficer for officer role", async () => {
      const ctx = createUserContext({
        id: 200,
        role: "officer" as any,
        province: "กรุงเทพมหานคร",
        isCentralOfficer: false,
      });
      const caller = appRouter.createCaller(ctx);
      // Should not throw - officers use getConversationsForOfficer
      const result = await caller.chat.conversations();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should call getConversationsForOfficer for admin role", async () => {
      const ctx = createUserContext({
        id: 300,
        role: "admin" as any,
        isCentralOfficer: true,
      });
      const caller = appRouter.createCaller(ctx);
      const result = await caller.chat.conversations();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should call getConversationsForOfficer for HQ roles", async () => {
      const ctx = createUserContext({
        id: 400,
        role: "RFD-SYS-ADMIN" as any,
        isCentralOfficer: true,
      });
      const caller = appRouter.createCaller(ctx);
      const result = await caller.chat.conversations();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should call getConversationsForOfficer for province officer", async () => {
      const ctx = createUserContext({
        id: 500,
        role: "RFD-PROV-PERMIT-RECEIVER" as any,
        province: "เชียงใหม่",
        isCentralOfficer: false,
      });
      const caller = appRouter.createCaller(ctx);
      const result = await caller.chat.conversations();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("unreadCount endpoint", () => {
    it("should return a number for citizen", async () => {
      const ctx = createUserContext({ id: 100, role: "citizen" as any });
      const caller = appRouter.createCaller(ctx);
      const result = await caller.chat.unreadCount();
      expect(typeof result).toBe("number");
    });

    it("should return a number for officer", async () => {
      const ctx = createUserContext({
        id: 200,
        role: "officer" as any,
        province: "กรุงเทพมหานคร",
      });
      const caller = appRouter.createCaller(ctx);
      const result = await caller.chat.unreadCount();
      expect(typeof result).toBe("number");
    });

    it("should return a number for central admin", async () => {
      const ctx = createUserContext({
        id: 300,
        role: "admin" as any,
        isCentralOfficer: true,
      });
      const caller = appRouter.createCaller(ctx);
      const result = await caller.chat.unreadCount();
      expect(typeof result).toBe("number");
    });
  });

  describe("send endpoint - province access check", () => {
    it("should allow citizen to send message", async () => {
      const ctx = createUserContext({ id: 100, role: "citizen" as any });
      const caller = appRouter.createCaller(ctx);
      // Citizens don't have province restrictions
      const result = await caller.chat.send({
        conversationKey: "test-conv-123",
        content: "Hello from citizen",
      });
      expect(result).toHaveProperty("id");
    });

    it("should allow central officer to send message to any conversation", async () => {
      const ctx = createUserContext({
        id: 300,
        role: "admin" as any,
        isCentralOfficer: true,
      });
      const caller = appRouter.createCaller(ctx);
      const result = await caller.chat.send({
        conversationKey: "test-conv-456",
        content: "Hello from admin",
      });
      expect(result).toHaveProperty("id");
    });
  });

  describe("messages endpoint - province access check", () => {
    it("should allow citizen to read messages", async () => {
      const ctx = createUserContext({ id: 100, role: "citizen" as any });
      const caller = appRouter.createCaller(ctx);
      const result = await caller.chat.messages({ conversationKey: "test-conv-123" });
      expect(Array.isArray(result)).toBe(true);
    });

    it("should allow central officer to read any conversation", async () => {
      const ctx = createUserContext({
        id: 300,
        role: "admin" as any,
        isCentralOfficer: true,
      });
      const caller = appRouter.createCaller(ctx);
      const result = await caller.chat.messages({ conversationKey: "test-conv-456" });
      expect(Array.isArray(result)).toBe(true);
    });
  });
});
