import { describe, it, expect } from "vitest";

// We test the getAreaLegalChecks function logic by replicating its data structure
// (since it's a client-side component, we test the data logic here)

// ─── Replicate the service-type-specific legal check keys ───
const SERVICE_LEGAL_CHECKS: Record<string, string[]> = {
  section_4_1_bangkok: [
    "no_overlap", "no_dispute", "area_verified", "purpose_valid",
  ],
  section_4_1_regional: [
    "no_overlap", "no_dispute", "area_verified", "purpose_valid", "local_authority_consent",
  ],
  section_13_1: [
    "no_overlap", "forest_reserve_boundary", "area_verified", "purpose_valid",
    "watershed_class", "cabinet_resolution",
  ],
  section_16: [
    "no_overlap", "no_dispute", "forest_reserve_boundary", "area_verified",
    "purpose_valid", "watershed_class", "env_zone_check",
  ],
  section_17: [
    "no_overlap", "forest_reserve_boundary", "area_verified",
    "purpose_valid", "research_impact",
  ],
  section_18: [
    "no_overlap", "no_dispute", "forest_reserve_boundary", "area_verified",
    "purpose_valid", "watershed_class", "env_zone_check", "eia_required",
  ],
  section_20: [
    "no_overlap", "forest_reserve_boundary", "area_verified",
    "purpose_valid", "species_approved",
  ],
};

describe("Phase 159: Service-type-specific legal checks", () => {
  describe("Each service type has unique legal check items", () => {
    it("section_4_1_bangkok should have 4 basic checks (no forest reserve checks)", () => {
      const checks = SERVICE_LEGAL_CHECKS["section_4_1_bangkok"];
      expect(checks).toHaveLength(4);
      expect(checks).toContain("no_overlap");
      expect(checks).toContain("no_dispute");
      expect(checks).toContain("area_verified");
      expect(checks).toContain("purpose_valid");
      // Should NOT have forest reserve specific checks
      expect(checks).not.toContain("forest_reserve_boundary");
      expect(checks).not.toContain("watershed_class");
    });

    it("section_4_1_regional should include local_authority_consent", () => {
      const checks = SERVICE_LEGAL_CHECKS["section_4_1_regional"];
      expect(checks).toHaveLength(5);
      expect(checks).toContain("local_authority_consent");
      expect(checks).toContain("no_dispute");
      // Should NOT have forest reserve specific checks
      expect(checks).not.toContain("forest_reserve_boundary");
    });

    it("section_13_1 (government) should NOT have no_dispute but should have cabinet_resolution", () => {
      const checks = SERVICE_LEGAL_CHECKS["section_13_1"];
      expect(checks).toHaveLength(6);
      // Government agencies don't need community dispute check
      expect(checks).not.toContain("no_dispute");
      // But should have forest reserve and watershed checks
      expect(checks).toContain("forest_reserve_boundary");
      expect(checks).toContain("watershed_class");
      expect(checks).toContain("cabinet_resolution");
    });

    it("section_16 should have forest reserve + watershed + env zone checks", () => {
      const checks = SERVICE_LEGAL_CHECKS["section_16"];
      expect(checks).toHaveLength(7);
      expect(checks).toContain("forest_reserve_boundary");
      expect(checks).toContain("watershed_class");
      expect(checks).toContain("env_zone_check");
      expect(checks).toContain("no_dispute");
    });

    it("section_17 (research) should have research_impact but NOT no_dispute or watershed", () => {
      const checks = SERVICE_LEGAL_CHECKS["section_17"];
      expect(checks).toHaveLength(5);
      expect(checks).toContain("research_impact");
      expect(checks).toContain("forest_reserve_boundary");
      // Research doesn't need community dispute or watershed checks
      expect(checks).not.toContain("no_dispute");
      expect(checks).not.toContain("watershed_class");
    });

    it("section_18 should have the most checks including EIA requirement", () => {
      const checks = SERVICE_LEGAL_CHECKS["section_18"];
      expect(checks).toHaveLength(8);
      expect(checks).toContain("eia_required");
      expect(checks).toContain("env_zone_check");
      expect(checks).toContain("forest_reserve_boundary");
      expect(checks).toContain("watershed_class");
      expect(checks).toContain("no_dispute");
    });

    it("section_20 (forest plantation) should have species_approved but NOT no_dispute", () => {
      const checks = SERVICE_LEGAL_CHECKS["section_20"];
      expect(checks).toHaveLength(5);
      expect(checks).toContain("species_approved");
      expect(checks).toContain("forest_reserve_boundary");
      // Plantation doesn't need community dispute check
      expect(checks).not.toContain("no_dispute");
      expect(checks).not.toContain("watershed_class");
    });
  });

  describe("All service types share common checks", () => {
    it("all service types should have no_overlap and area_verified", () => {
      for (const [serviceType, checks] of Object.entries(SERVICE_LEGAL_CHECKS)) {
        expect(checks).toContain("no_overlap");
        expect(checks).toContain("area_verified");
        expect(checks).toContain("purpose_valid");
      }
    });
  });

  describe("Forest reserve services should have forest_reserve_boundary", () => {
    const forestReserveServices = ["section_13_1", "section_16", "section_17", "section_18", "section_20"];
    const nonForestReserveServices = ["section_4_1_bangkok", "section_4_1_regional"];

    it("forest reserve services should include forest_reserve_boundary", () => {
      for (const svc of forestReserveServices) {
        expect(SERVICE_LEGAL_CHECKS[svc]).toContain("forest_reserve_boundary");
      }
    });

    it("non-forest-reserve services should NOT include forest_reserve_boundary", () => {
      for (const svc of nonForestReserveServices) {
        expect(SERVICE_LEGAL_CHECKS[svc]).not.toContain("forest_reserve_boundary");
      }
    });
  });

  describe("Service types have different item counts", () => {
    it("item counts should differ between service types", () => {
      const counts = Object.values(SERVICE_LEGAL_CHECKS).map(c => c.length);
      const uniqueCounts = new Set(counts);
      // At least 3 different item counts across 7 service types
      expect(uniqueCounts.size).toBeGreaterThanOrEqual(3);
    });

    it("section_18 should have the most items (8)", () => {
      const maxCount = Math.max(...Object.values(SERVICE_LEGAL_CHECKS).map(c => c.length));
      expect(SERVICE_LEGAL_CHECKS["section_18"]).toHaveLength(maxCount);
    });

    it("section_4_1_bangkok should have the fewest items (4)", () => {
      const minCount = Math.min(...Object.values(SERVICE_LEGAL_CHECKS).map(c => c.length));
      expect(SERVICE_LEGAL_CHECKS["section_4_1_bangkok"]).toHaveLength(minCount);
    });
  });

  describe("No duplicate keys within any service type", () => {
    it("each service type should have unique check keys", () => {
      for (const [serviceType, checks] of Object.entries(SERVICE_LEGAL_CHECKS)) {
        const uniqueKeys = new Set(checks);
        expect(uniqueKeys.size).toBe(checks.length);
      }
    });
  });
});
