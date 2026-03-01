/**
 * Inspection PDF Report Generator
 * 
 * Generates professional PDF reports for field inspection results.
 * Supports Thai language via Sarabun font embedding.
 * Includes inspection details, photos, digital signature, GPS coordinates, and map.
 */
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { SARABUN_REGULAR, SARABUN_BOLD } from "./fonts/sarabunFont";

export interface InspectionReportData {
  // Inspection info
  inspectionId: number;
  applicationNumber: string;
  applicationId: number;
  serviceType?: string;
  serviceTypeTh?: string;

  // Inspector info
  inspectorName: string;
  inspectorTitle?: string;

  // Applicant info
  applicantName?: string;

  // Schedule info
  scheduledDate: string;
  completedDate?: string;

  // Location
  location?: string;
  locationProvince?: string;
  locationDistrict?: string;
  locationLat?: number;
  locationLng?: number;

  // Result
  result: "passed" | "failed" | "conditional";
  resultNotes?: string;
  findings?: string;
  conditions?: string;
  recommendations?: string;

  // Attachments
  photos?: { url: string; fileName: string }[];
  signatureUrl?: string;
  signedByName?: string;
  signedAt?: string;

  // Notes
  notes?: string;
}

function setupThaiFont(doc: jsPDF) {
  // Add Sarabun font for Thai text support
  doc.addFileToVFS("Sarabun-Regular.ttf", SARABUN_REGULAR);
  doc.addFont("Sarabun-Regular.ttf", "Sarabun", "normal");
  doc.addFileToVFS("Sarabun-Bold.ttf", SARABUN_BOLD);
  doc.addFont("Sarabun-Bold.ttf", "Sarabun", "bold");
  doc.setFont("Sarabun");
}

function getResultLabel(result: string): { th: string; en: string; color: [number, number, number] } {
  switch (result) {
    case "passed":
      return { th: "ผ่าน", en: "Passed", color: [34, 139, 34] };
    case "failed":
      return { th: "ไม่ผ่าน", en: "Failed", color: [220, 20, 60] };
    case "conditional":
      return { th: "มีเงื่อนไข", en: "Conditional", color: [255, 165, 0] };
    default:
      return { th: result, en: result, color: [100, 100, 100] };
  }
}

function getServiceTypeLabel(serviceType?: string): string {
  const labels: Record<string, string> = {
    forest_use: "ขออนุญาตใช้ประโยชน์พื้นที่ป่าไม้",
    wood_processing: "ขออนุญาตตั้งโรงงานแปรรูปไม้",
    wood_transport: "ขออนุญาตนำไม้เคลื่อนที่",
    tree_cutting: "ขออนุญาตตัดโค่นไม้",
    forest_product: "ขออนุญาตเก็บหาของป่า",
    land_rights: "ขอสิทธิ์ทำกินในพื้นที่ป่า",
    reforestation: "ขอปลูกป่าทดแทน",
  };
  return serviceType ? (labels[serviceType] || serviceType) : "ไม่ระบุ";
}

async function loadImageAsBase64(url: string): Promise<string | null> {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function generateInspectionPdf(data: InspectionReportData): Promise<jsPDF> {
  const doc = new jsPDF("p", "mm", "a4");
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  setupThaiFont(doc);

  // ─── Header ───
  // Green header bar
  doc.setFillColor(22, 101, 52); // forest green
  doc.rect(0, 0, pageWidth, 28, "F");

  doc.setFont("Sarabun", "bold");
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text("รายงานผลการตรวจสอบพื้นที่", pageWidth / 2, 11, { align: "center" });

  doc.setFontSize(10);
  doc.text("กรมป่าไม้ | Royal Forest Department", pageWidth / 2, 18, { align: "center" });

  doc.setFontSize(8);
  doc.text("ระบบบริการอัจฉริยะ Forest Smart Service", pageWidth / 2, 24, { align: "center" });

  y = 35;

  // ─── Report Reference ───
  doc.setTextColor(0, 0, 0);
  doc.setFont("Sarabun", "normal");
  doc.setFontSize(8);
  doc.text(`เลขที่รายงาน: INS-${data.inspectionId}`, margin, y);
  doc.text(`วันที่พิมพ์: ${new Date().toLocaleDateString("th-TH", { year: "numeric", month: "long", day: "numeric" })}`, pageWidth - margin, y, { align: "right" });
  y += 8;

  // ─── Section: Application Info ───
  doc.setFillColor(240, 253, 244); // light green bg
  doc.rect(margin, y, contentWidth, 7, "F");
  doc.setFont("Sarabun", "bold");
  doc.setFontSize(11);
  doc.setTextColor(22, 101, 52);
  doc.text("ข้อมูลคำขอ", margin + 3, y + 5);
  y += 10;

  doc.setTextColor(0, 0, 0);
  doc.setFont("Sarabun", "normal");
  doc.setFontSize(9);

  const appInfoRows = [
    ["เลขที่คำขอ", data.applicationNumber],
    ["ประเภทบริการ", getServiceTypeLabel(data.serviceType)],
    ["ผู้ยื่นคำขอ", data.applicantName || "-"],
  ];

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [],
    body: appInfoRows,
    theme: "plain",
    styles: {
      font: "Sarabun",
      fontSize: 9,
      cellPadding: 2,
    },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 40, textColor: [80, 80, 80] },
      1: { cellWidth: contentWidth - 40 },
    },
  });

  y = (doc as any).lastAutoTable.finalY + 5;

  // ─── Section: Inspection Details ───
  doc.setFillColor(240, 253, 244);
  doc.rect(margin, y, contentWidth, 7, "F");
  doc.setFont("Sarabun", "bold");
  doc.setFontSize(11);
  doc.setTextColor(22, 101, 52);
  doc.text("รายละเอียดการตรวจสอบ", margin + 3, y + 5);
  y += 10;

  const inspDetailRows = [
    ["ผู้ตรวจสอบ", data.inspectorName],
    ["ตำแหน่ง", data.inspectorTitle || "-"],
    ["วันที่นัดตรวจ", data.scheduledDate],
    ["วันที่ตรวจเสร็จ", data.completedDate || "-"],
    ["สถานที่", data.location || "-"],
    ["จังหวัด", data.locationProvince || "-"],
    ["อำเภอ", data.locationDistrict || "-"],
  ];

  if (data.locationLat && data.locationLng) {
    inspDetailRows.push(["พิกัด GPS", `${data.locationLat.toFixed(6)}, ${data.locationLng.toFixed(6)}`]);
  }

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [],
    body: inspDetailRows,
    theme: "plain",
    styles: {
      font: "Sarabun",
      fontSize: 9,
      cellPadding: 2,
    },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 40, textColor: [80, 80, 80] },
      1: { cellWidth: contentWidth - 40 },
    },
  });

  y = (doc as any).lastAutoTable.finalY + 5;

  // ─── Section: Result ───
  const resultInfo = getResultLabel(data.result);

  doc.setFillColor(240, 253, 244);
  doc.rect(margin, y, contentWidth, 7, "F");
  doc.setFont("Sarabun", "bold");
  doc.setFontSize(11);
  doc.setTextColor(22, 101, 52);
  doc.text("ผลการตรวจสอบ", margin + 3, y + 5);
  y += 10;

  // Result badge
  doc.setFillColor(...resultInfo.color);
  doc.roundedRect(margin, y, 35, 8, 2, 2, "F");
  doc.setFont("Sarabun", "bold");
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text(resultInfo.th, margin + 17.5, y + 5.5, { align: "center" });
  y += 12;

  // Result notes
  doc.setTextColor(0, 0, 0);
  doc.setFont("Sarabun", "normal");
  doc.setFontSize(9);

  if (data.findings) {
    doc.setFont("Sarabun", "bold");
    doc.text("ผลการตรวจสอบ:", margin, y);
    y += 5;
    doc.setFont("Sarabun", "normal");
    const findingsLines = doc.splitTextToSize(data.findings, contentWidth - 5);
    doc.text(findingsLines, margin + 3, y);
    y += findingsLines.length * 4.5 + 3;
  }

  if (data.conditions) {
    doc.setFont("Sarabun", "bold");
    doc.text("เงื่อนไข:", margin, y);
    y += 5;
    doc.setFont("Sarabun", "normal");
    const condLines = doc.splitTextToSize(data.conditions, contentWidth - 5);
    doc.text(condLines, margin + 3, y);
    y += condLines.length * 4.5 + 3;
  }

  if (data.recommendations) {
    doc.setFont("Sarabun", "bold");
    doc.text("ข้อเสนอแนะ:", margin, y);
    y += 5;
    doc.setFont("Sarabun", "normal");
    const recLines = doc.splitTextToSize(data.recommendations, contentWidth - 5);
    doc.text(recLines, margin + 3, y);
    y += recLines.length * 4.5 + 3;
  }

  if (data.resultNotes && !data.findings) {
    doc.setFont("Sarabun", "bold");
    doc.text("หมายเหตุ:", margin, y);
    y += 5;
    doc.setFont("Sarabun", "normal");
    const noteLines = doc.splitTextToSize(data.resultNotes, contentWidth - 5);
    doc.text(noteLines, margin + 3, y);
    y += noteLines.length * 4.5 + 3;
  }

  y += 3;

  // ─── Section: Photos ───
  if (data.photos && data.photos.length > 0) {
    // Check if we need a new page
    if (y > pageHeight - 60) {
      doc.addPage();
      y = margin;
    }

    doc.setFillColor(240, 253, 244);
    doc.rect(margin, y, contentWidth, 7, "F");
    doc.setFont("Sarabun", "bold");
    doc.setFontSize(11);
    doc.setTextColor(22, 101, 52);
    doc.text(`ภาพประกอบ (${data.photos.length} รูป)`, margin + 3, y + 5);
    y += 10;

    // Load and add photos (max 6 per page, 2 columns)
    const photoWidth = (contentWidth - 5) / 2;
    const photoHeight = 45;
    let col = 0;

    for (let i = 0; i < Math.min(data.photos.length, 12); i++) {
      if (y + photoHeight > pageHeight - 20) {
        doc.addPage();
        y = margin;
      }

      try {
        const imgData = await loadImageAsBase64(data.photos[i].url);
        if (imgData) {
          const x = margin + col * (photoWidth + 5);
          doc.addImage(imgData, "JPEG", x, y, photoWidth, photoHeight);
          // Photo label
          doc.setFont("Sarabun", "normal");
          doc.setFontSize(7);
          doc.setTextColor(100, 100, 100);
          doc.text(data.photos[i].fileName || `ภาพที่ ${i + 1}`, x + 1, y + photoHeight + 3);
        }
      } catch {
        // Skip failed photo
        const x = margin + col * (photoWidth + 5);
        doc.setDrawColor(200, 200, 200);
        doc.rect(x, y, photoWidth, photoHeight, "S");
        doc.setFont("Sarabun", "normal");
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text("ไม่สามารถโหลดรูปภาพ", x + photoWidth / 2, y + photoHeight / 2, { align: "center" });
      }

      col++;
      if (col >= 2) {
        col = 0;
        y += photoHeight + 8;
      }
    }

    if (col > 0) y += photoHeight + 8;
    y += 3;
  }

  // ─── Section: Digital Signature ───
  if (data.signatureUrl) {
    if (y > pageHeight - 50) {
      doc.addPage();
      y = margin;
    }

    doc.setFillColor(240, 253, 244);
    doc.rect(margin, y, contentWidth, 7, "F");
    doc.setFont("Sarabun", "bold");
    doc.setFontSize(11);
    doc.setTextColor(22, 101, 52);
    doc.text("ลายเซ็นดิจิทัล", margin + 3, y + 5);
    y += 10;

    try {
      const sigData = await loadImageAsBase64(data.signatureUrl);
      if (sigData) {
        // Signature box
        doc.setDrawColor(200, 200, 200);
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(margin, y, 60, 25, 2, 2, "FD");
        doc.addImage(sigData, "PNG", margin + 2, y + 2, 56, 21);
        y += 27;
      }
    } catch {
      // Skip
    }

    doc.setFont("Sarabun", "normal");
    doc.setFontSize(9);
    doc.setTextColor(0, 0, 0);
    if (data.signedByName) {
      doc.text(`ลงนามโดย: ${data.signedByName}`, margin, y);
      y += 5;
    }
    if (data.signedAt) {
      doc.text(`วันที่ลงนาม: ${new Date(data.signedAt).toLocaleDateString("th-TH", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}`, margin, y);
      y += 5;
    }
    y += 3;
  }

  // ─── Footer ───
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    // Footer line
    doc.setDrawColor(22, 101, 52);
    doc.setLineWidth(0.5);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);

    doc.setFont("Sarabun", "normal");
    doc.setFontSize(7);
    doc.setTextColor(120, 120, 120);
    doc.text("เอกสารนี้สร้างโดยระบบบริการอัจฉริยะ กรมป่าไม้ (Forest Smart Service)", margin, pageHeight - 8);
    doc.text(`หน้า ${i} / ${totalPages}`, pageWidth - margin, pageHeight - 8, { align: "right" });
  }

  return doc;
}

export async function downloadInspectionPdf(data: InspectionReportData): Promise<void> {
  const doc = await generateInspectionPdf(data);
  doc.save(`รายงานตรวจสอบ-${data.inspectionId}-${data.applicationNumber}.pdf`);
}

export async function getInspectionPdfBlob(data: InspectionReportData): Promise<Blob> {
  const doc = await generateInspectionPdf(data);
  return doc.output("blob");
}
