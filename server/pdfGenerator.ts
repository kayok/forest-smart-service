/**
 * PDF Generator Service
 * Generates PDF verification reports for applications with embedded digital signatures.
 * Uses PDFKit with NotoSansThai font for Thai language support.
 */
import PDFDocument from "pdfkit";
import { resolve } from "path";
import { get } from "https";
import { get as httpGet } from "http";
import { existsSync, mkdirSync, writeFileSync } from "fs";

// Font paths - local files with CDN fallback for deployment
const FONT_DIR = resolve(process.cwd(), "server/fonts");
const FONT_REGULAR_PATH = resolve(FONT_DIR, "NotoSansThai-Regular.ttf");
const FONT_BOLD_PATH = resolve(FONT_DIR, "NotoSansThai-Bold.ttf");
const FONT_CDN_REGULAR = "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/gAoSUWCLkdrvglCP.ttf";
const FONT_CDN_BOLD = "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/rSimMYzZyFHAgTUp.ttf";

async function ensureFonts(): Promise<{ regular: string; bold: string }> {
  if (!existsSync(FONT_DIR)) mkdirSync(FONT_DIR, { recursive: true });
  if (!existsSync(FONT_REGULAR_PATH)) {
    const buf = await fetchBuffer(FONT_CDN_REGULAR);
    writeFileSync(FONT_REGULAR_PATH, buf);
  }
  if (!existsSync(FONT_BOLD_PATH)) {
    const buf = await fetchBuffer(FONT_CDN_BOLD);
    writeFileSync(FONT_BOLD_PATH, buf);
  }
  return { regular: FONT_REGULAR_PATH, bold: FONT_BOLD_PATH };
}

function fetchBuffer(url: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const getter = url.startsWith("https") ? get : httpGet;
    getter(url, (res) => {
      if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return fetchBuffer(res.headers.location).then(resolve).catch(reject);
      }
      const chunks: Buffer[] = [];
      res.on("data", (chunk: Buffer) => chunks.push(chunk));
      res.on("end", () => resolve(Buffer.concat(chunks)));
      res.on("error", reject);
    }).on("error", reject);
  });
}

// ─── Types ───

interface ApplicationData {
  applicationNumber: string;
  serviceType: string;
  status: string;
  applicantName: string | null;
  applicantType: string | null;
  companyName: string | null;
  province: string | null;
  createdAt: Date | string | null;
  formData: any;
  qualificationResult: any;
}

interface ChecklistItem {
  id: number;
  category: string;
  checkItemLabel: string;
  status: string;
  reviewerName: string | null;
  reviewedAt: Date | string | null;
  remarks: string | null;
}

interface DocumentSignature {
  signedByName: string;
  signedByPosition: string | null;
  signedByRole: string | null;
  signatureHash: string;
  verificationCode: string;
  signatureImageUrl: string | null;
  qrCodeDataUrl: string | null;
  createdAt: Date | string;
}

interface AuditLogEntry {
  id: number;
  userName: string | null;
  action: string;
  details: any;
  createdAt: Date | string;
}

export interface PdfGenerationInput {
  application: ApplicationData;
  checklistItems: ChecklistItem[];
  signature: DocumentSignature | null;
  reverifyLogs: AuditLogEntry[];
}

// ─── Helpers ───

const SERVICE_LABELS: Record<string, { th: string; en: string }> = {
  section_4_1_bkk: { th: "ม.4(1) กรุงเทพฯ", en: "Section 4(1) Bangkok" },
  section_4_1_regional: { th: "ม.4(1) ภูมิภาค", en: "Section 4(1) Regional" },
  section_13_1: { th: "ม.13/1", en: "Section 13/1" },
  section_16: { th: "ม.16", en: "Section 16" },
  section_17: { th: "ม.17", en: "Section 17" },
  section_18: { th: "ม.18", en: "Section 18" },
  section_20: { th: "ม.20", en: "Section 20" },
};

const STATUS_LABELS: Record<string, { th: string; en: string }> = {
  pending: { th: "รอตรวจสอบ", en: "Pending" },
  submitted: { th: "ยื่นแล้ว", en: "Submitted" },
  under_review: { th: "อยู่ระหว่างพิจารณา", en: "Under Review" },
  additional_docs_required: { th: "ขอเอกสารเพิ่มเติม", en: "Additional Docs Required" },
  approved: { th: "อนุมัติ", en: "Approved" },
  rejected: { th: "ปฏิเสธ", en: "Rejected" },
  permit_issued: { th: "ออกใบอนุญาตแล้ว", en: "Permit Issued" },
  cancelled: { th: "ยกเลิก", en: "Cancelled" },
  expired: { th: "หมดอายุ", en: "Expired" },
};

const CATEGORY_LABELS: Record<string, { th: string; en: string }> = {
  qualification_check: { th: "ตรวจสอบคุณสมบัติผู้ยื่นคำขอ", en: "Applicant Qualification Check" },
  legal_checks: { th: "ตรวจสอบตามกฎหมาย (ข้อมูลพื้นที่)", en: "Legal Compliance Check (Area)" },
  required_documents: { th: "ตรวจสอบเอกสารประกอบ", en: "Required Documents Verification" },
  identity_documents: { th: "เอกสารแสดงตัวตน", en: "Identity Documents" },
  property_documents: { th: "เอกสารที่ดิน/พื้นที่", en: "Property/Area Documents" },
  legal_documents: { th: "เอกสารทางกฎหมาย", en: "Legal Documents" },
  other: { th: "อื่นๆ", en: "Other" },
};

function fetchImageBuffer(url: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const getter = url.startsWith("https") ? get : httpGet;
    getter(url, (res) => {
      const chunks: Buffer[] = [];
      res.on("data", (chunk: Buffer) => chunks.push(chunk));
      res.on("end", () => resolve(Buffer.concat(chunks)));
      res.on("error", reject);
    }).on("error", reject);
  });
}

function dataUrlToBuffer(dataUrl: string): Buffer {
  const base64 = dataUrl.replace(/^data:[^;]+;base64,/, "");
  return Buffer.from(base64, "base64");
}

function formatDate(d: Date | string | null | undefined): string {
  if (!d) return "-";
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleDateString("th-TH", { year: "numeric", month: "long", day: "numeric" });
}

function formatDateTime(d: Date | string | null | undefined): string {
  if (!d) return "-";
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleString("th-TH", {
    year: "numeric", month: "short", day: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

// ─── PDF Generation ───

export async function generateApplicationPdf(input: PdfGenerationInput): Promise<Buffer> {
  const { application: app, checklistItems, signature, reverifyLogs } = input;
  const formData = app.formData || {};
  const qualResult = app.qualificationResult;

  // Group checklist items by category
  const grouped: Record<string, ChecklistItem[]> = {};
  for (const item of checklistItems) {
    const cat = item.category || "other";
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(item);
  }

  // Ensure fonts are available (download from CDN if needed)
  const fonts = await ensureFonts();

  return new Promise(async (resolvePromise, rejectPromise) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margins: { top: 40, bottom: 40, left: 50, right: 50 },
        info: {
          Title: `รายงานผลการตรวจสอบ - ${app.applicationNumber}`,
          Author: "กรมป่าไม้ — ระบบบริการอัจฉริยะ",
          Subject: "Application Verification Report",
          Keywords: `${app.applicationNumber}, ${app.serviceType}, verification`,
        },
        bufferPages: true,
      });

      // Register Thai fonts
      doc.registerFont("Thai", fonts.regular);
      doc.registerFont("ThaiBold", fonts.bold);

      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolvePromise(Buffer.concat(chunks)));
      doc.on("error", rejectPromise);

      const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
      const leftMargin = doc.page.margins.left;

      // ─── Helper functions ───
      const ensureSpace = (needed: number) => {
        if (doc.y + needed > doc.page.height - doc.page.margins.bottom - 30) {
          doc.addPage();
        }
      }

      const drawSectionHeader = (title: string) => {
        ensureSpace(40);
        doc.moveDown(0.5);
        doc.font("ThaiBold").fontSize(11).fillColor("#166534").text(title);
        doc.moveTo(leftMargin, doc.y + 2).lineTo(leftMargin + pageWidth, doc.y + 2)
          .strokeColor("#bbf7d0").lineWidth(1).stroke();
        doc.moveDown(0.3);
      }

      const drawInfoRow = (label: string, value: string, bold = false) => {
        ensureSpace(18);
        const y = doc.y;
        doc.font("Thai").fontSize(9).fillColor("#6b7280").text(label, leftMargin, y, { width: 130 });
        doc.font(bold ? "ThaiBold" : "Thai").fontSize(9).fillColor("#1f2937")
          .text(value || "-", leftMargin + 135, y, { width: pageWidth - 135 });
        doc.y = Math.max(doc.y, y + 14);
      }

      // ═══════════════════════════════════════
      // PAGE HEADER
      // ═══════════════════════════════════════

      // Green header bar
      doc.rect(0, 0, doc.page.width, 80).fill("#166534");
      doc.font("ThaiBold").fontSize(16).fillColor("#ffffff")
        .text("กรมป่าไม้ — ระบบบริการอัจฉริยะ", leftMargin, 18, { width: pageWidth, align: "center" });
      doc.font("ThaiBold").fontSize(12).fillColor("#bbf7d0")
        .text("รายงานสรุปผลการตรวจสอบคำขอ", leftMargin, 40, { width: pageWidth, align: "center" });
      doc.font("Thai").fontSize(8).fillColor("#86efac")
        .text(`พิมพ์เมื่อ: ${formatDateTime(new Date())}`, leftMargin, 58, { width: pageWidth, align: "center" });

      doc.y = 95;

      // ═══════════════════════════════════════
      // APPLICATION INFO
      // ═══════════════════════════════════════

      drawSectionHeader("ข้อมูลคำขอ (Application Information)");
      const svcLabel = SERVICE_LABELS[app.serviceType]?.th || app.serviceType;
      const statusLabel = STATUS_LABELS[app.status]?.th || app.status;
      drawInfoRow("เลขที่คำขอ:", app.applicationNumber, true);
      drawInfoRow("ประเภทบริการ:", svcLabel);
      drawInfoRow("สถานะ:", statusLabel, true);
      drawInfoRow("วันที่ยื่น:", formatDate(app.createdAt));

      // ═══════════════════════════════════════
      // APPLICANT INFO
      // ═══════════════════════════════════════

      drawSectionHeader("ข้อมูลผู้ยื่นคำขอ (Applicant Information)");
      drawInfoRow("ชื่อ-สกุล:", app.applicantName || "-", true);
      drawInfoRow("ประเภทผู้ยื่น:", app.applicantType === "juristic" ? "นิติบุคคล" : "บุคคลธรรมดา");
      if (app.companyName) drawInfoRow("ชื่อบริษัท:", app.companyName);
      if (formData.citizenId) drawInfoRow("เลขบัตรประชาชน:", formData.citizenId);
      if (formData.province || app.province) drawInfoRow("จังหวัด:", formData.province || app.province || "-");
      if (formData.phone) drawInfoRow("โทรศัพท์:", formData.phone);
      if (formData.email) drawInfoRow("อีเมล:", formData.email);

      // ═══════════════════════════════════════
      // AUTO QUALIFICATION RESULT
      // ═══════════════════════════════════════

      if (qualResult) {
        drawSectionHeader("ผลการตรวจสอบคุณสมบัติอัตโนมัติ (Automated Qualification)");

        ensureSpace(25);
        const passed = qualResult.overallPassed;
        doc.roundedRect(leftMargin, doc.y, pageWidth, 20, 3)
          .fill(passed ? "#f0fdf4" : "#fef2f2");
        doc.font("ThaiBold").fontSize(9)
          .fillColor(passed ? "#166534" : "#991b1b")
          .text(
            passed ? "✓ ผ่านการตรวจสอบคุณสมบัติอัตโนมัติ" : "✗ ไม่ผ่านการตรวจสอบคุณสมบัติอัตโนมัติ",
            leftMargin + 8, doc.y - 14, { width: pageWidth - 16 }
          );
        doc.y += 8;

        if (qualResult.verifiedAt) {
          doc.font("Thai").fontSize(7).fillColor("#6b7280")
            .text(`ตรวจสอบเมื่อ: ${formatDateTime(qualResult.verifiedAt)}`);
        }

        if (qualResult.results) {
          doc.moveDown(0.3);
          const entries = Object.entries(qualResult.results);

          // Table header
          ensureSpace(20);
          const tableY = doc.y;
          doc.rect(leftMargin, tableY, pageWidth, 16).fill("#f9fafb");
          doc.font("ThaiBold").fontSize(7).fillColor("#374151");
          doc.text("รายการ", leftMargin + 5, tableY + 4, { width: 200 });
          doc.text("ผล", leftMargin + 210, tableY + 4, { width: 40, align: "center" });
          doc.text("รายละเอียด", leftMargin + 260, tableY + 4, { width: pageWidth - 265 });
          doc.y = tableY + 16;

          for (const [key, val] of entries as [string, any][]) {
            ensureSpace(16);
            const rowY = doc.y;
            doc.font("Thai").fontSize(7).fillColor("#1f2937")
              .text(key, leftMargin + 5, rowY + 2, { width: 200 });
            doc.font("ThaiBold").fontSize(7)
              .fillColor(val.passed ? "#166534" : "#991b1b")
              .text(val.passed ? "ผ่าน" : "ไม่ผ่าน", leftMargin + 210, rowY + 2, { width: 40, align: "center" });
            doc.font("Thai").fontSize(7).fillColor("#6b7280")
              .text(val.message || "-", leftMargin + 260, rowY + 2, { width: pageWidth - 265 });
            doc.y = Math.max(doc.y, rowY + 14);
            doc.moveTo(leftMargin, doc.y).lineTo(leftMargin + pageWidth, doc.y)
              .strokeColor("#e5e7eb").lineWidth(0.5).stroke();
          }
        }
      }

      // ═══════════════════════════════════════
      // CHECKLIST VERIFICATION RESULTS
      // ═══════════════════════════════════════

      if (Object.keys(grouped).length > 0) {
        drawSectionHeader("ผลการตรวจสอบ Checklist (Checklist Verification Results)");

        for (const [category, items] of Object.entries(grouped)) {
          const catLabel = CATEGORY_LABELS[category]?.th || category;
          const passedCount = items.filter(i => i.status === "passed").length;
          const failedCount = items.filter(i => i.status === "failed").length;
          const pendingCount = items.filter(i => i.status === "pending").length;

          ensureSpace(40);

          // Category header
          const catY = doc.y;
          doc.rect(leftMargin, catY, pageWidth, 18).fill("#f0fdf4");
          doc.font("ThaiBold").fontSize(8).fillColor("#166534")
            .text(catLabel, leftMargin + 5, catY + 4, { width: pageWidth - 120 });
          doc.font("Thai").fontSize(7).fillColor("#166534")
            .text(`✓ ${passedCount}`, leftMargin + pageWidth - 110, catY + 5, { width: 30 });
          doc.fillColor("#991b1b")
            .text(`✗ ${failedCount}`, leftMargin + pageWidth - 75, catY + 5, { width: 30 });
          doc.fillColor("#6b7280")
            .text(`○ ${pendingCount}`, leftMargin + pageWidth - 40, catY + 5, { width: 30 });
          doc.y = catY + 18;

          // Table header
          const thY = doc.y;
          doc.rect(leftMargin, thY, pageWidth, 14).fill("#f9fafb");
          doc.font("ThaiBold").fontSize(6.5).fillColor("#374151");
          doc.text("#", leftMargin + 3, thY + 3, { width: 15 });
          doc.text("รายการ", leftMargin + 20, thY + 3, { width: 180 });
          doc.text("ผล", leftMargin + 205, thY + 3, { width: 35, align: "center" });
          doc.text("ผู้ตรวจ", leftMargin + 245, thY + 3, { width: 80 });
          doc.text("วันที่", leftMargin + 330, thY + 3, { width: 70 });
          doc.text("หมายเหตุ", leftMargin + 405, thY + 3, { width: pageWidth - 410 });
          doc.y = thY + 14;

          // Table rows
          for (let idx = 0; idx < items.length; idx++) {
            const item = items[idx];
            ensureSpace(16);
            const rowY = doc.y;

            // Alternate row bg
            if (idx % 2 === 0) {
              doc.rect(leftMargin, rowY, pageWidth, 13).fill("#fafafa");
            }

            doc.font("Thai").fontSize(6.5).fillColor("#9ca3af")
              .text(String(idx + 1), leftMargin + 3, rowY + 3, { width: 15 });
            doc.font("Thai").fontSize(6.5).fillColor("#1f2937")
              .text(item.checkItemLabel || "-", leftMargin + 20, rowY + 3, { width: 180 });

            const statusColor = item.status === "passed" ? "#166534" : item.status === "failed" ? "#991b1b" : "#9ca3af";
            const statusText = item.status === "passed" ? "ผ่าน" : item.status === "failed" ? "ไม่ผ่าน" : "รอ";
            doc.font("ThaiBold").fontSize(6.5).fillColor(statusColor)
              .text(statusText, leftMargin + 205, rowY + 3, { width: 35, align: "center" });

            doc.font("Thai").fontSize(6.5).fillColor("#6b7280")
              .text(item.reviewerName || "-", leftMargin + 245, rowY + 3, { width: 80 });
            doc.text(item.reviewedAt ? formatDate(item.reviewedAt) : "-", leftMargin + 330, rowY + 3, { width: 70 });
            doc.text((item.remarks || "-").substring(0, 30), leftMargin + 405, rowY + 3, { width: pageWidth - 410 });

            doc.y = Math.max(doc.y, rowY + 13);
          }

          doc.moveDown(0.3);
        }
      }

      // ═══════════════════════════════════════
      // RE-VERIFICATION AUDIT LOG
      // ═══════════════════════════════════════

      const reverifyEntries = reverifyLogs.filter(
        log => log.action === "reverify_unlock" || log.action === "unauthorized_reverify_attempt"
      );

      if (reverifyEntries.length > 0) {
        drawSectionHeader("ประวัติการตรวจสอบซ้ำ (Re-verification Audit Log)");

        // Table header
        ensureSpace(20);
        const thY = doc.y;
        doc.rect(leftMargin, thY, pageWidth, 14).fill("#f9fafb");
        doc.font("ThaiBold").fontSize(7).fillColor("#374151");
        doc.text("วันที่", leftMargin + 5, thY + 3, { width: 100 });
        doc.text("ผู้ดำเนินการ", leftMargin + 110, thY + 3, { width: 100 });
        doc.text("การดำเนินการ", leftMargin + 215, thY + 3, { width: 120 });
        doc.text("เหตุผล", leftMargin + 340, thY + 3, { width: pageWidth - 345 });
        doc.y = thY + 14;

        for (const log of reverifyEntries) {
          ensureSpace(16);
          const rowY = doc.y;
          const details = typeof log.details === "string" ? JSON.parse(log.details) : log.details;

          doc.font("Thai").fontSize(7).fillColor("#1f2937")
            .text(formatDateTime(log.createdAt), leftMargin + 5, rowY + 2, { width: 100 });
          doc.text(log.userName || "-", leftMargin + 110, rowY + 2, { width: 100 });
          doc.text(
            log.action === "reverify_unlock" ? "ปลดล็อกตรวจสอบซ้ำ" : "พยายามปลดล็อก (ไม่มีสิทธิ์)",
            leftMargin + 215, rowY + 2, { width: 120 }
          );
          doc.text(details?.reason || "-", leftMargin + 340, rowY + 2, { width: pageWidth - 345 });
          doc.y = Math.max(doc.y, rowY + 14);
          doc.moveTo(leftMargin, doc.y).lineTo(leftMargin + pageWidth, doc.y)
            .strokeColor("#e5e7eb").lineWidth(0.5).stroke();
        }
      }

      // ═══════════════════════════════════════
      // DIGITAL SIGNATURE SECTION
      // ═══════════════════════════════════════

      if (signature) {
        ensureSpace(150);
        drawSectionHeader("ลายมือชื่อดิจิทัล (Digital Signature)");

        // Signature box
        const boxY = doc.y;
        doc.roundedRect(leftMargin, boxY, pageWidth, 130, 4)
          .lineWidth(1.5).strokeColor("#166534").stroke();
        doc.roundedRect(leftMargin, boxY, pageWidth, 130, 4)
          .fillOpacity(0.03).fill("#166534");
        doc.fillOpacity(1);

        // Shield icon text
        doc.font("ThaiBold").fontSize(9).fillColor("#166534")
          .text("🛡️ เอกสารนี้ได้รับการลงนามดิจิทัลแล้ว", leftMargin + 10, boxY + 10, { width: pageWidth - 20 });

        let infoY = boxY + 28;
        doc.font("Thai").fontSize(8).fillColor("#6b7280")
          .text("ผู้ลงนาม:", leftMargin + 10, infoY, { width: 80 });
        doc.font("ThaiBold").fontSize(8).fillColor("#1f2937")
          .text(signature.signedByName, leftMargin + 95, infoY, { width: 200 });
        infoY += 14;

        if (signature.signedByPosition) {
          doc.font("Thai").fontSize(8).fillColor("#6b7280")
            .text("ตำแหน่ง:", leftMargin + 10, infoY, { width: 80 });
          doc.font("Thai").fontSize(8).fillColor("#1f2937")
            .text(signature.signedByPosition, leftMargin + 95, infoY, { width: 200 });
          infoY += 14;
        }

        doc.font("Thai").fontSize(8).fillColor("#6b7280")
          .text("วันที่ลงนาม:", leftMargin + 10, infoY, { width: 80 });
        doc.font("Thai").fontSize(8).fillColor("#1f2937")
          .text(formatDateTime(signature.createdAt), leftMargin + 95, infoY, { width: 200 });
        infoY += 14;

        doc.font("Thai").fontSize(8).fillColor("#6b7280")
          .text("รหัสยืนยัน:", leftMargin + 10, infoY, { width: 80 });
        doc.font("ThaiBold").fontSize(9).fillColor("#166534")
          .text(signature.verificationCode, leftMargin + 95, infoY, { width: 200 });
        infoY += 16;

        doc.font("Thai").fontSize(7).fillColor("#6b7280")
          .text("SHA-256:", leftMargin + 10, infoY, { width: 50 });
        doc.font("Thai").fontSize(5.5).fillColor("#6b7280")
          .text(signature.signatureHash, leftMargin + 65, infoY + 1, { width: 250 });

        // QR Code (right side)
        if (signature.qrCodeDataUrl) {
          try {
            const qrBuffer = dataUrlToBuffer(signature.qrCodeDataUrl);
            doc.image(qrBuffer, leftMargin + pageWidth - 120, boxY + 10, { width: 100, height: 100 });
            doc.font("Thai").fontSize(5.5).fillColor("#6b7280")
              .text("สแกน QR เพื่อตรวจสอบ", leftMargin + pageWidth - 120, boxY + 112, { width: 100, align: "center" });
          } catch (e) {
            console.warn("Failed to embed QR code in PDF:", e);
          }
        }

        // Signature image
        if (signature.signatureImageUrl) {
          try {
            const sigBuffer = await fetchImageBuffer(signature.signatureImageUrl);
            ensureSpace(60);
            doc.y = boxY + 130 + 5;
            doc.font("Thai").fontSize(7).fillColor("#6b7280").text("ลายเซ็น:");
            doc.image(sigBuffer, leftMargin + 10, doc.y, { height: 40 });
            doc.y += 45;
          } catch (e) {
            console.warn("Failed to embed signature image in PDF:", e);
          }
        } else {
          doc.y = boxY + 135;
        }

        // Legal notice
        ensureSpace(30);
        doc.moveDown(0.3);
        doc.font("Thai").fontSize(6).fillColor("#9ca3af")
          .text(
            "เอกสารนี้ได้รับการลงนามดิจิทัลตาม พ.ร.บ.ว่าด้วยธุรกรรมทางอิเล็กทรอนิกส์ พ.ศ. 2544 " +
            "สามารถตรวจสอบความถูกต้องได้โดยสแกน QR Code หรือเข้าเว็บไซต์ระบบบริการอัจฉริยะ กรมป่าไม้",
            leftMargin, doc.y, { width: pageWidth, align: "center" }
          );
      } else {
        // Unsigned notice
        ensureSpace(50);
        drawSectionHeader("สถานะลายเซ็นดิจิทัล");
        const noticeY = doc.y;
        doc.roundedRect(leftMargin, noticeY, pageWidth, 35, 4)
          .lineWidth(1).strokeColor("#f59e0b").dash(5, { space: 3 }).stroke();
        doc.undash();
        doc.font("ThaiBold").fontSize(9).fillColor("#b45309")
          .text("⚠ เอกสารนี้ยังไม่ได้รับการลงนามดิจิทัล", leftMargin + 10, noticeY + 8, { width: pageWidth - 20, align: "center" });
        doc.font("Thai").fontSize(7).fillColor("#d97706")
          .text("กรุณาติดต่อเจ้าหน้าที่เพื่อลงนามรับรองเอกสาร", leftMargin + 10, noticeY + 22, { width: pageWidth - 20, align: "center" });
        doc.y = noticeY + 40;
      }

      // ═══════════════════════════════════════
      // FOOTER
      // ═══════════════════════════════════════

      ensureSpace(40);
      doc.moveDown(1);
      doc.moveTo(leftMargin, doc.y).lineTo(leftMargin + pageWidth, doc.y)
        .strokeColor("#166534").lineWidth(1.5).stroke();
      doc.moveDown(0.3);
      doc.font("Thai").fontSize(7).fillColor("#6b7280")
        .text("เอกสารนี้สร้างจากระบบบริการอัจฉริยะ กรมป่าไม้", leftMargin, doc.y, { width: pageWidth, align: "center" });
      doc.font("Thai").fontSize(7).fillColor("#9ca3af")
        .text(`เลขที่คำขอ: ${app.applicationNumber} | พิมพ์เมื่อ: ${formatDateTime(new Date())}`, leftMargin, doc.y, { width: pageWidth, align: "center" });

      // Add page numbers
      const totalPages = doc.bufferedPageRange().count;
      for (let i = 0; i < totalPages; i++) {
        doc.switchToPage(i);
        doc.font("Thai").fontSize(6).fillColor("#9ca3af")
          .text(
            `หน้า ${i + 1} / ${totalPages}`,
            doc.page.margins.left,
            doc.page.height - doc.page.margins.bottom - 10,
            { width: pageWidth, align: "right" }
          );
      }

      doc.end();
    } catch (err) {
      rejectPromise(err);
    }
  });
}
