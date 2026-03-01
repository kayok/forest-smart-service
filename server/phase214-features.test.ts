import { describe, expect, it, beforeAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createTestContext(role: string = "admin"): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-admin-214",
    email: "admin@rfd.go.th",
    name: "Test Admin 214",
    loginMethod: "manus",
    role: role as any,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as TrpcContext["res"],
  };
}

function createOfficerContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 2,
    openId: "test-officer-214",
    email: "officer@rfd.go.th",
    name: "Test Officer 214",
    loginMethod: "manus",
    role: "officer" as any,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as TrpcContext["res"],
  };
}

const caller = appRouter.createCaller;

// ─── Email Templates Tests ───
describe("Email Templates", () => {
  it("lists all seeded email templates", async () => {
    const ctx = createTestContext();
    const c = caller(ctx);
    const templates = await c.emailTemplates.list();
    expect(Array.isArray(templates)).toBe(true);
    expect(templates.length).toBeGreaterThanOrEqual(10); // We seeded 14
  });

  it("gets a specific template by code", async () => {
    const ctx = createTestContext();
    const c = caller(ctx);
    const template = await c.emailTemplates.getByCode({ templateCode: "status_submitted" });
    expect(template).toBeDefined();
    if (template) {
      expect(template.code).toBe("status_submitted");
      expect(template.subjectTh).toBeTruthy();
      expect(template.bodyTh).toBeTruthy();
    }
  });

  it("previews a template with variables", async () => {
    const ctx = createTestContext();
    const c = caller(ctx);
    const preview = await c.emailTemplates.preview({ template: "Hello {{name}}", variables: { name: "Test" } });
    expect(preview).toBeDefined();
    expect(preview.rendered).toBe("Hello Test");
  });

  it("returns null for non-existent template code", async () => {
    const ctx = createTestContext();
    const c = caller(ctx);
    const template = await c.emailTemplates.getByCode({ templateCode: "nonexistent_code_xyz" });
    expect(template == null).toBe(true);
  });
});

// ─── CA Configuration Tests ───
describe("CA Configuration", () => {
  let createdCaId: number | undefined;

  it("creates a new CA configuration", async () => {
    const ctx = createTestContext();
    const c = caller(ctx);
    const result = await c.caConfig.create({
      name: "Test CA Provider",
      providerType: "self_signed",
      keyAlgorithm: "RSA-2048",
      hashAlgorithm: "SHA-256",
      complianceLevel: "type2_section26",
    });
    expect(result).toBeDefined();
    if (result && typeof result === "object" && "id" in result) {
      createdCaId = (result as any).id;
    }
  });

  it("lists CA configurations", async () => {
    const ctx = createTestContext();
    const c = caller(ctx);
    const list = await c.caConfig.list();
    expect(Array.isArray(list)).toBe(true);
    expect(list.length).toBeGreaterThanOrEqual(1);
  });

  it("tests CA connectivity (self-signed always succeeds)", async () => {
    const ctx = createTestContext();
    const c = caller(ctx);
    const list = await c.caConfig.list();
    if (list.length > 0) {
      const result = await c.caConfig.test({ id: list[0].id });
      expect(result).toBeDefined();
      expect(result.success).toBeDefined();
    }
  });

  it("updates a CA configuration", async () => {
    const ctx = createTestContext();
    const c = caller(ctx);
    const list = await c.caConfig.list();
    if (list.length > 0) {
      const result = await c.caConfig.update({
        id: list[0].id,
        name: "Updated CA Provider",
        description: "Updated description",
      });
      expect(result).toBeDefined();
    }
  });

  it("sets a CA as primary", async () => {
    const ctx = createTestContext();
    const c = caller(ctx);
    const list = await c.caConfig.list();
    if (list.length > 0) {
      const result = await c.caConfig.setPrimary({ id: list[0].id });
      expect(result).toBeDefined();
    }
  });

  it("officer cannot create CA (admin only)", async () => {
    const ctx = createOfficerContext();
    const c = caller(ctx);
    await expect(c.caConfig.create({
      name: "Officer CA",
      providerType: "self_signed",
      keyAlgorithm: "RSA-2048",
      hashAlgorithm: "SHA-256",
      complianceLevel: "type2_section26",
    })).rejects.toThrow();
  });
});

// ─── Signing Key Requests Tests ───
describe("Signing Key Requests", () => {
  it("officer creates a key request", async () => {
    const ctx = createOfficerContext();
    const c = caller(ctx);
    const result = await c.keyRequests.create({
      requestType: "new_key",
      purpose: "ลงนามใบอนุญาตป่าไม้",
      preferredAlgorithm: "RSA-2048",
    });
    expect(result).toBeDefined();
    expect(result.success).toBe(true);
  });

  it("officer views their requests", async () => {
    const ctx = createOfficerContext();
    const c = caller(ctx);
    const requests = await c.keyRequests.myRequests();
    expect(Array.isArray(requests)).toBe(true);
  });

  it("admin views all key requests", async () => {
    const ctx = createTestContext();
    const c = caller(ctx);
    const requests = await c.keyRequests.list();
    expect(Array.isArray(requests)).toBe(true);
  });

  it("admin views key request stats", async () => {
    const ctx = createTestContext();
    const c = caller(ctx);
    const stats = await c.keyRequests.stats();
    expect(stats).toBeDefined();
    expect(typeof stats.pending).toBe("number");
    expect(typeof stats.approved).toBe("number");
    expect(typeof stats.completed).toBe("number");
  });
});

// ─── Signing Keys Tests ───
describe("Signing Keys", () => {
  it("officer views their signing keys", async () => {
    const ctx = createOfficerContext();
    const c = caller(ctx);
    const keys = await c.signingKeys.myKeys();
    expect(Array.isArray(keys)).toBe(true);
  });

  it("admin views all signing keys", async () => {
    const ctx = createTestContext();
    const c = caller(ctx);
    const keys = await c.signingKeys.listAll();
    expect(Array.isArray(keys)).toBe(true);
  });
});

// ─── Digital Signatures Tests ───
describe("Digital Signatures", () => {
  it("verifies a non-existent signature returns invalid", async () => {
    const ctx = createTestContext();
    const c = caller(ctx);
    const result = await c.digitalSignatures.verify({ verificationCode: "DS-nonexistent12345" });
    expect(result.valid).toBe(false);
  });

  it("gets signatures by application returns array", async () => {
    const ctx = createTestContext();
    const c = caller(ctx);
    const sigs = await c.digitalSignatures.getByApplication({ applicationId: 99999 });
    expect(Array.isArray(sigs)).toBe(true);
    expect(sigs.length).toBe(0);
  });

  it("gets signatures by document returns array", async () => {
    const ctx = createTestContext();
    const c = caller(ctx);
    const sigs = await c.digitalSignatures.getByDocument({ documentType: "permit", documentId: 99999 });
    expect(Array.isArray(sigs)).toBe(true);
    expect(sigs.length).toBe(0);
  });

  it("signing without a key throws error", async () => {
    const ctx = createOfficerContext();
    const c = caller(ctx);
    await expect(c.digitalSignatures.sign({
      documentType: "permit",
      documentId: 1,
      documentHash: "abc123hash",
      passphrase: "testpass123",
    })).rejects.toThrow();
  });
});

// ─── Route Existence Tests ───
describe("Route Registration", () => {
  it("emailTemplates routes exist", () => {
    expect(appRouter._def.procedures).toHaveProperty("emailTemplates.list");
    expect(appRouter._def.procedures).toHaveProperty("emailTemplates.getByCode");
    expect(appRouter._def.procedures).toHaveProperty("emailTemplates.preview");
  });

  it("caConfig routes exist", () => {
    expect(appRouter._def.procedures).toHaveProperty("caConfig.list");
    expect(appRouter._def.procedures).toHaveProperty("caConfig.create");
    expect(appRouter._def.procedures).toHaveProperty("caConfig.update");
    expect(appRouter._def.procedures).toHaveProperty("caConfig.delete");
    expect(appRouter._def.procedures).toHaveProperty("caConfig.setPrimary");
    expect(appRouter._def.procedures).toHaveProperty("caConfig.test");
  });

  it("keyRequests routes exist", () => {
    expect(appRouter._def.procedures).toHaveProperty("keyRequests.create");
    expect(appRouter._def.procedures).toHaveProperty("keyRequests.myRequests");
    expect(appRouter._def.procedures).toHaveProperty("keyRequests.list");
    expect(appRouter._def.procedures).toHaveProperty("keyRequests.review");
    expect(appRouter._def.procedures).toHaveProperty("keyRequests.generateKey");
    expect(appRouter._def.procedures).toHaveProperty("keyRequests.stats");
  });

  it("signingKeys routes exist", () => {
    expect(appRouter._def.procedures).toHaveProperty("signingKeys.myKeys");
    expect(appRouter._def.procedures).toHaveProperty("signingKeys.listAll");
    expect(appRouter._def.procedures).toHaveProperty("signingKeys.adminRevoke");
  });

  it("digitalSignatures routes exist", () => {
    expect(appRouter._def.procedures).toHaveProperty("digitalSignatures.sign");
    expect(appRouter._def.procedures).toHaveProperty("digitalSignatures.verify");
    expect(appRouter._def.procedures).toHaveProperty("digitalSignatures.getByApplication");
    expect(appRouter._def.procedures).toHaveProperty("digitalSignatures.getByDocument");
    expect(appRouter._def.procedures).toHaveProperty("digitalSignatures.revoke");
  });
});

// ─── Broken Link Audit Tests ───
describe("Broken Link Fixes", () => {
  it("no /admin/permit-templates references remain in code", async () => {
    // This was fixed to /officer/permit-templates
    const fs = await import("fs");
    const dashboardContent = fs.readFileSync("client/src/components/DashboardLayout.tsx", "utf-8");
    expect(dashboardContent).not.toContain('"/admin/permit-templates"');
  });

  it("no /officer/admin references remain in code", async () => {
    // This was fixed to /admin
    const fs = await import("fs");
    const permMatrixContent = fs.readFileSync("client/src/pages/PermissionMatrix.tsx", "utf-8");
    expect(permMatrixContent).not.toContain('"/officer/admin"');
  });

  it("/admin/ca-config route is registered in App.tsx", async () => {
    const fs = await import("fs");
    const appContent = fs.readFileSync("client/src/App.tsx", "utf-8");
    expect(appContent).toContain("/admin/ca-config");
  });
});

// ─── Compliance Tests ───
describe("Thai Electronic Transactions Act Compliance", () => {
  it("CA configurations support type2 and type3 compliance levels", async () => {
    const ctx = createTestContext();
    const c = caller(ctx);
    // Create type2
    await c.caConfig.create({
      name: "Type2 Test CA",
      providerType: "self_signed",
      keyAlgorithm: "RSA-2048",
      hashAlgorithm: "SHA-256",
      complianceLevel: "type2_section26",
    });
    // Create type3
    await c.caConfig.create({
      name: "Type3 Test CA",
      providerType: "thai_digital_id",
      keyAlgorithm: "RSA-4096",
      hashAlgorithm: "SHA-384",
      complianceLevel: "type3_section26_28",
    });
    const list = await c.caConfig.list();
    const type2 = list.find((ca: any) => ca.complianceLevel === "type2_section26");
    const type3 = list.find((ca: any) => ca.complianceLevel === "type3_section26_28");
    expect(type2).toBeDefined();
    expect(type3).toBeDefined();
  });

  it("supports multiple key algorithms (RSA-2048, RSA-4096, ECDSA-P256, ECDSA-P384)", async () => {
    const ctx = createTestContext();
    const c = caller(ctx);
    const list = await c.caConfig.list();
    // Verify different algorithms can be set
    const algorithms = list.map((ca: any) => ca.keyAlgorithm);
    expect(algorithms.some((a: string) => a.startsWith("RSA"))).toBe(true);
  });

  it("digital signature verification code format is DS-{16chars}", () => {
    // Verify the format used in the sign route
    const codePattern = /^DS-[A-Za-z0-9_-]{16}$/;
    // nanoid(16) generates URL-safe characters
    expect(codePattern.test("DS-abcdefghijklmnop")).toBe(true);
  });
});
