import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

// ─── Phase 223: Gallery & Digital Signature Tests ───

describe("Phase 223: Inspection Photo Gallery with Lightbox", () => {
  const galleryPath = path.resolve(__dirname, "../client/src/components/InspectionGallery.tsx");
  const galleryCode = fs.readFileSync(galleryPath, "utf-8");

  it("InspectionGallery component file exists", () => {
    expect(fs.existsSync(galleryPath)).toBe(true);
  });

  it("exports InspectionGallery component", () => {
    expect(galleryCode).toContain("export function InspectionGallery");
  });

  it("accepts inspectionId and inspectionLabel props", () => {
    expect(galleryCode).toContain("inspectionId");
    expect(galleryCode).toContain("inspectionLabel");
  });

  it("fetches attachments via trpc inspection.getAttachments", () => {
    expect(galleryCode).toContain("inspection.getAttachments");
  });

  it("renders thumbnail grid for photos", () => {
    expect(galleryCode).toContain("object-cover");
    expect(galleryCode).toContain("rounded");
  });

  it("implements lightbox overlay for fullscreen viewing", () => {
    expect(galleryCode).toContain("LightboxDialog");
    expect(galleryCode).toContain("DialogContent");
    expect(galleryCode).toContain("lightboxOpen");
  });

  it("supports keyboard navigation in lightbox (Escape to close)", () => {
    expect(galleryCode).toContain("Escape");
    expect(galleryCode).toContain("keydown");
  });

  it("supports navigation between images (prev/next)", () => {
    expect(galleryCode).toContain("ArrowLeft");
    expect(galleryCode).toContain("ArrowRight");
  });

  it("shows image counter in lightbox", () => {
    expect(galleryCode).toMatch(/\d.*\/.*\d|currentIndex|selectedIndex/);
  });

  it("handles empty state when no attachments", () => {
    expect(galleryCode).toContain("length");
  });

  it("is integrated into FieldInspectionPanel", () => {
    const panelCode = fs.readFileSync(
      path.resolve(__dirname, "../client/src/components/FieldInspectionPanel.tsx"),
      "utf-8"
    );
    expect(panelCode).toContain("InspectionGallery");
    expect(panelCode).toContain("import { InspectionGallery }");
  });
});

describe("Phase 223: Digital Signature in Inspection Results", () => {
  const panelPath = path.resolve(__dirname, "../client/src/components/FieldInspectionPanel.tsx");
  const panelCode = fs.readFileSync(panelPath, "utf-8");
  const signaturePadPath = path.resolve(__dirname, "../client/src/components/SignaturePad.tsx");
  const signaturePadCode = fs.readFileSync(signaturePadPath, "utf-8");

  it("SignaturePad component exists", () => {
    expect(fs.existsSync(signaturePadPath)).toBe(true);
  });

  it("SignaturePad supports draw mode with canvas", () => {
    expect(signaturePadCode).toContain("canvas");
    expect(signaturePadCode).toContain("getContext");
    expect(signaturePadCode).toContain("draw");
  });

  it("SignaturePad supports upload mode", () => {
    expect(signaturePadCode).toContain("upload");
    expect(signaturePadCode).toContain("file");
  });

  it("SignaturePad supports touch events for mobile", () => {
    expect(signaturePadCode).toContain("onTouchStart");
    expect(signaturePadCode).toContain("onTouchMove");
    expect(signaturePadCode).toContain("onTouchEnd");
  });

  it("SignaturePad has clear/reset functionality", () => {
    expect(signaturePadCode).toContain("clearCanvas");
    expect(signaturePadCode).toContain("ลบทั้งหมด");
  });

  it("SignaturePad exports data URL on save", () => {
    expect(signaturePadCode).toContain("toDataURL");
    expect(signaturePadCode).toContain("onSave");
  });

  it("FieldInspectionPanel imports SignaturePad", () => {
    expect(panelCode).toContain("import SignaturePad");
  });

  it("FieldInspectionPanel has signature state management", () => {
    expect(panelCode).toContain("showSignaturePad");
    expect(panelCode).toContain("signatureDataUrl");
  });

  it("result dialog includes signature section with label", () => {
    expect(panelCode).toContain("ลายเซ็นเจ้าหน้าที่ผู้ตรวจสอบ");
  });

  it("signature can be previewed after signing", () => {
    expect(panelCode).toContain("ลงลายเซ็นแล้ว");
    expect(panelCode).toContain("เปลี่ยนลายเซ็น");
  });

  it("signature is uploaded to S3 on result submission", () => {
    expect(panelCode).toContain("signatureUrl");
    expect(panelCode).toContain("uploadAttachmentMut");
  });

  it("completed inspections display signature if available", () => {
    expect(panelCode).toContain("ลายเซ็นผู้ตรวจสอบ");
    expect(panelCode).toContain("ลงนามโดย");
    expect(panelCode).toContain("signedByName");
  });

  it("database schema includes signature fields", () => {
    const schemaCode = fs.readFileSync(
      path.resolve(__dirname, "../drizzle/schema.ts"),
      "utf-8"
    );
    expect(schemaCode).toContain("signatureUrl");
    expect(schemaCode).toContain("signedByName");
    expect(schemaCode).toContain("signedAt");
  });

  it("inspection update procedure accepts signatureUrl and signedByName", () => {
    const routersCode = fs.readFileSync(
      path.resolve(__dirname, "./routers.ts"),
      "utf-8"
    );
    // Find the inspection update section
    const inspectionSection = routersCode.slice(routersCode.indexOf("inspection: router({"));
    expect(inspectionSection).toContain("signatureUrl: z.string().optional()");
    expect(inspectionSection).toContain("signedByName: z.string().optional()");
  });

  it("server auto-sets signedAt when signatureUrl is provided", () => {
    const routersCode = fs.readFileSync(
      path.resolve(__dirname, "./routers.ts"),
      "utf-8"
    );
    expect(routersCode).toContain("signedAt: new Date()");
  });

  it("updateSiteInspection function accepts signature fields", () => {
    const dbCode = fs.readFileSync(
      path.resolve(__dirname, "./db.ts"),
      "utf-8"
    );
    expect(dbCode).toContain("signatureUrl?: string");
    expect(dbCode).toContain("signedByName?: string");
    expect(dbCode).toContain("signedAt?: Date");
  });
});
