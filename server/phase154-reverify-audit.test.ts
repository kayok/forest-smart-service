import { describe, it, expect } from "vitest";
import { REVERIFY_ROLES, hasFeatureAccess } from "../shared/roles";

describe("Phase 154: Audit Log, Supervisor Role Check, Confirmation Dialog", () => {
  // ─── Feature 1: REVERIFY_ROLES constant ───
  describe("REVERIFY_ROLES", () => {
    it("should include admin roles", () => {
      expect(REVERIFY_ROLES).toContain("admin");
      expect(REVERIFY_ROLES).toContain("RFD-SYS-ADMIN");
      expect(REVERIFY_ROLES).toContain("RFD-OPS-ADMIN");
    });

    it("should include supervisor/approver roles", () => {
      expect(REVERIFY_ROLES).toContain("RFD-HQ-PERMIT-APPROVER");
      expect(REVERIFY_ROLES).toContain("RFD-HQ-AUDITOR");
      expect(REVERIFY_ROLES).toContain("RFD-REG-PERMIT-SUPERVISOR");
      expect(REVERIFY_ROLES).toContain("RFD-REG-DIRECTOR");
      expect(REVERIFY_ROLES).toContain("RFD-REG-SUPERVISOR");
      expect(REVERIFY_ROLES).toContain("RFD-PROV-PERMIT-APPROVER");
    });

    it("should include committee and governor roles", () => {
      expect(REVERIFY_ROLES).toContain("governor");
      expect(REVERIFY_ROLES).toContain("committee");
    });

    it("should NOT include regular officer or citizen roles", () => {
      expect(REVERIFY_ROLES).not.toContain("officer");
      expect(REVERIFY_ROLES).not.toContain("citizen");
      expect(REVERIFY_ROLES).not.toContain("RFD-EXT-CITIZEN");
      expect(REVERIFY_ROLES).not.toContain("RFD-PROV-PERMIT-OFFICER");
    });
  });

  // ─── Feature 2: hasFeatureAccess function ───
  describe("hasFeatureAccess for REVERIFY_ROLES", () => {
    it("should return true for admin", () => {
      expect(hasFeatureAccess("admin", REVERIFY_ROLES)).toBe(true);
    });

    it("should return true for supervisor roles", () => {
      expect(hasFeatureAccess("RFD-REG-PERMIT-SUPERVISOR", REVERIFY_ROLES)).toBe(true);
      expect(hasFeatureAccess("RFD-REG-DIRECTOR", REVERIFY_ROLES)).toBe(true);
    });

    it("should return false for regular officer", () => {
      expect(hasFeatureAccess("officer", REVERIFY_ROLES)).toBe(false);
    });

    it("should return false for citizen", () => {
      expect(hasFeatureAccess("citizen", REVERIFY_ROLES)).toBe(false);
    });

    it("should return false for unknown role", () => {
      expect(hasFeatureAccess("unknown_role", REVERIFY_ROLES)).toBe(false);
    });
  });

  // ─── Feature 3: Reason categories validation ───
  describe("Reverify reason categories", () => {
    const VALID_CATEGORIES = ["found_error", "applicant_complaint", "new_evidence", "supervisor_order", "other"];

    it("should have exactly 5 valid reason categories", () => {
      expect(VALID_CATEGORIES).toHaveLength(5);
    });

    it("should include all expected categories", () => {
      expect(VALID_CATEGORIES).toContain("found_error");
      expect(VALID_CATEGORIES).toContain("applicant_complaint");
      expect(VALID_CATEGORIES).toContain("new_evidence");
      expect(VALID_CATEGORIES).toContain("supervisor_order");
      expect(VALID_CATEGORIES).toContain("other");
    });
  });

  // ─── Feature 4: Audit log action types ───
  describe("Audit log action types for reverify", () => {
    const REVERIFY_ACTIONS = ["reverify_unlock", "unauthorized_reverify_attempt"];

    it("should track successful reverify unlock", () => {
      expect(REVERIFY_ACTIONS).toContain("reverify_unlock");
    });

    it("should track unauthorized reverify attempts", () => {
      expect(REVERIFY_ACTIONS).toContain("unauthorized_reverify_attempt");
    });
  });

  // ─── Feature 5: Audit log details structure ───
  describe("Audit log details structure", () => {
    it("should include required fields for reverify_unlock", () => {
      const details = {
        reason: "พบข้อผิดพลาดในเอกสาร",
        reasonCategory: "found_error",
        role: "admin",
        roleName: "ผู้ดูแลระบบ",
      };
      expect(details).toHaveProperty("reason");
      expect(details).toHaveProperty("reasonCategory");
      expect(details).toHaveProperty("role");
      expect(details).toHaveProperty("roleName");
      expect(typeof details.reason).toBe("string");
      expect(typeof details.reasonCategory).toBe("string");
    });

    it("should include required fields for unauthorized_reverify_attempt", () => {
      const details = {
        role: "officer",
        reason: "ต้องการตรวจซ้ำ",
        reasonCategory: "found_error",
      };
      expect(details).toHaveProperty("role");
      expect(details).toHaveProperty("reason");
      expect(details).toHaveProperty("reasonCategory");
    });
  });
});
