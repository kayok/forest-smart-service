import { describe, expect, it } from "vitest";
import { FEE_RATES, SERVICE_TYPES, APPLICATION_STATUSES, USER_ROLES } from "../shared/services";

describe("Service Types", () => {
  it("should have exactly 7 service types", () => {
    expect(SERVICE_TYPES).toHaveLength(7);
  });

  it("should include all required sections", () => {
    expect(SERVICE_TYPES).toContain("section_4_1_bangkok");
    expect(SERVICE_TYPES).toContain("section_4_1_regional");
    expect(SERVICE_TYPES).toContain("section_13_1");
    expect(SERVICE_TYPES).toContain("section_16");
    expect(SERVICE_TYPES).toContain("section_17");
    expect(SERVICE_TYPES).toContain("section_18");
    expect(SERVICE_TYPES).toContain("section_20");
  });
});

describe("Application Statuses", () => {
  it("should have 15 statuses covering full workflow", () => {
    expect(APPLICATION_STATUSES).toHaveLength(15);
  });

  it("should include key workflow statuses", () => {
    expect(APPLICATION_STATUSES).toContain("draft");
    expect(APPLICATION_STATUSES).toContain("submitted");
    expect(APPLICATION_STATUSES).toContain("under_review");
    expect(APPLICATION_STATUSES).toContain("officer_approved");
    expect(APPLICATION_STATUSES).toContain("governor_review");
    expect(APPLICATION_STATUSES).toContain("governor_approved");
    expect(APPLICATION_STATUSES).toContain("committee_review");
    expect(APPLICATION_STATUSES).toContain("committee_approved");
    expect(APPLICATION_STATUSES).toContain("payment_pending");
    expect(APPLICATION_STATUSES).toContain("permit_issued");
    expect(APPLICATION_STATUSES).toContain("rejected");
  });
});

describe("User Roles", () => {
  it("should have 5 roles", () => {
    expect(USER_ROLES).toHaveLength(5);
  });

  it("should include all required roles", () => {
    expect(USER_ROLES).toContain("citizen");
    expect(USER_ROLES).toContain("officer");
    expect(USER_ROLES).toContain("governor");
    expect(USER_ROLES).toContain("committee");
    expect(USER_ROLES).toContain("admin");
  });
});

describe("Fee Calculation", () => {
  it("should have fee rates for all service types", () => {
    for (const st of SERVICE_TYPES) {
      expect(FEE_RATES[st]).toBeDefined();
      expect(FEE_RATES[st].feePerRai).toBeGreaterThanOrEqual(0);
      expect(FEE_RATES[st].royaltyPerRai).toBeGreaterThanOrEqual(0);
      expect(FEE_RATES[st].compensationPerRai).toBeGreaterThanOrEqual(0);
    }
  });

  it("should calculate section_4_1_bangkok fees correctly", () => {
    const rates = FEE_RATES["section_4_1_bangkok"];
    const area = 10;
    const duration = 5;
    const fee = rates.feePerRai * area;
    const royalty = rates.royaltyPerRai * area * duration;
    const compensation = rates.compensationPerRai * area * duration;
    expect(fee).toBe(1000);
    expect(royalty).toBe(0);
    expect(compensation).toBe(0);
  });

  it("should calculate section_16 fees correctly", () => {
    const rates = FEE_RATES["section_16"];
    const area = 20;
    const duration = 3;
    const fee = rates.feePerRai * area;
    const royalty = rates.royaltyPerRai * area * duration;
    const compensation = rates.compensationPerRai * area * duration;
    expect(fee).toBe(1000);
    expect(royalty).toBe(1200);
    expect(compensation).toBe(0);
    expect(fee + royalty + compensation).toBe(2200);
  });

  it("should calculate section_20 compensation correctly", () => {
    const rates = FEE_RATES["section_20"];
    const area = 50;
    const duration = 10;
    const fee = rates.feePerRai * area;
    const royalty = rates.royaltyPerRai * area * duration;
    const compensation = rates.compensationPerRai * area * duration;
    expect(fee).toBe(0);
    expect(royalty).toBe(0);
    expect(compensation).toBe(5000);
  });

  it("should have zero fees for section_13_1 (government agency)", () => {
    const rates = FEE_RATES["section_13_1"];
    expect(rates.feePerRai).toBe(0);
    expect(rates.royaltyPerRai).toBe(0);
    expect(rates.compensationPerRai).toBe(0);
  });

  it("should have zero fees for section_17 (research)", () => {
    const rates = FEE_RATES["section_17"];
    expect(rates.feePerRai).toBe(0);
    expect(rates.royaltyPerRai).toBe(0);
    expect(rates.compensationPerRai).toBe(0);
  });
});
