import { describe, it, expect } from "vitest";
import { canAccessAllProvinces, isHQRole, isRegionalRole, isProvincialRole } from "../shared/roles";

describe("Province-based access control helpers", () => {
  // HQ roles
  it("admin role is HQ and can access all provinces", () => {
    expect(isHQRole("admin")).toBe(true);
    expect(canAccessAllProvinces("admin")).toBe(true);
  });

  it("RFD-SYS-ADMIN is HQ and can access all provinces", () => {
    expect(isHQRole("RFD-SYS-ADMIN")).toBe(true);
    expect(canAccessAllProvinces("RFD-SYS-ADMIN")).toBe(true);
  });

  it("RFD-HQ-PERMIT-APPROVER is HQ and can access all provinces", () => {
    expect(isHQRole("RFD-HQ-PERMIT-APPROVER")).toBe(true);
    expect(canAccessAllProvinces("RFD-HQ-PERMIT-APPROVER")).toBe(true);
  });

  it("committee is HQ and can access all provinces", () => {
    expect(isHQRole("committee")).toBe(true);
    expect(canAccessAllProvinces("committee")).toBe(true);
  });

  // Regional roles
  it("governor is Regional and can access all provinces", () => {
    expect(isRegionalRole("governor")).toBe(true);
    expect(canAccessAllProvinces("governor")).toBe(true);
  });

  it("RFD-REG-DIRECTOR is Regional and can access all provinces", () => {
    expect(isRegionalRole("RFD-REG-DIRECTOR")).toBe(true);
    expect(canAccessAllProvinces("RFD-REG-DIRECTOR")).toBe(true);
  });

  // Provincial roles
  it("officer is Provincial and cannot access all provinces", () => {
    expect(isProvincialRole("officer")).toBe(true);
    expect(canAccessAllProvinces("officer")).toBe(false);
  });

  it("RFD-PROV-PERMIT-RECEIVER is Provincial and cannot access all provinces", () => {
    expect(isProvincialRole("RFD-PROV-PERMIT-RECEIVER")).toBe(true);
    expect(canAccessAllProvinces("RFD-PROV-PERMIT-RECEIVER")).toBe(false);
  });

  it("RFD-PROV-PERMIT-APPROVER is Provincial and cannot access all provinces", () => {
    expect(isProvincialRole("RFD-PROV-PERMIT-APPROVER")).toBe(true);
    expect(canAccessAllProvinces("RFD-PROV-PERMIT-APPROVER")).toBe(false);
  });

  it("RFD-PROV-INSPECTOR is Provincial and cannot access all provinces", () => {
    expect(isProvincialRole("RFD-PROV-INSPECTOR")).toBe(true);
    expect(canAccessAllProvinces("RFD-PROV-INSPECTOR")).toBe(false);
  });

  // isCentralOfficer override
  it("Provincial role with isCentralOfficer=true can access all provinces", () => {
    expect(canAccessAllProvinces("officer", true)).toBe(true);
    expect(canAccessAllProvinces("RFD-PROV-PERMIT-RECEIVER", true)).toBe(true);
  });

  it("Provincial role with isCentralOfficer=false cannot access all provinces", () => {
    expect(canAccessAllProvinces("officer", false)).toBe(false);
  });

  // External roles
  it("citizen is not HQ, Regional, or Provincial", () => {
    expect(isHQRole("citizen")).toBe(false);
    expect(isRegionalRole("citizen")).toBe(false);
    expect(isProvincialRole("citizen")).toBe(false);
    expect(canAccessAllProvinces("citizen")).toBe(false);
  });

  // Unknown role
  it("unknown role returns false for all checks", () => {
    expect(isHQRole("unknown_role")).toBe(false);
    expect(isRegionalRole("unknown_role")).toBe(false);
    expect(isProvincialRole("unknown_role")).toBe(false);
    expect(canAccessAllProvinces("unknown_role")).toBe(false);
  });
});
