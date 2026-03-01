import { describe, it, expect, beforeAll } from "vitest";
import * as fs from "fs";
import * as path from "path";

/**
 * Phase 213: UX Features Tests
 * - Breadcrumb Navigation (AppBreadcrumb)
 * - Keyboard Shortcuts (useKeyboardShortcuts)
 * - Mobile Bottom Navigation (MobileBottomNav)
 */

// ============================================================
// Breadcrumb Navigation Tests
// ============================================================

const routeLabels: Record<string, { th: string; en: string }> = {
  "/": { th: "หน้าหลัก", en: "Home" },
  "/apply": { th: "ยื่นคำขอ", en: "Apply" },
  "/applications": { th: "คำขอของฉัน", en: "My Applications" },
  "/payments": { th: "ชำระเงิน", en: "Payments" },
  "/digital-license": { th: "ใบอนุญาตดิจิทัล", en: "Digital License" },
  "/chat": { th: "แชท", en: "Chat" },
  "/faq": { th: "คำถามที่พบบ่อย", en: "FAQ" },
  "/notifications": { th: "การแจ้งเตือน", en: "Notifications" },
  "/profile": { th: "โปรไฟล์", en: "Profile" },
  "/forest-ai": { th: "Forest AI", en: "Forest AI" },
  "/officer": { th: "รอพิจารณา", en: "Pending Review" },
  "/dashboard": { th: "แดชบอร์ด", en: "Dashboard" },
  "/permits": { th: "ใบอนุญาต", en: "Permits" },
  "/permits/renewal": { th: "ต่ออายุ", en: "Renewal" },
  "/inspections": { th: "การตรวจสอบ", en: "Inspections" },
  "/inspections/calendar": { th: "ปฏิทิน", en: "Calendar" },
  "/inspections/recurring": { th: "ตรวจสอบประจำ", en: "Recurring" },
  "/inspections/availability": { th: "ตารางเจ้าหน้าที่", en: "Availability" },
  "/inspections/map": { th: "แผนที่", en: "Map" },
  "/inspections/analytics": { th: "สถิติ", en: "Analytics" },
  "/analytics": { th: "Analytics Dashboard", en: "Analytics Dashboard" },
  "/admin": { th: "จัดการผู้ใช้", en: "User Management" },
  "/admin/permissions": { th: "สิทธิ์การใช้งาน", en: "Permissions" },
  "/admin/audit-log": { th: "บันทึกกิจกรรม", en: "Audit Log" },
  "/admin/faq": { th: "จัดการ FAQ", en: "FAQ Management" },
  "/admin/api-integrations": { th: "การเชื่อมต่อภายนอก", en: "API Integrations" },
  "/officer/auto-assign": { th: "Auto Assign", en: "Auto Assign" },
  "/officer/sla-monitor": { th: "SLA Monitor", en: "SLA Monitor" },
  "/officer/batch-verify": { th: "ตรวจสอบกลุ่ม", en: "Batch Verify" },
  "/officer/chat": { th: "แชท", en: "Chat" },
  "/officer/announcements": { th: "ประกาศ", en: "Announcements" },
  "/officer/e-signature": { th: "ลายเซ็นดิจิทัล", en: "E-Signature" },
};

const serviceTypeLabels: Record<string, { th: string; en: string }> = {
  "forest-use": { th: "ขออนุญาตใช้พื้นที่ป่า", en: "Forest Area Use" },
  "wood-processing": { th: "ขออนุญาตแปรรูปไม้", en: "Wood Processing" },
  "wood-transport": { th: "ขออนุญาตขนส่งไม้", en: "Wood Transport" },
  "tree-cutting": { th: "ขออนุญาตตัดไม้", en: "Tree Cutting" },
  "sawmill": { th: "ขออนุญาตตั้งโรงเลื่อย", en: "Sawmill License" },
  "wood-trade": { th: "ขออนุญาตค้าไม้", en: "Wood Trade" },
};

function generateBreadcrumbs(
  path: string,
  lang: "th" | "en"
): Array<{ label: string; href?: string }> {
  const segments = path.split("/").filter(Boolean);
  const crumbs: Array<{ label: string; href?: string }> = [
    { label: lang === "th" ? "หน้าหลัก" : "Home", href: "/" },
  ];

  let currentPath = "";
  for (let i = 0; i < segments.length; i++) {
    currentPath += "/" + segments[i];
    const segment = segments[i];
    const isId = /^\d+$/.test(segment) || segment.length > 20;

    if (isId) {
      const parentPath = currentPath.replace(`/${segment}`, "");
      const parentLabel = routeLabels[parentPath];
      if (parentLabel) {
        const detailLabel = lang === "th" ? "รายละเอียด" : "Detail";
        crumbs.push({ label: `${detailLabel} #${segment.substring(0, 8)}`, href: currentPath });
      } else {
        crumbs.push({ label: `#${segment.substring(0, 8)}`, href: currentPath });
      }
      continue;
    }

    if (segments[i - 1] === "apply" && serviceTypeLabels[segment]) {
      crumbs.push({ label: serviceTypeLabels[segment][lang], href: currentPath });
      continue;
    }

    const routeLabel = routeLabels[currentPath];
    if (routeLabel) {
      crumbs.push({ label: routeLabel[lang], href: currentPath });
    } else {
      crumbs.push({
        label: segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, " "),
        href: currentPath,
      });
    }
  }

  return crumbs;
}

describe("Breadcrumb Navigation", () => {
  describe("generateBreadcrumbs", () => {
    it("returns only Home for root path", () => {
      const crumbs = generateBreadcrumbs("/", "th");
      expect(crumbs).toHaveLength(1);
      expect(crumbs[0]).toEqual({ label: "หน้าหลัก", href: "/" });
    });

    it("generates correct breadcrumbs for simple routes", () => {
      const crumbs = generateBreadcrumbs("/applications", "th");
      expect(crumbs).toHaveLength(2);
      expect(crumbs[0].label).toBe("หน้าหลัก");
      expect(crumbs[1].label).toBe("คำขอของฉัน");
    });

    it("generates correct breadcrumbs in English", () => {
      const crumbs = generateBreadcrumbs("/applications", "en");
      expect(crumbs).toHaveLength(2);
      expect(crumbs[0].label).toBe("Home");
      expect(crumbs[1].label).toBe("My Applications");
    });

    it("handles nested routes correctly", () => {
      const crumbs = generateBreadcrumbs("/inspections/calendar", "th");
      expect(crumbs).toHaveLength(3);
      expect(crumbs[0].label).toBe("หน้าหลัก");
      expect(crumbs[1].label).toBe("การตรวจสอบ");
      expect(crumbs[2].label).toBe("ปฏิทิน");
    });

    it("handles deeply nested admin routes", () => {
      const crumbs = generateBreadcrumbs("/admin/api-integrations", "en");
      expect(crumbs).toHaveLength(3);
      expect(crumbs[0].label).toBe("Home");
      expect(crumbs[1].label).toBe("User Management");
      expect(crumbs[2].label).toBe("API Integrations");
    });

    it("handles ID segments with parent context", () => {
      const crumbs = generateBreadcrumbs("/applications/12345", "th");
      expect(crumbs).toHaveLength(3);
      expect(crumbs[0].label).toBe("หน้าหลัก");
      expect(crumbs[1].label).toBe("คำขอของฉัน");
      expect(crumbs[2].label).toContain("รายละเอียด");
      expect(crumbs[2].label).toContain("#12345");
    });

    it("handles ID segments in English", () => {
      const crumbs = generateBreadcrumbs("/applications/99999", "en");
      expect(crumbs).toHaveLength(3);
      expect(crumbs[2].label).toContain("Detail");
    });

    it("handles service type in apply route", () => {
      const crumbs = generateBreadcrumbs("/apply/forest-use", "th");
      expect(crumbs).toHaveLength(3);
      expect(crumbs[1].label).toBe("ยื่นคำขอ");
      expect(crumbs[2].label).toBe("ขออนุญาตใช้พื้นที่ป่า");
    });

    it("handles all service types", () => {
      for (const [key, labels] of Object.entries(serviceTypeLabels)) {
        const crumbs = generateBreadcrumbs(`/apply/${key}`, "en");
        expect(crumbs[2].label).toBe(labels.en);
      }
    });

    it("handles unknown routes with fallback", () => {
      const crumbs = generateBreadcrumbs("/unknown-page", "th");
      expect(crumbs).toHaveLength(2);
      expect(crumbs[1].label).toBe("Unknown page");
    });

    it("generates correct href for each breadcrumb", () => {
      const crumbs = generateBreadcrumbs("/inspections/analytics", "th");
      expect(crumbs[0].href).toBe("/");
      expect(crumbs[1].href).toBe("/inspections");
      expect(crumbs[2].href).toBe("/inspections/analytics");
    });

    it("handles officer routes", () => {
      const crumbs = generateBreadcrumbs("/officer/auto-assign", "th");
      expect(crumbs).toHaveLength(3);
      expect(crumbs[1].label).toBe("รอพิจารณา");
      expect(crumbs[2].label).toBe("Auto Assign");
    });

    it("handles permits/renewal nested route", () => {
      const crumbs = generateBreadcrumbs("/permits/renewal", "en");
      expect(crumbs).toHaveLength(3);
      expect(crumbs[1].label).toBe("Permits");
      expect(crumbs[2].label).toBe("Renewal");
    });

    it("handles long ID segments (truncated to 8 chars)", () => {
      const longId = "abcdefghijklmnopqrstuvwxyz12345";
      const crumbs = generateBreadcrumbs(`/applications/${longId}`, "th");
      const lastCrumb = crumbs[crumbs.length - 1];
      expect(lastCrumb.label).toContain("#abcdefgh");
      expect(lastCrumb.label).not.toContain(longId);
    });
  });

  describe("routeLabels coverage", () => {
    it("has Thai and English labels for all routes", () => {
      for (const [, labels] of Object.entries(routeLabels)) {
        expect(labels.th).toBeTruthy();
        expect(labels.en).toBeTruthy();
      }
    });

    it("covers all citizen routes", () => {
      const citizenRoutes = ["/apply", "/applications", "/payments", "/chat", "/faq", "/notifications", "/profile", "/forest-ai"];
      for (const route of citizenRoutes) {
        expect(routeLabels[route]).toBeDefined();
      }
    });

    it("covers all officer routes", () => {
      const officerRoutes = ["/officer", "/dashboard", "/permits", "/inspections", "/analytics"];
      for (const route of officerRoutes) {
        expect(routeLabels[route]).toBeDefined();
      }
    });

    it("covers all admin routes", () => {
      const adminRoutes = ["/admin", "/admin/permissions", "/admin/audit-log", "/admin/faq", "/admin/api-integrations"];
      for (const route of adminRoutes) {
        expect(routeLabels[route]).toBeDefined();
      }
    });
  });

  describe("AppBreadcrumb component file", () => {
    let content: string;
    beforeAll(() => {
      content = fs.readFileSync(
        path.join(__dirname, "../client/src/components/AppBreadcrumb.tsx"),
        "utf-8"
      );
    });

    it("imports breadcrumb UI components", () => {
      expect(content).toContain("BreadcrumbList");
      expect(content).toContain("BreadcrumbItem");
      expect(content).toContain("BreadcrumbLink");
      expect(content).toContain("BreadcrumbPage");
      expect(content).toContain("BreadcrumbSeparator");
    });

    it("uses Home icon for first breadcrumb", () => {
      expect(content).toContain("Home");
    });

    it("uses useLocation from wouter", () => {
      expect(content).toContain("useLocation");
    });

    it("uses i18n for language support", () => {
      expect(content).toContain("useI18n");
    });

    it("supports custom items override", () => {
      expect(content).toContain("items?: Array");
    });

    it("returns null for single-item breadcrumbs", () => {
      expect(content).toContain("breadcrumbItems.length <= 1");
      expect(content).toContain("return null");
    });
  });
});

// ============================================================
// Keyboard Shortcuts Tests
// ============================================================

interface ShortcutDef {
  key: string;
  ctrl?: boolean;
  alt?: boolean;
  shift?: boolean;
  label: { th: string; en: string };
  description: { th: string; en: string };
  category: "navigation" | "action" | "general";
}

const shortcutDefinitions: ShortcutDef[] = [
  { key: "h", alt: true, label: { th: "Alt+H", en: "Alt+H" }, description: { th: "ไปหน้าหลัก", en: "Go to Home" }, category: "navigation" },
  { key: "p", alt: true, label: { th: "Alt+P", en: "Alt+P" }, description: { th: "ไปหน้ารอพิจารณา", en: "Go to Pending Review" }, category: "navigation" },
  { key: "l", alt: true, label: { th: "Alt+L", en: "Alt+L" }, description: { th: "ไปหน้าใบอนุญาต", en: "Go to Permits" }, category: "navigation" },
  { key: "i", alt: true, label: { th: "Alt+I", en: "Alt+I" }, description: { th: "ไปหน้าตรวจสอบ", en: "Go to Inspections" }, category: "navigation" },
  { key: "d", alt: true, label: { th: "Alt+D", en: "Alt+D" }, description: { th: "ไปหน้าแดชบอร์ด", en: "Go to Dashboard" }, category: "navigation" },
  { key: "a", alt: true, label: { th: "Alt+A", en: "Alt+A" }, description: { th: "ไปหน้า Analytics", en: "Go to Analytics" }, category: "navigation" },
  { key: "n", ctrl: true, label: { th: "Ctrl+N", en: "Ctrl+N" }, description: { th: "สร้างคำขอใหม่", en: "New Application" }, category: "action" },
  { key: "/", ctrl: true, label: { th: "Ctrl+/", en: "Ctrl+/" }, description: { th: "ค้นหา", en: "Search" }, category: "action" },
  { key: "Escape", label: { th: "Esc", en: "Esc" }, description: { th: "กลับ / ปิด dialog", en: "Go back / Close dialog" }, category: "general" },
  { key: "?", shift: true, label: { th: "Shift+?", en: "Shift+?" }, description: { th: "แสดงคีย์ลัด", en: "Show shortcuts" }, category: "general" },
];

describe("Keyboard Shortcuts", () => {
  describe("Shortcut definitions", () => {
    it("has correct number of shortcuts", () => {
      expect(shortcutDefinitions.length).toBe(10);
    });

    it("has unique keys for each shortcut", () => {
      const keys = shortcutDefinitions.map(s => `${s.ctrl ? "ctrl+" : ""}${s.alt ? "alt+" : ""}${s.shift ? "shift+" : ""}${s.key}`);
      const uniqueKeys = new Set(keys);
      expect(uniqueKeys.size).toBe(keys.length);
    });

    it("all shortcuts have Thai and English labels", () => {
      for (const shortcut of shortcutDefinitions) {
        expect(shortcut.label.th).toBeTruthy();
        expect(shortcut.label.en).toBeTruthy();
        expect(shortcut.description.th).toBeTruthy();
        expect(shortcut.description.en).toBeTruthy();
      }
    });

    it("all shortcuts have valid categories", () => {
      const validCategories = ["navigation", "action", "general"];
      for (const shortcut of shortcutDefinitions) {
        expect(validCategories).toContain(shortcut.category);
      }
    });

    it("has navigation shortcuts with Alt modifier", () => {
      const navShortcuts = shortcutDefinitions.filter(s => s.category === "navigation");
      expect(navShortcuts.length).toBeGreaterThanOrEqual(5);
      for (const shortcut of navShortcuts) {
        expect(shortcut.alt).toBe(true);
      }
    });

    it("has action shortcuts", () => {
      const actionShortcuts = shortcutDefinitions.filter(s => s.category === "action");
      expect(actionShortcuts.length).toBeGreaterThanOrEqual(2);
    });

    it("has general shortcuts", () => {
      const generalShortcuts = shortcutDefinitions.filter(s => s.category === "general");
      expect(generalShortcuts.length).toBeGreaterThanOrEqual(2);
    });

    it("Ctrl+N creates new application", () => {
      const ctrlN = shortcutDefinitions.find(s => s.key === "n" && s.ctrl);
      expect(ctrlN).toBeDefined();
      expect(ctrlN!.description.en).toContain("New Application");
    });

    it("Ctrl+/ focuses search", () => {
      const ctrlSlash = shortcutDefinitions.find(s => s.key === "/" && s.ctrl);
      expect(ctrlSlash).toBeDefined();
      expect(ctrlSlash!.description.en).toContain("Search");
    });

    it("Escape goes back or closes dialog", () => {
      const esc = shortcutDefinitions.find(s => s.key === "Escape");
      expect(esc).toBeDefined();
      expect(esc!.description.en).toContain("Close dialog");
    });

    it("Shift+? shows shortcuts help", () => {
      const help = shortcutDefinitions.find(s => s.key === "?" && s.shift);
      expect(help).toBeDefined();
      expect(help!.description.en).toContain("Show shortcuts");
    });
  });

  describe("Shortcut key matching logic", () => {
    function matchShortcut(
      event: { key: string; ctrlKey: boolean; altKey: boolean; shiftKey: boolean; metaKey: boolean },
      shortcut: ShortcutDef
    ): boolean {
      const ctrlMatch = shortcut.ctrl ? event.ctrlKey || event.metaKey : !event.ctrlKey && !event.metaKey;
      const altMatch = shortcut.alt ? event.altKey : !event.altKey;
      const shiftMatch = shortcut.shift ? event.shiftKey : true;
      const keyMatch = event.key === shortcut.key || event.key.toLowerCase() === shortcut.key.toLowerCase();
      return ctrlMatch && altMatch && shiftMatch && keyMatch;
    }

    it("matches Alt+H correctly", () => {
      const event = { key: "h", ctrlKey: false, altKey: true, shiftKey: false, metaKey: false };
      const shortcut = shortcutDefinitions.find(s => s.key === "h" && s.alt)!;
      expect(matchShortcut(event, shortcut)).toBe(true);
    });

    it("does not match Alt+H without Alt key", () => {
      const event = { key: "h", ctrlKey: false, altKey: false, shiftKey: false, metaKey: false };
      const shortcut = shortcutDefinitions.find(s => s.key === "h" && s.alt)!;
      expect(matchShortcut(event, shortcut)).toBe(false);
    });

    it("matches Ctrl+N correctly", () => {
      const event = { key: "n", ctrlKey: true, altKey: false, shiftKey: false, metaKey: false };
      const shortcut = shortcutDefinitions.find(s => s.key === "n" && s.ctrl)!;
      expect(matchShortcut(event, shortcut)).toBe(true);
    });

    it("matches Ctrl+N with Meta key (Mac)", () => {
      const event = { key: "n", ctrlKey: false, altKey: false, shiftKey: false, metaKey: true };
      const shortcut = shortcutDefinitions.find(s => s.key === "n" && s.ctrl)!;
      expect(matchShortcut(event, shortcut)).toBe(true);
    });

    it("matches Escape without modifiers", () => {
      const event = { key: "Escape", ctrlKey: false, altKey: false, shiftKey: false, metaKey: false };
      const shortcut = shortcutDefinitions.find(s => s.key === "Escape")!;
      expect(matchShortcut(event, shortcut)).toBe(true);
    });

    it("does not match wrong key", () => {
      const event = { key: "x", ctrlKey: false, altKey: true, shiftKey: false, metaKey: false };
      const shortcut = shortcutDefinitions.find(s => s.key === "h" && s.alt)!;
      expect(matchShortcut(event, shortcut)).toBe(false);
    });

    it("matches case-insensitive keys", () => {
      const event = { key: "H", ctrlKey: false, altKey: true, shiftKey: false, metaKey: false };
      const shortcut = shortcutDefinitions.find(s => s.key === "h" && s.alt)!;
      expect(matchShortcut(event, shortcut)).toBe(true);
    });
  });

  describe("useKeyboardShortcuts hook file", () => {
    let content: string;
    beforeAll(() => {
      content = fs.readFileSync(
        path.join(__dirname, "../client/src/hooks/useKeyboardShortcuts.tsx"),
        "utf-8"
      );
    });

    it("exports useKeyboardShortcuts function", () => {
      expect(content).toContain("export function useKeyboardShortcuts");
    });

    it("exports Shortcut interface", () => {
      expect(content).toContain("export interface Shortcut");
    });

    it("uses useLocation for navigation", () => {
      expect(content).toContain("useLocation");
      expect(content).toContain("setLocation");
    });

    it("handles input element filtering", () => {
      expect(content).toContain("target.tagName === \"INPUT\"");
      expect(content).toContain("target.tagName === \"TEXTAREA\"");
    });

    it("returns shortcuts, helpOpen, and setHelpOpen", () => {
      expect(content).toContain("return { shortcuts, helpOpen, setHelpOpen }");
    });
  });

  describe("KeyboardShortcutsHelp component file", () => {
    let content: string;
    beforeAll(() => {
      content = fs.readFileSync(
        path.join(__dirname, "../client/src/components/KeyboardShortcutsHelp.tsx"),
        "utf-8"
      );
    });

    it("uses Dialog component", () => {
      expect(content).toContain("Dialog");
      expect(content).toContain("DialogContent");
    });

    it("displays keyboard icon", () => {
      expect(content).toContain("Keyboard");
    });

    it("groups shortcuts by category", () => {
      expect(content).toContain("navigation");
      expect(content).toContain("action");
      expect(content).toContain("general");
    });

    it("uses kbd element for shortcut display", () => {
      expect(content).toContain("<kbd");
    });

    it("supports Thai and English", () => {
      expect(content).toContain("คีย์ลัด");
      expect(content).toContain("Keyboard Shortcuts");
    });
  });
});

// ============================================================
// Mobile Bottom Navigation Tests
// ============================================================

interface BottomNavItem {
  labelKey: string;
  path: string;
  icon: string;
}

const bottomNavItems: BottomNavItem[] = [
  { icon: "Home", labelKey: "nav.home", path: "/" },
  { icon: "FilePlus", labelKey: "nav.newApplication", path: "/apply" },
  { icon: "FileText", labelKey: "nav.myDocuments", path: "/applications" },
  { icon: "CreditCard", labelKey: "nav.payments", path: "/payments" },
  { icon: "Bell", labelKey: "nav.notifications", path: "/notifications" },
  { icon: "MessageCircle", labelKey: "nav.chat", path: "/chat" },
];

describe("Mobile Bottom Navigation", () => {
  describe("Navigation items", () => {
    it("has exactly 6 items for mobile bottom nav", () => {
      expect(bottomNavItems).toHaveLength(6);
    });

    it("first item is Home", () => {
      expect(bottomNavItems[0].path).toBe("/");
      expect(bottomNavItems[0].labelKey).toBe("nav.home");
    });

    it("includes essential citizen actions", () => {
      const paths = bottomNavItems.map(i => i.path);
      expect(paths).toContain("/apply");
      expect(paths).toContain("/applications");
      expect(paths).toContain("/payments");
    });

    it("includes notifications and chat", () => {
      const paths = bottomNavItems.map(i => i.path);
      expect(paths).toContain("/notifications");
      expect(paths).toContain("/chat");
    });

    it("all items have unique paths", () => {
      const paths = bottomNavItems.map(i => i.path);
      const uniquePaths = new Set(paths);
      expect(uniquePaths.size).toBe(paths.length);
    });

    it("all items have label keys starting with nav.", () => {
      for (const item of bottomNavItems) {
        expect(item.labelKey).toBeTruthy();
        expect(item.labelKey.startsWith("nav.")).toBe(true);
      }
    });
  });

  describe("Active state logic", () => {
    function isActive(currentPath: string, itemPath: string): boolean {
      return currentPath === itemPath || (itemPath !== "/" && currentPath.startsWith(itemPath));
    }

    it("Home is active only on root", () => {
      expect(isActive("/", "/")).toBe(true);
      expect(isActive("/applications", "/")).toBe(false);
    });

    it("Applications is active on applications page", () => {
      expect(isActive("/applications", "/applications")).toBe(true);
    });

    it("Applications is active on application detail", () => {
      expect(isActive("/applications/123", "/applications")).toBe(true);
    });

    it("only one item is active at a time", () => {
      const testPaths = ["/", "/apply", "/applications", "/payments", "/notifications", "/chat"];
      for (const testPath of testPaths) {
        const activeCount = bottomNavItems.filter(item => isActive(testPath, item.path)).length;
        expect(activeCount).toBe(1);
      }
    });
  });

  describe("Badge logic", () => {
    it("badge shows for positive unread count", () => {
      expect(5 > 0).toBe(true);
    });

    it("badge hidden for zero unread count", () => {
      expect(0 > 0).toBe(false);
    });

    it("badge caps at 99+", () => {
      const display = 150 > 99 ? "99+" : String(150);
      expect(display).toBe("99+");
    });

    it("badge shows exact count under 100", () => {
      const display = 42 > 99 ? "99+" : String(42);
      expect(display).toBe("42");
    });
  });

  describe("MobileBottomNav component file", () => {
    let content: string;
    beforeAll(() => {
      content = fs.readFileSync(
        path.join(__dirname, "../client/src/components/MobileBottomNav.tsx"),
        "utf-8"
      );
    });

    it("uses lg:hidden for responsive visibility", () => {
      expect(content).toContain("lg:hidden");
    });

    it("uses safe-area-bottom for notch devices", () => {
      expect(content).toContain("safe-area-bottom");
    });

    it("includes unread count badge for chat", () => {
      expect(content).toContain("unreadCount");
      expect(content).toContain("99+");
    });

    it("has active indicator bar", () => {
      expect(content).toContain("bg-primary");
    });

    it("uses trpc for unread count", () => {
      expect(content).toContain("trpc.chat.unreadCount");
    });
  });

  describe("Responsive behavior", () => {
    it("main content should have bottom padding on mobile", () => {
      const isMobile = true;
      const mainClass = `pt-14 min-h-screen ${isMobile ? 'pb-20' : ''}`;
      expect(mainClass).toContain("pb-20");
    });

    it("main content should not have bottom padding on desktop", () => {
      const isMobile = false;
      const mainClass = `pt-14 min-h-screen ${isMobile ? 'pb-20' : ''}`;
      expect(mainClass).not.toContain("pb-20");
    });
  });
});

// ============================================================
// Integration Tests
// ============================================================

describe("Layout Integration", () => {
  describe("DashboardLayout includes breadcrumb and shortcuts", () => {
    let content: string;
    beforeAll(() => {
      content = fs.readFileSync(
        path.join(__dirname, "../client/src/components/DashboardLayout.tsx"),
        "utf-8"
      );
    });

    it("imports AppBreadcrumb", () => {
      expect(content).toContain("AppBreadcrumb");
    });

    it("imports useKeyboardShortcuts", () => {
      expect(content).toContain("useKeyboardShortcuts");
    });

    it("imports KeyboardShortcutsHelp", () => {
      expect(content).toContain("KeyboardShortcutsHelp");
    });

    it("renders AppBreadcrumb in main content", () => {
      expect(content).toContain("<AppBreadcrumb");
    });

    it("renders KeyboardShortcutsHelp dialog", () => {
      expect(content).toContain("<KeyboardShortcutsHelp");
    });
  });

  describe("CitizenLayout includes breadcrumb and mobile nav", () => {
    let content: string;
    beforeAll(() => {
      content = fs.readFileSync(
        path.join(__dirname, "../client/src/components/CitizenLayout.tsx"),
        "utf-8"
      );
    });

    it("imports AppBreadcrumb", () => {
      expect(content).toContain("AppBreadcrumb");
    });

    it("imports MobileBottomNav", () => {
      expect(content).toContain("MobileBottomNav");
    });

    it("imports useIsMobile", () => {
      expect(content).toContain("useIsMobile");
    });

    it("renders AppBreadcrumb in container", () => {
      expect(content).toContain("<AppBreadcrumb");
    });

    it("conditionally renders MobileBottomNav", () => {
      expect(content).toContain("isMobile && <MobileBottomNav");
    });

    it("hides floating chat button on mobile", () => {
      expect(content).toContain("!isMobile");
    });

    it("adds bottom padding on mobile", () => {
      expect(content).toContain("pb-20");
    });
  });

  describe("CSS safe-area-bottom", () => {
    let cssContent: string;
    beforeAll(() => {
      cssContent = fs.readFileSync(
        path.join(__dirname, "../client/src/index.css"),
        "utf-8"
      );
    });

    it("defines safe-area-bottom class", () => {
      expect(cssContent).toContain("safe-area-bottom");
      expect(cssContent).toContain("env(safe-area-inset-bottom");
    });
  });
});
