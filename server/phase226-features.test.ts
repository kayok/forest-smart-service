import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { join } from "path";

const ROOT = join(__dirname, "..");

function readFile(relativePath: string): string {
  return readFileSync(join(ROOT, relativePath), "utf-8");
}

describe("Phase 226: Home Sidebar + Broken Links Fix", () => {
  describe("Home.tsx authenticated dashboard routing", () => {
    const homeContent = readFile("client/src/pages/Home.tsx");

    it("imports DashboardLayout for officer sidebar", () => {
      expect(homeContent).toContain('import DashboardLayout from "@/components/DashboardLayout"');
    });

    it("imports CitizenLayout for citizen top nav", () => {
      expect(homeContent).toContain('import CitizenLayout from "@/components/CitizenLayout"');
    });

    it("wraps OfficerDashboard in DashboardLayout", () => {
      expect(homeContent).toContain("<DashboardLayout>");
      expect(homeContent).toContain("<OfficerDashboard");
      expect(homeContent).toContain("</DashboardLayout>");
      // Verify OfficerDashboard is inside DashboardLayout
      const dlStart = homeContent.indexOf("<DashboardLayout>");
      const dlEnd = homeContent.indexOf("</DashboardLayout>");
      const odStart = homeContent.indexOf("<OfficerDashboard");
      expect(odStart).toBeGreaterThan(dlStart);
      expect(odStart).toBeLessThan(dlEnd);
    });

    it("wraps CitizenDashboard in CitizenLayout", () => {
      expect(homeContent).toContain("<CitizenLayout>");
      expect(homeContent).toContain("<CitizenDashboard");
      expect(homeContent).toContain("</CitizenLayout>");
      // Verify CitizenDashboard is inside CitizenLayout
      const clStart = homeContent.indexOf("<CitizenLayout>");
      const clEnd = homeContent.indexOf("</CitizenLayout>");
      const cdStart = homeContent.indexOf("<CitizenDashboard");
      expect(cdStart).toBeGreaterThan(clStart);
      expect(cdStart).toBeLessThan(clEnd);
    });
  });

  describe("CitizenDashboard has no broken links", () => {
    const content = readFile("client/src/components/CitizenDashboard.tsx");

    it("does not reference /my-applications", () => {
      expect(content).not.toContain("/my-applications");
    });

    it("does not reference /my-permits", () => {
      expect(content).not.toContain("/my-permits");
    });

    it("does not reference /my-payments", () => {
      expect(content).not.toContain("/my-payments");
    });

    it("uses /applications for application links", () => {
      expect(content).toContain('"/applications"');
    });

    it("uses /digital-license for permit links", () => {
      expect(content).toContain('"/digital-license"');
    });

    it("uses /payments for payment links", () => {
      expect(content).toContain('"/payments"');
    });
  });

  describe("OfficerDashboard has no broken links", () => {
    const content = readFile("client/src/components/OfficerDashboard.tsx");

    it("does not reference /officer/applications (without :id)", () => {
      // Should use /officer instead
      expect(content).not.toMatch(/\/officer\/applications[^/]/);
      expect(content).not.toMatch(/\/officer\/applications"/);
    });

    it("does not reference /officer/document-verification", () => {
      expect(content).not.toContain("/officer/document-verification");
    });

    it("does not reference /officer/inspections", () => {
      expect(content).not.toContain("/officer/inspections");
    });

    it("does not reference /officer/reports", () => {
      expect(content).not.toContain("/officer/reports");
    });

    it("uses /officer for pending review links", () => {
      expect(content).toContain('"/officer"');
    });

    it("uses /inspections for inspection links", () => {
      expect(content).toContain('"/inspections"');
    });

    it("uses /reports for report links", () => {
      expect(content).toContain('"/reports"');
    });

    it("uses /officer/batch-verify for document verification", () => {
      expect(content).toContain('"/officer/batch-verify"');
    });

    it("uses /officer/sla-monitor for SLA links", () => {
      expect(content).toContain('"/officer/sla-monitor"');
    });
  });

  describe("App.tsx route definitions cover all links", () => {
    const appContent = readFile("client/src/App.tsx");

    const requiredRoutes = [
      "/",
      "/apply",
      "/applications",
      "/payments",
      "/notifications",
      "/forest-ai",
      "/profile",
      "/faq",
      "/feedback",
      "/chat",
      "/officer",
      "/dashboard",
      "/permits",
      "/reports",
      "/inspections",
      "/admin",
      "/analytics",
      "/digital-license",
      "/saved-drafts",
      "/officer/batch-verify",
      "/officer/sla-monitor",
      "/officer/auto-assign",
    ];

    for (const route of requiredRoutes) {
      it(`has route definition for ${route}`, () => {
        expect(appContent).toContain(`path={"${route}"}`);
      });
    }
  });

  describe("AppBreadcrumb has no broken entries", () => {
    const content = readFile("client/src/components/AppBreadcrumb.tsx");

    it("does not have /officer/applications breadcrumb", () => {
      expect(content).not.toContain('"/officer/applications"');
    });
  });

  describe("No broken links remain in codebase", () => {
    const filesToCheck = [
      "client/src/components/CitizenDashboard.tsx",
      "client/src/components/OfficerDashboard.tsx",
      "client/src/components/AppBreadcrumb.tsx",
    ];

    const brokenPatterns = [
      "/my-applications",
      "/my-permits",
      "/my-payments",
      "/officer/document-verification",
    ];

    for (const file of filesToCheck) {
      const content = readFile(file);
      for (const pattern of brokenPatterns) {
        it(`${file} does not contain broken link ${pattern}`, () => {
          expect(content).not.toContain(pattern);
        });
      }
    }
  });
});
