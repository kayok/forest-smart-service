import { describe, it, expect } from "vitest";
import {
  ROLE_CATALOG,
  getRoleLabel,
  getRoleTier,
  isOfficerRole,
  isAdminRole,
  isExternalRole,
  isHQRole,
  isRegionalRole,
  isFieldCenterRole,
  canAccessAllProvinces,
  REVERIFY_ROLES,
  HQ_DIVISIONS,
  REGIONAL_OFFICES,
  getRolesByTier,
  getRegionalOfficeByProvince,
  getHQDivisionByRegionalOffice,
  ALL_ROLE_IDS,
  NEW_ROLE_IDS,
  LEGACY_ROLE_IDS,
  APPROVER_ROLES,
  OFFICER_DASHBOARD_ROLES,
  USER_MANAGEMENT_ROLES,
  FINANCE_ROLES,
  INSPECTION_ROLES,
  PERMIT_ROLES,
  SLA_MONITOR_ROLES,
  APPLICANT_ROLES,
} from "../shared/roles";

// ─── Role Structure Tests ───
describe("Role Structure (PDF Alignment)", () => {
  it("should have correct total roles (18 new + 5 legacy = 23)", () => {
    expect(ALL_ROLE_IDS.length).toBe(23);
    expect(NEW_ROLE_IDS.length).toBe(18);
    expect(LEGACY_ROLE_IDS.length).toBe(5);
  });

  it("should have all HQ roles defined", () => {
    const hqRoles = [
      "RFD-SYS-ADMIN",
      "RFD-HQ-RECEIVER",
      "RFD-HQ-FOREST-INSPECTOR",
      "RFD-HQ-AGENDA-OFFICER",
      "RFD-HQ-FINANCE",
      "RFD-HQ-PERMIT-ISSUER",
      "RFD-HQ-PERMIT-APPROVER",
    ];
    for (const role of hqRoles) {
      expect(ROLE_CATALOG[role]).toBeDefined();
      expect(getRoleTier(role)).toBe("HQ");
    }
  });

  it("should have all Regional roles defined", () => {
    const regionalRoles = [
      "RFD-REG-DIRECTOR",
      "RFD-REG-RECEIVER",
      "RFD-REG-FOREST-INSPECTOR",
      "RFD-REG-PERMIT-ISSUER",
    ];
    for (const role of regionalRoles) {
      expect(ROLE_CATALOG[role]).toBeDefined();
      expect(getRoleTier(role)).toBe("Regional");
    }
  });

  it("should have FieldCenter roles defined", () => {
    const fieldRoles = ["RFD-FC-HEAD", "RFD-FC-OFFICER"];
    for (const role of fieldRoles) {
      expect(ROLE_CATALOG[role]).toBeDefined();
      expect(getRoleTier(role)).toBe("FieldCenter");
    }
  });

  it("should have External roles defined", () => {
    const externalRoles = ["EXT-CITIZEN", "EXT-BUSINESS-REP"];
    for (const role of externalRoles) {
      expect(ROLE_CATALOG[role]).toBeDefined();
      expect(getRoleTier(role)).toBe("External");
    }
  });

  it("should have legacy roles defined", () => {
    for (const role of LEGACY_ROLE_IDS) {
      expect(ROLE_CATALOG[role]).toBeDefined();
    }
  });
});

// ─── Role Label Tests ───
describe("getRoleLabel", () => {
  it("should return Thai label for Thai language", () => {
    expect(getRoleLabel("RFD-HQ-RECEIVER", "th")).toBe("เจ้าหน้าที่รับเรื่อง (ส่วนกลาง)");
  });

  it("should return English label for English language", () => {
    expect(getRoleLabel("RFD-HQ-RECEIVER", "en")).toBe("HQ Receiving Officer");
  });

  it("should return role ID for unknown roles", () => {
    expect(getRoleLabel("UNKNOWN_ROLE", "th")).toBe("UNKNOWN_ROLE");
  });
});

// ─── Role Permission Helper Tests ───
describe("Role Permission Helpers", () => {
  it("isOfficerRole should return true for all officer roles", () => {
    expect(isOfficerRole("RFD-SYS-ADMIN")).toBe(true);
    expect(isOfficerRole("RFD-HQ-RECEIVER")).toBe(true);
    expect(isOfficerRole("RFD-REG-FOREST-INSPECTOR")).toBe(true);
    expect(isOfficerRole("RFD-FC-OFFICER")).toBe(true);
    expect(isOfficerRole("officer")).toBe(true);
    expect(isOfficerRole("admin")).toBe(true);
  });

  it("isOfficerRole should return false for external roles", () => {
    expect(isOfficerRole("citizen")).toBe(false);
    expect(isOfficerRole("EXT-CITIZEN")).toBe(false);
    expect(isOfficerRole("EXT-BUSINESS-REP")).toBe(false);
  });

  it("isAdminRole should return true for admin roles only", () => {
    expect(isAdminRole("admin")).toBe(true);
    expect(isAdminRole("RFD-SYS-ADMIN")).toBe(true);
    expect(isAdminRole("RFD-HQ-RECEIVER")).toBe(false);
    expect(isAdminRole("citizen")).toBe(false);
  });

  it("isExternalRole should return true for non-officer roles", () => {
    expect(isExternalRole("citizen")).toBe(true);
    expect(isExternalRole("EXT-CITIZEN")).toBe(true);
    expect(isExternalRole("RFD-HQ-RECEIVER")).toBe(false);
  });

  it("isHQRole should identify HQ tier roles", () => {
    expect(isHQRole("RFD-SYS-ADMIN")).toBe(true);
    expect(isHQRole("RFD-HQ-FINANCE")).toBe(true);
    expect(isHQRole("RFD-REG-RECEIVER")).toBe(false);
  });

  it("isRegionalRole should identify Regional tier roles", () => {
    expect(isRegionalRole("RFD-REG-DIRECTOR")).toBe(true);
    expect(isRegionalRole("RFD-REG-RECEIVER")).toBe(true);
    expect(isRegionalRole("RFD-HQ-RECEIVER")).toBe(false);
  });

  it("isFieldCenterRole should identify FieldCenter tier roles", () => {
    expect(isFieldCenterRole("RFD-FC-HEAD")).toBe(true);
    expect(isFieldCenterRole("RFD-FC-OFFICER")).toBe(true);
    expect(isFieldCenterRole("RFD-HQ-RECEIVER")).toBe(false);
  });

  it("canAccessAllProvinces should work correctly", () => {
    expect(canAccessAllProvinces("RFD-SYS-ADMIN", false)).toBe(true);
    expect(canAccessAllProvinces("RFD-HQ-RECEIVER", false)).toBe(true);
    expect(canAccessAllProvinces("RFD-REG-DIRECTOR", false)).toBe(true);
    expect(canAccessAllProvinces("RFD-FC-OFFICER", true)).toBe(true);
    expect(canAccessAllProvinces("RFD-FC-OFFICER", false)).toBe(false);
  });
});

// ─── getRolesByTier Tests ───
describe("getRolesByTier", () => {
  it("should return HQ roles (excluding legacy)", () => {
    const hqRoles = getRolesByTier("HQ");
    expect(hqRoles.length).toBe(7); // SYS-ADMIN + 5 types + PERMIT-APPROVER
    expect(hqRoles.every(r => r.tier === "HQ")).toBe(true);
  });

  it("should return Regional roles (excluding legacy)", () => {
    const regRoles = getRolesByTier("Regional");
    expect(regRoles.length).toBe(4); // Director + 3 types
    expect(regRoles.every(r => r.tier === "Regional")).toBe(true);
  });

  it("should return FieldCenter roles (excluding legacy)", () => {
    const fcRoles = getRolesByTier("FieldCenter");
    expect(fcRoles.length).toBe(2); // Head + Officer
    expect(fcRoles.every(r => r.tier === "FieldCenter")).toBe(true);
  });

  it("should return External roles (excluding legacy)", () => {
    const extRoles = getRolesByTier("External");
    expect(extRoles.length).toBe(2); // Citizen + Business Rep
    expect(extRoles.every(r => r.tier === "External")).toBe(true);
  });
});

// ─── Permission Array Tests ───
describe("Permission Arrays (Role-to-Function Bindings)", () => {
  it("REVERIFY_ROLES should include admin and approver roles", () => {
    expect(REVERIFY_ROLES).toContain("admin");
    expect(REVERIFY_ROLES).toContain("RFD-SYS-ADMIN");
    expect(REVERIFY_ROLES).toContain("RFD-HQ-PERMIT-APPROVER");
    expect(REVERIFY_ROLES).toContain("RFD-REG-DIRECTOR");
    expect(REVERIFY_ROLES).not.toContain("citizen");
  });

  it("APPROVER_ROLES should include correct roles", () => {
    expect(APPROVER_ROLES).toContain("RFD-HQ-PERMIT-APPROVER");
    expect(APPROVER_ROLES).toContain("RFD-REG-DIRECTOR");
    expect(APPROVER_ROLES).not.toContain("RFD-HQ-RECEIVER");
  });

  it("FINANCE_ROLES should include finance officers", () => {
    expect(FINANCE_ROLES).toContain("RFD-HQ-FINANCE");
    expect(FINANCE_ROLES).not.toContain("RFD-HQ-RECEIVER");
  });

  it("INSPECTION_ROLES should include forest inspectors and field center", () => {
    expect(INSPECTION_ROLES).toContain("RFD-HQ-FOREST-INSPECTOR");
    expect(INSPECTION_ROLES).toContain("RFD-REG-FOREST-INSPECTOR");
    expect(INSPECTION_ROLES).toContain("RFD-FC-HEAD");
    expect(INSPECTION_ROLES).toContain("RFD-FC-OFFICER");
  });

  it("OFFICER_DASHBOARD_ROLES should include all officer roles", () => {
    expect(OFFICER_DASHBOARD_ROLES).toContain("RFD-SYS-ADMIN");
    expect(OFFICER_DASHBOARD_ROLES).toContain("RFD-HQ-RECEIVER");
    expect(OFFICER_DASHBOARD_ROLES).not.toContain("citizen");
    expect(OFFICER_DASHBOARD_ROLES).not.toContain("EXT-CITIZEN");
  });

  it("USER_MANAGEMENT_ROLES should only include admin roles", () => {
    expect(USER_MANAGEMENT_ROLES).toContain("admin");
    expect(USER_MANAGEMENT_ROLES).toContain("RFD-SYS-ADMIN");
    expect(USER_MANAGEMENT_ROLES.length).toBe(2);
  });

  it("APPLICANT_ROLES should include external/citizen roles", () => {
    expect(APPLICANT_ROLES).toContain("citizen");
    expect(APPLICANT_ROLES).toContain("EXT-CITIZEN");
    expect(APPLICANT_ROLES).toContain("EXT-BUSINESS-REP");
  });

  it("SLA_MONITOR_ROLES should include agenda and approver roles", () => {
    expect(SLA_MONITOR_ROLES).toContain("RFD-HQ-AGENDA-OFFICER");
    expect(SLA_MONITOR_ROLES).toContain("RFD-HQ-PERMIT-APPROVER");
    expect(SLA_MONITOR_ROLES).toContain("RFD-REG-DIRECTOR");
  });
});

// ─── HQ Divisions Tests ───
describe("HQ Divisions", () => {
  it("should have 5 divisions", () => {
    expect(HQ_DIVISIONS.length).toBe(5);
  });

  it("each division should have id, nameTh, nameEn", () => {
    for (const div of HQ_DIVISIONS) {
      expect(div.id).toBeTruthy();
      expect(div.nameTh).toBeTruthy();
      expect(div.nameEn).toBeTruthy();
    }
  });

  it("should map regional offices to correct divisions", () => {
    const northDiv = getHQDivisionByRegionalOffice("สจป.1");
    expect(northDiv?.id).toBe("DIV-NORTH");
    
    const southDiv = getHQDivisionByRegionalOffice("สจป.13");
    expect(southDiv?.id).toBe("DIV-SOUTH");
    
    const centralDiv = getHQDivisionByRegionalOffice("สจป.5");
    expect(centralDiv?.id).toBe("DIV-CENTRAL");
  });
});

// ─── Regional Offices Tests ───
describe("Regional Offices (สจป.)", () => {
  it("should have 13 regional offices", () => {
    expect(REGIONAL_OFFICES.length).toBe(13);
  });

  it("each office should have id, nameTh, nameEn, provinces", () => {
    for (const office of REGIONAL_OFFICES) {
      expect(office.id).toBeTruthy();
      expect(office.nameTh).toBeTruthy();
      expect(office.nameEn).toBeTruthy();
      expect(office.provinces.length).toBeGreaterThan(0);
    }
  });

  it("should find regional office by province", () => {
    const office = getRegionalOfficeByProvince("เชียงใหม่");
    expect(office?.id).toBe("สจป.1");
    
    const office2 = getRegionalOfficeByProvince("สงขลา");
    expect(office2?.id).toBe("สจป.13");
  });

  it("should return undefined for unknown province", () => {
    expect(getRegionalOfficeByProvince("ไม่มีจริง")).toBeUndefined();
  });
});
