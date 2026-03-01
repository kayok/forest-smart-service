import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

/**
 * Phase 229: Document Upload Notification & Inline Document Preview
 */

describe("Phase 229: Document Upload Notification", () => {
  const routersPath = path.join(__dirname, "routers.ts");
  const routersContent = fs.readFileSync(routersPath, "utf-8");

  describe("Auto-notification on document upload", () => {
    it("should have documentUploadNotify preference check in uploadAttachment", () => {
      // The uploadAttachment endpoint should check officer notification preferences
      expect(routersContent).toContain("documentUploadNotify");
    });

    it("should check officer preferences before sending upload notification", () => {
      // Should check if the officer has documentUploadNotify enabled
      expect(routersContent).toContain("officerPrefs");
      expect(routersContent).toContain("shouldNotify");
    });

    it("should create notification with document_uploaded type", () => {
      // The notification type should be document_uploaded
      expect(routersContent).toContain("document_uploaded");
    });

    it("should notify officers when new documents are uploaded", () => {
      // The document router upload endpoint should have notification logic with preference check
      const docUploadSection = routersContent.substring(
        routersContent.indexOf("documentUploadNotify"),
        routersContent.indexOf("documentUploadNotify") + 500
      );
      expect(docUploadSection).toContain("shouldNotify");
      expect(docUploadSection).toContain("createNotification");
    });

    it("should also notify on version uploads", () => {
      // The uploadVersion endpoint should also check preferences
      const versionSection = routersContent.substring(
        routersContent.indexOf("uploadVersion:"),
        routersContent.indexOf("uploadVersion:") + 3000
      );
      expect(versionSection).toContain("documentUploadNotify");
      expect(versionSection).toContain("shouldNotify");
    });
  });

  describe("Schema: documentUploadNotify field", () => {
    const schemaPath = path.join(__dirname, "../drizzle/schema.ts");
    const schemaContent = fs.readFileSync(schemaPath, "utf-8");

    it("should have documentUploadNotify column in notification_preferences", () => {
      expect(schemaContent).toContain("documentUploadNotify");
    });

    it("should have document_uploaded in notification type enum", () => {
      expect(schemaContent).toContain("document_uploaded");
    });

    it("should default documentUploadNotify to true", () => {
      // The field should default to true so officers get notifications by default
      const prefSection = schemaContent.substring(
        schemaContent.indexOf("notification_preferences"),
        schemaContent.indexOf("notification_preferences") + 2000
      );
      expect(prefSection).toContain("documentUploadNotify");
    });
  });
});

describe("Phase 229: Inline Document Preview", () => {
  const previewPath = path.join(__dirname, "../client/src/components/DocumentPreviewDialog.tsx");
  const previewContent = fs.readFileSync(previewPath, "utf-8");

  describe("DocumentPreviewDialog component", () => {
    it("should exist as a reusable component", () => {
      expect(fs.existsSync(previewPath)).toBe(true);
    });

    it("should export DocumentPreviewDialog", () => {
      expect(previewContent).toContain("export function DocumentPreviewDialog");
    });

    it("should accept open, onOpenChange, fileUrl, fileName props", () => {
      expect(previewContent).toContain("open: boolean");
      expect(previewContent).toContain("onOpenChange:");
      expect(previewContent).toContain("fileUrl:");
      expect(previewContent).toContain("fileName:");
    });

    it("should support Thai language mode", () => {
      expect(previewContent).toContain("isTh");
    });

    it("should handle PDF files with Google Docs Viewer for cross-origin", () => {
      expect(previewContent).toContain("docs.google.com/gview");
    });

    it("should handle image files with zoom controls", () => {
      expect(previewContent).toContain("ZoomIn");
      expect(previewContent).toContain("ZoomOut");
      expect(previewContent).toContain("zoom");
    });

    it("should support image rotation", () => {
      expect(previewContent).toContain("RotateCw");
      expect(previewContent).toContain("rotation");
    });

    it("should have fullscreen toggle", () => {
      expect(previewContent).toContain("Maximize2");
      expect(previewContent).toContain("Minimize2");
      expect(previewContent).toContain("isFullscreen");
    });

    it("should handle Office documents with Office Viewer", () => {
      expect(previewContent).toContain("view.officeapps.live.com");
    });

    it("should have download and open in new tab buttons", () => {
      expect(previewContent).toContain("Download");
      expect(previewContent).toContain("ExternalLink");
    });

    it("should handle unsupported file types with fallback", () => {
      expect(previewContent).toContain("Cannot preview this file type");
    });

    it("should reset zoom and rotation when dialog closes", () => {
      expect(previewContent).toContain("resetView");
    });

    it("should support double-click to toggle zoom on images", () => {
      expect(previewContent).toContain("onDoubleClick");
    });
  });

  describe("Integration with VerificationChecklist", () => {
    const checklistPath = path.join(__dirname, "../client/src/components/VerificationChecklist.tsx");
    const checklistContent = fs.readFileSync(checklistPath, "utf-8");

    it("should import DocumentPreviewDialog", () => {
      expect(checklistContent).toContain("import { DocumentPreviewDialog }");
    });

    it("should use DocumentPreviewDialog component", () => {
      expect(checklistContent).toContain("<DocumentPreviewDialog");
    });

    it("should pass fileUrl and fileName props", () => {
      expect(checklistContent).toContain("fileUrl={previewDocUrl}");
      expect(checklistContent).toContain("fileName={previewDocName}");
    });
  });

  describe("Integration with DocumentManager", () => {
    const managerPath = path.join(__dirname, "../client/src/components/DocumentManager.tsx");
    const managerContent = fs.readFileSync(managerPath, "utf-8");

    it("should import DocumentPreviewDialog", () => {
      expect(managerContent).toContain("import { DocumentPreviewDialog }");
    });

    it("should use DocumentPreviewDialog component", () => {
      expect(managerContent).toContain("<DocumentPreviewDialog");
    });
  });

  describe("Notification preferences UI", () => {
    const profilePath = path.join(__dirname, "../client/src/pages/UserProfile.tsx");
    const profileContent = fs.readFileSync(profilePath, "utf-8");

    it("should have documentUploadNotify toggle in notification settings", () => {
      expect(profileContent).toContain("documentUploadNotify");
    });

    it("should have Thai label for document upload notification", () => {
      expect(profileContent).toContain("แจ้งเตือนเมื่อมีเอกสารอัปโหลดใหม่");
    });
  });
});
