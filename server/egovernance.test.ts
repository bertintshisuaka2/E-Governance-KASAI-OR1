import { describe, expect, it, beforeEach, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock user for testing
const mockAdminUser = {
  id: 1,
  openId: "admin-user",
  email: "admin@kasai.gov.cd",
  name: "Admin User",
  loginMethod: "manus",
  role: "admin" as const,
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

const mockRegularUser = {
  id: 2,
  openId: "regular-user",
  email: "user@kasai.gov.cd",
  name: "Regular User",
  loginMethod: "manus",
  role: "user" as const,
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

function createMockContext(user: typeof mockAdminUser | typeof mockRegularUser | null = null): TrpcContext {
  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("Dashboard Router", () => {
  it("should return dashboard stats for authenticated users", async () => {
    const ctx = createMockContext(mockRegularUser);
    const caller = appRouter.createCaller(ctx);
    
    const stats = await caller.dashboard.stats();
    
    expect(stats).toBeDefined();
    expect(stats).toHaveProperty('revenue');
    expect(stats).toHaveProperty('agriculture');
    expect(stats).toHaveProperty('education');
    expect(stats).toHaveProperty('health');
    expect(stats).toHaveProperty('employment');
  });
});

describe("E-Gouvernorat Router", () => {
  describe("Correspondences", () => {
    it("should allow admin to create correspondence", async () => {
      const ctx = createMockContext(mockAdminUser);
      const caller = appRouter.createCaller(ctx);
      
      const result = await caller.gouvernorat.createCorrespondence({
        subject: "Test Correspondence",
        type: "internal",
        priority: "normal",
        content: "Test content",
      });
      
      expect(result.success).toBe(true);
      expect(result.referenceNumber).toMatch(/^CORR-\d{4}-[A-Za-z0-9_]+$/);
    });

    it("should reject correspondence creation for non-admin users", async () => {
      const ctx = createMockContext(mockRegularUser);
      const caller = appRouter.createCaller(ctx);
      
      await expect(
        caller.gouvernorat.createCorrespondence({
          subject: "Test",
          type: "internal",
          priority: "normal",
        })
      ).rejects.toThrow("Admin access required");
    });

    it("should allow authenticated users to get correspondences", async () => {
      const ctx = createMockContext(mockRegularUser);
      const caller = appRouter.createCaller(ctx);
      
      const correspondences = await caller.gouvernorat.getCorrespondences();
      
      expect(Array.isArray(correspondences)).toBe(true);
    });
  });

  describe("Documents", () => {
    it("should allow admin to create document", async () => {
      const ctx = createMockContext(mockAdminUser);
      const caller = appRouter.createCaller(ctx);
      
      const result = await caller.gouvernorat.createDocument({
        title: "Test Document",
        category: "decree",
        fileUrl: "https://example.com/doc.pdf",
      });
      
      expect(result.success).toBe(true);
    });

    it("should allow authenticated users to get documents", async () => {
      const ctx = createMockContext(mockRegularUser);
      const caller = appRouter.createCaller(ctx);
      
      const documents = await caller.gouvernorat.getDocuments();
      
      expect(Array.isArray(documents)).toBe(true);
    });
  });
});

describe("E-Recettes Router", () => {
  describe("Tax Payments", () => {
    it("should allow authenticated users to create tax payment", async () => {
      const ctx = createMockContext(mockRegularUser);
      const caller = appRouter.createCaller(ctx);
      
      const result = await caller.recettes.createPayment({
        taxPayerId: 1,
        taxType: "market_fee",
        amount: "10000",
        paymentMethod: "mobile_money",
      });
      
      expect(result.success).toBe(true);
      // Transaction ID is returned from the mutation
      expect(result).toHaveProperty('transactionId');
    });

    it("should allow authenticated users to get payments", async () => {
      const ctx = createMockContext(mockRegularUser);
      const caller = appRouter.createCaller(ctx);
      
      const payments = await caller.recettes.getPayments();
      
      expect(Array.isArray(payments)).toBe(true);
    });
  });

  describe("Revenue Stats", () => {
    it("should return revenue statistics", async () => {
      const ctx = createMockContext(mockRegularUser);
      const caller = appRouter.createCaller(ctx);
      
      const stats = await caller.recettes.getRevenueStats();
      
      expect(stats).toBeDefined();
      // Stats returns an object with revenue data
      expect(stats).toHaveProperty('total');
      expect(stats).toHaveProperty('byType');
      expect(stats).toHaveProperty('byMethod');
    });
  });
});

describe("Agriculture Router", () => {
  describe("Farmer Registration", () => {
    it("should allow authenticated users to register farmer", async () => {
      const ctx = createMockContext(mockRegularUser);
      const caller = appRouter.createCaller(ctx);
      
      const result = await caller.agriculture.createFarmer({
        firstName: "Jean",
        lastName: "Mukendi",
        phone: "+243123456789",
        territory: "Tshikapa",
        farmSize: "5",
        primaryCrop: "manioc",
        gender: "male",
      });
      
      expect(result.success).toBe(true);
      expect(result.farmerId).toMatch(/^FARM-[A-Za-z0-9_-]+$/);
    });

    it("should allow authenticated users to get farmers", async () => {
      const ctx = createMockContext(mockRegularUser);
      const caller = appRouter.createCaller(ctx);
      
      const farmers = await caller.agriculture.getFarmers();
      
      expect(Array.isArray(farmers)).toBe(true);
    });
  });

  describe("Crop Tracking", () => {
    it("should allow user to create crop record", async () => {
      const ctx = createMockContext(mockRegularUser);
      const caller = appRouter.createCaller(ctx);
      
      const result = await caller.agriculture.createCrop({
        farmerId: 1,
        cropType: "mais",
        season: "2024A",
        year: 2024,
        plantedArea: "2",
      });
      
      expect(result.success).toBe(true);
    });
  });
});

describe("Education Router", () => {
  describe("Schools", () => {
    it("should allow admin to create school", async () => {
      const ctx = createMockContext(mockAdminUser);
      const caller = appRouter.createCaller(ctx);
      
      const result = await caller.education.createSchool({
        name: "École Primaire Test",
        type: "primary",
        territory: "Tshikapa",
      });
      
      expect(result.success).toBe(true);
      expect(result.schoolCode).toMatch(/^SCH-[A-Za-z0-9_-]+$/);
    });

    it("should allow authenticated users to get schools", async () => {
      const ctx = createMockContext(mockRegularUser);
      const caller = appRouter.createCaller(ctx);
      
      const schools = await caller.education.getSchools();
      
      expect(Array.isArray(schools)).toBe(true);
    });
  });

  describe("Training Centers", () => {
    it("should allow admin to create training center", async () => {
      const ctx = createMockContext(mockAdminUser);
      const caller = appRouter.createCaller(ctx);
      
      const result = await caller.education.createTrainingCenter({
        name: "Centre de Formation Test",
        territory: "Tshikapa",
        specializations: "Développement Web, QA Testing",
      });
      
      expect(result.success).toBe(true);
      expect(result.centerCode).toMatch(/^CTR-[A-Za-z0-9_-]+$/);
    });
  });
});

describe("Health Router", () => {
  describe("Facilities", () => {
    it("should allow admin to create health facility", async () => {
      const ctx = createMockContext(mockAdminUser);
      const caller = appRouter.createCaller(ctx);
      
      const result = await caller.health.createFacility({
        name: "Centre de Santé Test",
        type: "health_center",
        territory: "Tshikapa",
      });
      
      expect(result.success).toBe(true);
      expect(result.facilityCode).toMatch(/^FAC-[A-Za-z0-9_-]+$/);
    });

    it("should allow authenticated users to get facilities", async () => {
      const ctx = createMockContext(mockRegularUser);
      const caller = appRouter.createCaller(ctx);
      
      const facilities = await caller.health.getFacilities();
      
      expect(Array.isArray(facilities)).toBe(true);
    });
  });

  describe("Medical Records", () => {
    it("should allow authenticated users to create medical record", async () => {
      const ctx = createMockContext(mockRegularUser);
      const caller = appRouter.createCaller(ctx);
      
      const result = await caller.health.createRecord({
        patientName: "Patient Test",
        facilityId: 1,
        diagnosis: "Consultation générale",
      });
      
      expect(result.success).toBe(true);
      expect(result.recordNumber).toMatch(/^MED-\d+-[A-Za-z0-9_-]+$/);
    });
  });
});

describe("Employment Router", () => {
  describe("Startups", () => {
    it("should allow authenticated users to create startup", async () => {
      const ctx = createMockContext(mockRegularUser);
      const caller = appRouter.createCaller(ctx);
      
      const result = await caller.employment.createStartup({
        name: "Startup Test",
        sector: "tech",
        founderName: "Jean Fondateur",
      });
      
      expect(result.success).toBe(true);
      expect(result.startupId).toMatch(/^STP-[A-Za-z0-9_-]+$/);
    });

    it("should allow authenticated users to get startups", async () => {
      const ctx = createMockContext(mockRegularUser);
      const caller = appRouter.createCaller(ctx);
      
      const startups = await caller.employment.getStartups();
      
      expect(Array.isArray(startups)).toBe(true);
    });
  });

  describe("Freelancers", () => {
    it("should allow authenticated users to register freelancer", async () => {
      const ctx = createMockContext(mockRegularUser);
      const caller = appRouter.createCaller(ctx);
      
      const result = await caller.employment.createFreelancer({
        firstName: "Marie",
        lastName: "Freelance",
        primarySkill: "web_dev",
      });
      
      expect(result.success).toBe(true);
      expect(result.freelancerId).toMatch(/^FRL-[A-Za-z0-9_-]+$/);
    });
  });
});

describe("Roadmap Router", () => {
  describe("Phases", () => {
    it("should allow admin to create phase", async () => {
      const ctx = createMockContext(mockAdminUser);
      const caller = appRouter.createCaller(ctx);
      
      const result = await caller.roadmap.createPhase({
        phaseName: "Phase Test",
        phaseNumber: 1,
        description: "Test phase description",
      });
      
      expect(result.success).toBe(true);
    });

    it("should allow authenticated users to get phases", async () => {
      const ctx = createMockContext(mockRegularUser);
      const caller = appRouter.createCaller(ctx);
      
      const phases = await caller.roadmap.getPhases();
      
      expect(Array.isArray(phases)).toBe(true);
    });
  });

  describe("Milestones", () => {
    it("should allow admin to create milestone", async () => {
      const ctx = createMockContext(mockAdminUser);
      const caller = appRouter.createCaller(ctx);
      
      const result = await caller.roadmap.createMilestone({
        phaseId: 1,
        title: "Milestone Test",
        module: "gouvernorat",
      });
      
      expect(result.success).toBe(true);
    });
  });
});

describe("Partnerships Router", () => {
  describe("Partners", () => {
    it("should allow admin to create partnership", async () => {
      const ctx = createMockContext(mockAdminUser);
      const caller = appRouter.createCaller(ctx);
      
      const result = await caller.partnerships.create({
        partnerName: "Partner Test",
        type: "private_sector",
        contributionType: "financial",
      });
      
      expect(result.success).toBe(true);
    });

    it("should allow authenticated users to get partnerships", async () => {
      const ctx = createMockContext(mockRegularUser);
      const caller = appRouter.createCaller(ctx);
      
      const partnerships = await caller.partnerships.getAll();
      
      expect(Array.isArray(partnerships)).toBe(true);
    });
  });
});

describe("Auth Router", () => {
  it("should return user for authenticated requests", async () => {
    const ctx = createMockContext(mockRegularUser);
    const caller = appRouter.createCaller(ctx);
    
    const user = await caller.auth.me();
    
    expect(user).toEqual(mockRegularUser);
  });

  it("should return null for unauthenticated requests", async () => {
    const ctx = createMockContext(null);
    const caller = appRouter.createCaller(ctx);
    
    const user = await caller.auth.me();
    
    expect(user).toBeNull();
  });

  it("should clear cookie on logout", async () => {
    const ctx = createMockContext(mockRegularUser);
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.auth.logout();
    
    expect(result.success).toBe(true);
    expect(ctx.res.clearCookie).toHaveBeenCalled();
  });
});
