import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { join } from "path";

const clientDir = join(__dirname, "..", "client", "src");

function readComponent(relativePath: string): string {
  return readFileSync(join(clientDir, relativePath), "utf-8");
}

describe("Phase 219: Unified Workflow Progress + Verification Gates Redesign", () => {
  describe("WorkflowProgress Component - Flow Diagram", () => {
    const src = readComponent("components/WorkflowProgress.tsx");

    it("exports WorkflowProgress as named export", () => {
      expect(src).toContain("export function WorkflowProgress");
    });

    it("exports SERVICE_WORKFLOW and ALL_STEPS for reuse", () => {
      expect(src).toContain("export { SERVICE_WORKFLOW, ALL_STEPS }");
    });

    it("defines all 13 main workflow steps", () => {
      const steps = [
        "draft", "submitted", "under_review",
        "pending_verification", "pending_inspection",
        "officer_approved", "governor_review", "governor_approved",
        "committee_review", "committee_approved",
        "payment_pending", "payment_completed", "permit_issued",
      ];
      for (const step of steps) {
        expect(src).toContain(`status: "${step}"`);
      }
    });

    it("defines service-specific workflows for all 7 service types", () => {
      const types = [
        "section_4_1_bangkok", "section_4_1_regional", "section_13_1",
        "section_16", "section_17", "section_18", "section_20",
      ];
      for (const t of types) {
        expect(src).toContain(t);
      }
    });
  });

  describe("Collapsible Steps", () => {
    const src = readComponent("components/WorkflowProgress.tsx");

    it("uses Collapsible component from shadcn/ui", () => {
      expect(src).toContain('from "@/components/ui/collapsible"');
    });

    it("imports Collapsible, CollapsibleTrigger, CollapsibleContent", () => {
      expect(src).toContain("Collapsible");
      expect(src).toContain("CollapsibleTrigger");
      expect(src).toContain("CollapsibleContent");
    });

    it("tracks expanded state with expandedNodes Set", () => {
      expect(src).toContain("expandedNodes");
      expect(src).toContain("toggleNode");
    });

    it("shows ChevronDown/ChevronUp icons for expand/collapse", () => {
      expect(src).toContain("ChevronDown");
      expect(src).toContain("ChevronUp");
    });
  });

  describe("Hop-Out / Pending States for External Dependencies", () => {
    const src = readComponent("components/WorkflowProgress.tsx");

    it("defines hop-out types for external verification", () => {
      expect(src).toContain("external_verification");
    });

    it("defines hop-out type for field inspection", () => {
      expect(src).toContain("field_inspection");
    });

    it("defines hop-out type for governor approval", () => {
      expect(src).toContain("governor_approval");
    });

    it("defines hop-out type for committee approval", () => {
      expect(src).toContain("committee_approval");
    });

    it("shows pending/waiting badge for hop-out steps", () => {
      expect(src).toContain("รอหน่วยงานภายนอก");
      expect(src).toContain("Waiting External");
    });

    it("renders ArrowRightLeft icon for hop-out indicators", () => {
      expect(src).toContain("ArrowRightLeft");
    });

    it("renders Pause icon for pending state", () => {
      expect(src).toContain("Pause");
    });
  });

  describe("External Agency Integration", () => {
    const src = readComponent("components/WorkflowProgress.tsx");

    it("defines agency info for ThaID", () => {
      expect(src).toContain("ThaID ยืนยันตัวตน");
    });

    it("defines agency info for DBD (กรมพัฒนาธุรกิจการค้า)", () => {
      expect(src).toContain("กรมพัฒนาธุรกิจการค้า");
    });

    it("defines agency info for Court (ศาลยุติธรรม)", () => {
      expect(src).toContain("ศาลยุติธรรม");
    });

    it("defines agency info for LED (กรมบังคับคดี)", () => {
      expect(src).toContain("กรมบังคับคดี");
    });

    it("has Run All button for checking all agencies at once", () => {
      expect(src).toContain("ตรวจทั้งหมด");
      expect(src).toContain("Check All");
    });

    it("has individual agency check button", () => {
      expect(src).toContain("handleRunSingle");
    });
  });

  describe("Gate Status Display", () => {
    const src = readComponent("components/WorkflowProgress.tsx");

    it("shows gate statuses: pending, in_progress, passed, failed, waived", () => {
      expect(src).toContain('pending:');
      expect(src).toContain('in_progress:');
      expect(src).toContain('passed:');
      expect(src).toContain('failed:');
      expect(src).toContain('waived:');
    });

    it("has waive gate functionality for admins", () => {
      expect(src).toContain("waiveDialog");
      expect(src).toContain("waiveMut");
      expect(src).toContain("ยกเว้น");
    });

    it("shows blockers warning when gates are not passed", () => {
      expect(src).toContain("ไม่สามารถอนุมัติคำขอได้");
      expect(src).toContain("Cannot approve application");
    });
  });

  describe("SLA Integration", () => {
    const src = readComponent("components/WorkflowProgress.tsx");

    it("includes OverallSlaSummary component", () => {
      expect(src).toContain("OverallSlaSummary");
    });

    it("includes SlaStepBadge for per-step SLA tracking", () => {
      expect(src).toContain("SlaStepBadge");
    });

    it("shows SLA progress bar", () => {
      expect(src).toContain("bg-green-500");
      expect(src).toContain("bg-amber-500");
      expect(src).toContain("bg-red-500");
    });
  });

  describe("Revision/Send-back Flow", () => {
    const src = readComponent("components/WorkflowProgress.tsx");

    it("handles additional_docs_required status", () => {
      expect(src).toContain("additional_docs_required");
      expect(src).toContain("ขอเอกสารเพิ่มเติม");
    });

    it("handles revision_required status", () => {
      expect(src).toContain("revision_required");
      expect(src).toContain("ส่งกลับแก้ไข");
    });

    it("handles resubmitted status", () => {
      expect(src).toContain("resubmitted");
      expect(src).toContain("ส่งเอกสารเพิ่ม/แก้ไขแล้ว");
    });

    it("shows revision nodes with arrow indicator", () => {
      expect(src).toContain("↳");
    });
  });

  describe("Terminal States", () => {
    const src = readComponent("components/WorkflowProgress.tsx");

    it("handles rejected status with banner", () => {
      expect(src).toContain("คำขอถูกปฏิเสธ");
      expect(src).toContain("Application Rejected");
    });

    it("handles cancelled status with banner", () => {
      expect(src).toContain("คำขอถูกยกเลิก");
      expect(src).toContain("Application Cancelled");
    });
  });

  describe("ApplicationDetail Integration", () => {
    const appDetail = readComponent("pages/ApplicationDetail.tsx");

    it("passes verification props to WorkflowProgress", () => {
      expect(appDetail).toContain("applicantType=");
      expect(appDetail).toContain("citizenId=");
      expect(appDetail).toContain("fullName=");
      expect(appDetail).toContain("isOfficer=");
      expect(appDetail).toContain("isAdmin=");
    });

    it("has comment about VerificationGatesPanel being integrated", () => {
      expect(appDetail).toContain("VerificationGatesPanel is now integrated into WorkflowProgress");
    });
  });

  describe("Bilingual Support", () => {
    const src = readComponent("components/WorkflowProgress.tsx");

    it("uses useI18n hook for language detection", () => {
      expect(src).toContain("useI18n");
      expect(src).toContain('language === "th"');
    });

    it("provides Thai labels for all main steps", () => {
      expect(src).toContain("ร่างคำขอ");
      expect(src).toContain("ยื่นคำขอ");
      expect(src).toContain("ตรวจสอบเอกสาร");
      expect(src).toContain("ออกใบอนุญาต");
    });

    it("provides English labels for all main steps", () => {
      expect(src).toContain("Draft");
      expect(src).toContain("Submitted");
      expect(src).toContain("Document Review");
      expect(src).toContain("Permit Issued");
    });
  });

  describe("Progress Tracking", () => {
    const src = readComponent("components/WorkflowProgress.tsx");

    it("shows completed/total step counter badge", () => {
      expect(src).toContain("completedMainSteps");
      expect(src).toContain("totalMainSteps");
    });

    it("shows progress bar with gradient", () => {
      expect(src).toContain("bg-gradient-to-r from-green-500 to-emerald-600");
    });

    it("shows current step badge", () => {
      expect(src).toContain("ขั้นตอนปัจจุบัน");
      expect(src).toContain("Current");
    });

    it("animates current step circle", () => {
      expect(src).toContain("animate-step-pulse");
    });
  });
});
