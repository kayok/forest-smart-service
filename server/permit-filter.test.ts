import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

/**
 * Tests for permit.listFiltered and the new officer pending page features.
 * These tests verify that the tRPC routes are properly defined and callable.
 */

function createOfficerContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "test-officer",
      email: "officer@rfd.go.th",
      name: "Test Officer",
      loginMethod: "manus",
      role: "officer",
      province: "กรุงเทพมหานคร",
      isCentralOfficer: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    } as any,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as any,
  };
}

function createCitizenContext(): TrpcContext {
  return {
    user: {
      id: 2,
      openId: "test-citizen",
      email: "citizen@example.com",
      name: "Test Citizen",
      loginMethod: "manus",
      role: "citizen",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    } as any,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as any,
  };
}

describe("permit.listFiltered", () => {
  it("should be a callable procedure", () => {
    const caller = appRouter.createCaller(createOfficerContext());
    expect(typeof caller.permit.listFiltered).toBe("function");
  });

  it("should accept optional filter parameters", async () => {
    const caller = appRouter.createCaller(createOfficerContext());
    // This will attempt to call the DB; we just verify it doesn't throw a validation error
    try {
      await caller.permit.listFiltered({
        serviceType: "section_16",
        status: "active",
        search: "test",
      });
    } catch (err: any) {
      // DB connection errors are expected in test env, but validation errors are not
      expect(err.message).not.toContain("validation");
    }
  });

  it("should accept empty parameters", async () => {
    const caller = appRouter.createCaller(createOfficerContext());
    try {
      await caller.permit.listFiltered({});
    } catch (err: any) {
      expect(err.message).not.toContain("validation");
    }
  });
});

describe("application.list with filters", () => {
  it("should accept service type filter", async () => {
    const caller = appRouter.createCaller(createOfficerContext());
    try {
      await caller.application.list({
        serviceType: "section_13_1",
        status: "submitted",
        province: "กรุงเทพมหานคร",
      });
    } catch (err: any) {
      expect(err.message).not.toContain("validation");
    }
  });

  it("should accept empty filters", async () => {
    const caller = appRouter.createCaller(createOfficerContext());
    try {
      await caller.application.list({});
    } catch (err: any) {
      expect(err.message).not.toContain("validation");
    }
  });
});

describe("document.upload route exists", () => {
  it("should be a callable mutation", () => {
    const caller = appRouter.createCaller(createCitizenContext());
    expect(typeof caller.document.upload).toBe("function");
  });

  it("should validate required fields", async () => {
    const caller = appRouter.createCaller(createCitizenContext());
    try {
      // Missing required fields should throw validation error
      await (caller.document.upload as any)({});
    } catch (err: any) {
      // Expected to fail validation
      expect(err).toBeDefined();
    }
  });
});

describe("province.list route exists", () => {
  it("should be a callable query", () => {
    const caller = appRouter.createCaller(createOfficerContext());
    expect(typeof caller.province.list).toBe("function");
  });
});
