import { describe, it, expect, vi } from "vitest";

// ─── PDF Generator Tests ───

describe("PDF Generator Module", () => {
  it("should export generateApplicationPdf function", async () => {
    const mod = await import("./pdfGenerator");
    expect(typeof mod.generateApplicationPdf).toBe("function");
  });

  it("should generate a valid PDF buffer from minimal application data", async () => {
    const { generateApplicationPdf } = await import("./pdfGenerator");

    const result = await generateApplicationPdf({
      application: {
        applicationNumber: "RFD-TEST-001",
        serviceType: "section_4_1_bangkok",
        status: "under_review",
        applicantName: "ทดสอบ ระบบ",
        applicantType: "individual",
        companyName: null,
        province: "กรุงเทพมหานคร",
        createdAt: new Date("2025-01-15"),
        formData: { citizenId: "1234567890123", phone: "0812345678" },
        qualificationResult: null,
      },
      checklistItems: [],
      signature: null,
      reverifyLogs: [],
    });

    expect(result).toBeInstanceOf(Buffer);
    expect(result.length).toBeGreaterThan(100);
    // PDF magic bytes: %PDF
    expect(result.subarray(0, 4).toString()).toBe("%PDF");
  });

  it("should generate PDF with checklist items", async () => {
    const { generateApplicationPdf } = await import("./pdfGenerator");

    const result = await generateApplicationPdf({
      application: {
        applicationNumber: "RFD-TEST-002",
        serviceType: "section_13_1",
        status: "approved",
        applicantName: "บริษัท ทดสอบ จำกัด",
        applicantType: "juristic",
        companyName: "บริษัท ทดสอบ จำกัด",
        province: "เชียงใหม่",
        createdAt: new Date("2025-02-01"),
        formData: {},
        qualificationResult: {
          overallPassed: true,
          verifiedAt: new Date().toISOString(),
          results: {
            "ตรวจสอบบัตรประชาชน": { passed: true, message: "ถูกต้อง" },
            "ตรวจสอบทะเบียนบริษัท": { passed: true, message: "ถูกต้อง" },
          },
        },
      },
      checklistItems: [
        {
          id: 1,
          category: "qualification_check",
          checkItemLabel: "ตรวจสอบคุณสมบัติผู้ยื่น",
          status: "passed",
          reviewerName: "เจ้าหน้าที่ ก",
          reviewedAt: new Date("2025-02-05"),
          remarks: null,
        },
        {
          id: 2,
          category: "required_documents",
          checkItemLabel: "สำเนาบัตรประชาชน",
          status: "passed",
          reviewerName: "เจ้าหน้าที่ ก",
          reviewedAt: new Date("2025-02-05"),
          remarks: "ครบถ้วน",
        },
        {
          id: 3,
          category: "required_documents",
          checkItemLabel: "แผนที่พื้นที่",
          status: "failed",
          reviewerName: "เจ้าหน้าที่ ข",
          reviewedAt: new Date("2025-02-06"),
          remarks: "ไม่ชัดเจน",
        },
        {
          id: 4,
          category: "legal_checks",
          checkItemLabel: "ตรวจสอบพื้นที่ป่าสงวน",
          status: "pending",
          reviewerName: null,
          reviewedAt: null,
          remarks: null,
        },
      ],
      signature: null,
      reverifyLogs: [],
    });

    expect(result).toBeInstanceOf(Buffer);
    expect(result.subarray(0, 4).toString()).toBe("%PDF");
    // Should be larger than minimal PDF since it has more content
    expect(result.length).toBeGreaterThan(500);
  });

  it("should generate PDF with digital signature embedded", async () => {
    const { generateApplicationPdf } = await import("./pdfGenerator");

    const result = await generateApplicationPdf({
      application: {
        applicationNumber: "RFD-TEST-003",
        serviceType: "section_16",
        status: "permit_issued",
        applicantName: "สมชาย ใจดี",
        applicantType: "individual",
        companyName: null,
        province: "นครราชสีมา",
        createdAt: new Date("2025-01-20"),
        formData: {},
        qualificationResult: null,
      },
      checklistItems: [],
      signature: {
        signedByName: "ผู้อำนวยการ ทดสอบ",
        signedByPosition: "ผู้อำนวยการสำนักจัดการทรัพยากรป่าไม้",
        signedByRole: "admin",
        signatureHash: "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2",
        verificationCode: "RFD-AB12-CD34-EF56",
        signatureImageUrl: null,
        qrCodeDataUrl: null,
        createdAt: new Date("2025-02-10"),
      },
      reverifyLogs: [],
    });

    expect(result).toBeInstanceOf(Buffer);
    expect(result.subarray(0, 4).toString()).toBe("%PDF");
  });

  it("should generate PDF with reverify audit logs", async () => {
    const { generateApplicationPdf } = await import("./pdfGenerator");

    const result = await generateApplicationPdf({
      application: {
        applicationNumber: "RFD-TEST-004",
        serviceType: "section_17",
        status: "under_review",
        applicantName: "ทดสอบ ออดิท",
        applicantType: "individual",
        companyName: null,
        province: null,
        createdAt: new Date(),
        formData: {},
        qualificationResult: null,
      },
      checklistItems: [],
      signature: null,
      reverifyLogs: [
        {
          id: 1,
          userName: "เจ้าหน้าที่ ก",
          action: "reverify_unlock",
          details: { reason: "ข้อมูลเปลี่ยนแปลง", category: "qualification_check" },
          createdAt: new Date("2025-02-08"),
        },
        {
          id: 2,
          userName: "เจ้าหน้าที่ ข",
          action: "reverify_unlock",
          details: { reason: "เอกสารใหม่", category: "required_documents" },
          createdAt: new Date("2025-02-09"),
        },
        {
          id: 3,
          userName: null,
          action: "update_status",
          details: { from: "pending", to: "under_review" },
          createdAt: new Date("2025-02-07"),
        },
      ],
    });

    expect(result).toBeInstanceOf(Buffer);
    expect(result.subarray(0, 4).toString()).toBe("%PDF");
  });

  it("should generate PDF with QR code data URL embedded", async () => {
    const { generateApplicationPdf } = await import("./pdfGenerator");

    // Create a minimal valid PNG data URL (1x1 transparent pixel)
    const minimalPng = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

    const result = await generateApplicationPdf({
      application: {
        applicationNumber: "RFD-TEST-005",
        serviceType: "section_18",
        status: "permit_issued",
        applicantName: "ทดสอบ QR",
        applicantType: "individual",
        companyName: null,
        province: "ขอนแก่น",
        createdAt: new Date(),
        formData: {},
        qualificationResult: null,
      },
      checklistItems: [],
      signature: {
        signedByName: "ผู้ลงนาม ทดสอบ",
        signedByPosition: "หัวหน้ากลุ่ม",
        signedByRole: "supervisor",
        signatureHash: "abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
        verificationCode: "RFD-1111-2222-3333",
        signatureImageUrl: null,
        qrCodeDataUrl: minimalPng,
        createdAt: new Date(),
      },
      reverifyLogs: [],
    });

    expect(result).toBeInstanceOf(Buffer);
    expect(result.subarray(0, 4).toString()).toBe("%PDF");
    // PDF with QR code image should be larger
    expect(result.length).toBeGreaterThan(1000);
  });

  it("should handle Thai text correctly in PDF", async () => {
    const { generateApplicationPdf } = await import("./pdfGenerator");

    const result = await generateApplicationPdf({
      application: {
        applicationNumber: "RFD-ทดสอบ-006",
        serviceType: "section_20",
        status: "pending",
        applicantName: "กขคงจฉชซฌญฎฏฐฑฒณดตถทธนบปผฝพฟภมยรลวศษสหฬอฮ",
        applicantType: "individual",
        companyName: null,
        province: "กรุงเทพมหานคร",
        createdAt: new Date(),
        formData: { citizenId: "1234567890123", email: "test@test.com", phone: "0999999999" },
        qualificationResult: null,
      },
      checklistItems: [
        {
          id: 1,
          category: "qualification_check",
          checkItemLabel: "ตรวจสอบคุณสมบัติผู้ยื่นคำขอตามมาตรา 4(1) แห่งพระราชบัญญัติป่าไม้ พ.ศ. 2484",
          status: "passed",
          reviewerName: "นายทดสอบ ภาษาไทย",
          reviewedAt: new Date(),
          remarks: "ผ่านการตรวจสอบเรียบร้อย ไม่พบปัญหา",
        },
      ],
      signature: null,
      reverifyLogs: [],
    });

    expect(result).toBeInstanceOf(Buffer);
    expect(result.subarray(0, 4).toString()).toBe("%PDF");
  });
});

describe("PDF Generation tRPC endpoint", () => {
  it("should have documentSignature.generatePdf procedure defined", async () => {
    // Verify the router has the generatePdf endpoint
    const routerModule = await import("./routers");
    const router = (routerModule as any).appRouter;
    expect(router).toBeDefined();
    // Check that the procedure path exists
    const procedures = router._def.procedures;
    expect(procedures["documentSignature.generatePdf"]).toBeDefined();
  });
});
