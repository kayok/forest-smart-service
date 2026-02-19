import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createOfficerContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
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
  } as AuthenticatedUser;

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx };
}

function createAdminContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@example.com",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
    isCentralOfficer: true,
    province: null,
  } as AuthenticatedUser;

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx };
}

function createCitizenContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 2,
    openId: "citizen-user",
    email: "citizen@example.com",
    name: "Citizen User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx };
}

function createAnonymousContext(): { ctx: TrpcContext } {
  const ctx: TrpcContext = {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx };
}

// ===== Site Inspection Tests =====
describe("inspection routes", () => {
  it("inspection.list requires authentication", async () => {
    const { ctx } = createAnonymousContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.inspection.list({ page: 1, pageSize: 10 })).rejects.toThrow();
  });

  it("inspection.list returns paginated results for officers", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.inspection.list({ page: 1, pageSize: 10 });
    expect(result).toHaveProperty("inspections");
    expect(result).toHaveProperty("total");
    expect(Array.isArray(result.inspections)).toBe(true);
    expect(typeof result.total).toBe("number");
  });

  it("inspection.list supports status filter", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.inspection.list({ page: 1, pageSize: 10, status: "scheduled" });
    expect(result).toHaveProperty("inspections");
    expect(Array.isArray(result.inspections)).toBe(true);
  });

  it("inspection.upcoming returns array for officers", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.inspection.upcoming({ days: 7 });
    expect(Array.isArray(result)).toBe(true);
  });

  it("inspection.create requires authentication", async () => {
    const { ctx } = createAnonymousContext();
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.inspection.create({
        applicationId: 0,
        applicationNumber: "APP-TEST001",
        applicantId: 0,
        scheduledDate: new Date(),
      })
    ).rejects.toThrow();
  });

  it("inspection.update requires authentication", async () => {
    const { ctx } = createAnonymousContext();
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.inspection.update({ id: 1, status: "completed" })
    ).rejects.toThrow();
  });

  it("inspection.byApplication requires authentication", async () => {
    const { ctx } = createAnonymousContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.inspection.byApplication({ applicationId: 1 })).rejects.toThrow();
  });

  it("inspection.byApplication returns array for officers", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.inspection.byApplication({ applicationId: 999 });
    expect(Array.isArray(result)).toBe(true);
  });

  it("inspection.byInspector returns array for officers", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.inspection.byInspector();
    expect(Array.isArray(result)).toBe(true);
  });

  it("inspection.byApplicant returns array for officers", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.inspection.byApplicant();
    expect(Array.isArray(result)).toBe(true);
  });

  it("inspection.getById requires authentication", async () => {
    const { ctx } = createAnonymousContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.inspection.getById({ id: 1 })).rejects.toThrow();
  });

  it("inspection.stats requires authentication", async () => {
    const { ctx } = createAnonymousContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.inspection.stats()).rejects.toThrow();
  });

  it("inspection.stats returns statistics for officers", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.inspection.stats();
    expect(result).toHaveProperty("total");
    expect(result).toHaveProperty("byStatus");
    expect(result).toHaveProperty("byResult");
    expect(result).toHaveProperty("byProvince");
    expect(result).toHaveProperty("monthlyTrend");
    expect(typeof result.total).toBe("number");
    expect(Array.isArray(result.byStatus)).toBe(true);
    expect(Array.isArray(result.byResult)).toBe(true);
    expect(Array.isArray(result.byProvince)).toBe(true);
    expect(Array.isArray(result.monthlyTrend)).toBe(true);
  });

  it("inspection.create accepts lat/lng coordinates", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    // Should not throw with lat/lng params (even though app doesn't exist)
    try {
      await caller.inspection.create({
        applicationId: 0,
        applicationNumber: "APP-MAP001",
        applicantId: 0,
        scheduledDate: new Date(),
        locationLat: 13.7563,
        locationLng: 100.5018,
        location: "Bangkok",
      });
    } catch (e: any) {
      // May fail due to DB constraints, but should not fail on input validation
      expect(e.message).not.toContain("Expected number");
    }
  });

  // Export tests
  it("inspection.export requires authentication", async () => {
    const { ctx } = createAnonymousContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.inspection.export({ format: "csv" })).rejects.toThrow();
  });

  it("inspection.export returns CSV data for officers", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.inspection.export({ format: "csv" });
    expect(result).toHaveProperty("data");
    expect(result).toHaveProperty("format", "csv");
    expect(result).toHaveProperty("count");
    expect(typeof result.data).toBe("string");
    expect(typeof result.count).toBe("number");
  });

  it("inspection.export returns JSON data for officers", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.inspection.export({ format: "json" });
    expect(result).toHaveProperty("data");
    expect(result).toHaveProperty("format", "json");
    expect(typeof result.data).toBe("string");
  });

  it("inspection.export supports status filter", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.inspection.export({ format: "csv", status: "completed" });
    expect(result).toHaveProperty("data");
    expect(result).toHaveProperty("count");
  });

  it("inspection.export supports date range filter", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.inspection.export({
      format: "csv",
      startDate: new Date("2025-01-01"),
      endDate: new Date("2026-12-31"),
    });
    expect(result).toHaveProperty("data");
    expect(result).toHaveProperty("count");
  });

  // Reminder tests
  it("inspection.sendReminders requires authentication", async () => {
    const { ctx } = createAnonymousContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.inspection.sendReminders()).rejects.toThrow();
  });

  it("inspection.sendReminders returns success for officers", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.inspection.sendReminders();
    expect(result).toHaveProperty("success", true);
    expect(result).toHaveProperty("sent");
    expect(result).toHaveProperty("total");
    expect(typeof result.sent).toBe("number");
    expect(typeof result.total).toBe("number");
  });
});

// ===== Audit Log Tests =====
describe("admin.auditLogs routes", () => {
  it("admin.auditLogs requires authentication", async () => {
    const { ctx } = createAnonymousContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.admin.auditLogs()).rejects.toThrow();
  });

  it("admin.auditLogs requires admin role", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.admin.auditLogs()).rejects.toThrow();
  });

  it("admin.auditLogs returns data for admin", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.admin.auditLogs();
    expect(Array.isArray(result)).toBe(true);
  });

  it("admin.auditLogsFiltered requires authentication", async () => {
    const { ctx } = createAnonymousContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.admin.auditLogsFiltered({ page: 1, pageSize: 20 })).rejects.toThrow();
  });

  it("admin.auditLogsFiltered requires admin role", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.admin.auditLogsFiltered({ page: 1, pageSize: 20 })).rejects.toThrow();
  });

  it("admin.auditLogsFiltered returns paginated results for admin", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.admin.auditLogsFiltered({ page: 1, pageSize: 20 });
    expect(result).toHaveProperty("logs");
    expect(result).toHaveProperty("total");
    expect(Array.isArray(result.logs)).toBe(true);
    expect(typeof result.total).toBe("number");
  });

  it("admin.auditLogsFiltered supports action filter", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.admin.auditLogsFiltered({ page: 1, pageSize: 20, action: "login" });
    expect(result).toHaveProperty("logs");
    expect(Array.isArray(result.logs)).toBe(true);
  });

  it("admin.auditLogsFiltered supports search filter", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.admin.auditLogsFiltered({ page: 1, pageSize: 20, search: "test" });
    expect(result).toHaveProperty("logs");
    expect(Array.isArray(result.logs)).toBe(true);
  });

  it("admin.auditLogsFiltered supports date range filter", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.admin.auditLogsFiltered({
      page: 1,
      pageSize: 20,
      startDate: new Date("2025-01-01"),
      endDate: new Date("2026-12-31"),
    });
    expect(result).toHaveProperty("logs");
    expect(Array.isArray(result.logs)).toBe(true);
  });
});

// ─── PDF Report Tests ───
describe("Inspection PDF Report", () => {
  it("inspection.generatePdfReport returns report data", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.inspection.generatePdfReport({});
    expect(result).toHaveProperty("reportDate");
    expect(result).toHaveProperty("totalInspections");
    expect(typeof result.totalInspections).toBe("number");
    expect(result).toHaveProperty("passed");
    expect(result).toHaveProperty("failed");
    expect(result).toHaveProperty("conditional");
    expect(result).toHaveProperty("pending");
    expect(result).toHaveProperty("passRate");
    expect(result).toHaveProperty("byProvince");
    expect(result).toHaveProperty("inspections");
    expect(Array.isArray(result.inspections)).toBe(true);
    expect(result).toHaveProperty("filters");
  });

  it("inspection.generatePdfReport with filters", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.inspection.generatePdfReport({
      status: "completed",
      result: "passed",
    });
    expect(result).toHaveProperty("reportDate");
    expect(result.filters.status).toBe("completed");
    expect(result.filters.result).toBe("passed");
  });

  it("inspection.generatePdfReport requires auth", async () => {
    const ctx: TrpcContext = {
      user: null,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: { clearCookie: () => {} } as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);
    await expect(caller.inspection.generatePdfReport({})).rejects.toThrow();
  });
});

// ─── Chat / Messaging Tests ───
describe("Chat / Messaging", () => {
  it("chat.conversations returns list for authenticated user", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat.conversations();
    expect(Array.isArray(result)).toBe(true);
  });

  it("chat.conversations requires auth", async () => {
    const ctx: TrpcContext = {
      user: null,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: { clearCookie: () => {} } as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);
    await expect(caller.chat.conversations()).rejects.toThrow();
  });

  it("chat.messages returns messages for conversation key", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat.messages({ conversationKey: "test-convo", limit: 20, offset: 0 });
    expect(Array.isArray(result)).toBe(true);
  });

  it("chat.send creates a new message", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat.send({
      conversationKey: "app-1",
      receiverId: 999,
      content: "Hello test message",
      applicationId: 1,
    });
    expect(result).toHaveProperty("id");
    expect(typeof result.id).toBe("number");
  });

  it("chat.send requires auth", async () => {
    const ctx: TrpcContext = {
      user: null,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: { clearCookie: () => {} } as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);
    await expect(caller.chat.send({ conversationKey: "app-1", receiverId: 1, content: "test", applicationId: 1 })).rejects.toThrow();
  });

  it("chat.send supports file message type", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat.send({
      conversationKey: `app-file-${Date.now()}`,
      content: "document.pdf",
      messageType: "file",
      fileUrl: "https://example.com/files/document.pdf",
      fileName: "document.pdf",
    });
    expect(result).toHaveProperty("id");
    expect(typeof result.id).toBe("number");
  });

  it("chat.send with receiverId triggers notification", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat.send({
      conversationKey: `app-notify-${Date.now()}`,
      receiverId: 999,
      content: "Hello, this should trigger notification",
      applicationId: 1,
    });
    expect(result).toHaveProperty("id");
    expect(typeof result.id).toBe("number");
  });

  it("chat.markRead requires auth", async () => {
    const ctx: TrpcContext = {
      user: null,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: { clearCookie: () => {} } as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);
    await expect(caller.chat.markRead({ conversationKey: "app-1" })).rejects.toThrow();
  });

  it("chat.unreadCount requires auth", async () => {
    const ctx: TrpcContext = {
      user: null,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: { clearCookie: () => {} } as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);
    await expect(caller.chat.unreadCount()).rejects.toThrow();
  });

  it("chat.conversations returns list for authenticated user", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat.conversations();
    expect(Array.isArray(result)).toBe(true);
  });

  it("chat.participants requires conversationKey", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat.participants({ conversationKey: `app-test-${Date.now()}` });
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("Email Notification - sendNewMessageNotification", () => {
  it("sendNewMessageNotification function exists and is importable", async () => {
    const { sendNewMessageNotification } = await import("./emailNotification");
    expect(typeof sendNewMessageNotification).toBe("function");
  });

  it("sendNewMessageNotification creates in-app notification", async () => {
    const { sendNewMessageNotification } = await import("./emailNotification");
    const result = await sendNewMessageNotification({
      receiverId: 1,
      senderName: "Test Officer",
      conversationKey: "app-1",
      messagePreview: "Hello, your application needs more documents",
      applicationId: 1,
    });
    expect(result).toBe(true);
  });
});

describe("Chat - Typing Indicator", () => {
  it("setTyping mutation accepts isTyping boolean", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat.setTyping({ conversationKey: "app-typing-test", isTyping: true });
    expect(result).toEqual({ success: true });
  });

  it("setTyping can clear typing status", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    await caller.chat.setTyping({ conversationKey: "app-typing-test", isTyping: true });
    const result = await caller.chat.setTyping({ conversationKey: "app-typing-test", isTyping: false });
    expect(result).toEqual({ success: true });
  });

  it("getTyping returns empty array when no one is typing", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat.getTyping({ conversationKey: `app-no-typers-${Date.now()}` });
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(0);
  });
});

describe("Chat - Announcements", () => {
  it("sendAnnouncement route exists and requires subject, content, recipientIds", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    // Send to a single recipient
    const result = await caller.chat.sendAnnouncement({
      subject: "Test Announcement",
      content: "This is a test announcement content",
      recipientIds: [1],
    });
    expect(result.success).toBe(true);
    expect(result.sentCount).toBe(1);
  });

  it("sendAnnouncement handles multiple recipients", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat.sendAnnouncement({
      subject: "Multi-recipient Test",
      content: "Announcement to multiple people",
      recipientIds: [1, 2, 3],
    });
    expect(result.success).toBe(true);
    expect(result.sentCount).toBe(3);
  });

  it("sendAnnouncement rejects empty subject", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.chat.sendAnnouncement({
        subject: "",
        content: "Some content",
        recipientIds: [1],
      })
    ).rejects.toThrow();
  });

  it("sendAnnouncement rejects empty recipientIds", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.chat.sendAnnouncement({
        subject: "Test",
        content: "Some content",
        recipientIds: [],
      })
    ).rejects.toThrow();
  });
});

// ===== Workflow Automation Tests =====
describe("Workflow - Auto-Assign", () => {
  it("workflow.unassigned returns array", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.workflow.unassigned();
    expect(Array.isArray(result)).toBe(true);
  });

  it("workflow.unassigned requires auth", async () => {
    const { ctx } = createAnonymousContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.workflow.unassigned()).rejects.toThrow();
  });

  it("workflow.getOfficers returns array of officers with workload", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.workflow.getOfficers();
    expect(Array.isArray(result)).toBe(true);
  });

  it("workflow.getOfficers supports province filter", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.workflow.getOfficers({ province: "กรุงเทพมหานคร" });
    expect(Array.isArray(result)).toBe(true);
  });

  it("workflow.bulkAutoAssign returns assignment result", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.workflow.bulkAutoAssign();
    expect(result).toHaveProperty("assigned");
    expect(result).toHaveProperty("total");
    expect(typeof result.assigned).toBe("number");
    expect(typeof result.total).toBe("number");
  });
});

describe("Workflow - SLA Monitor", () => {
  it("workflow.slaStatus returns array of SLA items", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.workflow.slaStatus();
    expect(Array.isArray(result)).toBe(true);
  });

  it("workflow.slaStatus requires auth", async () => {
    const { ctx } = createAnonymousContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.workflow.slaStatus()).rejects.toThrow();
  });

  it("workflow.escalate sends notifications", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.workflow.escalate({ applicationIds: [1, 2] });
    expect(result).toHaveProperty("notified");
    expect(typeof result.notified).toBe("number");
  });

  it("workflow.escalate requires auth", async () => {
    const { ctx } = createAnonymousContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.workflow.escalate({ applicationIds: [1] })).rejects.toThrow();
  });
});

describe("Workflow - Application Templates", () => {
  it("template.list returns array for authenticated citizen", async () => {
    const { ctx } = createCitizenContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.template.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("template.list requires auth", async () => {
    const { ctx } = createAnonymousContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.template.list()).rejects.toThrow();
  });

  it("template.save creates a new template", async () => {
    const { ctx } = createCitizenContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.template.save({
      name: "Test Template",
      serviceType: "section_4_1_bangkok",
      formData: { fullName: "Test User", phone: "0812345678" },
      applicantType: "individual",
    });
    expect(result).toHaveProperty("id");
    expect(typeof result.id).toBe("number");
  });

  it("template.save requires auth", async () => {
    const { ctx } = createAnonymousContext();
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.template.save({
        name: "Test",
        serviceType: "section_16",
        formData: {},
        applicantType: "individual",
      })
    ).rejects.toThrow();
  });
});

describe("Workflow - Batch Document Verification", () => {
  it("batchVerify.verify returns results array", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.batchVerify.verify({ applicationIds: [1, 2, 3] });
    expect(result).toHaveProperty("results");
    expect(result).toHaveProperty("total");
    expect(result).toHaveProperty("passed");
    expect(Array.isArray(result.results)).toBe(true);
    expect(typeof result.total).toBe("number");
    expect(typeof result.passed).toBe("number");
  });

  it("batchVerify.verify requires auth", async () => {
    const { ctx } = createAnonymousContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.batchVerify.verify({ applicationIds: [1] })).rejects.toThrow();
  });

  it("batchVerify.verify rejects empty array", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.batchVerify.verify({ applicationIds: [] })).rejects.toThrow();
  });
});


// ===== Officer Performance Tests =====
describe("Officer Performance", () => {
  it("performance.officers returns array", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.performance.officers();
    expect(Array.isArray(result)).toBe(true);
  });

  it("performance.timeline returns array for officer", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.performance.timeline({ officerId: 1 });
    expect(Array.isArray(result)).toBe(true);
  });

  it("performance.breakdown returns array for officer", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.performance.breakdown({ officerId: 1 });
    expect(Array.isArray(result)).toBe(true);
  });
});

// ===== Canned Responses Tests =====
describe("Canned Responses", () => {
  it("cannedResponse.list returns array", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.cannedResponse.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("cannedResponse.list returns seeded data", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.cannedResponse.list();
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty("title");
    expect(result[0]).toHaveProperty("content");
    expect(result[0]).toHaveProperty("category");
  });

  it("cannedResponse.create requires title and content", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.cannedResponse.create({ title: "", content: "test" })).rejects.toThrow();
    await expect(caller.cannedResponse.create({ title: "test", content: "" })).rejects.toThrow();
  });
});

// ===== Scheduled Reports Tests =====
describe("Scheduled Reports", () => {
  it("scheduledReport.getData returns weekly and monthly data", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.scheduledReport.getData();
    expect(result).toHaveProperty("weekly");
    expect(result).toHaveProperty("monthly");
  });

  it("scheduledReport.generate returns report with type", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.scheduledReport.generate({ type: "weekly" });
    expect(result.type).toBe("weekly");
    expect(result).toHaveProperty("data");
    expect(result).toHaveProperty("generatedAt");
  });

  it("scheduledReport.generate works for monthly type", async () => {
    const { ctx } = createOfficerContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.scheduledReport.generate({ type: "monthly" });
    expect(result.type).toBe("monthly");
    expect(result).toHaveProperty("data");
  });
});
