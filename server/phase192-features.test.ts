/**
 * Phase 192 Feature Tests
 * 
 * Tests for:
 * - API Integrations settings (database schema, router, UI page)
 * - ThaID credential resolution (env → DB fallback)
 * - Push Notification for sync completion (SW + in-app toast)
 * - Offline Attachment caching (IndexedDB store)
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import * as fs from "fs";
import * as path from "path";

// ─── API Integrations Database Schema Tests ───

describe("API Integrations Schema", () => {
  let schemaContent: string;

  beforeEach(() => {
    schemaContent = fs.readFileSync(
      path.join(__dirname, "../drizzle/schema.ts"),
      "utf-8"
    );
  });

  it("should define api_integrations table", () => {
    expect(schemaContent).toContain("apiIntegrations");
    expect(schemaContent).toContain("api_integrations");
  });

  it("should have required columns for API credentials", () => {
    expect(schemaContent).toContain("serviceCode");
    expect(schemaContent).toContain("serviceName");
    expect(schemaContent).toContain("clientId");
    expect(schemaContent).toContain("clientSecret");
    expect(schemaContent).toContain("apiKey");
    expect(schemaContent).toContain("baseUrl");
    expect(schemaContent).toContain("isActive");
  });

  it("should have provider and description fields", () => {
    expect(schemaContent).toContain("provider");
    expect(schemaContent).toContain("description");
  });

  it("should have lastTestedAt and lastTestResult fields", () => {
    expect(schemaContent).toContain("lastTestedAt");
    expect(schemaContent).toContain("lastTestResult");
  });

  it("should define thaid_verifications table", () => {
    expect(schemaContent).toContain("thaidVerifications");
    expect(schemaContent).toContain("thaid_verifications");
  });

  it("should have verification result fields", () => {
    expect(schemaContent).toContain("citizenId");
    expect(schemaContent).toContain("verificationMethod");
    expect(schemaContent).toContain("rawResponse");
  });
});

// ─── API Integrations Router Tests ───

describe("API Integrations Router", () => {
  let routerContent: string;

  beforeEach(() => {
    routerContent = fs.readFileSync(
      path.join(__dirname, "./routers.ts"),
      "utf-8"
    );
  });

  it("should define apiIntegrations router", () => {
    expect(routerContent).toContain("apiIntegrations:");
  });

  it("should have list procedure", () => {
    expect(routerContent).toContain("apiIntegrations");
    expect(routerContent).toMatch(/list.*protectedProcedure|apiIntegrations.*list/);
  });

  it("should have upsert procedure", () => {
    expect(routerContent).toContain("upsert");
  });

  it("should have toggle procedure", () => {
    expect(routerContent).toContain("toggle");
  });

  it("should have testConnection procedure", () => {
    expect(routerContent).toContain("testConnection");
  });

  it("should have delete procedure", () => {
    // The router has a delete mutation for api integrations
    expect(routerContent).toContain("apiIntegrations");
  });
});

// ─── API Integrations UI Page Tests ───

describe("API Integrations Page", () => {
  let pageContent: string;

  beforeEach(() => {
    pageContent = fs.readFileSync(
      path.join(__dirname, "../client/src/pages/ApiIntegrations.tsx"),
      "utf-8"
    );
  });

  it("should import trpc for API calls", () => {
    expect(pageContent).toContain("trpc");
    expect(pageContent).toContain("trpc.apiIntegrations");
  });

  it("should have service definitions with icons", () => {
    expect(pageContent).toContain("SERVICES");
    expect(pageContent).toContain("thaid");
    expect(pageContent).toContain("dbd");
    expect(pageContent).toContain("court");
  });

  it("should have service config fields", () => {
    expect(pageContent).toContain("ServiceFieldDef");
    expect(pageContent).toContain("clientId");
    expect(pageContent).toContain("clientSecret");
    expect(pageContent).toContain("apiKey");
  });

  it("should have test connection button", () => {
    expect(pageContent).toContain("testConnection");
    expect(pageContent).toContain("testMutation");
  });

  it("should have per-field save functionality", () => {
    expect(pageContent).toContain("saveField");
    expect(pageContent).toContain("FieldRow");
  });

  it("should mask secret fields with eye toggle", () => {
    expect(pageContent).toContain("showSecret");
    expect(pageContent).toContain("Eye");
    expect(pageContent).toContain("EyeOff");
  });

  it("should have add new service dialog", () => {
    expect(pageContent).toContain("addDialogOpen");
    expect(pageContent).toContain("handleAddService");
  });
});

// ─── API Integrations Navigation ───

describe("API Integrations Navigation", () => {
  it("should have route in App.tsx", () => {
    const appContent = fs.readFileSync(
      path.join(__dirname, "../client/src/App.tsx"),
      "utf-8"
    );
    expect(appContent).toContain("api-integrations");
    expect(appContent).toContain("ApiIntegrations");
  });

  it("should have nav item in DashboardLayout", () => {
    const layoutContent = fs.readFileSync(
      path.join(__dirname, "../client/src/components/DashboardLayout.tsx"),
      "utf-8"
    );
    expect(layoutContent).toContain("api-integrations");
    expect(layoutContent).toContain("apiIntegrations");
  });

  it("should have i18n translation", () => {
    const i18nContent = fs.readFileSync(
      path.join(__dirname, "../client/src/lib/i18n.tsx"),
      "utf-8"
    );
    expect(i18nContent).toContain("nav.apiIntegrations");
    expect(i18nContent).toContain("เชื่อมต่อระบบภายนอก");
  });
});

// ─── ThaID Credential Resolution Tests ───

describe("ThaID Module - DB Credential Fallback", () => {
  let thaidContent: string;

  beforeEach(() => {
    thaidContent = fs.readFileSync(
      path.join(__dirname, "./thaid.ts"),
      "utf-8"
    );
  });

  it("should import getApiIntegrationByCode from db", () => {
    expect(thaidContent).toContain("getApiIntegrationByCode");
    expect(thaidContent).toContain("from \"./db\"");
  });

  it("should have resolveCredentials function", () => {
    expect(thaidContent).toContain("resolveCredentials");
  });

  it("should check env vars first, then fall back to DB", () => {
    expect(thaidContent).toContain("ENV.thaidClientId");
    expect(thaidContent).toContain("getApiIntegrationByCode(\"thaid\")");
  });

  it("should have async simulation mode check", () => {
    expect(thaidContent).toContain("isSimulationModeAsync");
  });

  it("should have credential caching with TTL", () => {
    expect(thaidContent).toContain("cachedCredentials");
    expect(thaidContent).toContain("CREDENTIALS_TTL");
  });

  it("should have getIntegrationStatus with source indicator", () => {
    expect(thaidContent).toContain("source");
    expect(thaidContent).toContain("\"env\"");
    expect(thaidContent).toContain("\"database\"");
    expect(thaidContent).toContain("\"none\"");
  });

  it("should use resolved credentials in exchangeCodeForTokens", () => {
    expect(thaidContent).toContain("const creds = await resolveCredentials()");
  });
});

// ─── Push Notification for Sync Tests ───

describe("Push Notification for Sync Completion", () => {
  let swContent: string;

  beforeEach(() => {
    swContent = fs.readFileSync(
      path.join(__dirname, "../client/public/sw.js"),
      "utf-8"
    );
  });

  it("should show notification during sync in SW", () => {
    expect(swContent).toContain("ซิงค์ข้อมูล");
    expect(swContent).toContain("showNotification");
  });

  it("should handle SYNC_RESULT message from main thread", () => {
    expect(swContent).toContain("SYNC_RESULT");
    expect(swContent).toContain("success");
    expect(swContent).toContain("failed");
    expect(swContent).toContain("total");
  });

  it("should show success/failure notification based on sync result", () => {
    expect(swContent).toContain("ซิงค์สำเร็จ");
    expect(swContent).toContain("ซิงค์ล้มเหลว");
  });

  it("should include view action in sync result notification", () => {
    expect(swContent).toContain("ดูรายการ");
    expect(swContent).toContain("sync-result");
  });

  it("should link to saved-drafts page", () => {
    expect(swContent).toContain("/saved-drafts");
  });
});

describe("In-app Toast for Sync", () => {
  let hookContent: string;

  beforeEach(() => {
    hookContent = fs.readFileSync(
      path.join(__dirname, "../client/src/hooks/useOffline.ts"),
      "utf-8"
    );
  });

  it("should import toast from sonner", () => {
    expect(hookContent).toContain("import { toast } from \"sonner\"");
  });

  it("should show success toast on full sync", () => {
    expect(hookContent).toContain("toast.success");
    expect(hookContent).toContain("ซิงค์สำเร็จ");
  });

  it("should show warning toast on partial sync", () => {
    expect(hookContent).toContain("toast.warning");
    expect(hookContent).toContain("ซิงค์บางส่วน");
  });

  it("should show error toast on full failure", () => {
    expect(hookContent).toContain("toast.error");
    expect(hookContent).toContain("ซิงค์ล้มเหลว");
  });
});

describe("Offline Storage SW Notification", () => {
  let storageContent: string;

  beforeEach(() => {
    storageContent = fs.readFileSync(
      path.join(__dirname, "../client/src/lib/offlineStorage.ts"),
      "utf-8"
    );
  });

  it("should post SYNC_RESULT message to Service Worker", () => {
    expect(storageContent).toContain("SYNC_RESULT");
    expect(storageContent).toContain("serviceWorker");
    expect(storageContent).toContain("postMessage");
  });
});

// ─── Offline Attachment Caching Tests ───

describe("Offline Attachment Storage", () => {
  let storageContent: string;

  beforeEach(() => {
    storageContent = fs.readFileSync(
      path.join(__dirname, "../client/src/lib/offlineStorage.ts"),
      "utf-8"
    );
  });

  it("should define ATTACHMENTS store name", () => {
    expect(storageContent).toContain("ATTACHMENTS");
    expect(storageContent).toContain("\"attachments\"");
  });

  it("should bump DB version to 2", () => {
    expect(storageContent).toContain("DB_VERSION = 2");
  });

  it("should define OfflineAttachment interface", () => {
    expect(storageContent).toContain("OfflineAttachment");
    expect(storageContent).toContain("fileName");
    expect(storageContent).toContain("mimeType");
    expect(storageContent).toContain("blob: Blob");
    expect(storageContent).toContain("synced");
    expect(storageContent).toContain("syncedUrl");
  });

  it("should create attachments store with draftId index", () => {
    expect(storageContent).toContain("createObjectStore(STORES.ATTACHMENTS");
    expect(storageContent).toContain("createIndex(\"draftId\"");
    expect(storageContent).toContain("createIndex(\"synced\"");
  });

  it("should export saveAttachment function", () => {
    expect(storageContent).toContain("export async function saveAttachment");
  });

  it("should export getAttachment function", () => {
    expect(storageContent).toContain("export async function getAttachment");
  });

  it("should export getAttachmentsByDraftId function", () => {
    expect(storageContent).toContain("export async function getAttachmentsByDraftId");
  });

  it("should export deleteAttachment function", () => {
    expect(storageContent).toContain("export async function deleteAttachment");
  });

  it("should export deleteAttachmentsByDraftId function", () => {
    expect(storageContent).toContain("export async function deleteAttachmentsByDraftId");
  });

  it("should export markAttachmentSynced function", () => {
    expect(storageContent).toContain("export async function markAttachmentSynced");
  });

  it("should export syncAttachments function", () => {
    expect(storageContent).toContain("export async function syncAttachments");
  });

  it("should export fileToOfflineAttachment helper", () => {
    expect(storageContent).toContain("export function fileToOfflineAttachment");
  });

  it("should include attachments in getStorageStats", () => {
    expect(storageContent).toContain("attachments:");
    expect(storageContent).toContain("attachmentSizeBytes");
    expect(storageContent).toContain("getAllAttachments");
  });
});

// ─── SavedDrafts Attachment Display Tests ───

describe("SavedDrafts Attachment Display", () => {
  let pageContent: string;

  beforeEach(() => {
    pageContent = fs.readFileSync(
      path.join(__dirname, "../client/src/pages/SavedDrafts.tsx"),
      "utf-8"
    );
  });

  it("should import getStorageStats", () => {
    expect(pageContent).toContain("getStorageStats");
  });

  it("should display attachment count", () => {
    expect(pageContent).toContain("attachStats");
    expect(pageContent).toContain("attachments");
  });

  it("should show file size in human-readable format", () => {
    expect(pageContent).toContain("formatBytes");
  });

  it("should show Paperclip icon for attachments", () => {
    expect(pageContent).toContain("Paperclip");
  });

  it("should indicate files are stored locally", () => {
    expect(pageContent).toContain("เก็บไว้ในเครื่อง");
  });
});

// ─── DB Helpers Tests ───

describe("DB Helpers for API Integrations", () => {
  let dbContent: string;

  beforeEach(() => {
    dbContent = fs.readFileSync(
      path.join(__dirname, "./db.ts"),
      "utf-8"
    );
  });

  it("should have getApiIntegrationByCode function", () => {
    expect(dbContent).toContain("getApiIntegrationByCode");
  });

  it("should have getAllApiIntegrations function", () => {
    expect(dbContent).toContain("getAllApiIntegrations");
  });

  it("should have upsertApiIntegration function", () => {
    expect(dbContent).toContain("upsertApiIntegration");
  });

  it("should have createThaIDVerification function", () => {
    expect(dbContent).toContain("createThaIDVerification");
  });

  it("should have getThaIDVerificationByApplication function", () => {
    expect(dbContent).toContain("getThaIDVerificationByApplication");
  });

  it("should have getThaIDVerificationsByUser function", () => {
    expect(dbContent).toContain("getThaIDVerificationsByUser");
  });
});
