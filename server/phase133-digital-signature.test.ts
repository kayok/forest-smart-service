import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";

describe("Phase 133: Digital Signature System", () => {
  // Test 1: DigitalSignaturePad component exists
  it("should have DigitalSignaturePad component file", () => {
    const filePath = path.join(__dirname, "../client/src/components/DigitalSignaturePad.tsx");
    expect(fs.existsSync(filePath)).toBe(true);
  });

  // Test 2: Component exports DigitalSignaturePad and SignatureVerificationBadge
  it("should export DigitalSignaturePad and SignatureVerificationBadge", () => {
    const content = fs.readFileSync(
      path.join(__dirname, "../client/src/components/DigitalSignaturePad.tsx"),
      "utf-8"
    );
    expect(content).toContain("export function DigitalSignaturePad");
    expect(content).toContain("export function SignatureVerificationBadge");
  });

  // Test 3: DigitalSignaturePad has canvas-based signature drawing
  it("should have canvas-based signature drawing", () => {
    const content = fs.readFileSync(
      path.join(__dirname, "../client/src/components/DigitalSignaturePad.tsx"),
      "utf-8"
    );
    expect(content).toContain("canvasRef");
    expect(content).toContain("getContext");
    expect(content).toContain("onMouseDown");
    expect(content).toContain("onMouseMove");
  });

  // Test 4: DigitalSignaturePad has touch support for mobile
  it("should support touch events for mobile devices", () => {
    const content = fs.readFileSync(
      path.join(__dirname, "../client/src/components/DigitalSignaturePad.tsx"),
      "utf-8"
    );
    expect(content).toContain("onTouchStart");
    expect(content).toContain("onTouchMove");
    expect(content).toContain("onTouchEnd");
  });

  // Test 5: DigitalSignaturePad has clear/undo functionality
  it("should have clear signature functionality", () => {
    const content = fs.readFileSync(
      path.join(__dirname, "../client/src/components/DigitalSignaturePad.tsx"),
      "utf-8"
    );
    expect(content).toContain("clearCanvas");
  });

  // Test 6: DigitalSignaturePad has signer name input
  it("should have signer name input field", () => {
    const content = fs.readFileSync(
      path.join(__dirname, "../client/src/components/DigitalSignaturePad.tsx"),
      "utf-8"
    );
    expect(content).toContain("signerName");
    expect(content).toContain("setSignerName");
  });

  // Test 7: SignatureVerificationBadge shows signed/unsigned status
  it("should show different status for signed and unsigned permits", () => {
    const content = fs.readFileSync(
      path.join(__dirname, "../client/src/components/DigitalSignaturePad.tsx"),
      "utf-8"
    );
    expect(content).toContain("digitalSignatureHash");
    expect(content).toContain("verificationCode");
  });

  // Test 8: Permits page integrates DigitalSignaturePad
  it("should integrate DigitalSignaturePad in Permits page", () => {
    const content = fs.readFileSync(
      path.join(__dirname, "../client/src/pages/Permits.tsx"),
      "utf-8"
    );
    expect(content).toContain("DigitalSignaturePad");
    expect(content).toContain("SignatureVerificationBadge");
    expect(content).toContain("signPermitDialog");
  });

  // Test 9: Permits page has sign button for unsigned permits
  it("should show sign button for unsigned permits", () => {
    const content = fs.readFileSync(
      path.join(__dirname, "../client/src/pages/Permits.tsx"),
      "utf-8"
    );
    expect(content).toContain("!p.digitalSignatureHash");
    expect(content).toContain("setSignPermitDialog");
    expect(content).toContain("PenLine");
  });

  // Test 10: Permits page has sign mutation
  it("should have signPermit mutation", () => {
    const content = fs.readFileSync(
      path.join(__dirname, "../client/src/pages/Permits.tsx"),
      "utf-8"
    );
    expect(content).toContain("signMutation");
    expect(content).toContain("permit.signPermit.useMutation");
  });

  // Test 11: PermitPreview shows digital signature status
  it("should display digital signature status in PermitPreview", () => {
    const content = fs.readFileSync(
      path.join(__dirname, "../client/src/pages/Permits.tsx"),
      "utf-8"
    );
    expect(content).toContain("Digital Signature Status");
    expect(content).toContain("ลงนามดิจิทัลแล้ว");
    // Redesigned permit only shows signature section when signed (no unsigned text needed)
  });

  // Test 12: PermitPreview shows signer info when signed
  it("should display signer info in PermitPreview when signed", () => {
    const content = fs.readFileSync(
      path.join(__dirname, "../client/src/pages/Permits.tsx"),
      "utf-8"
    );
    expect(content).toContain("permit.signedBy");
    expect(content).toContain("permit.signedAt");
    expect(content).toContain("permit.verificationCode");
    expect(content).toContain("permit.digitalSignatureHash");
  });

  // Test 13: DigitalSignaturePad has bilingual support (Thai/English)
  it("should support bilingual labels", () => {
    const content = fs.readFileSync(
      path.join(__dirname, "../client/src/components/DigitalSignaturePad.tsx"),
      "utf-8"
    );
    expect(content).toContain("language");
    // Should have Thai labels
    expect(content).toContain("ลงนาม");
    // Should have English labels
    expect(content).toContain("Sign");
  });

  // Test 14: DigitalSignaturePad validates before signing
  it("should validate signer name and signature before submitting", () => {
    const content = fs.readFileSync(
      path.join(__dirname, "../client/src/components/DigitalSignaturePad.tsx"),
      "utf-8"
    );
    // Should check that signer name is not empty
    expect(content).toContain("signerName");
    // Should check that signature has been drawn
    expect(content).toContain("hasSignature");
  });

  // Test 15: Backend signPermit procedure exists
  it("should have signPermit procedure in routers", () => {
    const content = fs.readFileSync(
      path.join(__dirname, "routers.ts"),
      "utf-8"
    );
    expect(content).toContain("signPermit");
  });
});
