import { describe, it, expect, vi, beforeEach } from "vitest";

// ─── Test: Permission Matrix & Audit Trail ───

describe("Permission Matrix & Audit Trail", () => {

  describe("getPermissionAuditLogs", () => {
    it("should be exported from db.ts", async () => {
      const db = await import("./db");
      expect(typeof db.getPermissionAuditLogs).toBe("function");
    });

    it("should accept optional limit parameter", async () => {
      const db = await import("./db");
      // Should not throw when called with or without limit
      const result = await db.getPermissionAuditLogs(10);
      expect(Array.isArray(result)).toBe(true);
    });

    it("should return audit logs filtered by role_permission resource", async () => {
      const db = await import("./db");
      const logs = await db.getPermissionAuditLogs(100);
      // All returned logs should be for role_permission resource
      for (const log of logs) {
        expect(log.resource).toBe("role_permission");
      }
    });

    it("should return logs in descending order by createdAt", async () => {
      const db = await import("./db");
      const logs = await db.getPermissionAuditLogs(100);
      if (logs.length > 1) {
        for (let i = 1; i < logs.length; i++) {
          const prev = new Date(logs[i - 1].createdAt!).getTime();
          const curr = new Date(logs[i].createdAt!).getTime();
          expect(prev).toBeGreaterThanOrEqual(curr);
        }
      }
    });
  });

  describe("getAllPermissions", () => {
    it("should return all permissions with required fields", async () => {
      const db = await import("./db");
      const perms = await db.getAllPermissions();
      expect(Array.isArray(perms)).toBe(true);
      expect(perms.length).toBeGreaterThan(0);
      for (const p of perms) {
        expect(p).toHaveProperty("code");
        expect(p).toHaveProperty("resource");
        expect(p).toHaveProperty("action");
      }
    });

    it("should have permissions grouped by resource categories", async () => {
      const db = await import("./db");
      const perms = await db.getAllPermissions();
      const resources = new Set(perms.map((p: any) => p.resource));
      // Should have multiple resource categories
      expect(resources.size).toBeGreaterThan(5);
    });
  });

  describe("getAllRolePermissions", () => {
    it("should return all role-permission mappings", async () => {
      const db = await import("./db");
      const rps = await db.getAllRolePermissions();
      expect(Array.isArray(rps)).toBe(true);
      expect(rps.length).toBeGreaterThan(0);
      for (const rp of rps) {
        expect(rp).toHaveProperty("roleId");
        expect(rp).toHaveProperty("permissionCode");
      }
    });
  });

  describe("grantPermission and revokePermission", () => {
    const testRoleId = "RFD-TEST-MATRIX-ROLE";
    const testPermCode = "case:read";

    it("should grant a permission to a role", async () => {
      const db = await import("./db");
      // First revoke to ensure clean state
      try { await db.revokePermission(testRoleId, testPermCode); } catch {}
      
      await db.grantPermission(testRoleId, testPermCode);
      const perms = await db.getPermissionsByRole(testRoleId);
      const found = perms.find((p: any) => p.permissionCode === testPermCode || p.code === testPermCode);
      expect(found).toBeTruthy();
    });

    it("should revoke a permission from a role", async () => {
      const db = await import("./db");
      // Ensure it's granted first
      try { await db.grantPermission(testRoleId, testPermCode); } catch {}
      
      await db.revokePermission(testRoleId, testPermCode);
      const perms = await db.getPermissionsByRole(testRoleId);
      const found = perms.find((p: any) => p.permissionCode === testPermCode || p.code === testPermCode);
      expect(found).toBeFalsy();
    });
  });

  describe("createAuditLog for permission changes", () => {
    it("should create audit log entries for grant actions", async () => {
      const db = await import("./db");
      const testRole = "RFD-AUDIT-TEST";
      const testPerm = "case:read";
      
      await db.createAuditLog({
        userId: 1,
        userName: "Test Admin",
        action: "grant_permission",
        resource: "role_permission",
        resourceId: `${testRole}:${testPerm}`,
        details: { roleId: testRole, permissionCode: testPerm },
      });

      const logs = await db.getPermissionAuditLogs(10);
      const found = logs.find((l: any) => 
        l.action === "grant_permission" && 
        l.resourceId === `${testRole}:${testPerm}`
      );
      expect(found).toBeTruthy();
      expect(found!.userName).toBe("Test Admin");
    });

    it("should create audit log entries for revoke actions", async () => {
      const db = await import("./db");
      const testRole = "RFD-AUDIT-TEST";
      const testPerm = "case:read";
      
      await db.createAuditLog({
        userId: 1,
        userName: "Test Admin",
        action: "revoke_permission",
        resource: "role_permission",
        resourceId: `${testRole}:${testPerm}`,
        details: { roleId: testRole, permissionCode: testPerm },
      });

      const logs = await db.getPermissionAuditLogs(10);
      const found = logs.find((l: any) => 
        l.action === "revoke_permission" && 
        l.resourceId === `${testRole}:${testPerm}`
      );
      expect(found).toBeTruthy();
    });
  });

  describe("Permission Matrix data integrity", () => {
    it("should have consistent permission codes between permissions and role_permissions tables", async () => {
      const db = await import("./db");
      const allPerms = await db.getAllPermissions();
      const allRolePerms = await db.getAllRolePermissions();
      
      const validCodes = new Set(allPerms.map((p: any) => p.code));
      
      // All role_permission entries should reference valid permission codes
      for (const rp of allRolePerms) {
        expect(validCodes.has((rp as any).permissionCode)).toBe(true);
      }
    });

    it("should have at least one permission per major resource category", async () => {
      const db = await import("./db");
      const perms = await db.getAllPermissions();
      const resources = new Set(perms.map((p: any) => p.resource));
      
      const expectedResources = ["case", "document", "permit", "user", "audit"];
      for (const r of expectedResources) {
        expect(resources.has(r)).toBe(true);
      }
    });
  });
});
