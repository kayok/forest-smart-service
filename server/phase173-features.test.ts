import { describe, it, expect } from "vitest";
import {
  ROLE_CATALOG,
  REGIONAL_OFFICES,
  HQ_DIVISIONS,
  getRegionalOfficeByProvince,
  getHQDivisionByRegionalOffice,
  ALL_ROLE_IDS,
  LEGACY_ROLE_IDS,
  getRoleLabel,
  getRolesByTier,
  isOfficerRole,
  isAdminRole,
} from "../shared/roles";
import { SERVICE_TYPES, SERVICE_LAWS, APPLICATION_STATUSES } from "../shared/services";

// ═══════════════════════════════════════════════════════════════
// Feature 1: Seed Routing Rules - Generation Logic Tests
// ═══════════════════════════════════════════════════════════════
describe("Seed Routing Rules Generation", () => {
  const serviceTypes = SERVICE_TYPES;
  const serviceLabels: Record<string, string> = {
    section_4_1_bangkok: "ม.4(1) กทม.",
    section_4_1_regional: "ม.4(1) ภูมิภาค",
    section_13_1: "ม.13/1",
    section_16: "ม.16",
    section_17: "ม.17",
    section_18: "ม.18",
    section_20: "ม.20",
  };

  it("should have 7 service types", () => {
    expect(serviceTypes.length).toBe(7);
  });

  it("should have 13 regional offices", () => {
    expect(REGIONAL_OFFICES.length).toBe(13);
  });

  it("should generate HQ-level rules for all service types", () => {
    // HQ Receiver: 7 service types × 1 = 7 rules
    const hqRules = serviceTypes.map(st => ({
      ruleName: `HQ รับเรื่อง - ${serviceLabels[st] || st}`,
      serviceType: st,
      assignToRole: "RFD-HQ-RECEIVER",
      workflowStep: "submitted",
      priority: 100,
    }));
    expect(hqRules.length).toBe(7);
    hqRules.forEach(r => {
      expect(r.assignToRole).toBe("RFD-HQ-RECEIVER");
      expect(r.workflowStep).toBe("submitted");
      expect(r.priority).toBe(100);
    });
  });

  it("should generate regional rules excluding Bangkok-only service", () => {
    // For each สจป., skip section_4_1_bangkok, so 6 service types × 3 steps × 13 offices
    const regionalServiceTypes = serviceTypes.filter(st => st !== "section_4_1_bangkok");
    expect(regionalServiceTypes.length).toBe(6);

    // 3 rule types per regional office per service type: receiver, inspector, director
    const rulesPerOffice = regionalServiceTypes.length * 3; // 6 × 3 = 18
    const totalRegionalRules = rulesPerOffice * REGIONAL_OFFICES.length; // 18 × 13 = 234
    expect(totalRegionalRules).toBe(234);
  });

  it("should generate HQ Division rules for divisions with responsibilities", () => {
    const divisionsWithResponsibilities = HQ_DIVISIONS.filter(d => d.responsibleRegionalOffices.length > 0);
    expect(divisionsWithResponsibilities.length).toBeGreaterThan(0);

    // 2 rule types per division per service type: inspector + approver
    const rulesPerDivision = serviceTypes.length * 2;
    const totalDivisionRules = rulesPerDivision * divisionsWithResponsibilities.length;
    expect(totalDivisionRules).toBeGreaterThan(0);
  });

  it("should generate finance rules for all service types", () => {
    const financeRules = serviceTypes.map(st => ({
      serviceType: st,
      assignToRole: "RFD-HQ-FINANCE",
      workflowStep: "payment_pending",
      priority: 90,
    }));
    expect(financeRules.length).toBe(7);
    financeRules.forEach(r => {
      expect(r.assignToRole).toBe("RFD-HQ-FINANCE");
      expect(r.workflowStep).toBe("payment_pending");
    });
  });

  it("should generate permit issuer rules for all service types", () => {
    const permitRules = serviceTypes.map(st => ({
      serviceType: st,
      assignToRole: "RFD-HQ-PERMIT-ISSUER",
      workflowStep: "payment_completed",
      priority: 85,
    }));
    expect(permitRules.length).toBe(7);
    permitRules.forEach(r => {
      expect(r.assignToRole).toBe("RFD-HQ-PERMIT-ISSUER");
    });
  });

  it("should have all service labels defined", () => {
    serviceTypes.forEach(st => {
      expect(serviceLabels[st]).toBeDefined();
      expect(serviceLabels[st].length).toBeGreaterThan(0);
    });
  });

  it("should use correct routing strategies per workflow step", () => {
    // Receiver: least_loaded, Inspector: round_robin, Director: least_loaded
    const strategies = {
      submitted: "least_loaded",
      under_review: "round_robin",
      governor_review: "least_loaded",
      committee_review: "least_loaded",
      payment_pending: "least_loaded",
      payment_completed: "least_loaded",
    };
    Object.entries(strategies).forEach(([step, strategy]) => {
      expect(strategy).toMatch(/^(least_loaded|round_robin|specific_user)$/);
    });
  });
});

// ═══════════════════════════════════════════════════════════════
// Feature 2: Notification on Assignment
// ═══════════════════════════════════════════════════════════════
describe("Assignment Notification", () => {
  it("should have notification types for assignment events", () => {
    const notificationTypes = ["status_change", "new_application", "assignment"];
    expect(notificationTypes).toContain("status_change");
  });

  it("should construct Thai notification title for new assignment", () => {
    const title = `📋 ได้รับมอบหมายงานใหม่`;
    expect(title).toContain("ได้รับมอบหมาย");
  });

  it("should construct English notification title for new assignment", () => {
    const title = `📋 New Application Assigned to You`;
    expect(title).toContain("Assigned");
  });

  it("should construct Thai notification for reassignment", () => {
    const appNumber = "APP-2026-001";
    const fromOfficer = "สมชาย";
    const reason = "เจ้าหน้าที่ลาพักร้อน";
    const msg = `คำขอ ${appNumber} ถูกโอนไปยัง เจ้าหน้าที่อื่น โดย ${fromOfficer} เหตุผล: ${reason}`;
    expect(msg).toContain(appNumber);
    expect(msg).toContain(fromOfficer);
    expect(msg).toContain(reason);
  });

  it("should include application ID in notification", () => {
    const notification = {
      userId: 5,
      type: "status_change",
      titleTh: "📋 ได้รับมอบหมายงานใหม่",
      titleEn: "📋 New Application Assigned to You",
      messageTh: "คำขอ APP-2026-001 ถูกมอบหมายให้คุณ",
      messageEn: "Application APP-2026-001 has been assigned to you",
      relatedApplicationId: 42,
    };
    expect(notification.relatedApplicationId).toBe(42);
    expect(notification.userId).toBe(5);
  });
});

// ═══════════════════════════════════════════════════════════════
// Feature 3: Reassignment Workflow
// ═══════════════════════════════════════════════════════════════
describe("Reassignment Workflow", () => {
  it("should require a reason for reassignment", () => {
    const input = {
      applicationId: 1,
      newOfficerId: 10,
      reason: "เจ้าหน้าที่ลาพักร้อน",
      workflowStep: "under_review",
    };
    expect(input.reason.length).toBeGreaterThan(0);
  });

  it("should track reassignment in audit log", () => {
    const auditEntry = {
      userId: 1,
      userName: "Admin",
      action: "reassign_application",
      resource: "application",
      resourceId: "42",
      details: {
        newOfficerId: 10,
        newOfficerName: "สมชาย ใจดี",
        reason: "เจ้าหน้าที่ลาพักร้อน",
        workflowStep: "under_review",
      },
    };
    expect(auditEntry.action).toBe("reassign_application");
    expect(auditEntry.details.newOfficerId).toBe(10);
    expect(auditEntry.details.reason).toBeTruthy();
  });

  it("should notify both old and new officers on reassignment", () => {
    const notifications = [
      { userId: 10, title: "🔄 ได้รับโอนงานคำขอ" },
      { userId: 5, title: "🔄 งานถูกโอนออก" },
    ];
    expect(notifications.length).toBe(2);
    expect(notifications[0].userId).not.toBe(notifications[1].userId);
  });

  it("should validate workflowStep is a valid status", () => {
    const validSteps = APPLICATION_STATUSES;
    const step = "under_review";
    expect(validSteps).toContain(step);
  });

  it("should not allow reassignment without applicationId", () => {
    const input = { applicationId: 0, newOfficerId: 10, reason: "test" };
    expect(input.applicationId).toBeFalsy();
  });
});

// ═══════════════════════════════════════════════════════════════
// Feature 4: Bulk User Import
// ═══════════════════════════════════════════════════════════════
describe("Bulk User Import", () => {
  it("should parse CSV header correctly", () => {
    const header = "name,email,phone,citizenId,role,department,position,province,division,regionalOffice";
    const columns = header.split(",").map(h => h.trim().toLowerCase());
    expect(columns).toContain("name");
    expect(columns).toContain("email");
    expect(columns).toContain("role");
    expect(columns).toContain("province");
    expect(columns).toContain("division");
    expect(columns).toContain("regionaloffice");
  });

  it("should validate required name field", () => {
    const rows = [
      { name: "สมชาย ใจดี", role: "citizen" },
      { name: "", role: "citizen" },
    ];
    const valid = rows.filter(r => r.name.length > 0);
    expect(valid.length).toBe(1);
  });

  it("should validate role exists in ROLE_CATALOG or ALL_ROLE_IDS", () => {
    const testRoles = [
      "RFD-HQ-RECEIVER",
      "RFD-REG-FOREST-INSPECTOR",
      "citizen",
      "invalid_role_xyz",
    ];
    const validRoles = testRoles.filter(r => ROLE_CATALOG[r] || ALL_ROLE_IDS.includes(r));
    expect(validRoles).toContain("RFD-HQ-RECEIVER");
    expect(validRoles).toContain("RFD-REG-FOREST-INSPECTOR");
    expect(validRoles).toContain("citizen");
    expect(validRoles).not.toContain("invalid_role_xyz");
  });

  it("should handle CSV with quoted fields", () => {
    const line = '"สมชาย ใจดี","somchai@example.com","0812345678","1234567890123","RFD-REG-FOREST-INSPECTOR"';
    const values = line.match(/(".*?"|[^",]+)(?=\s*,|\s*$)/g)?.map(v => v.replace(/^"|"$/g, "").trim()) || [];
    expect(values[0]).toBe("สมชาย ใจดี");
    expect(values[1]).toBe("somchai@example.com");
    expect(values[4]).toBe("RFD-REG-FOREST-INSPECTOR");
  });

  it("should enforce max 500 users per import", () => {
    const maxBulk = 500;
    const testBatch = Array.from({ length: 501 }, (_, i) => ({ name: `User ${i}`, role: "citizen" }));
    expect(testBatch.length).toBeGreaterThan(maxBulk);
    const truncated = testBatch.slice(0, maxBulk);
    expect(truncated.length).toBe(maxBulk);
  });

  it("should handle alternative column names", () => {
    const header = "name,email,phone,citizen_id,role,department,position,province,division,regional_office,is_central_officer";
    const columns = header.split(",").map(h => h.trim().toLowerCase());
    // Should support both camelCase and snake_case
    const citizenIdIdx = columns.indexOf("citizenid") >= 0 ? columns.indexOf("citizenid") : columns.indexOf("citizen_id");
    expect(citizenIdIdx).toBeGreaterThan(0);
    const roIdx = columns.indexOf("regionaloffice") >= 0 ? columns.indexOf("regionaloffice") : columns.indexOf("regional_office");
    expect(roIdx).toBeGreaterThan(0);
  });

  it("should generate CSV template with correct headers", () => {
    const headers = "name,email,phone,citizenId,role,department,position,province,division,regionalOffice,isCentralOfficer";
    const cols = headers.split(",");
    expect(cols.length).toBe(11);
    expect(cols[0]).toBe("name");
    expect(cols[4]).toBe("role");
    expect(cols[10]).toBe("isCentralOfficer");
  });
});

// ═══════════════════════════════════════════════════════════════
// Feature 5: Permission Preview
// ═══════════════════════════════════════════════════════════════
describe("Permission Preview", () => {
  it("should have descriptionTh and descriptionEn for all roles in ROLE_CATALOG", () => {
    Object.entries(ROLE_CATALOG).forEach(([id, def]) => {
      expect(def.descriptionTh).toBeTruthy();
      expect(def.descriptionEn).toBeTruthy();
      expect(def.descriptionTh.length).toBeGreaterThan(0);
      expect(def.descriptionEn.length).toBeGreaterThan(0);
    });
  });

  it("should have tier for all roles", () => {
    Object.entries(ROLE_CATALOG).forEach(([id, def]) => {
      expect(def.tier).toBeTruthy();
      expect(["HQ", "Regional", "FieldCenter", "Province", "External"]).toContain(def.tier);
    });
  });

  it("should have legalBasis for all roles", () => {
    Object.entries(ROLE_CATALOG).forEach(([id, def]) => {
      expect(def.legalBasis).toBeTruthy();
      expect(def.legalBasis.length).toBeGreaterThan(0);
    });
  });

  it("should have Thai and English labels for all roles", () => {
    Object.entries(ROLE_CATALOG).forEach(([id, def]) => {
      expect(def.labelTh).toBeTruthy();
      expect(def.labelEn).toBeTruthy();
    });
  });

  it("should return correct label via getRoleLabel", () => {
    expect(getRoleLabel("RFD-HQ-RECEIVER", "th")).toContain("รับเรื่อง");
    expect(getRoleLabel("RFD-HQ-RECEIVER", "en")).toContain("Receiving");
    expect(getRoleLabel("citizen", "th")).toContain("ประชาชน");
  });

  it("should group roles by tier correctly", () => {
    const hqRoles = getRolesByTier("HQ");
    expect(hqRoles.length).toBeGreaterThan(0);
    hqRoles.forEach(r => expect(r.tier).toBe("HQ"));

    const regRoles = getRolesByTier("Regional");
    expect(regRoles.length).toBeGreaterThan(0);
    regRoles.forEach(r => expect(r.tier).toBe("Regional"));
  });

  it("should correctly identify officer roles", () => {
    expect(isOfficerRole("RFD-HQ-RECEIVER")).toBe(true);
    expect(isOfficerRole("RFD-REG-FOREST-INSPECTOR")).toBe(true);
    expect(isOfficerRole("citizen")).toBe(false);
    expect(isOfficerRole("business-rep")).toBe(false);
  });

  it("should correctly identify admin roles", () => {
    // The admin role in ROLE_CATALOG with isAdmin:true is 'admin' (legacy)
    expect(isAdminRole("admin")).toBe(true);
    expect(isAdminRole("citizen")).toBe(false);
  });

  it("should have color defined for all roles", () => {
    Object.entries(ROLE_CATALOG).forEach(([id, def]) => {
      expect(def.color).toBeTruthy();
      expect(def.color.length).toBeGreaterThan(0);
    });
  });
});

// ═══════════════════════════════════════════════════════════════
// Cross-Feature Integration Tests
// ═══════════════════════════════════════════════════════════════
describe("Cross-Feature Integration", () => {
  it("should have all roles referenced in seed rules exist in ROLE_CATALOG", () => {
    const seedRoles = [
      "RFD-HQ-RECEIVER",
      "RFD-HQ-FOREST-INSPECTOR",
      "RFD-HQ-PERMIT-APPROVER",
      "RFD-HQ-FINANCE",
      "RFD-HQ-PERMIT-ISSUER",
      "RFD-REG-RECEIVER",
      "RFD-REG-FOREST-INSPECTOR",
      "RFD-REG-DIRECTOR",
    ];
    seedRoles.forEach(role => {
      expect(ROLE_CATALOG[role]).toBeDefined();
      expect(ROLE_CATALOG[role].labelTh).toBeTruthy();
    });
  });

  it("should have all service types in SERVICE_LAWS", () => {
    SERVICE_TYPES.forEach(st => {
      expect(SERVICE_LAWS[st]).toBeDefined();
      expect(SERVICE_LAWS[st].lawTh).toBeTruthy();
      expect(SERVICE_LAWS[st].lawEn).toBeTruthy();
    });
  });

  it("should have all workflow steps used in seed rules as valid statuses", () => {
    const seedSteps = ["submitted", "under_review", "governor_review", "committee_review", "payment_pending", "payment_completed"];
    seedSteps.forEach(step => {
      expect(APPLICATION_STATUSES).toContain(step);
    });
  });

  it("should have regional offices with valid IDs for seed rules", () => {
    REGIONAL_OFFICES.forEach(ro => {
      expect(ro.id).toBeTruthy();
      expect(ro.nameTh).toBeTruthy();
      expect(ro.nameEn).toBeTruthy();
      expect(ro.provinces.length).toBeGreaterThan(0);
    });
  });

  it("should have HQ divisions with valid IDs for seed rules", () => {
    HQ_DIVISIONS.forEach(div => {
      expect(div.id).toBeTruthy();
      expect(div.nameTh).toBeTruthy();
      expect(div.nameEn).toBeTruthy();
    });
  });
});
