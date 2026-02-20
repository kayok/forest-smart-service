import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";

// ─── Phase 158: Layout restructure tests ───

describe("Phase 158: Layout restructure - legal checks separated, doc manager at bottom", () => {

  // ─── ApplicationDetail Layout Order ───
  describe("ApplicationDetail layout order", () => {
    const appDetailPath = path.join(__dirname, "../client/src/pages/ApplicationDetail.tsx");
    const content = fs.readFileSync(appDetailPath, "utf-8");

    it("should import AreaLegalChecklist component", () => {
      expect(content).toContain("import { AreaLegalChecklist }");
    });

    it("should import Scale icon for legal checks section", () => {
      expect(content).toContain("Scale");
    });

    it("should have AreaLegalChecklist after Location Info and before Document Verification", () => {
      // Use JSX component references which are unique in the render section
      const locationInfoIdx = content.indexOf('<MapPin className="h-4 w-4');
      const areaLegalIdx = content.indexOf('<AreaLegalChecklist');
      const docVerificationIdx = content.indexOf('<VerificationChecklist');
      
      expect(locationInfoIdx).toBeGreaterThan(-1);
      expect(areaLegalIdx).toBeGreaterThan(-1);
      expect(docVerificationIdx).toBeGreaterThan(-1);
      expect(areaLegalIdx).toBeGreaterThan(locationInfoIdx);
      expect(docVerificationIdx).toBeGreaterThan(areaLegalIdx);
    });

    it("should have Document Manager after Document Verification Checklist (at bottom)", () => {
      const docVerificationIdx = content.indexOf("รายการตรวจสอบเอกสาร");
      const docManagerIdx = content.indexOf("จัดการเอกสาร (อัปโหลด/ลบ)");
      
      expect(docVerificationIdx).toBeGreaterThan(-1);
      expect(docManagerIdx).toBeGreaterThan(-1);
      expect(docManagerIdx).toBeGreaterThan(docVerificationIdx);
    });

    it("should pass excludeCategories=[legal_checks, qualification_check] to VerificationChecklist", () => {
      expect(content).toContain('excludeCategories={["legal_checks", "qualification_check"]}');
    });

    it("should have correct layout order: Applicant → Qualification → Location → Legal → DocVerification → DocManager", () => {
      // Use JSX component tags which are unique in the render section
      const qualificationIdx = content.indexOf('<QualificationChecklist');
      const locationIdx = content.indexOf('<MapPin className="h-4 w-4');
      const legalIdx = content.indexOf('<AreaLegalChecklist');
      const docVerifyIdx = content.indexOf('<VerificationChecklist');
      const docManagerIdx = content.lastIndexOf('<DocumentManager');

      expect(qualificationIdx).toBeGreaterThan(-1);
      expect(locationIdx).toBeGreaterThan(qualificationIdx);
      expect(legalIdx).toBeGreaterThan(locationIdx);
      expect(docVerifyIdx).toBeGreaterThan(legalIdx);
      expect(docManagerIdx).toBeGreaterThan(docVerifyIdx);
    });
  });

  // ─── VerificationChecklist excludeCategories support ───
  describe("VerificationChecklist excludeCategories prop", () => {
    const checklistPath = path.join(__dirname, "../client/src/components/VerificationChecklist.tsx");
    const content = fs.readFileSync(checklistPath, "utf-8");

    it("should have excludeCategories in VerificationChecklistProps", () => {
      expect(content).toContain("excludeCategories?: string[]");
    });

    it("should destructure excludeCategories in component function", () => {
      expect(content).toContain("excludeCategories,");
    });

    it("should filter out excluded categories in groupedItems", () => {
      expect(content).toContain("excludeCategories?.includes(item.category)");
    });

    it("should include excludeCategories in useMemo dependency array", () => {
      expect(content).toContain("checklistItems, excludeCategories");
    });
  });

  // ─── AreaLegalChecklist component ───
  describe("AreaLegalChecklist component", () => {
    const areaLegalPath = path.join(__dirname, "../client/src/components/AreaLegalChecklist.tsx");
    const content = fs.readFileSync(areaLegalPath, "utf-8");

    it("should define service-type-specific legal check items (more than 4 unique items)", () => {
      const matches = content.match(/key: "/g);
      // Now has 12+ unique legal check items across all service types
      expect(matches!.length).toBeGreaterThan(4);
    });

    it("should include no_overlap check item", () => {
      expect(content).toContain('key: "no_overlap"');
    });

    it("should include no_dispute check item", () => {
      expect(content).toContain('key: "no_dispute"');
    });

    it("should include area_verified check item", () => {
      expect(content).toContain('key: "area_verified"');
    });

    it("should include purpose_valid check item", () => {
      expect(content).toContain('key: "purpose_valid"');
    });

    it("should use legal_checks category for all items", () => {
      expect(content).toContain('category: "legal_checks"');
    });

    it("should support re-verify unlock for locked applications", () => {
      expect(content).toContain("reVerifyUnlocked");
      expect(content).toContain("REVERIFY_ROLES");
    });

    it("should have batch verify all functionality", () => {
      expect(content).toContain("showBatchVerifyConfirm");
      expect(content).toContain("batchUpdate");
    });

    it("should include legal references for each item", () => {
      expect(content).toContain("legalRef");
      expect(content).toContain("พ.ร.บ.อุทยานแห่งชาติ");
    });
  });

  // ─── Unresolved Comments Dashboard ───
  describe("UnresolvedComments dashboard", () => {
    const unresolvedPath = path.join(__dirname, "../client/src/pages/UnresolvedComments.tsx");
    const content = fs.readFileSync(unresolvedPath, "utf-8");

    it("should exist as a page component", () => {
      expect(content).toContain("export default function UnresolvedComments");
    });

    it("should use trpc to fetch unresolved comments", () => {
      expect(content).toContain("trpc.unresolvedComments");
    });

    it("should have filter by comment type", () => {
      expect(content).toContain("commentType");
    });

    it("should link to application detail page", () => {
      expect(content).toContain("/officer/applications/");
    });
  });

  // ─── Route and Navigation ───
  describe("Route and navigation registration", () => {
    const appPath = path.join(__dirname, "../client/src/App.tsx");
    const appContent = fs.readFileSync(appPath, "utf-8");

    it("should have UnresolvedComments route in App.tsx", () => {
      expect(appContent).toContain("unresolved-comments");
      expect(appContent).toContain("UnresolvedComments");
    });
  });

  // ─── Backend router ───
  describe("Backend unresolvedComments router", () => {
    const routersPath = path.join(__dirname, "routers.ts");
    const content = fs.readFileSync(routersPath, "utf-8");

    it("should have unresolvedComments router defined", () => {
      expect(content).toContain("unresolvedComments: router(");
    });
  });
});
