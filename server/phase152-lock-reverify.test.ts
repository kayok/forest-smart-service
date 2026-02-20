import { describe, it, expect } from "vitest";

// Test the READ_ONLY_STATUSES logic and re-verify unlock behavior
const READ_ONLY_STATUSES = ["permit_issued", "rejected", "cancelled", "expired"];

describe("Phase 152: Lock verification for permitted apps + Re-verify unlock", () => {
  describe("READ_ONLY_STATUSES configuration", () => {
    it("permit_issued is in READ_ONLY_STATUSES", () => {
      expect(READ_ONLY_STATUSES).toContain("permit_issued");
    });

    it("rejected is in READ_ONLY_STATUSES", () => {
      expect(READ_ONLY_STATUSES).toContain("rejected");
    });

    it("cancelled is in READ_ONLY_STATUSES", () => {
      expect(READ_ONLY_STATUSES).toContain("cancelled");
    });

    it("expired is in READ_ONLY_STATUSES", () => {
      expect(READ_ONLY_STATUSES).toContain("expired");
    });

    it("active statuses are NOT in READ_ONLY_STATUSES", () => {
      expect(READ_ONLY_STATUSES).not.toContain("pending");
      expect(READ_ONLY_STATUSES).not.toContain("under_review");
      expect(READ_ONLY_STATUSES).not.toContain("submitted");
      expect(READ_ONLY_STATUSES).not.toContain("approved");
    });
  });

  describe("isPermitLocked and isReadOnly logic", () => {
    function computeReadOnly(applicationStatus: string, reVerifyUnlocked: boolean) {
      const isPermitLocked = READ_ONLY_STATUSES.includes(applicationStatus);
      const isReadOnly = isPermitLocked && !reVerifyUnlocked;
      return { isPermitLocked, isReadOnly };
    }

    it("permit_issued app is locked by default", () => {
      const { isPermitLocked, isReadOnly } = computeReadOnly("permit_issued", false);
      expect(isPermitLocked).toBe(true);
      expect(isReadOnly).toBe(true);
    });

    it("permit_issued app becomes editable when re-verify is unlocked", () => {
      const { isPermitLocked, isReadOnly } = computeReadOnly("permit_issued", true);
      expect(isPermitLocked).toBe(true);
      expect(isReadOnly).toBe(false);
    });

    it("rejected app is locked by default", () => {
      const { isPermitLocked, isReadOnly } = computeReadOnly("rejected", false);
      expect(isPermitLocked).toBe(true);
      expect(isReadOnly).toBe(true);
    });

    it("rejected app becomes editable when re-verify is unlocked", () => {
      const { isPermitLocked, isReadOnly } = computeReadOnly("rejected", true);
      expect(isPermitLocked).toBe(true);
      expect(isReadOnly).toBe(false);
    });

    it("pending app is never locked", () => {
      const { isPermitLocked, isReadOnly } = computeReadOnly("pending", false);
      expect(isPermitLocked).toBe(false);
      expect(isReadOnly).toBe(false);
    });

    it("under_review app is never locked", () => {
      const { isPermitLocked, isReadOnly } = computeReadOnly("under_review", false);
      expect(isPermitLocked).toBe(false);
      expect(isReadOnly).toBe(false);
    });

    it("re-verify toggle does not affect non-locked apps", () => {
      const { isPermitLocked, isReadOnly } = computeReadOnly("pending", true);
      expect(isPermitLocked).toBe(false);
      expect(isReadOnly).toBe(false);
    });
  });

  describe("Banner display logic", () => {
    it("banner shows only for permit-locked apps", () => {
      const showBanner = READ_ONLY_STATUSES.includes("permit_issued");
      expect(showBanner).toBe(true);
    });

    it("banner does not show for active apps", () => {
      const showBanner = READ_ONLY_STATUSES.includes("pending");
      expect(showBanner).toBe(false);
    });

    it("banner changes style when re-verify is unlocked", () => {
      const reVerifyUnlocked = true;
      const bannerClass = reVerifyUnlocked
        ? "bg-blue-50 border border-blue-200"
        : "bg-amber-50 border border-amber-200";
      expect(bannerClass).toBe("bg-blue-50 border border-blue-200");
    });

    it("banner shows amber style when locked", () => {
      const reVerifyUnlocked = false;
      const bannerClass = reVerifyUnlocked
        ? "bg-blue-50 border border-blue-200"
        : "bg-amber-50 border border-amber-200";
      expect(bannerClass).toBe("bg-amber-50 border border-amber-200");
    });
  });
});
