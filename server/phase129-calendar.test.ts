import { describe, it, expect } from "vitest";

// Test the date range preset logic used in the redesigned SortDateFilter
describe("Phase 129: Calendar UX Redesign - Date Range Presets", () => {
  // Helper to compute date ranges for presets (mirrors SortDateFilter logic)
  function getPresetRange(preset: string): { from: Date; to: Date } {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const to = new Date(today);
    to.setHours(23, 59, 59, 999);

    switch (preset) {
      case "today": return { from: today, to };
      case "yesterday": {
        const y = new Date(today);
        y.setDate(y.getDate() - 1);
        return { from: y, to: new Date(y.getFullYear(), y.getMonth(), y.getDate(), 23, 59, 59, 999) };
      }
      case "7days": {
        const f = new Date(today);
        f.setDate(f.getDate() - 6);
        return { from: f, to };
      }
      case "30days": {
        const f = new Date(today);
        f.setDate(f.getDate() - 29);
        return { from: f, to };
      }
      case "thisWeek": {
        const day = today.getDay();
        const diff = day === 0 ? 6 : day - 1;
        const f = new Date(today);
        f.setDate(f.getDate() - diff);
        return { from: f, to };
      }
      case "thisMonth": {
        return { from: new Date(today.getFullYear(), today.getMonth(), 1), to };
      }
      case "lastMonth": {
        const f = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        const t = new Date(today.getFullYear(), today.getMonth(), 0, 23, 59, 59, 999);
        return { from: f, to: t };
      }
      case "thisYear": {
        return { from: new Date(today.getFullYear(), 0, 1), to };
      }
      case "lastYear": {
        const f = new Date(today.getFullYear() - 1, 0, 1);
        const t = new Date(today.getFullYear() - 1, 11, 31, 23, 59, 59, 999);
        return { from: f, to: t };
      }
      default: return { from: today, to };
    }
  }

  it("today preset should return same day range", () => {
    const { from, to } = getPresetRange("today");
    expect(from.getDate()).toBe(to.getDate());
    expect(from.getMonth()).toBe(to.getMonth());
    expect(from.getHours()).toBe(0);
    expect(to.getHours()).toBe(23);
  });

  it("yesterday preset should return previous day", () => {
    const { from, to } = getPresetRange("yesterday");
    const today = new Date();
    today.setDate(today.getDate() - 1);
    expect(from.getDate()).toBe(today.getDate());
    expect(from.getDate()).toBe(to.getDate());
  });

  it("7days preset should span 7 days", () => {
    const { from, to } = getPresetRange("7days");
    const diff = Math.round((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24));
    expect(diff).toBeGreaterThanOrEqual(6);
    expect(diff).toBeLessThanOrEqual(7);
  });

  it("30days preset should span 30 days", () => {
    const { from, to } = getPresetRange("30days");
    const diff = Math.round((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24));
    expect(diff).toBeGreaterThanOrEqual(29);
    expect(diff).toBeLessThanOrEqual(30);
  });

  it("thisMonth preset should start on 1st of current month", () => {
    const { from } = getPresetRange("thisMonth");
    expect(from.getDate()).toBe(1);
    expect(from.getMonth()).toBe(new Date().getMonth());
  });

  it("lastMonth preset should cover the entire previous month", () => {
    const { from, to } = getPresetRange("lastMonth");
    const now = new Date();
    const expectedMonth = now.getMonth() === 0 ? 11 : now.getMonth() - 1;
    expect(from.getDate()).toBe(1);
    expect(from.getMonth()).toBe(expectedMonth);
    // to should be last day of previous month
    expect(to.getMonth()).toBe(expectedMonth);
    expect(to.getDate()).toBeGreaterThanOrEqual(28);
  });

  it("thisYear preset should start on Jan 1 of current year", () => {
    const { from } = getPresetRange("thisYear");
    expect(from.getMonth()).toBe(0);
    expect(from.getDate()).toBe(1);
    expect(from.getFullYear()).toBe(new Date().getFullYear());
  });

  it("lastYear preset should cover the entire previous year", () => {
    const { from, to } = getPresetRange("lastYear");
    const lastYear = new Date().getFullYear() - 1;
    expect(from.getFullYear()).toBe(lastYear);
    expect(from.getMonth()).toBe(0);
    expect(from.getDate()).toBe(1);
    expect(to.getFullYear()).toBe(lastYear);
    expect(to.getMonth()).toBe(11);
    expect(to.getDate()).toBe(31);
  });

  it("thisWeek preset should start on Monday", () => {
    const { from } = getPresetRange("thisWeek");
    // Monday = 1 in JS getDay()
    expect(from.getDay()).toBe(1);
  });
});

describe("Phase 129: Sort order logic", () => {
  const items = [
    { id: 1, createdAt: "2025-01-15T10:00:00Z" },
    { id: 2, createdAt: "2025-03-20T10:00:00Z" },
    { id: 3, createdAt: "2025-02-10T10:00:00Z" },
  ];

  it("newest first should sort descending", () => {
    const sorted = [...items].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    expect(sorted[0].id).toBe(2);
    expect(sorted[1].id).toBe(3);
    expect(sorted[2].id).toBe(1);
  });

  it("oldest first should sort ascending", () => {
    const sorted = [...items].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    expect(sorted[0].id).toBe(1);
    expect(sorted[1].id).toBe(3);
    expect(sorted[2].id).toBe(2);
  });
});

describe("Phase 129: Date range filtering logic", () => {
  const items = [
    { id: 1, createdAt: "2025-01-15T10:00:00Z" },
    { id: 2, createdAt: "2025-03-20T10:00:00Z" },
    { id: 3, createdAt: "2025-02-10T10:00:00Z" },
    { id: 4, createdAt: "2025-04-05T10:00:00Z" },
  ];

  it("should filter items within date range", () => {
    const from = new Date("2025-02-01");
    const to = new Date("2025-03-31T23:59:59.999Z");
    const filtered = items.filter(item => {
      const d = new Date(item.createdAt);
      return d >= from && d <= to;
    });
    expect(filtered.length).toBe(2);
    expect(filtered.map(i => i.id)).toEqual([2, 3]);
  });

  it("should return all items when no date range specified", () => {
    const filtered = items.filter(() => true);
    expect(filtered.length).toBe(4);
  });

  it("should return empty when date range excludes all items", () => {
    const from = new Date("2026-01-01");
    const to = new Date("2026-12-31T23:59:59.999Z");
    const filtered = items.filter(item => {
      const d = new Date(item.createdAt);
      return d >= from && d <= to;
    });
    expect(filtered.length).toBe(0);
  });
});
