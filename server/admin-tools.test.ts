import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): TrpcContext {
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

describe("meetings router", () => {
  it("getAll returns an array", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.meetings.getAll();
    
    expect(Array.isArray(result)).toBe(true);
  });

  it("getUpcoming returns an array", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.meetings.getUpcoming({ limit: 5 });
    
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("phoneCalls router", () => {
  it("getAll returns an array", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.phoneCalls.getAll();
    
    expect(Array.isArray(result)).toBe(true);
  });

  it("getPendingCallbacks returns an array", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.phoneCalls.getPendingCallbacks();
    
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("trips router", () => {
  it("getAll returns an array", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.trips.getAll();
    
    expect(Array.isArray(result)).toBe(true);
  });

  it("getUpcoming returns an array", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.trips.getUpcoming({ limit: 5 });
    
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("adminStats router", () => {
  it("get returns stats object", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.adminStats.get();
    
    expect(result).toHaveProperty("meetings");
    expect(result).toHaveProperty("calls");
    expect(result).toHaveProperty("trips");
    expect(result).toHaveProperty("pendingCallbacks");
  });
});
