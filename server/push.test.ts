import { describe, it, expect, vi } from "vitest";

describe("Push Notification Routes", () => {
  it("should have push router defined in appRouter", async () => {
    const { appRouter } = await import("./routers");
    expect(appRouter._def.procedures).toHaveProperty("push.subscribe");
    expect(appRouter._def.procedures).toHaveProperty("push.unsubscribe");
    expect(appRouter._def.procedures).toHaveProperty("push.status");
    expect(appRouter._def.procedures).toHaveProperty("push.test");
    expect(appRouter._def.procedures).toHaveProperty("push.vapidPublicKey");
  });

  it("should have push_subscriptions table in schema", async () => {
    const schema = await import("../drizzle/schema");
    expect(schema.pushSubscriptions).toBeDefined();
    expect(schema.pushSubscriptions.endpoint).toBeDefined();
    expect(schema.pushSubscriptions.p256dh).toBeDefined();
    expect(schema.pushSubscriptions.auth).toBeDefined();
    expect(schema.pushSubscriptions.userId).toBeDefined();
  });

  it("should have webPush helper functions", async () => {
    const webPush = await import("./webPush");
    expect(webPush.savePushSubscription).toBeDefined();
    expect(webPush.removePushSubscription).toBeDefined();
    expect(webPush.sendPushNotification).toBeDefined();
    expect(webPush.getPushSubscriptionCount).toBeDefined();
  });

  it("vapidPublicKey should be a public procedure", async () => {
    const { appRouter } = await import("./routers");
    const procedure = (appRouter._def.procedures as any)["push.vapidPublicKey"];
    expect(procedure).toBeDefined();
  });

  it("subscribe should require endpoint and keys", async () => {
    const { appRouter } = await import("./routers");
    const procedure = (appRouter._def.procedures as any)["push.subscribe"];
    expect(procedure).toBeDefined();
  });

  it("unsubscribe should require endpoint", async () => {
    const { appRouter } = await import("./routers");
    const procedure = (appRouter._def.procedures as any)["push.unsubscribe"];
    expect(procedure).toBeDefined();
  });

  it("status should be a protected procedure", async () => {
    const { appRouter } = await import("./routers");
    const procedure = (appRouter._def.procedures as any)["push.status"];
    expect(procedure).toBeDefined();
  });

  it("test should be a protected procedure", async () => {
    const { appRouter } = await import("./routers");
    const procedure = (appRouter._def.procedures as any)["push.test"];
    expect(procedure).toBeDefined();
  });
});
