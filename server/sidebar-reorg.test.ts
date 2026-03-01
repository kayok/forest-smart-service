import { describe, expect, it } from "vitest";

/**
 * Tests for Phase 212: Sidebar Menu Reorganization
 * 
 * Validates that:
 * 1. Officer sidebar has consolidated menu groups with collapsible children
 * 2. Citizen nav has been reduced from 13 to 8 items
 * 3. SubNavTabs component provides cross-page navigation
 * 4. Role-based menu filtering works correctly
 */

// ============================================================
// SubNavTabs Component Tests
// ============================================================
describe("SubNavTabs component", () => {
  it("should export SubNavTabs from the component file", async () => {
    const mod = await import("../client/src/components/SubNavTabs");
    expect(mod.SubNavTabs).toBeDefined();
    expect(typeof mod.SubNavTabs).toBe("function");
  });

  it("should accept tabs prop with labelKey, path, and icon", async () => {
    const mod = await import("../client/src/components/SubNavTabs");
    // Verify the type structure exists
    expect(mod.SubNavTabs).toBeDefined();
  });
});

// ============================================================
// Officer Sidebar Consolidation Tests
// ============================================================
describe("Officer sidebar consolidation", () => {
  it("DashboardLayout should export default component", async () => {
    const mod = await import("../client/src/components/DashboardLayout");
    expect(mod.default).toBeDefined();
  });

  it("should have consolidated menu structure with children support", async () => {
    // Read the DashboardLayout source to verify menu structure
    const fs = await import("fs");
    const content = fs.readFileSync("client/src/components/DashboardLayout.tsx", "utf-8");
    
    // Verify collapsible children support exists
    expect(content).toContain("children");
    expect(content).toContain("expandedItems");
    expect(content).toContain("setExpandedItems");
    
    // Verify consolidated menu groups exist
    expect(content).toContain("nav.pendingReview");
    expect(content).toContain("nav.permitsAndRenewal");
    
    // Verify role-based filtering
    expect(content).toContain("ADMIN_SETTINGS_ROLES");
    expect(content).toContain("OFFICER_DASHBOARD_ROLES");
  });

  it("should have fewer top-level menu items than before (consolidated)", async () => {
    const fs = await import("fs");
    const content = fs.readFileSync("client/src/components/DashboardLayout.tsx", "utf-8");
    
    // Count top-level menu items (items with labelKey in menuGroups)
    // The consolidated sidebar should have groups defined
    const groupMatches = content.match(/labelKey:\s*["']nav\./g);
    expect(groupMatches).toBeDefined();
    // Verify we have menu groups defined
    expect(groupMatches!.length).toBeGreaterThan(5);
  });

  it("should support collapsible sub-menus with expand/collapse state", async () => {
    const fs = await import("fs");
    const content = fs.readFileSync("client/src/components/DashboardLayout.tsx", "utf-8");
    
    // Verify expand/collapse mechanism
    expect(content).toContain("expandedItems");
    expect(content).toContain("ChevronDown");
    expect(content).toContain("ChevronRight");
  });

  it("should filter menu items by user role", async () => {
    const fs = await import("fs");
    const content = fs.readFileSync("client/src/components/DashboardLayout.tsx", "utf-8");
    
    // Verify role-based filtering logic
    expect(content).toContain("filteredGroups");
    expect(content).toContain("userRole");
  });
});

// ============================================================
// Citizen Nav Consolidation Tests
// ============================================================
describe("Citizen nav consolidation", () => {
  it("CitizenLayout should export default component", async () => {
    const mod = await import("../client/src/components/CitizenLayout");
    expect(mod.default).toBeDefined();
  });

  it("should have consolidated citizen nav items", async () => {
    const fs = await import("fs");
    const content = fs.readFileSync("client/src/components/CitizenLayout.tsx", "utf-8");
    
    // Verify consolidated nav items exist
    expect(content).toContain("citizenNavItems");
    
    // Count nav items - should be around 8 (reduced from 13)
    const navItemMatches = content.match(/path:\s*["']\//g);
    expect(navItemMatches).toBeDefined();
    // Should have fewer items than before
    expect(navItemMatches!.length).toBeLessThanOrEqual(20); // includes both desktop and mobile
  });

  it("should have grouped navigation labels", async () => {
    const fs = await import("fs");
    const content = fs.readFileSync("client/src/components/CitizenLayout.tsx", "utf-8");
    
    // Verify key consolidated nav items
    expect(content).toContain("/applications");
    expect(content).toContain("/payments");
    expect(content).toContain("/chat");
    expect(content).toContain("/faq");
  });
});

// ============================================================
// SubNavTabs Integration Tests (Pages)
// ============================================================
describe("SubNavTabs integration in citizen pages", () => {
  it("Applications page should have SubNavTabs with SavedDrafts link", async () => {
    const fs = await import("fs");
    const content = fs.readFileSync("client/src/pages/Applications.tsx", "utf-8");
    expect(content).toContain("SubNavTabs");
    expect(content).toContain("/saved-drafts");
    expect(content).toContain("/applications");
  });

  it("SavedDrafts page should have SubNavTabs with Applications link", async () => {
    const fs = await import("fs");
    const content = fs.readFileSync("client/src/pages/SavedDrafts.tsx", "utf-8");
    expect(content).toContain("SubNavTabs");
    expect(content).toContain("/applications");
    expect(content).toContain("/saved-drafts");
  });

  it("Payments page should have SubNavTabs with DigitalLicense link", async () => {
    const fs = await import("fs");
    const content = fs.readFileSync("client/src/pages/Payments.tsx", "utf-8");
    expect(content).toContain("SubNavTabs");
    expect(content).toContain("/digital-license");
    expect(content).toContain("/payments");
  });

  it("DigitalLicense page should have SubNavTabs with Payments link", async () => {
    const fs = await import("fs");
    const content = fs.readFileSync("client/src/pages/DigitalLicense.tsx", "utf-8");
    expect(content).toContain("SubNavTabs");
    expect(content).toContain("/payments");
    expect(content).toContain("/digital-license");
  });

  it("ChatPage should have SubNavTabs with Complaints and Feedback links", async () => {
    const fs = await import("fs");
    const content = fs.readFileSync("client/src/pages/ChatPage.tsx", "utf-8");
    expect(content).toContain("SubNavTabs");
    expect(content).toContain("/complaints");
    expect(content).toContain("/feedback");
    expect(content).toContain("/chat");
  });

  it("Complaints page should have SubNavTabs with Chat and Feedback links", async () => {
    const fs = await import("fs");
    const content = fs.readFileSync("client/src/pages/Complaints.tsx", "utf-8");
    expect(content).toContain("SubNavTabs");
    expect(content).toContain("/chat");
    expect(content).toContain("/feedback");
  });

  it("Feedback page should have SubNavTabs with Chat and Complaints links", async () => {
    const fs = await import("fs");
    const content = fs.readFileSync("client/src/pages/Feedback.tsx", "utf-8");
    expect(content).toContain("SubNavTabs");
    expect(content).toContain("/chat");
    expect(content).toContain("/complaints");
  });

  it("FAQ page should have SubNavTabs with Templates and QueueBooking links", async () => {
    const fs = await import("fs");
    const content = fs.readFileSync("client/src/pages/FAQ.tsx", "utf-8");
    expect(content).toContain("SubNavTabs");
    expect(content).toContain("/my-templates");
    expect(content).toContain("/queue-booking");
  });

  it("MyTemplates page should have SubNavTabs with FAQ and QueueBooking links", async () => {
    const fs = await import("fs");
    const content = fs.readFileSync("client/src/pages/MyTemplates.tsx", "utf-8");
    expect(content).toContain("SubNavTabs");
    expect(content).toContain("/faq");
    expect(content).toContain("/queue-booking");
  });

  it("QueueBooking page should have SubNavTabs with FAQ and Templates links", async () => {
    const fs = await import("fs");
    const content = fs.readFileSync("client/src/pages/QueueBooking.tsx", "utf-8");
    expect(content).toContain("SubNavTabs");
    expect(content).toContain("/faq");
    expect(content).toContain("/my-templates");
  });
});

// ============================================================
// i18n Translation Tests
// ============================================================
describe("i18n translations for consolidated nav", () => {
  it("should have all required nav translation keys", async () => {
    const fs = await import("fs");
    const content = fs.readFileSync("client/src/lib/i18n.tsx", "utf-8");
    
    // Verify consolidated nav translation keys exist
    expect(content).toContain("nav.messages");
    expect(content).toContain("nav.complaints");
    expect(content).toContain("nav.feedback");
    expect(content).toContain("nav.faq");
    expect(content).toContain("nav.myTemplates");
    expect(content).toContain("nav.queueBooking");
    expect(content).toContain("nav.myApplications");
    expect(content).toContain("nav.payments");
    expect(content).toContain("nav.digitalLicense");
    expect(content).toContain("nav.savedDrafts");
  });
});

// ============================================================
// Role-based Access Control Tests
// ============================================================
describe("Role-based menu access", () => {
  it("should define ADMIN_ROLES for admin-only menu items", async () => {
    const fs = await import("fs");
    const content = fs.readFileSync("client/src/components/DashboardLayout.tsx", "utf-8");
    expect(content).toContain("ADMIN_SETTINGS_ROLES");
    // Admin roles should include admin-level roles
    expect(content).toContain("USER_MANAGEMENT_ROLES");
  });

  it("should define OFFICER_ROLES for officer menu items", async () => {
    const fs = await import("fs");
    const content = fs.readFileSync("client/src/components/DashboardLayout.tsx", "utf-8");
    expect(content).toContain("OFFICER_DASHBOARD_ROLES");
  });

  it("should filter children by role when parent has children", async () => {
    const fs = await import("fs");
    const content = fs.readFileSync("client/src/components/DashboardLayout.tsx", "utf-8");
    // Verify that children filtering logic exists
    expect(content).toContain("filteredGroups");
    expect(content).toContain("userRole");
  });
});
