/**
 * Offline Mode Tests
 * 
 * Tests for:
 * - Service Worker configuration
 * - IndexedDB offline storage module
 * - Offline sync mechanism
 * - OfflineBanner component logic
 * - SavedDrafts page
 */

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import * as fs from "fs";
import * as path from "path";

// ─── Service Worker Tests ───

describe("Service Worker (sw.js)", () => {
  let swContent: string;

  beforeEach(() => {
    swContent = fs.readFileSync(
      path.join(__dirname, "../client/public/sw.js"),
      "utf-8"
    );
  });

  it("should define cache version and names", () => {
    expect(swContent).toContain("CACHE_VERSION");
    expect(swContent).toContain("STATIC_CACHE");
    expect(swContent).toContain("DYNAMIC_CACHE");
  });

  it("should include install event listener with pre-caching", () => {
    expect(swContent).toContain('addEventListener("install"');
    expect(swContent).toContain("PRECACHE_ASSETS");
    expect(swContent).toContain("skipWaiting");
  });

  it("should include activate event listener with cache cleanup", () => {
    expect(swContent).toContain('addEventListener("activate"');
    expect(swContent).toContain("caches.keys()");
    expect(swContent).toContain("caches.delete");
    expect(swContent).toContain("clients.claim");
  });

  it("should include fetch event with multiple caching strategies", () => {
    expect(swContent).toContain('addEventListener("fetch"');
    expect(swContent).toContain("cacheFirst");
    expect(swContent).toContain("networkFirstNavigation");
    expect(swContent).toContain("staleWhileRevalidate");
  });

  it("should skip API and tRPC requests from caching", () => {
    expect(swContent).toContain("\\/api\\/");
    expect(swContent).toContain("\\/trpc\\/");
    expect(swContent).toContain("NO_CACHE_PATTERNS");
  });

  it("should have cache-first patterns for static assets", () => {
    expect(swContent).toContain("CACHE_FIRST_PATTERNS");
    expect(swContent).toContain("js|css|woff2");
    expect(swContent).toContain("fonts\\.googleapis\\.com");
  });

  it("should include push notification handler", () => {
    expect(swContent).toContain('addEventListener("push"');
    expect(swContent).toContain("showNotification");
    expect(swContent).toContain("กรมป่าไม้");
  });

  it("should include notification click handler", () => {
    expect(swContent).toContain('addEventListener("notificationclick"');
    expect(swContent).toContain("openWindow");
  });

  it("should include background sync support", () => {
    expect(swContent).toContain('addEventListener("sync"');
    expect(swContent).toContain("sync-pending-submissions");
    expect(swContent).toContain("SYNC_PENDING_SUBMISSIONS");
  });

  it("should include offline fallback HTML", () => {
    expect(swContent).toContain("offlineHTML");
    expect(swContent).toContain("ไม่มีการเชื่อมต่ออินเทอร์เน็ต");
    expect(swContent).toContain("ลองใหม่อีกครั้ง");
  });

  it("should include message handler for skip waiting and cache clear", () => {
    expect(swContent).toContain('addEventListener("message"');
    expect(swContent).toContain("SKIP_WAITING");
    expect(swContent).toContain("CLEAR_CACHE");
  });

  it("should pre-cache essential assets", () => {
    expect(swContent).toContain('"/favicon.ico"');
    expect(swContent).toContain('"/manifest.json"');
    expect(swContent).toContain('"/icon-192.png"');
  });
});

// ─── Offline Storage Module Tests ───

describe("Offline Storage Module (offlineStorage.ts)", () => {
  let storageContent: string;

  beforeEach(() => {
    storageContent = fs.readFileSync(
      path.join(__dirname, "../client/src/lib/offlineStorage.ts"),
      "utf-8"
    );
  });

  it("should define IndexedDB database name and version", () => {
    expect(storageContent).toContain("forest-smart-service-offline");
    expect(storageContent).toContain("DB_VERSION");
  });

  it("should define three object stores", () => {
    expect(storageContent).toContain("formDrafts");
    expect(storageContent).toContain("pendingSubmissions");
    expect(storageContent).toContain("cachedData");
  });

  it("should export FormDraft interface with required fields", () => {
    expect(storageContent).toContain("export interface FormDraft");
    expect(storageContent).toContain("serviceType: string");
    expect(storageContent).toContain("formData: Record<string, any>");
    expect(storageContent).toContain("step: number");
    expect(storageContent).toContain("synced: boolean");
  });

  it("should export PendingSubmission interface with status tracking", () => {
    expect(storageContent).toContain("export interface PendingSubmission");
    expect(storageContent).toContain('"pending" | "syncing" | "failed" | "synced"');
    expect(storageContent).toContain("retryCount: number");
  });

  it("should export CRUD functions for form drafts", () => {
    expect(storageContent).toContain("export async function saveDraft");
    expect(storageContent).toContain("export async function getDraft");
    expect(storageContent).toContain("export async function getAllDrafts");
    expect(storageContent).toContain("export async function deleteDraft");
    expect(storageContent).toContain("export async function clearAllDrafts");
  });

  it("should export CRUD functions for pending submissions", () => {
    expect(storageContent).toContain("export async function savePendingSubmission");
    expect(storageContent).toContain("export async function getPendingSubmission");
    expect(storageContent).toContain("export async function getAllPendingSubmissions");
    expect(storageContent).toContain("export async function getPendingCount");
    expect(storageContent).toContain("export async function updateSubmissionStatus");
    expect(storageContent).toContain("export async function deletePendingSubmission");
  });

  it("should export cache functions with TTL support", () => {
    expect(storageContent).toContain("export async function cacheData");
    expect(storageContent).toContain("export async function getCachedData");
    expect(storageContent).toContain("expiresAt");
    expect(storageContent).toContain("ttlMs");
  });

  it("should export online/offline detection utilities", () => {
    expect(storageContent).toContain("export function isOnline");
    expect(storageContent).toContain("export function onOnlineStatusChange");
    expect(storageContent).toContain("navigator.onLine");
  });

  it("should export sync manager for pending submissions", () => {
    expect(storageContent).toContain("export async function syncPendingSubmissions");
    expect(storageContent).toContain("synced: number");
    expect(storageContent).toContain("failed: number");
  });

  it("should export storage stats function", () => {
    expect(storageContent).toContain("export async function getStorageStats");
    expect(storageContent).toContain("drafts:");
    expect(storageContent).toContain("pending:");
    expect(storageContent).toContain("cached:");
  });

  it("should sort drafts by updatedAt descending", () => {
    expect(storageContent).toContain("b.updatedAt - a.updatedAt");
  });

  it("should increment retryCount on failure", () => {
    expect(storageContent).toContain("submission.retryCount++");
  });
});

// ─── useOffline Hook Tests ───

describe("useOffline Hook (useOffline.ts)", () => {
  let hookContent: string;

  beforeEach(() => {
    hookContent = fs.readFileSync(
      path.join(__dirname, "../client/src/hooks/useOffline.ts"),
      "utf-8"
    );
  });

  it("should export useOnlineStatus hook", () => {
    expect(hookContent).toContain("export function useOnlineStatus");
    expect(hookContent).toContain("isOnline()");
    expect(hookContent).toContain("onOnlineStatusChange");
  });

  it("should export useFormDraft hook with auto-save", () => {
    expect(hookContent).toContain("export function useFormDraft");
    expect(hookContent).toContain("saveFormDraft");
    expect(hookContent).toContain("saveNow");
    expect(hookContent).toContain("removeDraft");
  });

  it("should implement debounced auto-save (1 second)", () => {
    expect(hookContent).toContain("1000"); // 1 second debounce
    expect(hookContent).toContain("clearTimeout");
    expect(hookContent).toContain("setTimeout");
  });

  it("should export useDraftsList hook", () => {
    expect(hookContent).toContain("export function useDraftsList");
    expect(hookContent).toContain("getAllDrafts");
  });

  it("should export usePendingSync hook with queue and sync", () => {
    expect(hookContent).toContain("export function usePendingSync");
    expect(hookContent).toContain("queueSubmission");
    expect(hookContent).toContain("syncAll");
    expect(hookContent).toContain("pendingCount");
  });

  it("should generate unique IDs for drafts and submissions", () => {
    expect(hookContent).toContain("nanoid");
    expect(hookContent).toContain("draft-");
    expect(hookContent).toContain("sub-");
  });

  it("should export useOfflineStats hook", () => {
    expect(hookContent).toContain("export function useOfflineStats");
    expect(hookContent).toContain("getStorageStats");
  });
});

// ─── OfflineBanner Component Tests ───

describe("OfflineBanner Component", () => {
  let bannerContent: string;

  beforeEach(() => {
    bannerContent = fs.readFileSync(
      path.join(__dirname, "../client/src/components/OfflineBanner.tsx"),
      "utf-8"
    );
  });

  it("should export OfflineBanner component", () => {
    expect(bannerContent).toContain("export function OfflineBanner");
  });

  it("should show offline message in Thai", () => {
    expect(bannerContent).toContain("ออฟไลน์ — ไม่มีการเชื่อมต่ออินเทอร์เน็ต");
    expect(bannerContent).toContain("คุณยังสามารถกรอกฟอร์มได้");
  });

  it("should show reconnection message", () => {
    expect(bannerContent).toContain("กลับมาออนไลน์แล้ว");
    expect(bannerContent).toContain("กำลังซิงค์ข้อมูล");
  });

  it("should show pending submissions count", () => {
    expect(bannerContent).toContain("pendingCount");
    expect(bannerContent).toContain("รายการรอส่ง");
  });

  it("should use appropriate icons for different states", () => {
    expect(bannerContent).toContain("WifiOff");
    expect(bannerContent).toContain("CheckCircle2");
    expect(bannerContent).toContain("RefreshCw");
    expect(bannerContent).toContain("CloudOff");
  });

  it("should export OfflineIndicator component", () => {
    expect(bannerContent).toContain("export function OfflineIndicator");
    expect(bannerContent).toContain("ออนไลน์");
    expect(bannerContent).toContain("ออฟไลน์");
  });

  it("should export DraftsBadge component", () => {
    expect(bannerContent).toContain("export function DraftsBadge");
    expect(bannerContent).toContain("แบบร่าง");
  });

  it("should track wasOffline state for reconnection detection", () => {
    expect(bannerContent).toContain("wasOffline");
    expect(bannerContent).toContain("justReconnected");
  });
});

// ─── SavedDrafts Page Tests ───

describe("SavedDrafts Page", () => {
  let pageContent: string;

  beforeEach(() => {
    pageContent = fs.readFileSync(
      path.join(__dirname, "../client/src/pages/SavedDrafts.tsx"),
      "utf-8"
    );
  });

  it("should define service type labels for all 7 permit types", () => {
    expect(pageContent).toContain("section_4_1_bangkok");
    expect(pageContent).toContain("section_4_1_regional");
    expect(pageContent).toContain("section_13_1");
    expect(pageContent).toContain("section_16");
    expect(pageContent).toContain("section_17");
    expect(pageContent).toContain("section_18");
    expect(pageContent).toContain("section_20");
    expect(pageContent).toContain("มาตรา 4(1) กรุงเทพมหานคร");
  });

  it("should show login prompt for unauthenticated users", () => {
    expect(pageContent).toContain("กรุณาเข้าสู่ระบบ");
    expect(pageContent).toContain("getLoginUrl");
  });

  it("should show empty state when no drafts exist", () => {
    expect(pageContent).toContain("ยังไม่มีแบบร่าง");
    expect(pageContent).toContain("เมื่อคุณเริ่มกรอกฟอร์ม");
  });

  it("should display draft cards with service type and time", () => {
    expect(pageContent).toContain("formatTimeAgo");
    expect(pageContent).toContain("SERVICE_LABELS");
    expect(pageContent).toContain("draft.serviceType");
  });

  it("should show resume and delete buttons for each draft", () => {
    expect(pageContent).toContain("ดำเนินการต่อ");
    expect(pageContent).toContain("Trash2");
    expect(pageContent).toContain("remove(draft.id)");
  });

  it("should show pending submissions section with sync button", () => {
    expect(pageContent).toContain("รายการรอส่ง");
    expect(pageContent).toContain("syncAll");
    expect(pageContent).toContain("ซิงค์ทั้งหมด");
  });

  it("should display online/offline status indicator", () => {
    expect(pageContent).toContain("useOnlineStatus");
    expect(pageContent).toContain("ออนไลน์");
    expect(pageContent).toContain("ออฟไลน์");
  });

  it("should show info section about offline mode features", () => {
    expect(pageContent).toContain("เกี่ยวกับโหมดออฟไลน์");
    expect(pageContent).toContain("บันทึกอัตโนมัติ");
    expect(pageContent).toContain("ซิงค์อัตโนมัติ");
    expect(pageContent).toContain("กรอกฟอร์มได้ทุกที่");
    expect(pageContent).toContain("ลองส่งใหม่อัตโนมัติ");
  });

  it("should navigate to application form with draft ID", () => {
    expect(pageContent).toContain("/apply/${draft.serviceType}?draft=${draft.id}");
  });

  it("should show step number for each draft", () => {
    expect(pageContent).toContain("ขั้นตอนที่");
    expect(pageContent).toContain("draft.step");
  });

  it("should show sync status for pending submissions", () => {
    expect(pageContent).toContain("sub.status");
    expect(pageContent).toContain("ส่งไม่สำเร็จ");
    expect(pageContent).toContain("sub.retryCount");
  });
});

// ─── ApplicationForm Offline Integration Tests ───

describe("ApplicationForm Offline Integration", () => {
  let formContent: string;

  beforeEach(() => {
    formContent = fs.readFileSync(
      path.join(__dirname, "../client/src/pages/ApplicationForm.tsx"),
      "utf-8"
    );
  });

  it("should import offline hooks", () => {
    expect(formContent).toContain("useFormDraft");
    expect(formContent).toContain("useOnlineStatus");
    expect(formContent).toContain("usePendingSync");
  });

  it("should use IndexedDB-based draft saving", () => {
    expect(formContent).toContain("idbSaveFormDraft");
    expect(formContent).toContain("idbSaveNow");
    expect(formContent).toContain("idbRemoveDraft");
  });

  it("should prefer IndexedDB draft over localStorage on restore", () => {
    expect(formContent).toContain("Prefer IndexedDB draft");
    expect(formContent).toContain("idbDraft.formData");
  });

  it("should save to both localStorage and IndexedDB", () => {
    expect(formContent).toContain("localStorage.setItem(DRAFT_KEY");
    expect(formContent).toContain("idbSaveFormDraft(formData, currentStep)");
  });

  it("should show offline indicator in form", () => {
    expect(formContent).toContain("isOnline");
    expect(formContent).toContain("ออฟไลน์ — ข้อมูลจะบันทึกลงเครื่อง");
  });

  it("should show Save Draft button", () => {
    expect(formContent).toContain("บันทึกร่าง");
    expect(formContent).toContain("Save Draft");
    expect(formContent).toContain("CloudOff");
  });

  it("should show Save & Submit Later button when offline", () => {
    expect(formContent).toContain("บันทึกและส่งภายหลัง");
    expect(formContent).toContain("Save & Submit Later");
    expect(formContent).toContain("queueSubmission");
  });

  it("should navigate to saved-drafts after offline queue", () => {
    expect(formContent).toContain("/saved-drafts");
    expect(formContent).toContain("จะส่งอัตโนมัติเมื่อกลับมาออนไลน์");
  });

  it("should clear both localStorage and IndexedDB drafts on submission", () => {
    expect(formContent).toContain("localStorage.removeItem(DRAFT_KEY)");
    expect(formContent).toContain("idbRemoveDraft()");
  });
});

// ─── App Integration Tests ───

describe("App Integration for Offline Mode", () => {
  let appContent: string;

  beforeEach(() => {
    appContent = fs.readFileSync(
      path.join(__dirname, "../client/src/App.tsx"),
      "utf-8"
    );
  });

  it("should import SavedDrafts page", () => {
    expect(appContent).toContain('import SavedDrafts from "./pages/SavedDrafts"');
  });

  it("should import OfflineBanner component", () => {
    expect(appContent).toContain('import { OfflineBanner } from "./components/OfflineBanner"');
  });

  it("should register /saved-drafts route", () => {
    expect(appContent).toContain('/saved-drafts');
    expect(appContent).toContain("SavedDrafts");
  });

  it("should render OfflineBanner in app root", () => {
    expect(appContent).toContain("<OfflineBanner />");
  });
});

// ─── CitizenLayout Navigation Tests ───

describe("CitizenLayout Offline Navigation", () => {
  let layoutContent: string;

  beforeEach(() => {
    layoutContent = fs.readFileSync(
      path.join(__dirname, "../client/src/components/CitizenLayout.tsx"),
      "utf-8"
    );
  });

  // After Phase 212 sidebar reorganization, saved-drafts is accessible via SubNavTabs
  // on the /applications page, not as a direct sidebar item in CitizenLayout
  it("should include applications in citizen navigation (saved drafts accessible via SubNavTabs)", () => {
    expect(layoutContent).toContain("/applications");
    expect(layoutContent).toContain("nav.myDocuments");
  });

  it("should include mobile bottom navigation support", () => {
    expect(layoutContent).toContain("MobileBottomNav");
    expect(layoutContent).toContain("useIsMobile");
  });
});

// ─── i18n Translation Tests ───

describe("Offline Mode i18n Translations", () => {
  let i18nContent: string;

  beforeEach(() => {
    i18nContent = fs.readFileSync(
      path.join(__dirname, "../client/src/lib/i18n.tsx"),
      "utf-8"
    );
  });

  it("should have Thai translation for saved drafts nav", () => {
    expect(i18nContent).toContain("nav.savedDrafts");
    expect(i18nContent).toContain("แบบร่างที่บันทึก");
  });

  it("should have English translation for saved drafts nav", () => {
    expect(i18nContent).toContain("Saved Drafts");
  });
});

// ─── Manifest Tests ───

describe("PWA Manifest", () => {
  let manifestContent: string;

  beforeEach(() => {
    manifestContent = fs.readFileSync(
      path.join(__dirname, "../client/public/manifest.json"),
      "utf-8"
    );
  });

  it("should have valid JSON structure", () => {
    const manifest = JSON.parse(manifestContent);
    expect(manifest).toBeDefined();
    expect(manifest.name).toBeDefined();
    expect(manifest.short_name).toBeDefined();
  });

  it("should have Thai app name", () => {
    const manifest = JSON.parse(manifestContent);
    expect(manifest.name).toContain("กรมป่าไม้");
  });

  it("should be configured as standalone PWA", () => {
    const manifest = JSON.parse(manifestContent);
    expect(manifest.display).toBe("standalone");
    expect(manifest.start_url).toBe("/");
  });

  it("should have forest green theme color", () => {
    const manifest = JSON.parse(manifestContent);
    expect(manifest.theme_color).toBe("#16a34a");
    expect(manifest.background_color).toBe("#f0fdf4");
  });

  it("should include icons for PWA", () => {
    const manifest = JSON.parse(manifestContent);
    expect(manifest.icons).toBeDefined();
    expect(manifest.icons.length).toBeGreaterThan(0);
    const sizes = manifest.icons.map((i: any) => i.sizes);
    expect(sizes).toContain("192x192");
  });

  it("should be categorized as government utility", () => {
    const manifest = JSON.parse(manifestContent);
    expect(manifest.categories).toContain("government");
  });
});
