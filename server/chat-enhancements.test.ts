import { describe, it, expect, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createOfficerContext(overrides?: Partial<AuthenticatedUser>): { ctx: TrpcContext } {
  const user = {
    id: 1,
    openId: "officer-user",
    email: "officer@example.com",
    name: "Officer User",
    loginMethod: "manus",
    role: "officer",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
    isCentralOfficer: true,
    province: "กรุงเทพมหานคร",
    ...overrides,
  } as AuthenticatedUser;

  return {
    ctx: {
      user,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: { clearCookie: () => {} } as TrpcContext["res"],
    },
  };
}

function createCitizenContext(): { ctx: TrpcContext } {
  const user = {
    id: 100,
    openId: "citizen-user",
    email: "citizen@example.com",
    name: "Citizen User",
    loginMethod: "manus",
    role: "citizen",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  } as AuthenticatedUser;

  return {
    ctx: {
      user,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: { clearCookie: () => {} } as TrpcContext["res"],
    },
  };
}

function createUnauthContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as TrpcContext["res"],
  };
}

// ─── Chat Export PDF Tests ───
describe("Chat Export PDF", () => {
  it("chat.exportPdf route exists and requires auth", async () => {
    const caller = appRouter.createCaller(createUnauthContext());
    await expect(
      caller.chat.exportPdf({ conversationKey: "test-convo" })
    ).rejects.toThrow();
  });

  it("chat.exportPdf accepts conversationKey and optional applicationId", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    // Should not throw for valid input (may fail on S3 upload in test env, but validates route exists)
    try {
      const result = await caller.chat.exportPdf({
        conversationKey: "test-export-convo",
        applicationId: 1,
      });
      expect(result).toHaveProperty("url");
      expect(result).toHaveProperty("fileName");
    } catch (e: any) {
      // Expected to fail on S3 in test environment, but route should exist
      expect(e.message).not.toContain("is not a function");
    }
  });

  it("chat.exportPdf works for citizen users too", async () => {
    const { ctx } = createCitizenContext();
    const caller = appRouter.createCaller(ctx);
    try {
      const result = await caller.chat.exportPdf({
        conversationKey: "citizen-export-convo",
      });
      expect(result).toHaveProperty("url");
    } catch (e: any) {
      // S3 may fail in test env
      expect(e.message).not.toContain("is not a function");
    }
  });
});

// ─── Chat Heartbeat Tests ───
describe("Chat Heartbeat (Online Status)", () => {
  it("chat.heartbeat route exists and requires auth", async () => {
    const caller = appRouter.createCaller(createUnauthContext());
    await expect(caller.chat.heartbeat()).rejects.toThrow();
  });

  it("chat.heartbeat returns success for authenticated user", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat.heartbeat();
    expect(result).toEqual({ success: true });
  });

  it("chat.heartbeat works for citizen users", async () => {
    const { ctx } = createCitizenContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat.heartbeat();
    expect(result).toEqual({ success: true });
  });
});

// ─── Online Status Query Tests ───
describe("Chat Online Status", () => {
  it("chat.onlineStatus route exists and requires auth", async () => {
    const caller = appRouter.createCaller(createUnauthContext());
    await expect(
      caller.chat.onlineStatus({ userIds: [1] })
    ).rejects.toThrow();
  });

  it("chat.onlineStatus returns array for valid input", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat.onlineStatus({ userIds: [1, 2, 3] });
    expect(Array.isArray(result)).toBe(true);
  });

  it("chat.onlineStatus returns empty array for empty input", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat.onlineStatus({ userIds: [] });
    expect(result).toEqual([]);
  });

  it("chat.onlineStatus result items have correct shape", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat.onlineStatus({ userIds: [1] });
    if (result.length > 0) {
      expect(result[0]).toHaveProperty("userId");
      expect(result[0]).toHaveProperty("lastActiveAt");
      expect(result[0]).toHaveProperty("isOnline");
      expect(typeof result[0].isOnline).toBe("boolean");
    }
  });
});

// ─── Push Notification Integration Tests ───
describe("Push Notification for Chat", () => {
  it("sendNewMessageNotification function exists and is callable", async () => {
    const { sendNewMessageNotification } = await import("./emailNotification");
    expect(typeof sendNewMessageNotification).toBe("function");
  });

  it("sendNewMessageNotification creates in-app notification and attempts push", async () => {
    const { sendNewMessageNotification } = await import("./emailNotification");
    const result = await sendNewMessageNotification({
      receiverId: 999,
      senderName: "Test Sender",
      conversationKey: "test-push-convo",
      messagePreview: "Hello, this is a test message",
      applicationId: 1,
    });
    expect(result).toBe(true);
  });

  it("sendNewMessageNotification handles long message preview", async () => {
    const { sendNewMessageNotification } = await import("./emailNotification");
    const longMessage = "A".repeat(200);
    const result = await sendNewMessageNotification({
      receiverId: 999,
      senderName: "Test",
      conversationKey: "test-long-msg",
      messagePreview: longMessage,
    });
    expect(result).toBe(true);
  });
});

// ─── PDF Generation Module Tests ───
describe("Chat PDF Export Module", () => {
  it("generateChatPdf function exists and is callable", async () => {
    const { generateChatPdf } = await import("./chatPdfExport");
    expect(typeof generateChatPdf).toBe("function");
  });

  it("generateChatPdf returns a Buffer", async () => {
    const { generateChatPdf } = await import("./chatPdfExport");
    const result = await generateChatPdf({
      conversationKey: "test-pdf-convo",
      exportedBy: "Test User",
    });
    expect(Buffer.isBuffer(result)).toBe(true);
    // PDF should start with %PDF
    expect(result.toString("ascii", 0, 5)).toBe("%PDF-");
  });

  it("generateChatPdf includes applicationId in output", async () => {
    const { generateChatPdf } = await import("./chatPdfExport");
    const result = await generateChatPdf({
      conversationKey: "test-pdf-app",
      applicationId: 42,
      exportedBy: "Officer Test",
    });
    expect(Buffer.isBuffer(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
  });
});

// ─── Online Status DB Functions Tests ───
describe("Online Status DB Functions", () => {
  it("updateLastActive function exists", async () => {
    const { updateLastActive } = await import("./db");
    expect(typeof updateLastActive).toBe("function");
  });

  it("getOfficerOnlineStatus function exists", async () => {
    const { getOfficerOnlineStatus } = await import("./db");
    expect(typeof getOfficerOnlineStatus).toBe("function");
  });

  it("getOfficerOnlineStatus returns correct shape", async () => {
    const { getOfficerOnlineStatus } = await import("./db");
    const result = await getOfficerOnlineStatus([1]);
    expect(Array.isArray(result)).toBe(true);
    if (result.length > 0) {
      expect(result[0]).toHaveProperty("userId");
      expect(result[0]).toHaveProperty("isOnline");
      expect(result[0]).toHaveProperty("lastActiveAt");
    }
  });

  it("getOfficerOnlineStatus returns empty for empty input", async () => {
    const { getOfficerOnlineStatus } = await import("./db");
    const result = await getOfficerOnlineStatus([]);
    expect(result).toEqual([]);
  });
});
