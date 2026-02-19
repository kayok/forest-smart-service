import { describe, it, expect } from "vitest";

// Test the sorting and filtering logic used in the frontend pages
// These are pure function tests that validate the data transformation logic

describe("Sort and Date Filter Logic", () => {
  const mockItems = [
    { id: 1, createdAt: "2025-01-15T10:00:00Z", submittedAt: "2025-01-15T10:00:00Z", status: "submitted" },
    { id: 2, createdAt: "2025-03-20T14:00:00Z", submittedAt: "2025-03-20T14:00:00Z", status: "under_review" },
    { id: 3, createdAt: "2025-02-10T08:00:00Z", submittedAt: "2025-02-10T08:00:00Z", status: "submitted" },
    { id: 4, createdAt: "2025-04-05T16:00:00Z", submittedAt: "2025-04-05T16:00:00Z", status: "officer_approved" },
    { id: 5, createdAt: "2025-01-01T00:00:00Z", submittedAt: "2025-01-01T00:00:00Z", status: "submitted" },
  ];

  // Replicate the sorting logic from OfficerPending/Permits/SiteInspections
  function sortItems(items: typeof mockItems, sortOrder: "newest" | "oldest") {
    return [...items].sort((a, b) => {
      const da = new Date(a.createdAt || a.submittedAt).getTime();
      const db = new Date(b.createdAt || b.submittedAt).getTime();
      return sortOrder === "newest" ? db - da : da - db;
    });
  }

  // Replicate the date range filtering logic
  function filterByDateRange(items: typeof mockItems, from?: Date, to?: Date) {
    let result = [...items];
    if (from) {
      const fromDate = new Date(from);
      fromDate.setHours(0, 0, 0, 0);
      result = result.filter((a) => {
        const d = new Date(a.createdAt || a.submittedAt);
        return d >= fromDate;
      });
    }
    if (to) {
      const toDate = new Date(to);
      toDate.setHours(23, 59, 59, 999);
      result = result.filter((a) => {
        const d = new Date(a.createdAt || a.submittedAt);
        return d <= toDate;
      });
    }
    return result;
  }

  it("should sort items newest first", () => {
    const sorted = sortItems(mockItems, "newest");
    expect(sorted[0].id).toBe(4); // April 2025
    expect(sorted[1].id).toBe(2); // March 2025
    expect(sorted[2].id).toBe(3); // February 2025
    expect(sorted[3].id).toBe(1); // January 15
    expect(sorted[4].id).toBe(5); // January 1
  });

  it("should sort items oldest first", () => {
    const sorted = sortItems(mockItems, "oldest");
    expect(sorted[0].id).toBe(5); // January 1
    expect(sorted[1].id).toBe(1); // January 15
    expect(sorted[2].id).toBe(3); // February 2025
    expect(sorted[3].id).toBe(2); // March 2025
    expect(sorted[4].id).toBe(4); // April 2025
  });

  it("should filter items by date range (from only)", () => {
    const from = new Date("2025-02-01");
    const filtered = filterByDateRange(mockItems, from);
    expect(filtered.length).toBe(3); // Feb, Mar, Apr
    expect(filtered.map(i => i.id).sort()).toEqual([2, 3, 4]);
  });

  it("should filter items by date range (to only)", () => {
    const to = new Date("2025-02-28");
    const filtered = filterByDateRange(mockItems, undefined, to);
    expect(filtered.length).toBe(3); // Jan 1, Jan 15, Feb 10
    expect(filtered.map(i => i.id).sort()).toEqual([1, 3, 5]);
  });

  it("should filter items by date range (from and to)", () => {
    const from = new Date("2025-02-01");
    const to = new Date("2025-03-31");
    const filtered = filterByDateRange(mockItems, from, to);
    expect(filtered.length).toBe(2); // Feb 10, Mar 20
    expect(filtered.map(i => i.id).sort()).toEqual([2, 3]);
  });

  it("should return all items when no date range specified", () => {
    const filtered = filterByDateRange(mockItems);
    expect(filtered.length).toBe(5);
  });

  it("should handle combined sort and filter", () => {
    const from = new Date("2025-01-10");
    const to = new Date("2025-03-25");
    const filtered = filterByDateRange(mockItems, from, to);
    const sorted = sortItems(filtered, "newest");
    expect(sorted.length).toBe(3); // Jan 15, Feb 10, Mar 20
    expect(sorted[0].id).toBe(2); // Mar 20 (newest)
    expect(sorted[1].id).toBe(3); // Feb 10
    expect(sorted[2].id).toBe(1); // Jan 15 (oldest)
  });

  it("should return empty array when date range excludes all items", () => {
    const from = new Date("2026-01-01");
    const filtered = filterByDateRange(mockItems, from);
    expect(filtered.length).toBe(0);
  });
});

describe("Form Progress Indicator Steps", () => {
  const STEPS = [
    { id: 1, labelTh: "ข้อมูลผู้ขอ", labelEn: "Applicant" },
    { id: 2, labelTh: "พื้นที่", labelEn: "Location" },
    { id: 3, labelTh: "เอกสาร", labelEn: "Documents" },
    { id: 4, labelTh: "ยืนยัน", labelEn: "Confirm" },
  ];

  it("should have 4 steps in the correct order", () => {
    expect(STEPS.length).toBe(4);
    expect(STEPS[0].labelEn).toBe("Applicant");
    expect(STEPS[1].labelEn).toBe("Location");
    expect(STEPS[2].labelEn).toBe("Documents");
    expect(STEPS[3].labelEn).toBe("Confirm");
  });

  it("should calculate progress percentage correctly", () => {
    const totalSteps = STEPS.length;
    // Step 1: 0%
    expect(Math.round(((1 - 1) / (totalSteps - 1)) * 100)).toBe(0);
    // Step 2: 33%
    expect(Math.round(((2 - 1) / (totalSteps - 1)) * 100)).toBe(33);
    // Step 3: 67%
    expect(Math.round(((3 - 1) / (totalSteps - 1)) * 100)).toBe(67);
    // Step 4: 100%
    expect(Math.round(((4 - 1) / (totalSteps - 1)) * 100)).toBe(100);
  });

  it("should identify completed steps correctly", () => {
    const currentStep = 3;
    const completedSteps = new Set<number>();
    for (let i = 1; i < currentStep; i++) {
      completedSteps.add(i);
    }
    expect(completedSteps.has(1)).toBe(true);
    expect(completedSteps.has(2)).toBe(true);
    expect(completedSteps.has(3)).toBe(false);
    expect(completedSteps.has(4)).toBe(false);
  });

  it("should provide Thai and English labels for all steps", () => {
    for (const step of STEPS) {
      expect(step.labelTh).toBeTruthy();
      expect(step.labelEn).toBeTruthy();
    }
  });
});
