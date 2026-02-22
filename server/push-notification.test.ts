import { describe, it, expect } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createAuthContext(userId = 1, role = "admin") {
  const ctx: TrpcContext = {
    user: { id: userId, name: "Test User", role, openId: "test-open-id" } as any,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as TrpcContext["res"],
  };
  return { ctx, caller: appRouter.createCaller(ctx) };
}

function createAnonymousContext() {
  const ctx: TrpcContext = {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as TrpcContext["res"],
  };
  return { ctx, caller: appRouter.createCaller(ctx) };
}

// ─── Push Notification Routes ───
describe("Push Notification - Routes", () => {
  it("push.vapidPublicKey returns a key string", async () => {
    const { caller } = createAuthContext();
    const result = await caller.push.vapidPublicKey();
    expect(result).toHaveProperty("key");
    expect(typeof result.key).toBe("string");
  });

  it("push.vapidPublicKey is accessible without auth (public procedure)", async () => {
    const { caller } = createAnonymousContext();
    const result = await caller.push.vapidPublicKey();
    expect(result).toHaveProperty("key");
  });

  it("push.status returns subscription status for authenticated user", async () => {
    const { caller } = createAuthContext();
    const result = await caller.push.status();
    expect(result).toHaveProperty("activeSubscriptions");
    expect(result).toHaveProperty("isSubscribed");
    expect(typeof result.activeSubscriptions).toBe("number");
    expect(typeof result.isSubscribed).toBe("boolean");
  });

  it("push.status requires auth", async () => {
    const { caller } = createAnonymousContext();
    await expect(caller.push.status()).rejects.toThrow();
  });

  it("push.subscribe requires auth", async () => {
    const { caller } = createAnonymousContext();
    await expect(
      caller.push.subscribe({
        endpoint: "https://example.com/push",
        keys: { p256dh: "test-p256dh", auth: "test-auth" },
      })
    ).rejects.toThrow();
  });

  it("push.subscribe saves subscription for authenticated user", async () => {
    const { caller } = createAuthContext();
    const result = await caller.push.subscribe({
      endpoint: `https://example.com/push-test-${Date.now()}`,
      keys: { p256dh: "test-p256dh-key", auth: "test-auth-key" },
    });
    expect(result).toHaveProperty("success", true);
    expect(result).toHaveProperty("subscriptionId");
  });

  it("push.unsubscribe requires auth", async () => {
    const { caller } = createAnonymousContext();
    await expect(
      caller.push.unsubscribe({ endpoint: "https://example.com/push" })
    ).rejects.toThrow();
  });

  it("push.unsubscribe deactivates subscription", async () => {
    const { caller } = createAuthContext();
    const endpoint = `https://example.com/push-unsub-${Date.now()}`;
    // Subscribe first
    await caller.push.subscribe({
      endpoint,
      keys: { p256dh: "test-p256dh", auth: "test-auth" },
    });
    // Unsubscribe
    const result = await caller.push.unsubscribe({ endpoint });
    expect(result).toHaveProperty("success", true);
  });

  it("push.test requires auth", async () => {
    const { caller } = createAnonymousContext();
    await expect(caller.push.test()).rejects.toThrow();
  });

  it("push.test returns sent/failed counts", async () => {
    const { caller } = createAuthContext();
    const result = await caller.push.test();
    expect(result).toHaveProperty("sent");
    expect(result).toHaveProperty("failed");
    expect(typeof result.sent).toBe("number");
    expect(typeof result.failed).toBe("number");
  });
});

// ─── Web Push Module ───
describe("Push Notification - webPush module", () => {
  it("savePushSubscription is importable and callable", async () => {
    const { savePushSubscription } = await import("./webPush");
    expect(typeof savePushSubscription).toBe("function");
  });

  it("removePushSubscription is importable and callable", async () => {
    const { removePushSubscription } = await import("./webPush");
    expect(typeof removePushSubscription).toBe("function");
  });

  it("sendPushNotification is importable and callable", async () => {
    const { sendPushNotification } = await import("./webPush");
    expect(typeof sendPushNotification).toBe("function");
  });

  it("getPushSubscriptionCount is importable and callable", async () => {
    const { getPushSubscriptionCount } = await import("./webPush");
    expect(typeof getPushSubscriptionCount).toBe("function");
  });

  it("sendPushNotification returns sent/failed for user with no subscriptions", async () => {
    const { sendPushNotification } = await import("./webPush");
    const result = await sendPushNotification(999999, {
      title: "Test",
      body: "Test body",
    });
    expect(result.sent).toBe(0);
    expect(result.failed).toBe(0);
  });

  it("getPushSubscriptionCount returns 0 for user with no subscriptions", async () => {
    const { getPushSubscriptionCount } = await import("./webPush");
    const count = await getPushSubscriptionCount(999999);
    expect(count).toBe(0);
  });
});

// ─── Email Notification with Push Integration ───
describe("Push Notification - Status Change Integration", () => {
  it("sendStatusChangeNotification sends push notification", async () => {
    const { sendStatusChangeNotification } = await import("./emailNotification");
    const result = await sendStatusChangeNotification({
      userId: 1,
      applicationNumber: "RFD-2026-TEST",
      applicantName: "Test User",
      oldStatus: "submitted",
      newStatus: "under_review",
      applicationId: 1,
    });
    expect(result).toBe(true);
  });

  it("sendNewMessageNotification sends push notification", async () => {
    const { sendNewMessageNotification } = await import("./emailNotification");
    const result = await sendNewMessageNotification({
      receiverId: 1,
      senderName: "Officer Test",
      conversationKey: "app-1",
      messagePreview: "Your documents have been reviewed",
      applicationId: 1,
    });
    expect(result).toBe(true);
  });

  it("sendAssignmentNotification sends push notification", async () => {
    const { sendAssignmentNotification } = await import("./emailNotification");
    const result = await sendAssignmentNotification({
      officerId: 1,
      officerName: "Test Officer",
      applicationNumber: "RFD-2026-TEST",
      serviceType: "section_4_1_bangkok",
      assignedBy: "system",
      applicationId: 1,
    });
    expect(result).toBe(true);
  });
});
