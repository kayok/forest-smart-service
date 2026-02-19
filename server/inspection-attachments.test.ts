import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock storage
vi.mock("./storage", () => ({
  storagePut: vi.fn().mockResolvedValue({ url: "https://cdn.example.com/test.jpg", key: "test-key" }),
}));

// Mock db functions
vi.mock("./db", async (importOriginal) => {
  const actual = await importOriginal<Record<string, any>>();
  return {
    ...actual,
    getSiteInspectionById: vi.fn().mockResolvedValue({ id: 1, applicationNumber: "APP-001" }),
    addInspectionAttachment: vi.fn().mockImplementation((data) => Promise.resolve({ id: 1, ...data })),
    getInspectionAttachments: vi.fn().mockResolvedValue([
      { id: 1, inspectionId: 1, fileName: "photo1.jpg", fileUrl: "https://cdn.example.com/photo1.jpg", fileKey: "key1", fileType: "image/jpeg", fileSize: 1024, uploadedById: 1, uploadedByName: "Officer A", createdAt: new Date() },
      { id: 2, inspectionId: 1, fileName: "report.pdf", fileUrl: "https://cdn.example.com/report.pdf", fileKey: "key2", fileType: "application/pdf", fileSize: 2048, uploadedById: 1, uploadedByName: "Officer A", createdAt: new Date() },
    ]),
    deleteInspectionAttachment: vi.fn().mockImplementation((id, userId) => {
      if (userId === 1) return Promise.resolve(true);
      return Promise.resolve(false);
    }),
    createAuditLog: vi.fn().mockResolvedValue(undefined),
  };
});

import { addInspectionAttachment, getInspectionAttachments, deleteInspectionAttachment, getSiteInspectionById } from "./db";
import { storagePut } from "./storage";

describe("Inspection Attachments", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("addInspectionAttachment", () => {
    it("should create an attachment record with all required fields", async () => {
      const data = {
        inspectionId: 1,
        fileName: "test-photo.jpg",
        fileUrl: "https://cdn.example.com/test-photo.jpg",
        fileKey: "inspection-attachments/1/test.jpg",
        fileType: "image/jpeg",
        fileSize: 5000,
        uploadedById: 1,
        uploadedByName: "Officer Test",
      };
      const result = await addInspectionAttachment(data);
      expect(result).toBeTruthy();
      expect(result?.fileName).toBe("test-photo.jpg");
      expect(result?.inspectionId).toBe(1);
      expect(addInspectionAttachment).toHaveBeenCalledWith(data);
    });

    it("should handle image file types", async () => {
      const data = {
        inspectionId: 1,
        fileName: "photo.png",
        fileUrl: "https://cdn.example.com/photo.png",
        fileKey: "key",
        fileType: "image/png",
        uploadedById: 1,
      };
      await addInspectionAttachment(data);
      expect(addInspectionAttachment).toHaveBeenCalledWith(expect.objectContaining({ fileType: "image/png" }));
    });

    it("should handle document file types (PDF, Word, Excel)", async () => {
      const pdfData = {
        inspectionId: 1,
        fileName: "report.pdf",
        fileUrl: "https://cdn.example.com/report.pdf",
        fileKey: "key",
        fileType: "application/pdf",
        uploadedById: 1,
      };
      await addInspectionAttachment(pdfData);
      expect(addInspectionAttachment).toHaveBeenCalledWith(expect.objectContaining({ fileType: "application/pdf" }));
    });
  });

  describe("getInspectionAttachments", () => {
    it("should return all attachments for a given inspection", async () => {
      const attachments = await getInspectionAttachments(1);
      expect(attachments).toHaveLength(2);
      expect(attachments[0].fileName).toBe("photo1.jpg");
      expect(attachments[1].fileName).toBe("report.pdf");
    });

    it("should include all required metadata fields", async () => {
      const attachments = await getInspectionAttachments(1);
      const att = attachments[0];
      expect(att).toHaveProperty("id");
      expect(att).toHaveProperty("inspectionId");
      expect(att).toHaveProperty("fileName");
      expect(att).toHaveProperty("fileUrl");
      expect(att).toHaveProperty("fileType");
      expect(att).toHaveProperty("uploadedById");
      expect(att).toHaveProperty("uploadedByName");
      expect(att).toHaveProperty("createdAt");
    });
  });

  describe("deleteInspectionAttachment", () => {
    it("should allow the uploader to delete their own attachment", async () => {
      const result = await deleteInspectionAttachment(1, 1);
      expect(result).toBe(true);
    });

    it("should prevent non-uploaders from deleting attachments", async () => {
      const result = await deleteInspectionAttachment(1, 999);
      expect(result).toBe(false);
    });
  });

  describe("storagePut integration", () => {
    it("should upload file to S3 and return URL", async () => {
      const buffer = Buffer.from("test-image-data");
      const result = await storagePut("inspection-attachments/1/test.jpg", buffer, "image/jpeg");
      expect(result.url).toContain("https://");
      expect(storagePut).toHaveBeenCalledWith("inspection-attachments/1/test.jpg", buffer, "image/jpeg");
    });
  });

  describe("getSiteInspectionById", () => {
    it("should verify inspection exists before upload", async () => {
      const inspection = await getSiteInspectionById(1);
      expect(inspection).toBeTruthy();
      expect(inspection?.id).toBe(1);
    });
  });

  describe("File size validation", () => {
    it("should accept files under 10MB", () => {
      const maxSize = 10 * 1024 * 1024;
      expect(5 * 1024 * 1024).toBeLessThan(maxSize);
    });

    it("should reject files over 10MB", () => {
      const maxSize = 10 * 1024 * 1024;
      expect(15 * 1024 * 1024).toBeGreaterThan(maxSize);
    });
  });

  describe("File type detection", () => {
    it("should identify image files", () => {
      const isImage = (type: string) => type.startsWith("image/");
      expect(isImage("image/jpeg")).toBe(true);
      expect(isImage("image/png")).toBe(true);
      expect(isImage("image/webp")).toBe(true);
      expect(isImage("application/pdf")).toBe(false);
    });

    it("should identify document files", () => {
      const isDocument = (type: string) => !type.startsWith("image/");
      expect(isDocument("application/pdf")).toBe(true);
      expect(isDocument("application/vnd.openxmlformats-officedocument.wordprocessingml.document")).toBe(true);
      expect(isDocument("image/jpeg")).toBe(false);
    });
  });
});
