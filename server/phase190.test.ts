import { describe, it, expect } from "vitest";

// Test the helpContent data structure
describe("Help Content Data Structure", () => {
  it("should have help content module importable", async () => {
    // Verify the help content file exists and has correct structure
    const fs = await import("fs");
    const path = await import("path");
    const helpContentPath = path.resolve(__dirname, "../client/src/lib/helpContent.ts");
    const exists = fs.existsSync(helpContentPath);
    expect(exists).toBe(true);
  });

  it("should have HelpGuide component file", async () => {
    const fs = await import("fs");
    const path = await import("path");
    const componentPath = path.resolve(__dirname, "../client/src/components/HelpGuide.tsx");
    const exists = fs.existsSync(componentPath);
    expect(exists).toBe(true);
  });

  it("should have help content with correct TypeScript structure", async () => {
    const fs = await import("fs");
    const path = await import("path");
    const helpContentPath = path.resolve(__dirname, "../client/src/lib/helpContent.ts");
    const content = fs.readFileSync(helpContentPath, "utf-8");
    
    // Verify it exports getHelpForPath function
    expect(content).toContain("export function getHelpForPath");
    // Verify it exports PageHelp interface
    expect(content).toContain("export interface PageHelp");
    // Verify bilingual support (th/en)
    expect(content).toContain("th:");
    expect(content).toContain("en:");
  });

  it("should have help content for all major citizen pages", async () => {
    const fs = await import("fs");
    const path = await import("path");
    const helpContentPath = path.resolve(__dirname, "../client/src/lib/helpContent.ts");
    const content = fs.readFileSync(helpContentPath, "utf-8");
    
    // Check for key citizen pages
    const citizenPages = [
      "/",           // Home
      "/apply",      // New Application
      "/applications", // My Applications
      "/payments",   // Payments
      "/notifications", // Notifications
      "/forest-ai",  // Forest AI
      "/profile",    // Profile
    ];
    
    for (const page of citizenPages) {
      expect(content).toContain(`"${page}"`);
    }
  });

  it("should have help content for officer dashboard pages", async () => {
    const fs = await import("fs");
    const path = await import("path");
    const helpContentPath = path.resolve(__dirname, "../client/src/lib/helpContent.ts");
    const content = fs.readFileSync(helpContentPath, "utf-8");
    
    // Check for key officer pages
    const officerPages = [
      "/dashboard",
      "/officer",
    ];
    
    for (const page of officerPages) {
      expect(content).toContain(`"${page}"`);
    }
  });

  it("should have steps array in each help entry", async () => {
    const fs = await import("fs");
    const path = await import("path");
    const helpContentPath = path.resolve(__dirname, "../client/src/lib/helpContent.ts");
    const content = fs.readFileSync(helpContentPath, "utf-8");
    
    // Verify steps structure
    expect(content).toContain("steps:");
    expect(content).toContain("title:");
    expect(content).toContain("description:");
  });

  it("should have tips in help entries", async () => {
    const fs = await import("fs");
    const path = await import("path");
    const helpContentPath = path.resolve(__dirname, "../client/src/lib/helpContent.ts");
    const content = fs.readFileSync(helpContentPath, "utf-8");
    
    // Verify tips structure
    expect(content).toContain("tips:");
  });

  it("should have HelpGuide integrated in CitizenLayout", async () => {
    const fs = await import("fs");
    const path = await import("path");
    const layoutPath = path.resolve(__dirname, "../client/src/components/CitizenLayout.tsx");
    const content = fs.readFileSync(layoutPath, "utf-8");
    
    expect(content).toContain("import { HelpGuide }");
    expect(content).toContain("<HelpGuide");
  });

  it("should have HelpGuide integrated in DashboardLayout", async () => {
    const fs = await import("fs");
    const path = await import("path");
    const layoutPath = path.resolve(__dirname, "../client/src/components/DashboardLayout.tsx");
    const content = fs.readFileSync(layoutPath, "utf-8");
    
    expect(content).toContain("import { HelpGuide }");
    expect(content).toContain("<HelpGuide");
  });
});
