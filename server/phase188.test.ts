import { describe, it, expect } from "vitest";
import { generatePromptPayPayload } from "./promptpay";

describe("PromptPay QR Payload Generator", () => {
  it("should generate valid payload for tax ID with amount", () => {
    const payload = generatePromptPayPayload("0994000033991", 1500.50);
    expect(payload).toBeTruthy();
    expect(payload.startsWith("000201")).toBe(true); // Payload Format Indicator
    expect(payload).toContain("5303764"); // THB currency
    expect(payload).toContain("5802TH"); // Country code
    expect(payload).toContain("1500.50"); // Amount
    expect(payload.length).toBeGreaterThan(50);
  });

  it("should generate valid payload for phone number", () => {
    const payload = generatePromptPayPayload("0812345678", 100);
    expect(payload).toBeTruthy();
    expect(payload.startsWith("000201")).toBe(true);
    expect(payload).toContain("0066812345678"); // Phone with country code
  });

  it("should generate dynamic QR (tag 01 = 12) when amount > 0", () => {
    const payload = generatePromptPayPayload("0994000033991", 500);
    expect(payload).toContain("010212"); // Dynamic QR
  });

  it("should generate static QR (tag 01 = 11) when amount = 0", () => {
    const payload = generatePromptPayPayload("0994000033991", 0);
    expect(payload).toContain("010211"); // Static QR
  });

  it("should include PromptPay AID", () => {
    const payload = generatePromptPayPayload("0994000033991", 100);
    expect(payload).toContain("A000000677010112"); // PromptPay AID
  });

  it("should end with CRC16 checksum (4 hex chars)", () => {
    const payload = generatePromptPayPayload("0994000033991", 100);
    // CRC is last 4 chars after "6304"
    const crcIndex = payload.indexOf("6304");
    expect(crcIndex).toBeGreaterThan(0);
    const crc = payload.substring(crcIndex + 4);
    expect(crc).toMatch(/^[0-9A-F]{4}$/);
  });

  it("should produce different payloads for different amounts", () => {
    const p1 = generatePromptPayPayload("0994000033991", 100);
    const p2 = generatePromptPayPayload("0994000033991", 200);
    expect(p1).not.toBe(p2);
  });

  it("should produce different payloads for different recipients", () => {
    const p1 = generatePromptPayPayload("0994000033991", 100);
    const p2 = generatePromptPayPayload("0812345678", 100);
    expect(p1).not.toBe(p2);
  });
});

describe("LINE Notify Module", () => {
  it("should export sendLineNotify function", async () => {
    const mod = await import("./lineNotify");
    expect(typeof mod.sendLineNotify).toBe("function");
  });

  it("should export sendLineStatusChangeNotify function", async () => {
    const mod = await import("./lineNotify");
    expect(typeof mod.sendLineStatusChangeNotify).toBe("function");
  });

  it("should export sendLinePaymentNotify function", async () => {
    const mod = await import("./lineNotify");
    expect(typeof mod.sendLinePaymentNotify).toBe("function");
  });

  it("should export sendLinePermitNotify function", async () => {
    const mod = await import("./lineNotify");
    expect(typeof mod.sendLinePermitNotify).toBe("function");
  });

  it("should return false for empty token", async () => {
    const { sendLineNotify } = await import("./lineNotify");
    const result = await sendLineNotify({ token: "", message: "test" });
    expect(result).toBe(false);
  });

  it("should return false for empty message", async () => {
    const { sendLineNotify } = await import("./lineNotify");
    const result = await sendLineNotify({ token: "test-token", message: "" });
    expect(result).toBe(false);
  });
});

describe("Payment Router Endpoints", () => {
  it("should have payment calculate endpoint defined", async () => {
    // Verify the router exports exist
    const { appRouter } = await import("./routers");
    expect(appRouter).toBeDefined();
    // Check payment procedures exist
    const procedures = Object.keys((appRouter as any)._def.procedures);
    expect(procedures).toContain("payment.calculate");
    expect(procedures).toContain("payment.create");
    expect(procedures).toContain("payment.myPayments");
    expect(procedures).toContain("payment.getByApplication");
    expect(procedures).toContain("payment.generatePromptPayQR");
    expect(procedures).toContain("payment.confirmPayment");
    expect(procedures).toContain("payment.getReceipt");
  });

  it("should have notificationPrefs.testLineNotify endpoint", async () => {
    const { appRouter } = await import("./routers");
    const procedures = Object.keys((appRouter as any)._def.procedures);
    expect(procedures).toContain("notificationPrefs.testLineNotify");
  });
});
