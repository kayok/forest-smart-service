import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

// ─── Phase 224: Offline Mode & PDF Report Tests ───

// ═══════════════════════════════════════════════════════════════
// Feature 1: Offline Mode for Field Inspections
// ═══════════════════════════════════════════════════════════════

describe("Phase 224: Offline Inspection Queue (IndexedDB)", () => {
  const queuePath = path.resolve(__dirname, "../client/src/lib/offlineInspectionQueue.ts");
  const queueCode = fs.readFileSync(queuePath, "utf-8");

  it("offlineInspectionQueue.ts file exists", () => {
    expect(fs.existsSync(queuePath)).toBe(true);
  });

  it("defines PendingInspectionResult interface with required fields", () => {
    expect(queueCode).toContain("export interface PendingInspectionResult");
    expect(queueCode).toContain("inspectionId: number");
    expect(queueCode).toContain("applicationId: number");
    expect(queueCode).toContain("result: string");
    expect(queueCode).toContain("findings: string");
    expect(queueCode).toContain("photos:");
    expect(queueCode).toContain("signatureDataUrl");
    expect(queueCode).toContain("syncStatus:");
    expect(queueCode).toContain("retryCount:");
  });

  it("uses IndexedDB with proper database name and version", () => {
    expect(queueCode).toContain("forest-inspection-offline");
    expect(queueCode).toContain("DB_VERSION");
    expect(queueCode).toContain("indexedDB.open");
  });

  it("creates object store with keyPath and indexes", () => {
    expect(queueCode).toContain("createObjectStore");
    expect(queueCode).toContain("keyPath");
    expect(queueCode).toContain("createIndex");
    expect(queueCode).toContain("syncStatus");
  });

  it("exports addToQueue function", () => {
    expect(queueCode).toContain("export async function addToQueue");
  });

  it("exports getPendingItems function", () => {
    expect(queueCode).toContain("export async function getPendingItems");
  });

  it("exports getFailedItems function", () => {
    expect(queueCode).toContain("export async function getFailedItems");
  });

  it("exports getAllItems function", () => {
    expect(queueCode).toContain("export async function getAllItems");
  });

  it("exports updateItemStatus function with retry count", () => {
    expect(queueCode).toContain("export async function updateItemStatus");
    expect(queueCode).toContain("retryCount");
    expect(queueCode).toContain("lastError");
  });

  it("exports removeItem function", () => {
    expect(queueCode).toContain("export async function removeItem");
  });

  it("exports getQueueCount function", () => {
    expect(queueCode).toContain("export async function getQueueCount");
  });

  it("generates unique IDs for offline items", () => {
    expect(queueCode).toContain("offline-");
    expect(queueCode).toContain("Date.now()");
  });

  it("stores GPS coordinates in queue items", () => {
    expect(queueCode).toContain("gpsLat");
    expect(queueCode).toContain("gpsLng");
  });

  it("stores photo data as base64 in queue items", () => {
    expect(queueCode).toContain("base64: string");
    expect(queueCode).toContain("fileName: string");
    expect(queueCode).toContain("fileType: string");
  });
});

describe("Phase 224: useOnlineStatus & useOfflineQueue hooks", () => {
  const hookPath = path.resolve(__dirname, "../client/src/hooks/useOnlineStatus.ts");
  const hookCode = fs.readFileSync(hookPath, "utf-8");

  it("useOnlineStatus.ts file exists", () => {
    expect(fs.existsSync(hookPath)).toBe(true);
  });

  it("exports useOnlineStatus hook", () => {
    expect(hookCode).toContain("export function useOnlineStatus");
  });

  it("detects online/offline status via navigator.onLine", () => {
    expect(hookCode).toContain("navigator.onLine");
  });

  it("listens for online/offline events", () => {
    expect(hookCode).toContain("addEventListener");
    expect(hookCode).toContain("\"online\"");
    expect(hookCode).toContain("\"offline\"");
  });

  it("exports useOfflineQueue hook", () => {
    expect(hookCode).toContain("export function useOfflineQueue");
  });

  it("useOfflineQueue provides isOnline state", () => {
    expect(hookCode).toContain("isOnline");
  });

  it("useOfflineQueue provides pendingCount state", () => {
    expect(hookCode).toContain("pendingCount");
  });

  it("useOfflineQueue provides isSyncing state", () => {
    expect(hookCode).toContain("isSyncing");
  });

  it("useOfflineQueue provides lastSyncTime state", () => {
    expect(hookCode).toContain("lastSyncTime");
  });

  it("useOfflineQueue provides syncQueue function", () => {
    expect(hookCode).toContain("syncQueue");
  });

  it("syncQueue processes pending and failed items", () => {
    expect(hookCode).toContain("getPendingItems");
    expect(hookCode).toContain("getFailedItems");
  });

  it("syncQueue respects max retry count of 3", () => {
    expect(hookCode).toContain("retryCount < 3");
  });

  it("syncQueue updates item status to syncing before processing", () => {
    expect(hookCode).toContain("updateItemStatus");
    expect(hookCode).toContain("\"syncing\"");
  });

  it("syncQueue removes items after successful sync", () => {
    expect(hookCode).toContain("removeItem");
  });
});

describe("Phase 224: OfflineSyncBanner component", () => {
  const bannerPath = path.resolve(__dirname, "../client/src/components/OfflineSyncBanner.tsx");
  const bannerCode = fs.readFileSync(bannerPath, "utf-8");

  it("OfflineSyncBanner.tsx file exists", () => {
    expect(fs.existsSync(bannerPath)).toBe(true);
  });

  it("exports default OfflineSyncBanner component", () => {
    expect(bannerCode).toContain("export default function OfflineSyncBanner");
  });

  it("accepts onSyncComplete callback prop", () => {
    expect(bannerCode).toContain("onSyncComplete");
  });

  it("accepts compact mode prop", () => {
    expect(bannerCode).toContain("compact");
  });

  it("uses useOfflineQueue hook", () => {
    expect(bannerCode).toContain("useOfflineQueue");
  });

  it("shows offline banner with WifiOff icon when offline", () => {
    expect(bannerCode).toContain("WifiOff");
    expect(bannerCode).toContain("ออฟไลน์");
    expect(bannerCode).toContain("ไม่มีการเชื่อมต่ออินเทอร์เน็ต");
  });

  it("shows pending sync count", () => {
    expect(bannerCode).toContain("pendingCount");
    expect(bannerCode).toContain("รอซิงค์");
  });

  it("provides sync now button when online", () => {
    expect(bannerCode).toContain("ซิงค์เดี๋ยวนี้");
    expect(bannerCode).toContain("handleSync");
  });

  it("shows sync progress with loading indicator", () => {
    expect(bannerCode).toContain("isSyncing");
    expect(bannerCode).toContain("กำลังซิงค์");
    expect(bannerCode).toContain("animate-spin");
  });

  it("auto-syncs when coming back online", () => {
    expect(bannerCode).toContain("autoSyncTriggered");
    expect(bannerCode).toContain("isOnline && pendingCount > 0");
  });

  it("shows expandable details of pending items", () => {
    expect(bannerCode).toContain("showDetails");
    expect(bannerCode).toContain("pendingItems");
    expect(bannerCode).toContain("รายละเอียด");
  });

  it("shows item status icons (pending/syncing/failed)", () => {
    expect(bannerCode).toContain("getStatusIcon");
    expect(bannerCode).toContain("getStatusLabel");
    expect(bannerCode).toContain("รอซิงค์");
    expect(bannerCode).toContain("ซิงค์ล้มเหลว");
  });

  it("shows item metadata (photos, signature, GPS)", () => {
    expect(bannerCode).toContain("photos.length");
    expect(bannerCode).toContain("signatureDataUrl");
    expect(bannerCode).toContain("gpsLat");
  });

  it("allows deleting items from queue with confirmation", () => {
    expect(bannerCode).toContain("confirmDelete");
    expect(bannerCode).toContain("handleDeleteItem");
    expect(bannerCode).toContain("ยืนยันการลบ");
  });

  it("shows last sync time", () => {
    expect(bannerCode).toContain("lastSyncTime");
    expect(bannerCode).toContain("ซิงค์ล่าสุด");
  });

  it("uses inspection.syncOfflineResult mutation for syncing", () => {
    expect(bannerCode).toContain("syncOfflineResult");
  });

  it("displays retry count for failed items", () => {
    expect(bannerCode).toContain("retryCount");
    expect(bannerCode).toContain("ลองใหม่แล้ว");
  });

  it("displays last error for failed items", () => {
    expect(bannerCode).toContain("lastError");
    expect(bannerCode).toContain("ข้อผิดพลาด");
  });
});

describe("Phase 224: Offline integration in FieldInspectionPanel", () => {
  const panelPath = path.resolve(__dirname, "../client/src/components/FieldInspectionPanel.tsx");
  const panelCode = fs.readFileSync(panelPath, "utf-8");

  it("imports OfflineSyncBanner component", () => {
    expect(panelCode).toContain("import OfflineSyncBanner");
  });

  it("imports addToQueue from offlineInspectionQueue", () => {
    expect(panelCode).toContain("import { addToQueue }");
    expect(panelCode).toContain("offlineInspectionQueue");
  });

  it("imports useOfflineQueue hook", () => {
    expect(panelCode).toContain("useOfflineQueue");
  });

  it("renders OfflineSyncBanner for officers", () => {
    expect(panelCode).toContain("<OfflineSyncBanner");
    expect(panelCode).toContain("onSyncComplete");
  });

  it("checks navigator.onLine before recording result", () => {
    expect(panelCode).toContain("navigator.onLine");
    expect(panelCode).toContain("If offline, save to IndexedDB queue");
  });

  it("saves to IndexedDB queue when offline", () => {
    expect(panelCode).toContain("addToQueue");
    expect(panelCode).toContain("inspectionId: resultDialog");
  });

  it("compresses photos for offline storage", () => {
    expect(panelCode).toContain("compressImage(photo.file)");
    expect(panelCode).toContain("offlinePhotos");
  });

  it("stores signature data URL for offline queue", () => {
    expect(panelCode).toContain("signatureDataUrl: signatureDataUrl");
  });

  it("shows offline success toast after saving to queue", () => {
    expect(panelCode).toContain("บันทึกผลออฟไลน์สำเร็จ");
    expect(panelCode).toContain("ซิงค์อัตโนมัติ");
  });

  it("shows offline indicator on record result button", () => {
    expect(panelCode).toContain("บันทึกผล (ออฟไลน์)");
    expect(panelCode).toContain("WifiOff");
  });

  it("shows offline notice in result recording dialog", () => {
    expect(panelCode).toContain("ออฟไลน์ - ผลจะถูกบันทึกไว้ในเครื่อง");
  });

  it("shows offline save button text in dialog footer", () => {
    expect(panelCode).toContain("บันทึกออฟไลน์");
  });
});

describe("Phase 224: syncOfflineResult server endpoint", () => {
  const routersPath = path.resolve(__dirname, "routers.ts");
  const routersCode = fs.readFileSync(routersPath, "utf-8");

  it("defines syncOfflineResult mutation in inspection router", () => {
    expect(routersCode).toContain("syncOfflineResult:");
    expect(routersCode).toContain("protectedProcedure");
  });

  it("accepts inspectionId input", () => {
    const syncSection = routersCode.substring(
      routersCode.indexOf("syncOfflineResult:"),
      routersCode.indexOf("syncOfflineResult:") + 2000
    );
    expect(syncSection).toContain("inspectionId: z.number()");
  });

  it("accepts result and resultNotes inputs", () => {
    const syncSection = routersCode.substring(
      routersCode.indexOf("syncOfflineResult:"),
      routersCode.indexOf("syncOfflineResult:") + 2000
    );
    expect(syncSection).toContain("result: z.string()");
    expect(syncSection).toContain("resultNotes: z.string()");
  });

  it("accepts GPS coordinates", () => {
    const syncSection = routersCode.substring(
      routersCode.indexOf("syncOfflineResult:"),
      routersCode.indexOf("syncOfflineResult:") + 2000
    );
    expect(syncSection).toContain("locationLat: z.number().optional()");
    expect(syncSection).toContain("locationLng: z.number().optional()");
  });

  it("accepts signature data", () => {
    const syncSection = routersCode.substring(
      routersCode.indexOf("syncOfflineResult:"),
      routersCode.indexOf("syncOfflineResult:") + 2000
    );
    expect(syncSection).toContain("signatureBase64: z.string().optional()");
    expect(syncSection).toContain("signedByName: z.string().optional()");
  });

  it("accepts photos array for batch upload", () => {
    const syncSection = routersCode.substring(
      routersCode.indexOf("syncOfflineResult:"),
      routersCode.indexOf("syncOfflineResult:") + 2000
    );
    expect(syncSection).toContain("photos: z.array");
    expect(syncSection).toContain("fileBase64: z.string()");
  });

  it("accepts offline tracking fields", () => {
    const syncSection = routersCode.substring(
      routersCode.indexOf("syncOfflineResult:"),
      routersCode.indexOf("syncOfflineResult:") + 2000
    );
    expect(syncSection).toContain("offlineId: z.string()");
    expect(syncSection).toContain("offlineCreatedAt: z.number()");
  });

  it("is idempotent - skips already completed inspections", () => {
    const syncSection = routersCode.substring(
      routersCode.indexOf("syncOfflineResult:"),
      routersCode.indexOf("syncOfflineResult:") + 2000
    );
    expect(syncSection).toContain("alreadySynced");
    expect(syncSection).toContain("inspection.status === \"completed\"");
  });

  it("uploads signature to S3", () => {
    const syncSection = routersCode.substring(
      routersCode.indexOf("syncOfflineResult:"),
      routersCode.indexOf("syncOfflineResult:") + 2000
    );
    expect(syncSection).toContain("storagePut");
    expect(syncSection).toContain("signature-");
  });

  it("uploads photos to S3 and creates attachments", () => {
    const syncSection = routersCode.substring(
      routersCode.indexOf("syncOfflineResult:"),
      routersCode.indexOf("syncOfflineResult:") + 3000
    );
    expect(syncSection).toContain("addInspectionAttachment");
    expect(syncSection).toContain("inspection-attachments");
  });

  it("creates notification for applicant after sync", () => {
    const syncSection = routersCode.substring(
      routersCode.indexOf("syncOfflineResult:"),
      routersCode.indexOf("syncOfflineResult:") + 5000
    );
    expect(syncSection).toContain("createNotification");
    expect(syncSection).toContain("ซิงค์จากออฟไลน์");
  });

  it("creates audit log for sync action", () => {
    const syncSection = routersCode.substring(
      routersCode.indexOf("syncOfflineResult:"),
      routersCode.indexOf("syncOfflineResult:") + 5000
    );
    expect(syncSection).toContain("createAuditLog");
    expect(syncSection).toContain("sync_offline_result");
  });

  it("returns success with sync details", () => {
    const syncSection = routersCode.substring(
      routersCode.indexOf("syncOfflineResult:"),
      routersCode.indexOf("syncOfflineResult:") + 5000
    );
    expect(syncSection).toContain("photosUploaded");
  });
});

// ═══════════════════════════════════════════════════════════════
// Feature 2: PDF Report Generation
// ═══════════════════════════════════════════════════════════════

describe("Phase 224: Sarabun Thai Font for PDF", () => {
  const fontPath = path.resolve(__dirname, "../client/src/lib/fonts/sarabunFont.ts");

  it("sarabunFont.ts file exists", () => {
    expect(fs.existsSync(fontPath)).toBe(true);
  });

  it("exports SARABUN_REGULAR base64 font data", () => {
    const fontCode = fs.readFileSync(fontPath, "utf-8");
    expect(fontCode).toContain("export const SARABUN_REGULAR");
  });

  it("exports SARABUN_BOLD base64 font data", () => {
    const fontCode = fs.readFileSync(fontPath, "utf-8");
    expect(fontCode).toContain("export const SARABUN_BOLD");
  });

  it("font data is non-empty base64 string", () => {
    const fontCode = fs.readFileSync(fontPath, "utf-8");
    // Check that the base64 data is substantial (at least 1000 chars)
    const regularMatch = fontCode.match(/SARABUN_REGULAR = `([^`]+)`/);
    expect(regularMatch).toBeTruthy();
    expect(regularMatch![1].length).toBeGreaterThan(1000);
  });
});

describe("Phase 224: Inspection PDF Report Generator", () => {
  const reportPath = path.resolve(__dirname, "../client/src/lib/inspectionPdfReport.ts");
  const reportCode = fs.readFileSync(reportPath, "utf-8");

  it("inspectionPdfReport.ts file exists", () => {
    expect(fs.existsSync(reportPath)).toBe(true);
  });

  it("exports InspectionReportData interface", () => {
    expect(reportCode).toContain("export interface InspectionReportData");
  });

  it("InspectionReportData includes inspection fields", () => {
    expect(reportCode).toContain("inspectionId: number");
    expect(reportCode).toContain("applicationNumber: string");
    expect(reportCode).toContain("inspectorName: string");
    expect(reportCode).toContain("result:");
  });

  it("InspectionReportData includes GPS coordinates", () => {
    expect(reportCode).toContain("locationLat?: number");
    expect(reportCode).toContain("locationLng?: number");
  });

  it("InspectionReportData includes photos array", () => {
    expect(reportCode).toContain("photos?:");
    expect(reportCode).toContain("url: string");
    expect(reportCode).toContain("fileName: string");
  });

  it("InspectionReportData includes signature fields", () => {
    expect(reportCode).toContain("signatureUrl?: string");
    expect(reportCode).toContain("signedByName?: string");
    expect(reportCode).toContain("signedAt?: string");
  });

  it("uses jsPDF library for PDF generation", () => {
    expect(reportCode).toContain("import jsPDF");
    expect(reportCode).toContain("new jsPDF");
  });

  it("uses jspdf-autotable for table layouts", () => {
    expect(reportCode).toContain("import autoTable");
    expect(reportCode).toContain("autoTable(doc");
  });

  it("sets up Thai font (Sarabun) for PDF", () => {
    expect(reportCode).toContain("setupThaiFont");
    expect(reportCode).toContain("SARABUN_REGULAR");
    expect(reportCode).toContain("SARABUN_BOLD");
    expect(reportCode).toContain("addFileToVFS");
    expect(reportCode).toContain("addFont");
  });

  it("generates A4 portrait PDF", () => {
    expect(reportCode).toContain("\"p\"");
    expect(reportCode).toContain("\"mm\"");
    expect(reportCode).toContain("\"a4\"");
  });

  it("includes green header with department name", () => {
    expect(reportCode).toContain("รายงานผลการตรวจสอบพื้นที่");
    expect(reportCode).toContain("กรมป่าไม้");
    expect(reportCode).toContain("Royal Forest Department");
  });

  it("includes report reference number", () => {
    expect(reportCode).toContain("เลขที่รายงาน");
    expect(reportCode).toContain("INS-");
  });

  it("includes application info section", () => {
    expect(reportCode).toContain("ข้อมูลคำขอ");
    expect(reportCode).toContain("เลขที่คำขอ");
    expect(reportCode).toContain("ประเภทบริการ");
  });

  it("includes inspection details section", () => {
    expect(reportCode).toContain("รายละเอียดการตรวจสอบ");
    expect(reportCode).toContain("ผู้ตรวจสอบ");
    expect(reportCode).toContain("วันที่นัดตรวจ");
  });

  it("includes GPS coordinates in report", () => {
    expect(reportCode).toContain("พิกัด GPS");
    expect(reportCode).toContain("toFixed(6)");
  });

  it("includes result section with color-coded badge", () => {
    expect(reportCode).toContain("ผลการตรวจสอบ");
    expect(reportCode).toContain("getResultLabel");
    expect(reportCode).toContain("roundedRect");
  });

  it("maps result values to Thai labels", () => {
    expect(reportCode).toContain("ผ่าน");
    expect(reportCode).toContain("ไม่ผ่าน");
    expect(reportCode).toContain("มีเงื่อนไข");
  });

  it("includes findings, conditions, and recommendations", () => {
    expect(reportCode).toContain("ผลการตรวจสอบ:");
    expect(reportCode).toContain("เงื่อนไข:");
    expect(reportCode).toContain("ข้อเสนอแนะ:");
  });

  it("includes photo section with image loading", () => {
    expect(reportCode).toContain("ภาพประกอบ");
    expect(reportCode).toContain("loadImageAsBase64");
    expect(reportCode).toContain("addImage");
  });

  it("handles photo loading errors gracefully", () => {
    expect(reportCode).toContain("ไม่สามารถโหลดรูปภาพ");
  });

  it("includes digital signature section", () => {
    expect(reportCode).toContain("ลายเซ็นดิจิทัล");
    expect(reportCode).toContain("signatureUrl");
    expect(reportCode).toContain("ลงนามโดย");
  });

  it("includes page footer with department info", () => {
    expect(reportCode).toContain("เอกสารนี้สร้างโดยระบบบริการอัจฉริยะ กรมป่าไม้");
    expect(reportCode).toContain("Forest Smart Service");
  });

  it("includes page numbers in footer", () => {
    expect(reportCode).toContain("getNumberOfPages");
    expect(reportCode).toContain("หน้า");
  });

  it("handles multi-page content with page breaks", () => {
    expect(reportCode).toContain("addPage");
    expect(reportCode).toContain("pageHeight");
  });

  it("exports downloadInspectionPdf function", () => {
    expect(reportCode).toContain("export async function downloadInspectionPdf");
    expect(reportCode).toContain("doc.save");
  });

  it("exports getInspectionPdfBlob function", () => {
    expect(reportCode).toContain("export async function getInspectionPdfBlob");
    expect(reportCode).toContain("doc.output(\"blob\")");
  });

  it("generates Thai filename for download", () => {
    expect(reportCode).toContain("รายงานตรวจสอบ");
  });

  it("maps service types to Thai labels", () => {
    expect(reportCode).toContain("getServiceTypeLabel");
    expect(reportCode).toContain("ขออนุญาตใช้ประโยชน์พื้นที่ป่าไม้");
    expect(reportCode).toContain("ขออนุญาตตั้งโรงงานแปรรูปไม้");
  });

  it("uses text wrapping for long content", () => {
    expect(reportCode).toContain("splitTextToSize");
  });
});

describe("Phase 224: InspectionPdfButton component", () => {
  const buttonPath = path.resolve(__dirname, "../client/src/components/InspectionPdfButton.tsx");
  const buttonCode = fs.readFileSync(buttonPath, "utf-8");

  it("InspectionPdfButton.tsx file exists", () => {
    expect(fs.existsSync(buttonPath)).toBe(true);
  });

  it("exports default InspectionPdfButton component", () => {
    expect(buttonCode).toContain("export default function InspectionPdfButton");
  });

  it("accepts inspection data prop", () => {
    expect(buttonCode).toContain("inspection:");
    expect(buttonCode).toContain("InspectionPdfButtonProps");
  });

  it("fetches attachments via trpc", () => {
    expect(buttonCode).toContain("inspection.getAttachments");
    expect(buttonCode).toContain("useQuery");
  });

  it("calls downloadInspectionPdf on click", () => {
    expect(buttonCode).toContain("downloadInspectionPdf");
    expect(buttonCode).toContain("handleGeneratePdf");
  });

  it("shows loading state during PDF generation", () => {
    expect(buttonCode).toContain("generating");
    expect(buttonCode).toContain("กำลังสร้าง PDF");
    expect(buttonCode).toContain("animate-spin");
  });

  it("shows success toast after download", () => {
    expect(buttonCode).toContain("ดาวน์โหลดรายงาน PDF สำเร็จ");
  });

  it("handles errors gracefully", () => {
    expect(buttonCode).toContain("ไม่สามารถสร้างรายงาน PDF ได้");
  });

  it("only shows for completed inspections", () => {
    expect(buttonCode).toContain("status !== \"completed\"");
    expect(buttonCode).toContain("return null");
  });

  it("parses resultNotes into findings/conditions/recommendations", () => {
    expect(buttonCode).toContain("เงื่อนไข: ");
    expect(buttonCode).toContain("ข้อเสนอแนะ: ");
    expect(buttonCode).toContain("findingsParts");
  });

  it("filters photo attachments from all attachments", () => {
    expect(buttonCode).toContain("image/");
    expect(buttonCode).toContain("signature");
    expect(buttonCode).toContain("filter");
  });

  it("uses FileDown icon", () => {
    expect(buttonCode).toContain("FileDown");
  });

  it("shows Thai label on button", () => {
    expect(buttonCode).toContain("รายงาน PDF");
  });
});

describe("Phase 224: PDF button integration in FieldInspectionPanel", () => {
  const panelPath = path.resolve(__dirname, "../client/src/components/FieldInspectionPanel.tsx");
  const panelCode = fs.readFileSync(panelPath, "utf-8");

  it("imports InspectionPdfButton component", () => {
    expect(panelCode).toContain("import InspectionPdfButton");
  });

  it("renders InspectionPdfButton for completed inspections", () => {
    expect(panelCode).toContain("<InspectionPdfButton");
    expect(panelCode).toContain("insp.status === \"completed\"");
  });

  it("passes inspection data to PDF button", () => {
    expect(panelCode).toContain("inspection={insp}");
  });
});
