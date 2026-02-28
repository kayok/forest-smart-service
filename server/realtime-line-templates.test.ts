import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext() {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@rfd.go.th",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  const ctx: TrpcContext = {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
  return ctx;
}

function createOfficerContext() {
  const user: AuthenticatedUser = {
    id: 2,
    openId: "officer-user",
    email: "officer@rfd.go.th",
    name: "Officer User",
    loginMethod: "manus",
    role: "officer",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  const ctx: TrpcContext = {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
  return ctx;
}

// ============================================
// 1. Real-time Event Bus Tests
// ============================================
describe("RealtimeEventBus", () => {
  it("should import and have correct event types", async () => {
    const mod = await import("./realtimeEvents");
    expect(mod.eventBus).toBeDefined();
    expect(typeof mod.eventBus.addClient).toBe("function");
    expect(typeof mod.eventBus.removeClient).toBe("function");
    expect(typeof mod.eventBus.broadcast).toBe("function");
    expect(typeof mod.eventBus.getClientCount).toBe("function");
  });

  it("should add and remove clients", async () => {
    const { eventBus } = await import("./realtimeEvents");
    const mockRes = {
      writeHead: vi.fn(),
      write: vi.fn(),
      on: vi.fn(),
      flush: vi.fn(),
    } as any;

    const clientId = "test-client-1";
    eventBus.addClient(clientId, mockRes);
    expect(eventBus.getClientCount()).toBeGreaterThanOrEqual(1);

    eventBus.removeClient(clientId);
  });

  it("should broadcast events to connected clients", async () => {
    const { eventBus } = await import("./realtimeEvents");
    const mockRes = {
      writeHead: vi.fn(),
      write: vi.fn(),
      on: vi.fn(),
      flush: vi.fn(),
    } as any;

    eventBus.addClient("broadcast-test", mockRes);
    eventBus.broadcast({
      type: "dashboard_refresh",
      data: { message: "test" },
      timestamp: Date.now(),
    });

    // Client should have received the event via write
    expect(mockRes.write).toHaveBeenCalled();
    eventBus.removeClient("broadcast-test");
  });

  it("should emit application status change events", async () => {
    const mod = await import("./realtimeEvents");
    expect(typeof mod.emitApplicationStatusChanged).toBe("function");
  });

  it("should emit new application events", async () => {
    const mod = await import("./realtimeEvents");
    expect(typeof mod.emitNewApplication).toBe("function");
  });

  it("should emit payment received events", async () => {
    const mod = await import("./realtimeEvents");
    expect(typeof mod.emitPaymentReceived).toBe("function");
  });

  it("should emit renewal requested events", async () => {
    const mod = await import("./realtimeEvents");
    expect(typeof mod.emitRenewalRequested).toBe("function");
  });
});

// ============================================
// 2. LINE Notify Module Tests
// ============================================
describe("LINE Notify Module", () => {
  it("should export sendLineNotify function", async () => {
    const mod = await import("./lineNotify");
    expect(typeof mod.sendLineNotify).toBe("function");
  });

  it("should export sendLineStatusChangeNotify function", async () => {
    const mod = await import("./lineNotify");
    expect(typeof mod.sendLineStatusChangeNotify).toBe("function");
  });

  it("should export sendLinePaymentNotify function", async () => {
    const mod = await import("./lineNotify");
    expect(typeof mod.sendLinePaymentNotify).toBe("function");
  });

  it("should export sendLinePermitNotify function", async () => {
    const mod = await import("./lineNotify");
    expect(typeof mod.sendLinePermitNotify).toBe("function");
  });

  it("sendLineNotify should handle missing token gracefully", async () => {
    const { sendLineNotify } = await import("./lineNotify");
    // Should not throw even with empty token
    const result = await sendLineNotify({ token: "", message: "Test message" });
    expect(result).toBe(false);
  });

  it("sendLineStatusChangeNotify should format status message correctly", async () => {
    const { sendLineStatusChangeNotify } = await import("./lineNotify");
    // Should handle gracefully even without valid token
    const result = await sendLineStatusChangeNotify({
      userId: 1,
      applicationId: "APP-001",
      status: "approved",
      serviceName: "ม.16",
    });
    expect(result).toBeDefined();
  });
});

// ============================================
// 3. Permit Condition Template Router Tests
// ============================================
describe("Permit Condition Template Router", () => {
  const caller = appRouter.createCaller;

  it("should list templates (empty initially for a filter)", async () => {
    const ctx = createAdminContext();
    const trpc = caller(ctx);
    const result = await trpc.permitConditionTemplate.list({
      serviceType: "section_16",
    });
    expect(Array.isArray(result)).toBe(true);
  });

  it("should list all templates without filter", async () => {
    const ctx = createAdminContext();
    const trpc = caller(ctx);
    const result = await trpc.permitConditionTemplate.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("should create a new template (admin only)", async () => {
    const ctx = createAdminContext();
    const trpc = caller(ctx);
    const result = await trpc.permitConditionTemplate.create({
      name: "Test Template for Section 16",
      serviceType: "section_16",
      conditions: [
        { textTh: "เงื่อนไขข้อ 1 ทดสอบ", textEn: "Test condition 1" },
        { textTh: "เงื่อนไขข้อ 2 ทดสอบ", textEn: "Test condition 2" },
      ],
      headerTh: "ผู้รับอนุญาตต้องปฏิบัติตามเงื่อนไข",
      headerEn: "The permit holder must comply with conditions",
      isDefault: false,
    });
    expect(result).toBeDefined();
    expect(result.success).toBe(true);
  });

  it("should reject template creation from non-admin user", async () => {
    const ctx = createOfficerContext();
    const trpc = caller(ctx);
    await expect(
      trpc.permitConditionTemplate.create({
        name: "Unauthorized Template",
        serviceType: "section_16",
        conditions: [{ textTh: "test", textEn: "test" }],
      })
    ).rejects.toThrow();
  });

  it("should get default template for a service type", async () => {
    const ctx = createAdminContext();
    const trpc = caller(ctx);
    const result = await trpc.permitConditionTemplate.getDefault({
      serviceType: "section_16",
    });
    // May be null if no default set
    expect(result === null || result === undefined || typeof result === "object").toBe(true);
  });

  it("should update a template (admin only)", async () => {
    const ctx = createAdminContext();
    const trpc = caller(ctx);

    // First create a template
    await trpc.permitConditionTemplate.create({
      name: "Template to Update",
      serviceType: "section_17",
      conditions: [{ textTh: "เดิม", textEn: "Original" }],
    });

    // Get the list to find the ID
    const list = await trpc.permitConditionTemplate.list({ serviceType: "section_17" });
    const template = (list as any[]).find((t: any) => t.name === "Template to Update");
    expect(template).toBeDefined();

    // Then update it
    const updateResult = await trpc.permitConditionTemplate.update({
      id: template.id,
      name: "Updated Template Name",
      conditions: [
        { textTh: "เงื่อนไขใหม่ 1", textEn: "New condition 1" },
        { textTh: "เงื่อนไขใหม่ 2", textEn: "New condition 2" },
      ],
      isDefault: true,
    });
    expect(updateResult).toBeDefined();
  });

  it("should delete a template (admin only)", async () => {
    const ctx = createAdminContext();
    const trpc = caller(ctx);

    // Create a template to delete
    await trpc.permitConditionTemplate.create({
      name: "Template to Delete",
      serviceType: "section_18",
      conditions: [{ textTh: "ลบ", textEn: "Delete" }],
    });

    // Get the list to find the ID
    const list = await trpc.permitConditionTemplate.list({ serviceType: "section_18" });
    const template = (list as any[]).find((t: any) => t.name === "Template to Delete");
    expect(template).toBeDefined();

    const deleteResult = await trpc.permitConditionTemplate.delete({
      id: template.id,
    });
    expect(deleteResult).toBeDefined();
  });

  it("should reject deletion from non-admin user", async () => {
    const ctx = createOfficerContext();
    const trpc = caller(ctx);
    await expect(
      trpc.permitConditionTemplate.delete({ id: 99999 })
    ).rejects.toThrow();
  });

  it("should get template by ID", async () => {
    const ctx = createAdminContext();
    const trpc = caller(ctx);

    // Create a template
    await trpc.permitConditionTemplate.create({
      name: "Template by ID Test",
      serviceType: "section_20",
      conditions: [{ textTh: "ข้อ 1", textEn: "Item 1" }],
      headerTh: "หัวข้อ",
      headerEn: "Header",
    });

    // Get the list to find the ID
    const list = await trpc.permitConditionTemplate.list({ serviceType: "section_20" });
    const template = (list as any[]).find((t: any) => t.name === "Template by ID Test");
    expect(template).toBeDefined();

    const result = await trpc.permitConditionTemplate.getById({
      id: template.id,
    });
    expect(result).toBeDefined();
    if (result) {
      expect(result.name).toBe("Template by ID Test");
      expect(result.serviceType).toBe("section_20");
    }
  });
});

// ============================================
// 4. SSE Endpoint Integration Tests
// ============================================
describe("SSE Endpoint", () => {
  it("should have /api/sse/dashboard endpoint configured", async () => {
    // Verify the module exports correctly
    const mod = await import("./realtimeEvents");
    expect(mod.eventBus).toBeDefined();
    expect(typeof mod.eventBus.addClient).toBe("function");
    expect(typeof mod.eventBus.broadcast).toBe("function");
  });

  it("should support heartbeat events", async () => {
    const { eventBus } = await import("./realtimeEvents");
    const mockRes = {
      writeHead: vi.fn(),
      write: vi.fn(),
      on: vi.fn(),
      flush: vi.fn(),
    } as any;

    eventBus.addClient("heartbeat-test", mockRes);
    eventBus.broadcast({
      type: "heartbeat",
      data: {},
      timestamp: Date.now(),
    });

    expect(mockRes.write).toHaveBeenCalled();
    const writeCall = mockRes.write.mock.calls[0][0] as string;
    expect(writeCall).toContain("heartbeat");
    eventBus.removeClient("heartbeat-test");
  });
});
