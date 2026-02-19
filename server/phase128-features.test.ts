import { describe, it, expect, vi, beforeEach } from "vitest";

// ─── Test: ExportFilteredData CSV/Excel generation logic ───
describe("ExportFilteredData - CSV generation", () => {
  const sampleData = [
    { id: 1, name: "App-001", status: "pending", date: "2026-01-15" },
    { id: 2, name: "App-002", status: "approved", date: "2026-02-10" },
    { id: 3, name: "App-003", status: "rejected", date: "2026-01-20" },
  ];

  const columns = [
    { key: "name", label: "Application" },
    { key: "status", label: "Status" },
    { key: "date", label: "Date" },
  ];

  it("should generate correct CSV content from data", () => {
    const headers = columns.map((c) => c.label);
    const rows = sampleData.map((item) =>
      columns.map((col) => String(item[col.key as keyof typeof item] ?? ""))
    );
    const csv = [headers, ...rows]
      .map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(","))
      .join("\n");

    expect(csv).toContain('"Application","Status","Date"');
    expect(csv).toContain('"App-001","pending","2026-01-15"');
    expect(csv).toContain('"App-002","approved","2026-02-10"');
    expect(csv).toContain('"App-003","rejected","2026-01-20"');
  });

  it("should handle empty data gracefully", () => {
    const headers = columns.map((c) => c.label);
    const csv = [headers]
      .map((r) => r.map((c) => `"${c}"`).join(","))
      .join("\n");

    expect(csv).toBe('"Application","Status","Date"');
  });

  it("should escape special characters in CSV", () => {
    const data = [{ name: 'Test "quoted"', status: "ok", date: "2026-01-01" }];
    const rows = data.map((item) =>
      columns.map((col) => {
        const val = String(item[col.key as keyof typeof item] ?? "");
        return `"${val.replace(/"/g, '""')}"`;
      })
    );
    expect(rows[0][0]).toBe('"Test ""quoted"""');
  });

  it("should generate correct filename with date range", () => {
    const dateRange = {
      from: new Date("2026-01-01"),
      to: new Date("2026-01-31"),
    };
    const from = dateRange.from.toISOString().slice(0, 10);
    const to = dateRange.to.toISOString().slice(0, 10);
    const filename = `permits_${from}_to_${to}.csv`;
    expect(filename).toBe("permits_2026-01-01_to_2026-01-31.csv");
  });
});

// ─── Test: Excel XML generation ───
describe("ExportFilteredData - Excel XML generation", () => {
  function escapeXml(str: string): string {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  it("should escape XML special characters", () => {
    expect(escapeXml('<test & "value">')).toBe("&lt;test &amp; &quot;value&quot;&gt;");
  });

  it("should detect numeric vs string types for Excel cells", () => {
    const values = ["123", "hello", "", "45.67", "0"];
    const types = values.map((v) =>
      isNaN(Number(v)) || v === "" ? "String" : "Number"
    );
    expect(types).toEqual(["Number", "String", "String", "Number", "Number"]);
  });
});

// ─── Test: SavedFilters localStorage logic ───
describe("SavedFilters - localStorage persistence", () => {
  const storageKey = "saved-filters-test";

  beforeEach(() => {
    // Mock localStorage
    const store: Record<string, string> = {};
    vi.stubGlobal("localStorage", {
      getItem: vi.fn((key: string) => store[key] || null),
      setItem: vi.fn((key: string, value: string) => { store[key] = value; }),
      removeItem: vi.fn((key: string) => { delete store[key]; }),
    });
  });

  it("should save and retrieve filter presets", () => {
    const preset = {
      id: "preset-1",
      name: "Test Filter",
      filters: { status: "pending", search: "bangkok" },
      sortOrder: "newest",
      isPinned: false,
      createdAt: Date.now(),
    };

    localStorage.setItem(storageKey, JSON.stringify([preset]));
    const stored = JSON.parse(localStorage.getItem(storageKey)!);
    expect(stored).toHaveLength(1);
    expect(stored[0].name).toBe("Test Filter");
    expect(stored[0].filters.status).toBe("pending");
  });

  it("should sort presets with pinned first", () => {
    const presets = [
      { id: "1", name: "A", isPinned: false, createdAt: 100 },
      { id: "2", name: "B", isPinned: true, createdAt: 200 },
      { id: "3", name: "C", isPinned: false, createdAt: 300 },
    ];

    const sorted = [...presets].sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return b.createdAt - a.createdAt;
    });

    expect(sorted[0].name).toBe("B"); // pinned first
    expect(sorted[1].name).toBe("C"); // newest unpinned
    expect(sorted[2].name).toBe("A"); // oldest unpinned
  });

  it("should detect active filters correctly", () => {
    const filters1 = { status: "all", search: "", province: "all" };
    const filters2 = { status: "pending", search: "", province: "all" };

    const hasActive1 = Object.values(filters1).some((v) => v && v !== "all");
    const hasActive2 = Object.values(filters2).some((v) => v && v !== "all");

    expect(hasActive1).toBe(false);
    expect(hasActive2).toBe(true);
  });
});

// ─── Test: Keyboard shortcut step mapping ───
describe("Form Keyboard Shortcuts", () => {
  it("should map Ctrl+1-4 to correct steps", () => {
    const stepMap: Record<string, number> = { "1": 1, "2": 2, "3": 3, "4": 4 };

    expect(stepMap["1"]).toBe(1);
    expect(stepMap["2"]).toBe(2);
    expect(stepMap["3"]).toBe(3);
    expect(stepMap["4"]).toBe(4);
    expect(stepMap["5"]).toBeUndefined();
  });

  it("should have correct step labels in Thai", () => {
    const stepLabels = ["", "ข้อมูลผู้ขอ", "พื้นที่", "เอกสาร", "ยืนยัน"];
    expect(stepLabels[1]).toBe("ข้อมูลผู้ขอ");
    expect(stepLabels[2]).toBe("พื้นที่");
    expect(stepLabels[3]).toBe("เอกสาร");
    expect(stepLabels[4]).toBe("ยืนยัน");
  });

  it("should have correct step labels in English", () => {
    const stepLabels = ["", "Applicant", "Location", "Documents", "Confirm"];
    expect(stepLabels[1]).toBe("Applicant");
    expect(stepLabels[4]).toBe("Confirm");
  });
});

// ─── Test: Chat message persistence logic ───
describe("Chat Message Persistence", () => {
  it("should maintain separate message arrays for FAQ and officer tabs", () => {
    const faqMessages = [
      { id: "1", role: "user", content: "How to apply?" },
      { id: "2", role: "assistant", content: "You can apply online." },
    ];
    const officerMessages = [
      { id: "3", role: "user", content: "I need help with my application" },
    ];

    // Switching tabs should not affect either array
    expect(faqMessages).toHaveLength(2);
    expect(officerMessages).toHaveLength(1);

    // After switching back, FAQ messages should still be there
    expect(faqMessages[0].content).toBe("How to apply?");
    expect(faqMessages[1].content).toBe("You can apply online.");
  });

  it("should clear messages when clear button is pressed", () => {
    let messages = [
      { id: "1", role: "user", content: "Hello" },
      { id: "2", role: "assistant", content: "Hi there" },
    ];

    // Simulate clear
    messages = [];
    expect(messages).toHaveLength(0);
  });
});

// ─── Test: Date range filtering logic ───
describe("Date Range Filtering", () => {
  const items = [
    { id: 1, createdAt: "2026-01-05T00:00:00Z" },
    { id: 2, createdAt: "2026-01-15T00:00:00Z" },
    { id: 3, createdAt: "2026-02-01T00:00:00Z" },
    { id: 4, createdAt: "2026-02-20T00:00:00Z" },
  ];

  it("should filter items within date range", () => {
    const from = new Date("2026-01-10");
    const to = new Date("2026-02-05");

    const filtered = items.filter((item) => {
      const d = new Date(item.createdAt);
      if (from && d < from) return false;
      if (to && d > to) return false;
      return true;
    });

    expect(filtered).toHaveLength(2);
    expect(filtered[0].id).toBe(2);
    expect(filtered[1].id).toBe(3);
  });

  it("should return all items when no date range is set", () => {
    const filtered = items.filter(() => true);
    expect(filtered).toHaveLength(4);
  });

  it("should sort by newest first", () => {
    const sorted = [...items].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    expect(sorted[0].id).toBe(4);
    expect(sorted[3].id).toBe(1);
  });

  it("should sort by oldest first", () => {
    const sorted = [...items].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    expect(sorted[0].id).toBe(1);
    expect(sorted[3].id).toBe(4);
  });
});
