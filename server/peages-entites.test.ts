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

describe("peages router", () => {
  it("should return toll stations list", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.peages.getAllStations();
    
    expect(Array.isArray(result)).toBe(true);
  });

  it("should return toll payments list", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.peages.getAllPayments();
    
    expect(Array.isArray(result)).toBe(true);
  });

  it("should return peages stats", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.peages.getStats();
    
    expect(result).toHaveProperty("totalStations");
    expect(result).toHaveProperty("totalRevenue");
    expect(result).toHaveProperty("todayRevenue");
    expect(result).toHaveProperty("activeStations");
  });

  it("should create a toll station", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.peages.createStation({
      name: "Péage Test",
      location: "Route Nationale 1",
      route: "RN1",
    });
    
    expect(result).toHaveProperty("success");
  });
});

describe("entites router", () => {
  it("should return territorial entities list", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.entites.getAll();
    
    expect(Array.isArray(result)).toBe(true);
  });

  it("should return entity projects list", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.entites.getAllProjects();
    
    expect(Array.isArray(result)).toBe(true);
  });

  it("should return entity reports list", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.entites.getAllReports();
    
    expect(Array.isArray(result)).toBe(true);
  });

  it("should return entites stats", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.entites.getStats();
    
    expect(result).toHaveProperty("totalEntities");
    expect(result).toHaveProperty("communes");
    expect(result).toHaveProperty("secteurs");
    expect(result).toHaveProperty("villages");
    expect(result).toHaveProperty("totalPopulation");
    expect(result).toHaveProperty("totalProjects");
  });

  it("should create a territorial entity", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.entites.create({
      name: "Commune Test",
      type: "commune",
      population: 50000,
    });
    
    expect(result).toHaveProperty("success");
  });
});
