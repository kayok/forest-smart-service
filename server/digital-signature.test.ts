import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import {
  generateVerificationCode,
  generateSignatureHash,
  getVerificationUrl,
  verifySignature,
} from "./digitalSignature";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createTestContext(role: string = "officer"): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-officer",
    email: "officer@rfd.go.th",
    name: "Test Officer",
    loginMethod: "manus",
    role: role as any,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("Digital Signature Utilities", () => {
  it("generates verification code in correct format", () => {
    const code = generateVerificationCode();
    expect(code).toMatch(/^RFD-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$/);
  });

  it("generates unique verification codes", () => {
    const codes = new Set<string>();
    for (let i = 0; i < 20; i++) {
      codes.add(generateVerificationCode());
    }
    expect(codes.size).toBe(20);
  });

  it("generates SHA-256 signature hash", () => {
    const hash = generateSignatureHash({
      permitNumber: "RFD-2026-001",
      holderName: "Test User",
      serviceType: "section_16",
      issuedDate: new Date("2026-01-01"),
      applicationNumber: "APP-2026-001",
    });
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
  });

  it("generates different hashes for different data", () => {
    const hash1 = generateSignatureHash({
      permitNumber: "RFD-2026-001",
      holderName: "User A",
      serviceType: "section_16",
      issuedDate: new Date("2026-01-01"),
      applicationNumber: "APP-2026-001",
    });
    const hash2 = generateSignatureHash({
      permitNumber: "RFD-2026-002",
      holderName: "User B",
      serviceType: "section_17",
      issuedDate: new Date("2026-02-01"),
      applicationNumber: "APP-2026-002",
    });
    expect(hash1).not.toBe(hash2);
  });

  it("generates correct verification URL", () => {
    const url = getVerificationUrl("RFD-ABCD-1234-5678", "https://example.com");
    expect(url).toBe("https://example.com/verify/RFD-ABCD-1234-5678");
  });

  it("verifies valid signature data", () => {
    const code = generateVerificationCode();
    const hash = generateSignatureHash({
      permitNumber: "RFD-2026-001",
      holderName: "Test",
      serviceType: "section_16",
      issuedDate: new Date(),
      applicationNumber: "APP-001",
    });
    const result = verifySignature(hash, code);
    expect(result.valid).toBe(true);
  });

  it("rejects invalid signature data", () => {
    const result = verifySignature("invalid", "invalid");
    expect(result.valid).toBe(false);
  });

  it("rejects empty signature data", () => {
    const result = verifySignature("", "");
    expect(result.valid).toBe(false);
  });
});

describe("permit.verify (public)", () => {
  it("returns invalid for non-existent code", async () => {
    const ctx: TrpcContext = {
      user: null,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: { clearCookie: () => {} } as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);
    const result = await caller.permit.verify({ code: "RFD-0000-0000-0000" });
    expect(result.valid).toBe(false);
    expect(result.permit).toBeNull();
  });
});

describe("permit.signPermit", () => {
  it("rejects non-existent permit", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.permit.signPermit({ permitId: 999999, signerName: "Test Signer" })
    ).rejects.toThrow();
  });
});

describe("permit.generateQR", () => {
  it("rejects non-existent permit", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.permit.generateQR({ permitId: 999999, baseUrl: "https://example.com" })
    ).rejects.toThrow();
  });
});

describe("Executive Analytics", () => {
  it("returns KPI data", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.executive.kpis();

    expect(result).toBeDefined();
    expect(typeof result.totalApplications).toBe("number");
    expect(typeof result.totalPermits).toBe("number");
    expect(typeof result.totalRevenue).toBe("number");
    expect(typeof result.avgProcessingDays).toBe("number");
    expect(typeof result.approvalRate).toBe("number");
  });

  it("returns top officers data", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.executive.topOfficers();

    expect(Array.isArray(result)).toBe(true);
  });

  it("returns yearly comparison data", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.executive.yearlyComparison();

    expect(Array.isArray(result)).toBe(true);
  });

  it("returns SLA compliance data", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.executive.slaCompliance();

    expect(result).toBeDefined();
    expect(typeof result.onTime).toBe("number");
    expect(typeof result.overdue).toBe("number");
    expect(typeof result.total).toBe("number");
    expect(typeof result.complianceRate).toBe("number");
  });
});

describe("Email Notification Service", () => {
  it("module exports notification functions", async () => {
    const mod = await import("./emailNotification");
    expect(typeof mod.sendStatusChangeNotification).toBe("function");
    expect(typeof mod.sendPaymentConfirmNotification).toBe("function");
    expect(typeof mod.sendPermitIssuedNotification).toBe("function");
  });
});
