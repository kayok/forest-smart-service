import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";

describe("Phase 130: Chat Fix, Drag & Drop, PWA", () => {
  // ─── Chat Fixes ───
  describe("Chat popup fixes", () => {
    it("FloatingChatPopup has clear chat button for officer chat", () => {
      const content = fs.readFileSync(
        path.join(__dirname, "../client/src/components/FloatingChatPopup.tsx"),
        "utf-8"
      );
      // Should have Trash2 icon for clear button
      expect(content).toContain("Trash2");
      // Should have clear chat button text
      expect(content).toContain("ล้างข้อความ");
    });

    it("FloatingChatPopup has maximize/minimize button", () => {
      const content = fs.readFileSync(
        path.join(__dirname, "../client/src/components/FloatingChatPopup.tsx"),
        "utf-8"
      );
      expect(content).toContain("Maximize2");
      expect(content).toContain("Minimize2");
      expect(content).toContain("isMaximized");
    });

    it("FloatingChatPopup preserves FAQ messages when switching tabs", () => {
      const content = fs.readFileSync(
        path.join(__dirname, "../client/src/components/FloatingChatPopup.tsx"),
        "utf-8"
      );
      // Should have separate state for FAQ and officer messages
      expect(content).toContain("faqMessages");
      expect(content).toContain("setFaqMessages");
    });

    it("ChatPage does not have back arrow (ArrowLeft removed)", () => {
      const content = fs.readFileSync(
        path.join(__dirname, "../client/src/pages/ChatPage.tsx"),
        "utf-8"
      );
      // ArrowLeft should not be imported
      expect(content).not.toContain("ArrowLeft");
    });

    it("ChatPage has clear chat button (Trash2)", () => {
      const content = fs.readFileSync(
        path.join(__dirname, "../client/src/pages/ChatPage.tsx"),
        "utf-8"
      );
      expect(content).toContain("Trash2");
      expect(content).toContain("ล้างข้อความ");
    });
  });

  // ─── Drag & Drop ───
  describe("Drag & Drop priority ordering", () => {
    it("DraggableApplicationList component exists", () => {
      const filePath = path.join(
        __dirname,
        "../client/src/components/DraggableApplicationList.tsx"
      );
      expect(fs.existsSync(filePath)).toBe(true);
    });

    it("DraggableApplicationList uses @dnd-kit", () => {
      const content = fs.readFileSync(
        path.join(__dirname, "../client/src/components/DraggableApplicationList.tsx"),
        "utf-8"
      );
      expect(content).toContain("@dnd-kit/core");
      expect(content).toContain("@dnd-kit/sortable");
      expect(content).toContain("DndContext");
      expect(content).toContain("SortableContext");
    });

    it("DraggableApplicationList has reorder mode toggle", () => {
      const content = fs.readFileSync(
        path.join(__dirname, "../client/src/components/DraggableApplicationList.tsx"),
        "utf-8"
      );
      expect(content).toContain("isReorderMode");
      expect(content).toContain("จัดลำดับความสำคัญ");
      expect(content).toContain("enterReorderMode");
    });

    it("DraggableApplicationList saves priority to localStorage", () => {
      const content = fs.readFileSync(
        path.join(__dirname, "../client/src/components/DraggableApplicationList.tsx"),
        "utf-8"
      );
      expect(content).toContain("localStorage.setItem");
      expect(content).toContain("officer-priority-order");
    });

    it("OfficerPending integrates DraggableApplicationList", () => {
      const content = fs.readFileSync(
        path.join(__dirname, "../client/src/pages/OfficerPending.tsx"),
        "utf-8"
      );
      expect(content).toContain("DraggableApplicationList");
      expect(content).toContain("onReorder");
    });
  });

  // ─── Message Templates ───
  describe("Message templates for officers", () => {
    it("CannedResponses page exists", () => {
      const filePath = path.join(
        __dirname,
        "../client/src/pages/CannedResponses.tsx"
      );
      expect(fs.existsSync(filePath)).toBe(true);
    });

    it("CannedResponsePicker exists in ChatPage", () => {
      const content = fs.readFileSync(
        path.join(__dirname, "../client/src/pages/ChatPage.tsx"),
        "utf-8"
      );
      expect(content).toContain("CannedResponsePicker");
      expect(content).toContain("ข้อความสำเร็จรูป");
    });
  });

  // ─── PWA Support ───
  describe("Mobile PWA support", () => {
    it("manifest.json exists with correct fields", () => {
      const manifestPath = path.join(
        __dirname,
        "../client/public/manifest.json"
      );
      expect(fs.existsSync(manifestPath)).toBe(true);

      const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
      expect(manifest.name).toContain("กรมป่าไม้");
      expect(manifest.display).toBe("standalone");
      expect(manifest.theme_color).toBe("#16a34a");
      expect(manifest.start_url).toBe("/");
      expect(manifest.icons).toBeDefined();
      expect(manifest.icons.length).toBeGreaterThan(0);
    });

    it("index.html references manifest.json", () => {
      const content = fs.readFileSync(
        path.join(__dirname, "../client/index.html"),
        "utf-8"
      );
      expect(content).toContain('rel="manifest"');
      expect(content).toContain("manifest.json");
      expect(content).toContain("apple-mobile-web-app-capable");
      expect(content).toContain("mobile-web-app-capable");
    });

    it("Service worker has offline caching", () => {
      const content = fs.readFileSync(
        path.join(__dirname, "../client/public/sw.js"),
        "utf-8"
      );
      expect(content).toContain("STATIC_CACHE");
      expect(content).toContain("caches.open");
      expect(content).toContain("PRECACHE_ASSETS");
      expect(content).toContain("networkFirstNavigation");
    });

    it("Service worker handles push notifications", () => {
      const content = fs.readFileSync(
        path.join(__dirname, "../client/public/sw.js"),
        "utf-8"
      );
      expect(content).toContain('addEventListener("push"');
      expect(content).toContain("showNotification");
      expect(content).toContain('addEventListener("notificationclick"');
    });
  });
});
