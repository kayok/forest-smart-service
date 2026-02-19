import { describe, it, expect } from "vitest";

// Phase 131: Chat Search/Filter/Archive + PWA Icon + Auto-assign + Audit Trail

describe("Phase 131: Chat Search/Filter/Archive", () => {
  // Simulate conversation data for filtering/sorting tests
  const conversations = [
    { conversationKey: "app-1", lastMessage: "อนุมัติแล้ว", senderName: "สมชาย", province: "เชียงใหม่", unreadCount: 2, lastMessageAt: "2026-02-18T10:00:00Z", applicationId: 1 },
    { conversationKey: "app-2", lastMessage: "รอเอกสารเพิ่ม", senderName: "สมหญิง", province: "กรุงเทพ", unreadCount: 0, lastMessageAt: "2026-02-19T08:00:00Z", applicationId: 2 },
    { conversationKey: "app-3", lastMessage: "ตรวจพื้นที่เสร็จ", senderName: "วิชัย", province: "เชียงใหม่", unreadCount: 1, lastMessageAt: "2026-02-17T15:00:00Z", applicationId: 3 },
    { conversationKey: "app-4", lastMessage: "ส่งเอกสารแล้ว", senderName: "มานี", province: "ขอนแก่น", unreadCount: 0, lastMessageAt: "2026-02-20T06:00:00Z", applicationId: 4 },
    { conversationKey: "app-5", lastMessage: "รอพิจารณา", senderName: "ปิยะ", province: "กรุงเทพ", unreadCount: 3, lastMessageAt: "2026-02-16T12:00:00Z", applicationId: 5 },
  ];

  const archivedKeys = new Set(["app-3", "app-5"]);

  function filterConversations(opts: {
    viewMode: "active" | "archived";
    statusFilter: "all" | "unread" | "read";
    provinceFilter: string;
    search: string;
    sortOrder: "newest" | "oldest";
  }) {
    let result = [...conversations];
    // View mode
    if (opts.viewMode === "archived") {
      result = result.filter(c => archivedKeys.has(c.conversationKey));
    } else {
      result = result.filter(c => !archivedKeys.has(c.conversationKey));
    }
    // Province
    if (opts.provinceFilter !== "all") {
      result = result.filter(c => c.province === opts.provinceFilter);
    }
    // Status
    if (opts.statusFilter === "unread") {
      result = result.filter(c => c.unreadCount > 0);
    } else if (opts.statusFilter === "read") {
      result = result.filter(c => c.unreadCount === 0);
    }
    // Search
    if (opts.search) {
      const term = opts.search.toLowerCase();
      result = result.filter(c =>
        c.conversationKey.toLowerCase().includes(term) ||
        c.lastMessage.toLowerCase().includes(term) ||
        c.senderName.toLowerCase().includes(term) ||
        c.province.toLowerCase().includes(term)
      );
    }
    // Sort
    result.sort((a, b) => {
      const dateA = new Date(a.lastMessageAt).getTime();
      const dateB = new Date(b.lastMessageAt).getTime();
      return opts.sortOrder === "newest" ? dateB - dateA : dateA - dateB;
    });
    return result;
  }

  it("should show only active conversations by default", () => {
    const result = filterConversations({
      viewMode: "active", statusFilter: "all", provinceFilter: "all", search: "", sortOrder: "newest",
    });
    expect(result.length).toBe(3);
    expect(result.every(c => !archivedKeys.has(c.conversationKey))).toBe(true);
  });

  it("should show only archived conversations in archived mode", () => {
    const result = filterConversations({
      viewMode: "archived", statusFilter: "all", provinceFilter: "all", search: "", sortOrder: "newest",
    });
    expect(result.length).toBe(2);
    expect(result.every(c => archivedKeys.has(c.conversationKey))).toBe(true);
  });

  it("should filter by unread status", () => {
    const result = filterConversations({
      viewMode: "active", statusFilter: "unread", provinceFilter: "all", search: "", sortOrder: "newest",
    });
    expect(result.length).toBe(1);
    expect(result[0].conversationKey).toBe("app-1");
  });

  it("should filter by read status", () => {
    const result = filterConversations({
      viewMode: "active", statusFilter: "read", provinceFilter: "all", search: "", sortOrder: "newest",
    });
    expect(result.length).toBe(2);
    expect(result.every(c => c.unreadCount === 0)).toBe(true);
  });

  it("should filter by province", () => {
    const result = filterConversations({
      viewMode: "active", statusFilter: "all", provinceFilter: "เชียงใหม่", search: "", sortOrder: "newest",
    });
    expect(result.length).toBe(1);
    expect(result[0].conversationKey).toBe("app-1");
  });

  it("should search by sender name", () => {
    const result = filterConversations({
      viewMode: "active", statusFilter: "all", provinceFilter: "all", search: "มานี", sortOrder: "newest",
    });
    expect(result.length).toBe(1);
    expect(result[0].conversationKey).toBe("app-4");
  });

  it("should search by message content", () => {
    const result = filterConversations({
      viewMode: "active", statusFilter: "all", provinceFilter: "all", search: "เอกสาร", sortOrder: "newest",
    });
    expect(result.length).toBe(2); // app-2 and app-4
  });

  it("should sort newest first by default", () => {
    const result = filterConversations({
      viewMode: "active", statusFilter: "all", provinceFilter: "all", search: "", sortOrder: "newest",
    });
    expect(result[0].conversationKey).toBe("app-4"); // Feb 20
    expect(result[result.length - 1].conversationKey).toBe("app-1"); // Feb 18
  });

  it("should sort oldest first when selected", () => {
    const result = filterConversations({
      viewMode: "active", statusFilter: "all", provinceFilter: "all", search: "", sortOrder: "oldest",
    });
    expect(result[0].conversationKey).toBe("app-1"); // Feb 18
    expect(result[result.length - 1].conversationKey).toBe("app-4"); // Feb 20
  });

  it("should combine multiple filters correctly", () => {
    const result = filterConversations({
      viewMode: "active", statusFilter: "read", provinceFilter: "กรุงเทพ", search: "", sortOrder: "newest",
    });
    expect(result.length).toBe(1);
    expect(result[0].conversationKey).toBe("app-2");
  });
});

describe("Phase 131: PWA Manifest", () => {
  it("should have valid manifest structure", async () => {
    const fs = await import("fs");
    const manifest = JSON.parse(fs.readFileSync("client/public/manifest.json", "utf-8"));
    expect(manifest.name).toBe("ระบบบริการอัจฉริยะ กรมป่าไม้");
    expect(manifest.short_name).toBe("กรมป่าไม้");
    expect(manifest.display).toBe("standalone");
    expect(manifest.theme_color).toBe("#16a34a");
    expect(manifest.lang).toBe("th");
  });

  it("should have 512x512 icon in manifest", async () => {
    const fs = await import("fs");
    const manifest = JSON.parse(fs.readFileSync("client/public/manifest.json", "utf-8"));
    const icon512 = manifest.icons.find((i: any) => i.sizes === "512x512");
    expect(icon512).toBeDefined();
    expect(icon512.type).toBe("image/png");
    expect(icon512.src).toContain("https://");
  });

  it("should have multiple icon sizes", async () => {
    const fs = await import("fs");
    const manifest = JSON.parse(fs.readFileSync("client/public/manifest.json", "utf-8"));
    expect(manifest.icons.length).toBeGreaterThanOrEqual(2);
    const sizes = manifest.icons.map((i: any) => i.sizes);
    expect(sizes).toContain("512x512");
    expect(sizes).toContain("192x192");
  });
});

describe("Phase 131: Archive DB Schema", () => {
  it("should have archivedConversations table in schema", async () => {
    const fs = await import("fs");
    const schema = fs.readFileSync("drizzle/schema.ts", "utf-8");
    expect(schema).toContain("archivedConversations");
    expect(schema).toContain("archived_conversations");
    expect(schema).toContain("conversationKey");
  });

  it("should have archive procedures in routers", async () => {
    const fs = await import("fs");
    const routers = fs.readFileSync("server/routers.ts", "utf-8");
    expect(routers).toContain("archive:");
    expect(routers).toContain("unarchive:");
    expect(routers).toContain("archivedKeys:");
  });
});

describe("Phase 131: Existing Features Verification", () => {
  it("should have auto-assign system", async () => {
    const fs = await import("fs");
    const schema = fs.readFileSync("drizzle/schema.ts", "utf-8");
    expect(schema).toContain("autoAssignRules");
    expect(schema).toContain("auto_assign_rules");
  });

  it("should have audit log system", async () => {
    const fs = await import("fs");
    const schema = fs.readFileSync("drizzle/schema.ts", "utf-8");
    expect(schema).toContain("auditLogs");
  });

  it("should have auto-assign page and route", async () => {
    const fs = await import("fs");
    const app = fs.readFileSync("client/src/App.tsx", "utf-8");
    expect(app).toContain("AutoAssign");
    expect(app).toContain("/officer/auto-assign");
  });

  it("should have audit log page and route", async () => {
    const fs = await import("fs");
    const app = fs.readFileSync("client/src/App.tsx", "utf-8");
    expect(app).toContain("AuditLog");
    expect(app).toContain("/admin/audit-log");
  });
});
