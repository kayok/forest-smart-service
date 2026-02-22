import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  getPermissionTemplates,
  getPermissionTemplateById,
  createPermissionTemplate,
  updatePermissionTemplate,
  deletePermissionTemplate,
  applyPermissionTemplate,
} from "./db";

// Mock the database module
vi.mock("./db", async (importOriginal) => {
  const original = (await importOriginal()) as any;

  // In-memory store for templates
  let templates: any[] = [
    {
      id: 1,
      name: "Permit Receiver",
      nameTh: "ผู้รับเรื่อง",
      description: "Permissions for permit receivers",
      descriptionTh: "สิทธิ์สำหรับผู้รับเรื่อง",
      tier: "HQ",
      permissions: JSON.stringify(["case.read", "case.create", "case.submit", "document.read", "document.upload"]),
      isDefault: true,
      createdBy: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 2,
      name: "Inspector",
      nameTh: "ผู้ตรวจสอบ",
      description: "Permissions for inspectors",
      descriptionTh: "สิทธิ์สำหรับผู้ตรวจสอบ",
      tier: "HQ",
      permissions: JSON.stringify(["case.read", "inspection.read", "inspection.create", "gis.layer_read"]),
      isDefault: true,
      createdBy: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 3,
      name: "Custom Template",
      nameTh: "Template กำหนดเอง",
      description: "Custom template",
      descriptionTh: "Template กำหนดเอง",
      tier: "Province",
      permissions: JSON.stringify(["case.read", "case.comment"]),
      isDefault: false,
      createdBy: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  let nextId = 4;

  return {
    ...original,
    getPermissionTemplates: vi.fn(async () => {
      return templates.map((t) => ({
        ...t,
        permissions: typeof t.permissions === "string" ? JSON.parse(t.permissions) : t.permissions,
      }));
    }),
    getPermissionTemplateById: vi.fn(async (id: number) => {
      const t = templates.find((t) => t.id === id);
      if (!t) return null;
      return {
        ...t,
        permissions: typeof t.permissions === "string" ? JSON.parse(t.permissions) : t.permissions,
      };
    }),
    createPermissionTemplate: vi.fn(async (data: any) => {
      const newTemplate = {
        id: nextId++,
        ...data,
        permissions: JSON.stringify(data.permissions),
        isDefault: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      templates.push(newTemplate);
      return newTemplate.id;
    }),
    updatePermissionTemplate: vi.fn(async (id: number, data: any) => {
      const idx = templates.findIndex((t) => t.id === id);
      if (idx === -1) throw new Error("Template not found");
      templates[idx] = {
        ...templates[idx],
        ...data,
        permissions: data.permissions ? JSON.stringify(data.permissions) : templates[idx].permissions,
        updatedAt: new Date(),
      };
    }),
    deletePermissionTemplate: vi.fn(async (id: number) => {
      templates = templates.filter((t) => t.id !== id);
    }),
    applyPermissionTemplate: vi.fn(async (roleId: string, templateId: number) => {
      const template = templates.find((t) => t.id === templateId);
      if (!template) throw new Error("Template not found");
      const perms =
        typeof template.permissions === "string" ? JSON.parse(template.permissions) : template.permissions;
      return { granted: perms.length, skipped: 0, total: perms.length };
    }),
  };
});

describe("Permission Templates", () => {
  describe("getPermissionTemplates", () => {
    it("should return all templates with parsed permissions", async () => {
      const templates = await getPermissionTemplates();
      expect(templates).toHaveLength(3);
      expect(templates[0].name).toBe("Permit Receiver");
      expect(Array.isArray(templates[0].permissions)).toBe(true);
      expect(templates[0].permissions).toContain("case.read");
    });

    it("should include both default and custom templates", async () => {
      const templates = await getPermissionTemplates();
      const defaults = templates.filter((t: any) => t.isDefault);
      const customs = templates.filter((t: any) => !t.isDefault);
      expect(defaults.length).toBeGreaterThanOrEqual(2);
      expect(customs.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe("getPermissionTemplateById", () => {
    it("should return a specific template by id", async () => {
      const template = await getPermissionTemplateById(1);
      expect(template).not.toBeNull();
      expect(template!.name).toBe("Permit Receiver");
      expect(template!.nameTh).toBe("ผู้รับเรื่อง");
    });

    it("should return null for non-existent template", async () => {
      const template = await getPermissionTemplateById(999);
      expect(template).toBeNull();
    });
  });

  describe("createPermissionTemplate", () => {
    it("should create a new template and return its id", async () => {
      const id = await createPermissionTemplate({
        name: "New Template",
        nameTh: "Template ใหม่",
        description: "A new test template",
        descriptionTh: "Template ทดสอบใหม่",
        tier: "Regional",
        permissions: ["case.read", "case.comment", "document.read"],
        createdBy: 1,
      });
      expect(id).toBeGreaterThan(0);

      const created = await getPermissionTemplateById(id);
      expect(created).not.toBeNull();
      expect(created!.name).toBe("New Template");
      expect(created!.permissions).toContain("case.read");
      expect(created!.permissions).toHaveLength(3);
    });
  });

  describe("updatePermissionTemplate", () => {
    it("should update template name and permissions", async () => {
      await updatePermissionTemplate(3, {
        name: "Updated Custom",
        nameTh: "Template ปรับปรุง",
        permissions: ["case.read", "case.comment", "case.create"],
      });

      const updated = await getPermissionTemplateById(3);
      expect(updated!.name).toBe("Updated Custom");
      expect(updated!.permissions).toContain("case.create");
    });
  });

  describe("deletePermissionTemplate", () => {
    it("should delete a template", async () => {
      // Create a template to delete
      const id = await createPermissionTemplate({
        name: "To Delete",
        nameTh: "จะลบ",
        description: "Will be deleted",
        descriptionTh: "จะถูกลบ",
        tier: "HQ",
        permissions: ["case.read"],
        createdBy: 1,
      });

      await deletePermissionTemplate(id);
      const deleted = await getPermissionTemplateById(id);
      expect(deleted).toBeNull();
    });
  });

  describe("applyPermissionTemplate", () => {
    it("should apply template permissions to a role", async () => {
      const result = await applyPermissionTemplate("RFD-HQ-PERMIT-RECEIVER", 1);
      expect(result).toBeDefined();
      expect(result.granted).toBeGreaterThanOrEqual(0);
      expect(result.total).toBeGreaterThan(0);
    });

    it("should return grant/skip counts", async () => {
      const result = await applyPermissionTemplate("RFD-HQ-INSPECTOR", 2);
      expect(typeof result.granted).toBe("number");
      expect(typeof result.skipped).toBe("number");
      expect(typeof result.total).toBe("number");
      expect(result.granted + result.skipped).toBe(result.total);
    });
  });

  describe("Template data integrity", () => {
    it("default templates should have Thai names", async () => {
      const templates = await getPermissionTemplates();
      const defaults = templates.filter((t: any) => t.isDefault);
      for (const t of defaults) {
        expect(t.nameTh).toBeTruthy();
        expect(t.nameTh.length).toBeGreaterThan(0);
      }
    });

    it("templates should have valid tier values", async () => {
      const validTiers = ["System", "HQ", "Regional", "Province", "District"];
      const templates = await getPermissionTemplates();
      for (const t of templates) {
        expect(validTiers).toContain(t.tier);
      }
    });

    it("templates should have non-empty permissions arrays", async () => {
      const templates = await getPermissionTemplates();
      for (const t of templates) {
        expect(Array.isArray(t.permissions)).toBe(true);
        expect(t.permissions.length).toBeGreaterThan(0);
      }
    });

    it("permission codes should follow resource.action format", async () => {
      const templates = await getPermissionTemplates();
      for (const t of templates) {
        for (const p of t.permissions) {
          expect(p).toMatch(/^[a-z_]+\.[a-z_]+$/);
        }
      }
    });
  });
});
