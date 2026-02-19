import PDFDocument from "pdfkit";
import path from "path";
import fs from "fs";
import { getMessagesByConversation } from "./db";

const FONTS_DIR = path.join(import.meta.dirname, "fonts");
const FONT_REGULAR_CDN = "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/sJqdZeRcmDmEYrOK.ttf";
const FONT_BOLD_CDN = "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/MKpIoAVoiUUHpCUt.ttf";
const FONT_REGULAR = path.join(FONTS_DIR, "NotoSansThai-Regular.ttf");
const FONT_BOLD = path.join(FONTS_DIR, "NotoSansThai-Bold.ttf");

async function ensureFonts() {
  if (!fs.existsSync(FONTS_DIR)) fs.mkdirSync(FONTS_DIR, { recursive: true });
  if (!fs.existsSync(FONT_REGULAR)) {
    const res = await fetch(FONT_REGULAR_CDN);
    fs.writeFileSync(FONT_REGULAR, Buffer.from(await res.arrayBuffer()));
  }
  if (!fs.existsSync(FONT_BOLD)) {
    const res = await fetch(FONT_BOLD_CDN);
    fs.writeFileSync(FONT_BOLD, Buffer.from(await res.arrayBuffer()));
  }
}

interface ExportOptions {
  conversationKey: string;
  applicationId?: number;
  exportedBy: string;
}

export async function generateChatPdf(options: ExportOptions): Promise<Buffer> {
  const { conversationKey, applicationId, exportedBy } = options;

  // Ensure fonts are available (download from CDN if needed)
  await ensureFonts();

  // Fetch all messages (up to 500)
  const messages = await getMessagesByConversation(conversationKey, 500, 0);
  const sortedMessages = [...messages].reverse(); // oldest first

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margins: { top: 50, bottom: 50, left: 50, right: 50 },
      bufferPages: true,
    });

    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    // Register Thai fonts
    doc.registerFont("Thai", FONT_REGULAR);
    doc.registerFont("Thai-Bold", FONT_BOLD);

    // ─── Header ───
    doc.font("Thai-Bold").fontSize(18).fillColor("#166534");
    doc.text("ระบบบริการอัจฉริยะ กรมป่าไม้", { align: "center" });
    doc.moveDown(0.3);

    doc.font("Thai").fontSize(12).fillColor("#374151");
    doc.text("รายงานประวัติการสนทนา", { align: "center" });
    doc.moveDown(0.5);

    // ─── Meta info ───
    doc.font("Thai").fontSize(9).fillColor("#6B7280");
    const metaLines = [
      `รหัสสนทนา: ${conversationKey}`,
      applicationId ? `คำขอที่: #${applicationId}` : null,
      `ส่งออกโดย: ${exportedBy}`,
      `วันที่ส่งออก: ${new Date().toLocaleString("th-TH", { timeZone: "Asia/Bangkok" })}`,
      `จำนวนข้อความ: ${sortedMessages.length} ข้อความ`,
    ].filter(Boolean);
    metaLines.forEach((line) => {
      doc.text(line!, { align: "left" });
    });
    doc.moveDown(0.5);

    // Divider line
    doc.strokeColor("#D1D5DB").lineWidth(0.5);
    doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke();
    doc.moveDown(0.5);

    // ─── Messages ───
    if (sortedMessages.length === 0) {
      doc.font("Thai").fontSize(11).fillColor("#9CA3AF");
      doc.text("ไม่มีข้อความในการสนทนานี้", { align: "center" });
    } else {
      for (const msg of sortedMessages) {
        // Check if we need a new page
        if (doc.y > 720) {
          doc.addPage();
        }

        const timestamp = new Date(msg.createdAt).toLocaleString("th-TH", {
          timeZone: "Asia/Bangkok",
          year: "numeric",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });

        const senderLabel = msg.senderName || `User #${msg.senderId}`;
        const roleLabel = msg.senderRole ? ` (${msg.senderRole})` : "";

        // Sender name + role + timestamp
        doc.font("Thai-Bold").fontSize(9).fillColor("#1F2937");
        doc.text(`${senderLabel}${roleLabel}`, { continued: true });
        doc.font("Thai").fontSize(8).fillColor("#9CA3AF");
        doc.text(`  ${timestamp}`, { continued: false });

        // Message content
        if (msg.messageType === "file") {
          doc.font("Thai").fontSize(10).fillColor("#2563EB");
          doc.text(`📎 ${msg.fileName || "ไฟล์แนบ"}`, { underline: true });
          if (msg.fileUrl) {
            doc.font("Thai").fontSize(7).fillColor("#6B7280");
            doc.text(msg.fileUrl, { link: msg.fileUrl });
          }
          if (msg.content && msg.content !== msg.fileName) {
            doc.font("Thai").fontSize(10).fillColor("#374151");
            doc.text(msg.content);
          }
        } else if (msg.messageType === "system") {
          doc.font("Thai").fontSize(9).fillColor("#6B7280");
          doc.text(`[ระบบ] ${msg.content}`, { oblique: true });
        } else {
          doc.font("Thai").fontSize(10).fillColor("#374151");
          doc.text(msg.content || "");
        }

        doc.moveDown(0.4);

        // Light separator between messages
        doc.strokeColor("#E5E7EB").lineWidth(0.3);
        doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke();
        doc.moveDown(0.3);
      }
    }

    // ─── Footer on each page ───
    const pageCount = doc.bufferedPageRange().count;
    for (let i = 0; i < pageCount; i++) {
      doc.switchToPage(i);
      doc.font("Thai").fontSize(7).fillColor("#9CA3AF");
      doc.text(
        `หน้า ${i + 1} / ${pageCount} | ระบบบริการอัจฉริยะ กรมป่าไม้`,
        50,
        780,
        { align: "center", width: 495 }
      );
    }

    doc.end();
  });
}
