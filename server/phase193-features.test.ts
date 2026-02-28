import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

// ─── Phase 193-194: Verification Gates, Field Inspection, Encryption, Flow Blocking ───

describe("Phase 193-194: Verification Gates & Flow Blocking", () => {

  // ─── Database Schema ───
  describe("Database Schema", () => {
    const schemaPath = path.join(__dirname, "../drizzle/schema.ts");
    const schema = fs.readFileSync(schemaPath, "utf-8");

    it("should have external_verifications table", () => {
      expect(schema).toContain("externalVerifications");
      expect(schema).toContain("agencyName");
      expect(schema).toContain("agencyCode");
    });

    it("should have verification_gates table", () => {
      expect(schema).toContain("verificationGates");
      expect(schema).toContain("gateType");
    });

    it("should have pending_verification and pending_inspection in application status enum", () => {
      expect(schema).toContain("pending_verification");
      expect(schema).toContain("pending_inspection");
    });

    it("should have api_integrations table with encrypted fields", () => {
      expect(schema).toContain("apiIntegrations");
      expect(schema).toContain("apiKey");
      expect(schema).toContain("apiSecret");
    });

    it("should have thaid_verifications table", () => {
      expect(schema).toContain("thaidVerifications");
      expect(schema).toContain("citizenId");
      expect(schema).toContain("verificationMethod");
    });
  });

  // ─── Encryption Module ───
  describe("Encryption Module", () => {
    const encryptionPath = path.join(__dirname, "encryption.ts");
    const encryption = fs.readFileSync(encryptionPath, "utf-8");

    it("should export encrypt and decrypt functions", () => {
      expect(encryption).toContain("export function encrypt");
      expect(encryption).toContain("export function decrypt");
    });

    it("should export maskSecret function", () => {
      expect(encryption).toContain("export function maskSecret");
    });

    it("should use AES-256-GCM encryption", () => {
      expect(encryption).toContain("aes-256-gcm");
    });

    it("should derive key from JWT_SECRET", () => {
      expect(encryption).toContain("JWT_SECRET");
      expect(encryption).toContain("pbkdf2Sync");
    });

    it("should use random IV for each encryption", () => {
      expect(encryption).toContain("randomBytes");
    });
  });

  // ─── Backend Procedures ───
  describe("Backend Procedures", () => {
    const routersPath = path.join(__dirname, "routers.ts");
    const routers = fs.readFileSync(routersPath, "utf-8");

    it("should have externalVerification router", () => {
      expect(routers).toContain("externalVerification:");
    });

    it("should have verificationGate router", () => {
      expect(routers).toContain("verificationGate:");
    });

    it("should have apiIntegrations router with encryption", () => {
      expect(routers).toContain("apiIntegrations:");
      expect(routers).toContain("encrypt");
      expect(routers).toContain("maskSecret");
    });

    it("should have gate blocking logic in updateStatus", () => {
      expect(routers).toContain("canProgressToOfficerApproved");
      expect(routers).toContain("PRECONDITION_FAILED");
    });

    it("should auto-update verification gates on status change", () => {
      expect(routers).toContain("getVerificationGate(input.id");
      expect(routers).toContain("updateVerificationGate(gate.id");
    });

    it("should have pending_verification and pending_inspection in STATUS_TH", () => {
      expect(routers).toContain('pending_verification: "รอตรวจสอบหน่วยงานภายนอก"');
      expect(routers).toContain('pending_inspection: "รอตรวจสอบพื้นที่"');
    });
  });

  // ─── Database Helpers ───
  describe("Database Helpers", () => {
    const dbPath = path.join(__dirname, "db.ts");
    const db = fs.readFileSync(dbPath, "utf-8");

    it("should have external verification CRUD helpers", () => {
      expect(db).toContain("createExternalVerification");
      expect(db).toContain("getExternalVerifications");
      expect(db).toContain("updateExternalVerification");
    });

    it("should have verification gate helpers", () => {
      expect(db).toContain("createVerificationGate");
      expect(db).toContain("getVerificationGates");
      expect(db).toContain("updateVerificationGate");
      expect(db).toContain("getVerificationGate");
    });

    it("should have canProgressToOfficerApproved helper", () => {
      expect(db).toContain("canProgressToOfficerApproved");
    });

    it("should have API integration helpers", () => {
      expect(db).toContain("getApiIntegration");
      expect(db).toContain("updateApiIntegration");
    });

    it("should have ThaID verification helpers", () => {
      expect(db).toContain("createThaIDVerification");
      expect(db).toContain("getThaIDVerificationByApplication");
    });
  });

  // ─── Frontend Components ───
  describe("Frontend Components", () => {
    it("should have VerificationGatesPanel component", () => {
      const filePath = path.join(__dirname, "../client/src/components/VerificationGatesPanel.tsx");
      const content = fs.readFileSync(filePath, "utf-8");
      expect(content).toContain("VerificationGatesPanel");
      expect(content).toContain("verificationGate");
      expect(content).toContain("externalVerification");
    });

    it("should have FieldInspectionPanel component", () => {
      const filePath = path.join(__dirname, "../client/src/components/FieldInspectionPanel.tsx");
      const content = fs.readFileSync(filePath, "utf-8");
      expect(content).toContain("FieldInspectionPanel");
      expect(content).toContain("inspection");
    });

    it("should have ApiIntegrations page with masked secrets", () => {
      const filePath = path.join(__dirname, "../client/src/pages/ApiIntegrations.tsx");
      const content = fs.readFileSync(filePath, "utf-8");
      expect(content).toContain("ApiIntegrations");
      expect(content).toContain("apiIntegrations");
    });
  });

  // ─── WorkflowProgress ───
  describe("WorkflowProgress", () => {
    const filePath = path.join(__dirname, "../client/src/components/WorkflowProgress.tsx");
    const content = fs.readFileSync(filePath, "utf-8");

    it("should include pending_verification step", () => {
      expect(content).toContain("pending_verification");
      expect(content).toContain("รอตรวจสอบหน่วยงานภายนอก");
      expect(content).toContain("External Verification");
    });

    it("should include pending_inspection step", () => {
      expect(content).toContain("pending_inspection");
      expect(content).toContain("รอตรวจสอบพื้นที่");
      expect(content).toContain("Field Inspection");
    });

    it("should include pending steps in all service workflows", () => {
      // All service types should have pending_verification and pending_inspection
      const serviceTypes = [
        "section_4_1_bangkok", "section_4_1_regional", "section_13_1",
        "section_16", "section_17", "section_18", "section_20"
      ];
      for (const st of serviceTypes) {
        // Each service type's workflow array should contain the pending steps
        const regex = new RegExp(`${st}.*?\\[([^\\]]+)\\]`, "s");
        const match = content.match(regex);
        expect(match).toBeTruthy();
        if (match) {
          expect(match[1]).toContain("pending_verification");
          expect(match[1]).toContain("pending_inspection");
        }
      }
    });
  });

  // ─── StatusBadge ───
  describe("StatusBadge", () => {
    const filePath = path.join(__dirname, "../client/src/components/StatusBadge.tsx");
    const content = fs.readFileSync(filePath, "utf-8");

    it("should have pending_verification style", () => {
      expect(content).toContain("pending_verification");
    });

    it("should have pending_inspection style", () => {
      expect(content).toContain("pending_inspection");
    });
  });

  // ─── i18n Translations ───
  describe("i18n Translations", () => {
    const filePath = path.join(__dirname, "../client/src/lib/i18n.tsx");
    const content = fs.readFileSync(filePath, "utf-8");

    it("should have pending_verification translations", () => {
      expect(content).toContain("status.pending_verification");
      expect(content).toContain("รอตรวจสอบหน่วยงานภายนอก");
      expect(content).toContain("Pending External Verification");
    });

    it("should have pending_inspection translations", () => {
      expect(content).toContain("status.pending_inspection");
      expect(content).toContain("รอตรวจสอบพื้นที่");
      expect(content).toContain("Pending Field Inspection");
    });
  });

  // ─── OfficerPending UI ───
  describe("OfficerPending UI", () => {
    const filePath = path.join(__dirname, "../client/src/pages/OfficerPending.tsx");
    const content = fs.readFileSync(filePath, "utf-8");

    it("should have pending_verification action button", () => {
      expect(content).toContain('action: "pending_verification"');
    });

    it("should have pending_inspection action button", () => {
      expect(content).toContain('action: "pending_inspection"');
    });

    it("should have gate blocking warning for officer_approved action", () => {
      expect(content).toContain("Verification Gates");
      expect(content).toContain("การตรวจสอบก่อนอนุมัติ");
    });

    it("should have back to review action for pending statuses", () => {
      expect(content).toContain("กลับสู่พิจารณา");
      expect(content).toContain("Back to Review");
    });

    it("should have pending status filter options", () => {
      expect(content).toContain('value="pending_verification"');
      expect(content).toContain('value="pending_inspection"');
    });

    it("should have action labels for new statuses", () => {
      expect(content).toContain("ส่งตรวจสอบหน่วยงานภายนอก");
      expect(content).toContain("ส่งตรวจสอบพื้นที่");
    });
  });

  // ─── ApplicationDetail Integration ───
  describe("ApplicationDetail Integration", () => {
    const filePath = path.join(__dirname, "../client/src/pages/ApplicationDetail.tsx");
    const content = fs.readFileSync(filePath, "utf-8");

    it("should import VerificationGatesPanel", () => {
      expect(content).toContain("VerificationGatesPanel");
    });

    it("should import FieldInspectionPanel", () => {
      expect(content).toContain("FieldInspectionPanel");
    });
  });

  // ─── ThaID Module ───
  describe("ThaID Module", () => {
    const filePath = path.join(__dirname, "thaid.ts");
    const content = fs.readFileSync(filePath, "utf-8");

    it("should read credentials from database when env vars are not set", () => {
      expect(content).toContain("getApiIntegrationByCode");
    });

    it("should export getIntegrationStatus", () => {
      expect(content).toContain("getIntegrationStatus");
    });

    it("should support both env and database credential sources", () => {
      expect(content).toContain("env");
      expect(content).toContain("database");
    });
  });

  // ─── Workflow Design Document ───
  describe("Workflow Design Document", () => {
    const filePath = path.join(__dirname, "../docs/workflow-design.md");
    const content = fs.readFileSync(filePath, "utf-8");

    it("should document the verification gate workflow", () => {
      expect(content).toContain("Verification Gate");
    });

    it("should document external agency verification requirements", () => {
      expect(content).toContain("ThaID");
      expect(content).toContain("DBD");
    });

    it("should document field inspection workflow", () => {
      expect(content).toContain("Field Inspection");
    });
  });
});
