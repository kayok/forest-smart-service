import { describe, expect, it } from "vitest";
import { generateVerificationCode, generateSignatureHash, verifySignature, getVerificationUrl } from "./digitalSignature";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// ─── Digital Signature Utility Tests ───

describe("generateVerificationCode", () => {
  it("generates a code in RFD-XXXX-XXXX-XXXX format", () => {
    const code = generateVerificationCode();
    expect(code).toMatch(/^RFD-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$/);
  });

  it("generates unique codes each time", () => {
    const codes = new Set(Array.from({ length: 20 }, () => generateVerificationCode()));
    expect(codes.size).toBe(20);
  });
});

describe("generateSignatureHash", () => {
  it("generates a valid SHA-256 hex hash (64 chars)", () => {
    const hash = generateSignatureHash({
      permitNumber: "APP-2026-001",
      holderName: "Test User",
      serviceType: "forest_use",
      issuedDate: new Date("2026-01-01"),
      applicationNumber: "APP-2026-001",
    });
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
  });

  it("produces different hashes for different data", () => {
    const hash1 = generateSignatureHash({
      permitNumber: "APP-2026-001",
      holderName: "User A",
      serviceType: "forest_use",
      issuedDate: new Date("2026-01-01"),
      applicationNumber: "APP-2026-001",
    });
    const hash2 = generateSignatureHash({
      permitNumber: "APP-2026-002",
      holderName: "User B",
      serviceType: "logging",
      issuedDate: new Date("2026-02-01"),
      applicationNumber: "APP-2026-002",
    });
    expect(hash1).not.toBe(hash2);
  });
});

describe("verifySignature", () => {
  it("returns valid for correct hash and code format", () => {
    const code = generateVerificationCode();
    const hash = generateSignatureHash({
      permitNumber: "APP-2026-001",
      holderName: "Test",
      serviceType: "forest_use",
      issuedDate: new Date(),
      applicationNumber: "APP-2026-001",
    });
    const result = verifySignature(hash, code);
    expect(result.valid).toBe(true);
    expect(result.message).toContain("verified successfully");
  });

  it("returns invalid for empty signature hash", () => {
    const result = verifySignature("", "RFD-AAAA-BBBB-CCCC");
    expect(result.valid).toBe(false);
    expect(result.message).toContain("Missing");
  });

  it("returns invalid for empty verification code", () => {
    const result = verifySignature("a".repeat(64), "");
    expect(result.valid).toBe(false);
    expect(result.message).toContain("Missing");
  });

  it("returns invalid for malformed hash", () => {
    const result = verifySignature("not-a-hash", "RFD-AAAA-BBBB-CCCC");
    expect(result.valid).toBe(false);
  });

  it("returns invalid for malformed code", () => {
    const result = verifySignature("a".repeat(64), "INVALID-CODE");
    expect(result.valid).toBe(false);
  });
});

describe("getVerificationUrl", () => {
  it("builds correct URL from code and base", () => {
    const url = getVerificationUrl("RFD-AAAA-BBBB-CCCC", "https://example.com");
    expect(url).toBe("https://example.com/verify/RFD-AAAA-BBBB-CCCC");
  });
});

// ─── tRPC Document Signature Router Tests ───

function createOfficerContext(): TrpcContext {
  return {
    user: {
      id: 10,
      openId: "officer-1",
      email: "officer@rfd.go.th",
      name: "Officer Test",
      loginMethod: "manus",
      role: "officer",
      position: "เจ้าหน้าที่ป่าไม้",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as any,
  };
}

function createCitizenContext(): TrpcContext {
  return {
    user: {
      id: 20,
      openId: "citizen-1",
      email: "citizen@test.com",
      name: "Citizen Test",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as any,
  };
}

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as any,
  };
}

describe("documentSignature.sign", () => {
  it("rejects non-officer users", async () => {
    const caller = appRouter.createCaller(createCitizenContext());
    await expect(
      caller.documentSignature.sign({
        applicationId: 1,
        signerName: "Test",
        baseUrl: "https://example.com",
      })
    ).rejects.toThrow(/officers/i);
  });
});

describe("documentSignature.verify", () => {
  it("returns valid=false for non-existent code", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.documentSignature.verify({ code: "RFD-0000-0000-0000" });
    expect(result.valid).toBe(false);
    expect(result.signature).toBeNull();
  });

  it("returns valid=false for empty code", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.documentSignature.verify({ code: "X" });
    expect(result.valid).toBe(false);
  });
});

describe("documentSignature.get", () => {
  it("returns null for non-existent application signature", async () => {
    const caller = appRouter.createCaller(createOfficerContext());
    const result = await caller.documentSignature.get({
      applicationId: 999999,
      documentType: "verification_report",
    });
    expect(result).toBeNull();
  });
});

describe("documentSignature.history", () => {
  it("returns empty array for application with no signatures", async () => {
    const caller = appRouter.createCaller(createOfficerContext());
    const result = await caller.documentSignature.history({ applicationId: 999999 });
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(0);
  });
});

describe("documentSignature.revoke", () => {
  it("rejects non-admin users", async () => {
    const caller = appRouter.createCaller(createOfficerContext());
    await expect(
      caller.documentSignature.revoke({ signatureId: 1, reason: "test" })
    ).rejects.toThrow(/admin/i);
  });
});
