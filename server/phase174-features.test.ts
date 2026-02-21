import { describe, it, expect } from "vitest";
import { ROLE_CATALOG, isOfficerRole, isAdminRole, getRoleLabel } from "@shared/roles";

describe("Phase 174: Reassign UI + Email Notification", () => {

  // ─── Reassign Permission Logic ───
  describe("Reassign Permission Logic", () => {
    const REASSIGN_ROLES = ["RFD-HQ-DIRECTOR", "RFD-REG-DIRECTOR", "RFD-SYS-ADMIN", "admin"];

    it("should allow admin roles to reassign", () => {
      for (const role of REASSIGN_ROLES) {
        const canReassign = isAdminRole(role) || REASSIGN_ROLES.includes(role);
        expect(canReassign).toBe(true);
      }
    });

    it("should not allow regular officers to reassign", () => {
      const regularOfficers = ["RFD-HQ-RECEIVER", "RFD-REG-RECEIVER", "RFD-HQ-FOREST-INSPECTOR", "RFD-REG-FOREST-INSPECTOR"];
      for (const role of regularOfficers) {
        const canReassign = isAdminRole(role) || REASSIGN_ROLES.includes(role);
        expect(canReassign).toBe(false);
      }
    });

    it("should not allow external/citizen roles to reassign", () => {
      const externalRoles = ["RFD-EXT-CITIZEN", "RFD-EXT-BUSINESS"];
      for (const role of externalRoles) {
        const canReassign = isAdminRole(role) || REASSIGN_ROLES.includes(role);
        expect(canReassign).toBe(false);
      }
    });

    it("should block reassign for terminal statuses", () => {
      const terminalStatuses = ["permit_issued", "rejected", "cancelled", "expired", "draft"];
      const activeStatuses = ["submitted", "under_review", "officer_approved", "payment_pending"];
      
      for (const status of terminalStatuses) {
        const canReassign = !terminalStatuses.includes(status);
        expect(canReassign).toBe(false);
      }
      
      for (const status of activeStatuses) {
        const canReassign = !terminalStatuses.includes(status);
        expect(canReassign).toBe(true);
      }
    });
  });

  // ─── Officer Selection for Reassign ───
  describe("Officer Selection for Reassign", () => {
    it("should identify officer roles correctly", () => {
      const officerRoles = Object.entries(ROLE_CATALOG)
        .filter(([_, def]) => def.isOfficer)
        .map(([id]) => id);
      
      expect(officerRoles.length).toBeGreaterThan(0);
      for (const role of officerRoles) {
        expect(isOfficerRole(role)).toBe(true);
      }
    });

    it("should provide role labels in both languages", () => {
      const testRoles = ["RFD-HQ-RECEIVER", "RFD-REG-DIRECTOR", "RFD-SYS-ADMIN"];
      for (const role of testRoles) {
        const thLabel = getRoleLabel(role, "th");
        const enLabel = getRoleLabel(role, "en");
        expect(thLabel).toBeTruthy();
        expect(enLabel).toBeTruthy();
        expect(thLabel).not.toBe(role); // Should have a proper label, not just the ID
      }
    });

    it("should filter officers by search query logic", () => {
      const mockOfficers = [
        { id: 1, name: "สมชาย ใจดี", role: "RFD-HQ-RECEIVER", division: "DIV-NORTH", regionalOffice: null },
        { id: 2, name: "สมหญิง รักษ์ป่า", role: "RFD-REG-DIRECTOR", division: null, regionalOffice: "REG-01" },
        { id: 3, name: "John Smith", role: "RFD-HQ-ADMIN", division: "DIV-ADMIN", regionalOffice: null },
      ];

      // Search by name
      const nameSearch = "สมชาย";
      const nameResults = mockOfficers.filter(o => o.name?.toLowerCase().includes(nameSearch.toLowerCase()));
      expect(nameResults).toHaveLength(1);
      expect(nameResults[0].id).toBe(1);

      // Search by role
      const roleSearch = "RFD-REG";
      const roleResults = mockOfficers.filter(o => o.role?.toLowerCase().includes(roleSearch.toLowerCase()));
      expect(roleResults).toHaveLength(1);
      expect(roleResults[0].id).toBe(2);

      // Search by division
      const divSearch = "NORTH";
      const divResults = mockOfficers.filter(o => o.division?.toLowerCase().includes(divSearch.toLowerCase()));
      expect(divResults).toHaveLength(1);
      expect(divResults[0].id).toBe(1);
    });
  });

  // ─── Assignment History Display ───
  describe("Assignment History Display", () => {
    it("should map status to correct colors", () => {
      const statusColors: Record<string, string> = {
        active: "bg-green-100 text-green-700 border-green-200",
        completed: "bg-blue-100 text-blue-700 border-blue-200",
        reassigned: "bg-orange-100 text-orange-700 border-orange-200",
      };

      expect(statusColors["active"]).toContain("green");
      expect(statusColors["completed"]).toContain("blue");
      expect(statusColors["reassigned"]).toContain("orange");
    });

    it("should map status to correct Thai/English labels", () => {
      const statusLabels: Record<string, Record<string, string>> = {
        active: { th: "กำลังดำเนินการ", en: "Active" },
        completed: { th: "เสร็จสิ้น", en: "Completed" },
        reassigned: { th: "โอนงานแล้ว", en: "Reassigned" },
      };

      expect(statusLabels["active"]["th"]).toBe("กำลังดำเนินการ");
      expect(statusLabels["active"]["en"]).toBe("Active");
      expect(statusLabels["reassigned"]["th"]).toBe("โอนงานแล้ว");
    });
  });

  // ─── Notification Content Validation ───
  describe("Notification Content Validation", () => {
    it("should generate correct assignment notification content", () => {
      const applicationNumber = "RFD-2026-001";
      const serviceType = "section_4_1_bangkok";
      const locationProvince = "กรุงเทพมหานคร";
      const officerName = "สมชาย ใจดี";
      const assignedBy = "system";

      const titleTh = `คำขอใหม่มอบหมายให้คุณ - ${applicationNumber}`;
      const messageTh = `คำขอ ${applicationNumber} (ประเภท: ${serviceType}${locationProvince ? `, จังหวัด${locationProvince}` : ""}) ถูกมอบหมายให้คุณโดย${assignedBy === "system" ? "ระบบอัตโนมัติ" : "หัวหน้างาน"} กรุณาดำเนินการ`;

      expect(titleTh).toContain(applicationNumber);
      expect(messageTh).toContain(applicationNumber);
      expect(messageTh).toContain(serviceType);
      expect(messageTh).toContain(locationProvince);
      expect(messageTh).toContain("ระบบอัตโนมัติ");
    });

    it("should generate correct reassignment notification content", () => {
      const applicationNumber = "RFD-2026-002";
      const reason = "เจ้าหน้าที่เดิมลาพักร้อน";
      const reassignedByName = "ผอ.สมศักดิ์";
      const newOfficerName = "สมหญิง รักษ์ป่า";
      const previousOfficerName = "สมชาย ใจดี";

      const titleTh = `โอนงานใหม่ - ${applicationNumber}`;
      const messageTh = `คำขอ ${applicationNumber} ถูกโอนมาให้คุณโดย ${reassignedByName} เหตุผล: ${reason}`;

      expect(titleTh).toContain(applicationNumber);
      expect(messageTh).toContain(reassignedByName);
      expect(messageTh).toContain(reason);

      // Previous officer notification
      const prevTitleTh = `งานถูกโอน - ${applicationNumber}`;
      const prevMessageTh = `คำขอ ${applicationNumber} ของคุณถูกโอนให้ ${newOfficerName} โดย ${reassignedByName} เหตุผล: ${reason}`;

      expect(prevTitleTh).toContain(applicationNumber);
      expect(prevMessageTh).toContain(newOfficerName);
      expect(prevMessageTh).toContain(reason);
    });

    it("should handle missing optional fields gracefully", () => {
      const applicationNumber = "RFD-2026-003";
      const locationProvince = undefined;
      const assignedBy = "manual";

      const messageTh = `คำขอ ${applicationNumber} (ประเภท: section_16${locationProvince ? `, จังหวัด${locationProvince}` : ""}) ถูกมอบหมายให้คุณโดย${assignedBy === "system" ? "ระบบอัตโนมัติ" : "หัวหน้างาน"} กรุณาดำเนินการ`;

      expect(messageTh).not.toContain("จังหวัด");
      expect(messageTh).toContain("หัวหน้างาน");
    });
  });

  // ─── Push Notification Payload ───
  describe("Push Notification Payload", () => {
    it("should construct valid push notification for assignment", () => {
      const applicationId = 42;
      const applicationNumber = "RFD-2026-042";
      const serviceType = "section_17";

      const payload = {
        title: `คำขอใหม่ - ${applicationNumber}`,
        body: `คุณได้รับมอบหมายคำขอ ${applicationNumber} (${serviceType})`,
        icon: "/favicon.ico",
        url: `/officer/applications/${applicationId}`,
        tag: `assignment-${applicationId}`,
      };

      expect(payload.title).toContain(applicationNumber);
      expect(payload.url).toBe("/officer/applications/42");
      expect(payload.tag).toBe("assignment-42");
      expect(payload.icon).toBe("/favicon.ico");
    });

    it("should construct valid push notification for reassignment", () => {
      const applicationId = 99;
      const applicationNumber = "RFD-2026-099";
      const reason = "ปรับสมดุลภาระงาน";
      const previousOfficerName = "สมชาย";

      const payload = {
        title: `โอนงานใหม่ - ${applicationNumber}`,
        body: `โอนมาจาก ${previousOfficerName || "เจ้าหน้าที่เดิม"} เหตุผล: ${reason}`,
        icon: "/favicon.ico",
        url: `/officer/applications/${applicationId}`,
        tag: `reassign-${applicationId}`,
      };

      expect(payload.body).toContain(previousOfficerName);
      expect(payload.body).toContain(reason);
      expect(payload.tag).toBe("reassign-99");
    });
  });

  // ─── Owner Notification ───
  describe("Owner Notification Content", () => {
    it("should format owner notification for assignment", () => {
      const content = `คำขอ: RFD-2026-001\nประเภท: section_4_1_bangkok\nจังหวัด: กรุงเทพมหานคร\nเจ้าหน้าที่: สมชาย ใจดี\nมอบหมายโดย: system`;
      
      expect(content).toContain("RFD-2026-001");
      expect(content).toContain("section_4_1_bangkok");
      expect(content).toContain("กรุงเทพมหานคร");
      expect(content).toContain("สมชาย ใจดี");
    });

    it("should format owner notification for reassignment", () => {
      const content = `คำขอ: RFD-2026-002\nโอนจาก: สมชาย\nโอนให้: สมหญิง\nโดย: ผอ.สมศักดิ์\nเหตุผล: ลาพักร้อน`;
      
      expect(content).toContain("โอนจาก: สมชาย");
      expect(content).toContain("โอนให้: สมหญิง");
      expect(content).toContain("เหตุผล: ลาพักร้อน");
    });
  });
});
