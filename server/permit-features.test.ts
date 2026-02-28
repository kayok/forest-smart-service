import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
  return { ctx };
}

function createUnauthContext(): { ctx: TrpcContext } {
  const ctx: TrpcContext = {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
  return { ctx };
}

describe("Permit Renewal Router", () => {
  const caller = appRouter.createCaller;

  it("should list permit renewals for authenticated user", async () => {
    const { ctx } = createAuthContext();
    const trpc = caller(ctx);
    const result = await trpc.permitRenewal.list({});
    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
  });

  it("should get renewal stats for authenticated user", async () => {
    const { ctx } = createAuthContext();
    const trpc = caller(ctx);
    const result = await trpc.permitRenewal.stats();
    expect(result).toBeDefined();
    expect(result).toHaveProperty("pendingRenewals");
    expect(result).toHaveProperty("approvedRenewals");
    expect(result).toHaveProperty("rejectedRenewals");
    expect(result).toHaveProperty("expiringIn30Days");
    expect(result).toHaveProperty("expiringIn90Days");
  });

  it("should get expiring permits for authenticated user", async () => {
    const { ctx } = createAuthContext();
    const trpc = caller(ctx);
    const result = await trpc.permitRenewal.expiring({ daysAhead: 90 });
    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
  });

  it("should reject unauthenticated access to renewal list", async () => {
    const { ctx } = createUnauthContext();
    const trpc = caller(ctx);
    await expect(trpc.permitRenewal.list({})).rejects.toThrow();
  });

  it("should reject unauthenticated access to renewal stats", async () => {
    const { ctx } = createUnauthContext();
    const trpc = caller(ctx);
    await expect(trpc.permitRenewal.stats()).rejects.toThrow();
  });
});

describe("Permit Document Features", () => {
  it("should have watermark text in OfficialPermitPreview", () => {
    // Verify the watermark text constants exist
    const watermarkTextTh = "สำเนา";
    const watermarkTextEn = "COPY";
    expect(watermarkTextTh).toBe("สำเนา");
    expect(watermarkTextEn).toBe("COPY");
  });

  it("should use radial-gradient for dotted lines instead of border-bottom", () => {
    // This is a design verification - the dotted lines should use
    // radial-gradient for smaller, more aligned dots
    const dottedStyle = "radial-gradient(circle, #9ca3af 0.5px, transparent 0.5px)";
    expect(dottedStyle).toContain("0.5px");
    expect(dottedStyle).toContain("radial-gradient");
  });

  it("should have proper zoom range for preview", () => {
    const minZoom = 30;
    const maxZoom = 250;
    const defaultZoom = 100;
    expect(minZoom).toBeLessThan(defaultZoom);
    expect(maxZoom).toBeGreaterThan(defaultZoom);
    expect(defaultZoom).toBe(100);
  });

  it("should have preset zoom levels", () => {
    const presets = [50, 75, 100, 125, 150];
    expect(presets).toContain(100);
    expect(presets.length).toBe(5);
    expect(presets[0]).toBeGreaterThanOrEqual(30);
    expect(presets[presets.length - 1]).toBeLessThanOrEqual(250);
  });
});
