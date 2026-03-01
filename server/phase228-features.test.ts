import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";

const ROOT = path.resolve(__dirname, "..");

function readFile(rel: string) {
  return fs.readFileSync(path.join(ROOT, rel), "utf-8");
}

describe("Phase 228 – Fix Verify All Button Count", () => {
  const verChecklist = readFile("client/src/components/VerificationChecklist.tsx");

  describe("hasUploadedDoc should NOT auto-pass legal_checks", () => {
    it("should NOT contain 'if (category === \"legal_checks\") return true' in hasUploadedDoc", () => {
      // Extract the hasUploadedDoc function body
      const fnStart = verChecklist.indexOf("const hasUploadedDoc = useCallback");
      const fnEnd = verChecklist.indexOf("}, [uploadedDocTypes]);", fnStart);
      const fnBody = verChecklist.substring(fnStart, fnEnd);
      // Should NOT auto-return true for legal_checks
      expect(fnBody).not.toContain('if (category === "legal_checks") return true');
    });

    it("hasUploadedDoc should check uploadedDocTypes directly", () => {
      const fnStart = verChecklist.indexOf("const hasUploadedDoc = useCallback");
      const fnEnd = verChecklist.indexOf("}, [uploadedDocTypes]);", fnStart);
      const fnBody = verChecklist.substring(fnStart, fnEnd);
      expect(fnBody).toContain("uploadedDocTypes.has(checkItemKey)");
    });

    it("hasUploadedDoc should check CHECKLIST_TO_DOC_TYPE_MAP", () => {
      const fnStart = verChecklist.indexOf("const hasUploadedDoc = useCallback");
      const fnEnd = verChecklist.indexOf("}, [uploadedDocTypes]);", fnStart);
      const fnBody = verChecklist.substring(fnStart, fnEnd);
      expect(fnBody).toContain("CHECKLIST_TO_DOC_TYPE_MAP");
    });
  });

  describe("canVerifyItem should allow legal_checks individually", () => {
    it("should have a separate canVerifyItem function", () => {
      expect(verChecklist).toContain("const canVerifyItem = useCallback");
    });

    it("canVerifyItem should allow legal_checks category", () => {
      const fnStart = verChecklist.indexOf("const canVerifyItem = useCallback");
      const fnEnd = verChecklist.indexOf("}, [hasUploadedDoc]);", fnStart);
      const fnBody = verChecklist.substring(fnStart, fnEnd);
      expect(fnBody).toContain('"legal_checks"');
      expect(fnBody).toContain("return true");
    });

    it("canVerifyItem should delegate to hasUploadedDoc for non-legal_checks", () => {
      const fnStart = verChecklist.indexOf("const canVerifyItem = useCallback");
      const fnEnd = verChecklist.indexOf("}, [hasUploadedDoc]);", fnStart);
      const fnBody = verChecklist.substring(fnStart, fnEnd);
      expect(fnBody).toContain("hasUploadedDoc(checkItemKey, category)");
    });
  });

  describe("batchVerifiableItems should only include items with uploaded docs", () => {
    it("batchVerifiableItems should use hasUploadedDoc (strict, no legal_checks auto-pass)", () => {
      const fnStart = verChecklist.indexOf("const batchVerifiableItems = useMemo");
      const fnEnd = verChecklist.indexOf("}, [checklistItems, hasUploadedDoc]);", fnStart);
      const fnBody = verChecklist.substring(fnStart, fnEnd);
      // Should use hasUploadedDoc (which no longer auto-passes legal_checks)
      expect(fnBody).toContain("hasUploadedDoc(item.checkItemKey, item.category)");
      // Should filter by pending status
      expect(fnBody).toContain('item.status === "pending"');
    });

    it("batchVerifiableItems should NOT use canVerifyItem (which allows legal_checks)", () => {
      const fnStart = verChecklist.indexOf("const batchVerifiableItems = useMemo");
      const fnEnd = verChecklist.indexOf("}, [checklistItems, hasUploadedDoc]);", fnStart);
      const fnBody = verChecklist.substring(fnStart, fnEnd);
      expect(fnBody).not.toContain("canVerifyItem");
    });
  });

  describe("Individual verify button should use canVerifyItem", () => {
    it("should use canVerifyItem for individual item verify button", () => {
      // The docAvailable check for individual items should use canVerifyItem
      expect(verChecklist).toContain("canVerifyItem(item.checkItemKey, item.category)");
    });
  });

  describe("Button label should show correct count", () => {
    it("button should display batchVerifiableItems.length in label", () => {
      expect(verChecklist).toContain("batchVerifiableItems.length");
    });

    it("button should show count in Thai label", () => {
      expect(verChecklist).toMatch(/ตรวจผ่านทั้งหมด.*batchVerifiableItems\.length/);
    });
  });

  describe("Batch verify confirmation dialog should list only uploaded-doc items", () => {
    it("confirmation dialog should iterate batchVerifiableItems", () => {
      expect(verChecklist).toContain("batchVerifiableItems.map");
    });

    it("confirmation dialog should mention items with uploaded documents", () => {
      expect(verChecklist).toContain("รายการที่มีเอกสารแล้ว");
    });
  });

  describe("QualificationChecklist batch verify is separate (qualification items, not documents)", () => {
    const qualChecklist = readFile("client/src/components/QualificationChecklist.tsx");

    it("QualificationChecklist batchVerifiableItems filters pending qualItems", () => {
      const fnStart = qualChecklist.indexOf("const batchVerifiableItems = useMemo");
      const fnEnd = qualChecklist.indexOf("}, [qualItems]", fnStart);
      const fnBody = qualChecklist.substring(fnStart, fnEnd);
      expect(fnBody).toContain('i.status === "pending"');
    });
  });

  describe("AreaLegalChecklist batch verify is separate (legal check items)", () => {
    const areaChecklist = readFile("client/src/components/AreaLegalChecklist.tsx");

    it("AreaLegalChecklist handleBatchVerify filters pending legalCheckItems", () => {
      const fnStart = areaChecklist.indexOf("const handleBatchVerify");
      const fnEnd = areaChecklist.indexOf("});", fnStart + 100);
      const fnBody = areaChecklist.substring(fnStart, fnEnd);
      expect(fnBody).toContain('i.status === "pending"');
    });
  });
});
