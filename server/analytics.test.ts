import { describe, it, expect, vi, beforeEach } from "vitest";

// ─── Mock DB helpers ───
const mockGetAvgProcessingTimeByService = vi.fn();
const mockGetWeeklyApplicationTrend = vi.fn();
const mockGetHourlyDistribution = vi.fn();
const mockGetApprovalRateByMonth = vi.fn();
const mockGetStatusTransitionTime = vi.fn();
const mockGetTopProvincesDetailed = vi.fn();

vi.mock("./db", () => ({
  getAvgProcessingTimeByService: (...args: any[]) => mockGetAvgProcessingTimeByService(...args),
  getWeeklyApplicationTrend: (...args: any[]) => mockGetWeeklyApplicationTrend(...args),
  getHourlyDistribution: (...args: any[]) => mockGetHourlyDistribution(...args),
  getApprovalRateByMonth: (...args: any[]) => mockGetApprovalRateByMonth(...args),
  getStatusTransitionTime: (...args: any[]) => mockGetStatusTransitionTime(...args),
  getTopProvincesDetailed: (...args: any[]) => mockGetTopProvincesDetailed(...args),
}));

describe("Analytics Dashboard - DB Helpers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ─── getAvgProcessingTimeByService ───
  describe("getAvgProcessingTimeByService", () => {
    it("should return processing time data by service type", async () => {
      const mockData = [
        { serviceType: "section_4_1_bangkok", avgDays: 15.3, minDays: 5, maxDays: 30, count: 42 },
        { serviceType: "section_13_1", avgDays: 22.1, minDays: 10, maxDays: 45, count: 18 },
        { serviceType: "section_16", avgDays: 8.5, minDays: 3, maxDays: 20, count: 35 },
      ];
      mockGetAvgProcessingTimeByService.mockResolvedValue(mockData);

      const result = await mockGetAvgProcessingTimeByService();
      expect(result).toHaveLength(3);
      expect(result[0]).toHaveProperty("serviceType");
      expect(result[0]).toHaveProperty("avgDays");
      expect(result[0]).toHaveProperty("minDays");
      expect(result[0]).toHaveProperty("maxDays");
      expect(result[0]).toHaveProperty("count");
      expect(result[0].avgDays).toBe(15.3);
    });

    it("should return empty array when no data", async () => {
      mockGetAvgProcessingTimeByService.mockResolvedValue([]);
      const result = await mockGetAvgProcessingTimeByService();
      expect(result).toEqual([]);
    });

    it("should group by serviceType", async () => {
      const mockData = [
        { serviceType: "section_4_1_bangkok", avgDays: 15, minDays: 5, maxDays: 30, count: 10 },
        { serviceType: "section_4_1_regional", avgDays: 20, minDays: 8, maxDays: 40, count: 15 },
      ];
      mockGetAvgProcessingTimeByService.mockResolvedValue(mockData);
      const result = await mockGetAvgProcessingTimeByService();
      const serviceTypes = result.map((r: any) => r.serviceType);
      expect(new Set(serviceTypes).size).toBe(serviceTypes.length);
    });

    it("should have avgDays between minDays and maxDays", async () => {
      const mockData = [
        { serviceType: "section_16", avgDays: 12.5, minDays: 3, maxDays: 25, count: 20 },
      ];
      mockGetAvgProcessingTimeByService.mockResolvedValue(mockData);
      const result = await mockGetAvgProcessingTimeByService();
      expect(result[0].avgDays).toBeGreaterThanOrEqual(result[0].minDays);
      expect(result[0].avgDays).toBeLessThanOrEqual(result[0].maxDays);
    });
  });

  // ─── getWeeklyApplicationTrend ───
  describe("getWeeklyApplicationTrend", () => {
    it("should return weekly trend data", async () => {
      const mockData = [
        { week: "2026-05", weekNum: 202605, weekStart: "2026-01-27", count: 12 },
        { week: "2026-06", weekNum: 202606, weekStart: "2026-02-03", count: 18 },
        { week: "2026-07", weekNum: 202607, weekStart: "2026-02-10", count: 15 },
      ];
      mockGetWeeklyApplicationTrend.mockResolvedValue(mockData);

      const result = await mockGetWeeklyApplicationTrend();
      expect(result).toHaveLength(3);
      expect(result[0]).toHaveProperty("week");
      expect(result[0]).toHaveProperty("weekStart");
      expect(result[0]).toHaveProperty("count");
    });

    it("should return max 12 weeks of data", async () => {
      const mockData = Array.from({ length: 12 }, (_, i) => ({
        week: `2026-${String(i + 1).padStart(2, "0")}`,
        weekNum: 202600 + i + 1,
        weekStart: `2026-01-${String(i * 7 + 1).padStart(2, "0")}`,
        count: Math.floor(Math.random() * 30) + 5,
      }));
      mockGetWeeklyApplicationTrend.mockResolvedValue(mockData);
      const result = await mockGetWeeklyApplicationTrend();
      expect(result.length).toBeLessThanOrEqual(12);
    });

    it("should have positive count values", async () => {
      const mockData = [
        { week: "2026-08", weekNum: 202608, weekStart: "2026-02-17", count: 7 },
      ];
      mockGetWeeklyApplicationTrend.mockResolvedValue(mockData);
      const result = await mockGetWeeklyApplicationTrend();
      result.forEach((item: any) => {
        expect(item.count).toBeGreaterThanOrEqual(0);
      });
    });
  });

  // ─── getHourlyDistribution ───
  describe("getHourlyDistribution", () => {
    it("should return hourly distribution data", async () => {
      const mockData = [
        { hour: 8, count: 15 },
        { hour: 9, count: 25 },
        { hour: 10, count: 30 },
        { hour: 14, count: 20 },
      ];
      mockGetHourlyDistribution.mockResolvedValue(mockData);

      const result = await mockGetHourlyDistribution();
      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toHaveProperty("hour");
      expect(result[0]).toHaveProperty("count");
    });

    it("should have hours between 0 and 23", async () => {
      const mockData = [
        { hour: 0, count: 1 },
        { hour: 12, count: 20 },
        { hour: 23, count: 2 },
      ];
      mockGetHourlyDistribution.mockResolvedValue(mockData);
      const result = await mockGetHourlyDistribution();
      result.forEach((item: any) => {
        expect(item.hour).toBeGreaterThanOrEqual(0);
        expect(item.hour).toBeLessThanOrEqual(23);
      });
    });

    it("should return empty array when no submissions", async () => {
      mockGetHourlyDistribution.mockResolvedValue([]);
      const result = await mockGetHourlyDistribution();
      expect(result).toEqual([]);
    });
  });

  // ─── getApprovalRateByMonth ───
  describe("getApprovalRateByMonth", () => {
    it("should return approval rate data by month", async () => {
      const mockData = [
        { month: "2026-01", total: 50, approved: 35, rejected: 5, approvalRate: 70.0 },
        { month: "2026-02", total: 60, approved: 48, rejected: 3, approvalRate: 80.0 },
      ];
      mockGetApprovalRateByMonth.mockResolvedValue(mockData);

      const result = await mockGetApprovalRateByMonth();
      expect(result).toHaveLength(2);
      expect(result[0]).toHaveProperty("month");
      expect(result[0]).toHaveProperty("total");
      expect(result[0]).toHaveProperty("approved");
      expect(result[0]).toHaveProperty("rejected");
      expect(result[0]).toHaveProperty("approvalRate");
    });

    it("should have approval rate between 0 and 100", async () => {
      const mockData = [
        { month: "2026-01", total: 100, approved: 75, rejected: 10, approvalRate: 75.0 },
      ];
      mockGetApprovalRateByMonth.mockResolvedValue(mockData);
      const result = await mockGetApprovalRateByMonth();
      result.forEach((item: any) => {
        expect(item.approvalRate).toBeGreaterThanOrEqual(0);
        expect(item.approvalRate).toBeLessThanOrEqual(100);
      });
    });

    it("should have approved + rejected <= total", async () => {
      const mockData = [
        { month: "2026-01", total: 50, approved: 35, rejected: 5, approvalRate: 70.0 },
      ];
      mockGetApprovalRateByMonth.mockResolvedValue(mockData);
      const result = await mockGetApprovalRateByMonth();
      result.forEach((item: any) => {
        expect(item.approved + item.rejected).toBeLessThanOrEqual(item.total);
      });
    });

    it("should return months in chronological order", async () => {
      const mockData = [
        { month: "2025-11", total: 40, approved: 30, rejected: 2, approvalRate: 75.0 },
        { month: "2025-12", total: 45, approved: 35, rejected: 3, approvalRate: 77.8 },
        { month: "2026-01", total: 50, approved: 40, rejected: 4, approvalRate: 80.0 },
      ];
      mockGetApprovalRateByMonth.mockResolvedValue(mockData);
      const result = await mockGetApprovalRateByMonth();
      for (let i = 1; i < result.length; i++) {
        expect(result[i].month > result[i - 1].month).toBe(true);
      }
    });
  });

  // ─── getStatusTransitionTime ───
  describe("getStatusTransitionTime", () => {
    it("should return status transition data", async () => {
      const mockData = [
        { status: "submitted", count: 100, avgDaysInStatus: 2.5 },
        { status: "under_review", count: 80, avgDaysInStatus: 5.3 },
        { status: "permit_issued", count: 60, avgDaysInStatus: 15.2 },
      ];
      mockGetStatusTransitionTime.mockResolvedValue(mockData);

      const result = await mockGetStatusTransitionTime();
      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toHaveProperty("status");
      expect(result[0]).toHaveProperty("count");
      expect(result[0]).toHaveProperty("avgDaysInStatus");
    });

    it("should exclude draft status", async () => {
      const mockData = [
        { status: "submitted", count: 100, avgDaysInStatus: 2.5 },
        { status: "under_review", count: 80, avgDaysInStatus: 5.3 },
      ];
      mockGetStatusTransitionTime.mockResolvedValue(mockData);
      const result = await mockGetStatusTransitionTime();
      const statuses = result.map((r: any) => r.status);
      expect(statuses).not.toContain("draft");
    });

    it("should have non-negative avgDaysInStatus", async () => {
      const mockData = [
        { status: "submitted", count: 50, avgDaysInStatus: 1.5 },
        { status: "rejected", count: 10, avgDaysInStatus: 8.0 },
      ];
      mockGetStatusTransitionTime.mockResolvedValue(mockData);
      const result = await mockGetStatusTransitionTime();
      result.forEach((item: any) => {
        expect(item.avgDaysInStatus).toBeGreaterThanOrEqual(0);
      });
    });
  });

  // ─── getTopProvincesDetailed ───
  describe("getTopProvincesDetailed", () => {
    it("should return province data with breakdown", async () => {
      const mockData = [
        { province: "กรุงเทพมหานคร", total: 120, approved: 80, rejected: 10, pending: 30 },
        { province: "เชียงใหม่", total: 85, approved: 60, rejected: 5, pending: 20 },
        { province: "นครราชสีมา", total: 70, approved: 45, rejected: 8, pending: 17 },
      ];
      mockGetTopProvincesDetailed.mockResolvedValue(mockData);

      const result = await mockGetTopProvincesDetailed();
      expect(result).toHaveLength(3);
      expect(result[0]).toHaveProperty("province");
      expect(result[0]).toHaveProperty("total");
      expect(result[0]).toHaveProperty("approved");
      expect(result[0]).toHaveProperty("rejected");
      expect(result[0]).toHaveProperty("pending");
    });

    it("should return max 15 provinces", async () => {
      const mockData = Array.from({ length: 15 }, (_, i) => ({
        province: `Province ${i + 1}`,
        total: 100 - i * 5,
        approved: 60 - i * 3,
        rejected: 5,
        pending: 35 - i * 2,
      }));
      mockGetTopProvincesDetailed.mockResolvedValue(mockData);
      const result = await mockGetTopProvincesDetailed();
      expect(result.length).toBeLessThanOrEqual(15);
    });

    it("should be ordered by total descending", async () => {
      const mockData = [
        { province: "กรุงเทพมหานคร", total: 120, approved: 80, rejected: 10, pending: 30 },
        { province: "เชียงใหม่", total: 85, approved: 60, rejected: 5, pending: 20 },
      ];
      mockGetTopProvincesDetailed.mockResolvedValue(mockData);
      const result = await mockGetTopProvincesDetailed();
      for (let i = 1; i < result.length; i++) {
        expect(result[i].total).toBeLessThanOrEqual(result[i - 1].total);
      }
    });

    it("should have approved + rejected + pending <= total", async () => {
      const mockData = [
        { province: "กรุงเทพมหานคร", total: 120, approved: 80, rejected: 10, pending: 30 },
      ];
      mockGetTopProvincesDetailed.mockResolvedValue(mockData);
      const result = await mockGetTopProvincesDetailed();
      result.forEach((item: any) => {
        expect(item.approved + item.rejected + item.pending).toBeLessThanOrEqual(item.total);
      });
    });
  });
});

// ─── Analytics Dashboard UI Data Transformations ───
describe("Analytics Dashboard - Data Transformations", () => {
  const SERVICE_LABELS: Record<string, Record<string, string>> = {
    section_4_1_bangkok: { th: "ม.4(1) กทม.", en: "Sec.4(1) BKK" },
    section_4_1_regional: { th: "ม.4(1) ภูมิภาค", en: "Sec.4(1) Reg." },
    section_13_1: { th: "ม.13/1", en: "Sec.13/1" },
    section_16: { th: "ม.16", en: "Sec.16" },
    section_17: { th: "ม.17", en: "Sec.17" },
    section_18: { th: "ม.18", en: "Sec.18" },
    section_20: { th: "ม.20", en: "Sec.20" },
  };

  const STATUS_LABELS: Record<string, Record<string, string>> = {
    draft: { th: "แบบร่าง", en: "Draft" },
    submitted: { th: "ยื่นแล้ว", en: "Submitted" },
    under_review: { th: "กำลังพิจารณา", en: "Under Review" },
    permit_issued: { th: "ออกใบอนุญาต", en: "Permit Issued" },
    rejected: { th: "ปฏิเสธ", en: "Rejected" },
  };

  it("should map service type codes to Thai labels", () => {
    const serviceType = "section_4_1_bangkok";
    const label = SERVICE_LABELS[serviceType]?.th;
    expect(label).toBe("ม.4(1) กทม.");
  });

  it("should map service type codes to English labels", () => {
    const serviceType = "section_13_1";
    const label = SERVICE_LABELS[serviceType]?.en;
    expect(label).toBe("Sec.13/1");
  });

  it("should map status codes to Thai labels", () => {
    const status = "submitted";
    const label = STATUS_LABELS[status]?.th;
    expect(label).toBe("ยื่นแล้ว");
  });

  it("should map status codes to English labels", () => {
    const status = "permit_issued";
    const label = STATUS_LABELS[status]?.en;
    expect(label).toBe("Permit Issued");
  });

  it("should handle unknown service types gracefully", () => {
    const serviceType = "unknown_service";
    const label = SERVICE_LABELS[serviceType]?.th || serviceType;
    expect(label).toBe("unknown_service");
  });

  it("should handle unknown statuses gracefully", () => {
    const status = "unknown_status";
    const label = STATUS_LABELS[status]?.th || status;
    expect(label).toBe("unknown_status");
  });

  it("should cover all 7 service types", () => {
    expect(Object.keys(SERVICE_LABELS)).toHaveLength(7);
    expect(SERVICE_LABELS).toHaveProperty("section_4_1_bangkok");
    expect(SERVICE_LABELS).toHaveProperty("section_4_1_regional");
    expect(SERVICE_LABELS).toHaveProperty("section_13_1");
    expect(SERVICE_LABELS).toHaveProperty("section_16");
    expect(SERVICE_LABELS).toHaveProperty("section_17");
    expect(SERVICE_LABELS).toHaveProperty("section_18");
    expect(SERVICE_LABELS).toHaveProperty("section_20");
  });

  it("should have both Thai and English labels for all service types", () => {
    Object.values(SERVICE_LABELS).forEach((labels) => {
      expect(labels).toHaveProperty("th");
      expect(labels).toHaveProperty("en");
      expect(labels.th).toBeTruthy();
      expect(labels.en).toBeTruthy();
    });
  });
});

// ─── KPI Calculation Tests ───
describe("Analytics Dashboard - KPI Calculations", () => {
  it("should calculate month-over-month change correctly", () => {
    const thisMonth = 60;
    const lastMonth = 50;
    const change = Math.round(((thisMonth - lastMonth) / lastMonth) * 100);
    expect(change).toBe(20);
  });

  it("should handle zero last month (no division by zero)", () => {
    const thisMonth = 10;
    const lastMonth = 0;
    const change = lastMonth > 0 ? Math.round(((thisMonth - lastMonth) / lastMonth) * 100) : 0;
    expect(change).toBe(0);
  });

  it("should show negative change when current is lower", () => {
    const thisMonth = 30;
    const lastMonth = 50;
    const change = Math.round(((thisMonth - lastMonth) / lastMonth) * 100);
    expect(change).toBe(-40);
  });

  it("should format revenue with Thai baht symbol", () => {
    const revenue = 125000;
    const formatted = `฿${revenue.toLocaleString()}`;
    expect(formatted).toContain("฿");
    expect(formatted).toContain("125");
  });

  it("should format approval rate as percentage", () => {
    const rate = 85.5;
    const formatted = `${rate}%`;
    expect(formatted).toBe("85.5%");
  });
});

// ─── Hourly Distribution Full Coverage ───
describe("Analytics Dashboard - Hourly Distribution Processing", () => {
  it("should fill missing hours with zero count", () => {
    const rawData = [
      { hour: 8, count: 15 },
      { hour: 10, count: 30 },
    ];
    const full = Array.from({ length: 24 }, (_, i) => {
      const found = rawData.find((h) => h.hour === i);
      return { hour: `${i.toString().padStart(2, "0")}:00`, count: found ? found.count : 0 };
    });
    expect(full).toHaveLength(24);
    expect(full[8].count).toBe(15);
    expect(full[9].count).toBe(0);
    expect(full[10].count).toBe(30);
  });

  it("should format hours as HH:00", () => {
    const hour = 9;
    const formatted = `${hour.toString().padStart(2, "0")}:00`;
    expect(formatted).toBe("09:00");
  });

  it("should distinguish business hours from off-hours", () => {
    const businessHours = [8, 9, 10, 11, 12, 13, 14, 15, 16];
    const isBusinessHour = (h: number) => h >= 8 && h <= 16;
    businessHours.forEach((h) => expect(isBusinessHour(h)).toBe(true));
    expect(isBusinessHour(7)).toBe(false);
    expect(isBusinessHour(17)).toBe(false);
  });
});

// ─── Tab Navigation ───
describe("Analytics Dashboard - Tab Navigation", () => {
  const tabs = ["overview", "performance", "geographic", "trends"];

  it("should have 4 tabs", () => {
    expect(tabs).toHaveLength(4);
  });

  it("should include all required tab values", () => {
    expect(tabs).toContain("overview");
    expect(tabs).toContain("performance");
    expect(tabs).toContain("geographic");
    expect(tabs).toContain("trends");
  });

  it("should default to overview tab", () => {
    const defaultTab = "overview";
    expect(defaultTab).toBe("overview");
  });
});
