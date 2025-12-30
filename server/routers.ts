import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "./db";
import { nanoid } from "nanoid";
import { hashPassword, verifyPassword, validatePassword, validateUsername } from "./password";
import { SignJWT } from "jose";
import { ENV } from "./_core/env";

// Admin procedure - only allows admin users
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    
    // User registration
    register: publicProcedure
      .input(z.object({
        username: z.string().min(3).max(50),
        password: z.string().min(6).max(100),
        name: z.string().min(1).max(100),
        email: z.string().email().optional(),
        department: z.string().optional(),
        position: z.string().optional(),
        phone: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        // Validate username
        const usernameValidation = validateUsername(input.username);
        if (!usernameValidation.valid) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: usernameValidation.message });
        }
        
        // Validate password
        const passwordValidation = validatePassword(input.password);
        if (!passwordValidation.valid) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: passwordValidation.message });
        }
        
        // Check if username already exists
        const existingUser = await db.getUserByUsername(input.username);
        if (existingUser) {
          throw new TRPCError({ code: 'CONFLICT', message: "Ce nom d'utilisateur existe d\u00e9j\u00e0" });
        }
        
        // Hash password and create user
        const passwordHash = hashPassword(input.password);
        const user = await db.createUserWithPassword({
          username: input.username,
          passwordHash,
          name: input.name,
          email: input.email,
          department: input.department,
          position: input.position,
          phone: input.phone,
        });
        
        return { 
          success: true, 
          message: "Inscription r\u00e9ussie. Votre compte est en attente d'approbation par un administrateur.",
          userId: user?.id 
        };
      }),
    
    // User login
    login: publicProcedure
      .input(z.object({
        username: z.string(),
        password: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        // Find user by username
        const user = await db.getUserByUsername(input.username);
        if (!user || !user.passwordHash) {
          throw new TRPCError({ code: 'UNAUTHORIZED', message: "Nom d'utilisateur ou mot de passe incorrect" });
        }
        
        // Verify password
        if (!verifyPassword(input.password, user.passwordHash)) {
          throw new TRPCError({ code: 'UNAUTHORIZED', message: "Nom d'utilisateur ou mot de passe incorrect" });
        }
        
        // Check user status
        if (user.status === 'pending') {
          throw new TRPCError({ code: 'FORBIDDEN', message: "Votre compte est en attente d'approbation" });
        }
        if (user.status === 'inactive') {
          throw new TRPCError({ code: 'FORBIDDEN', message: "Votre compte a \u00e9t\u00e9 d\u00e9sactiv\u00e9" });
        }
        
        // Update last signed in
        await db.updateUserLastSignedIn(user.id);
        
        // Create JWT token with required fields for verifySession
        const secret = new TextEncoder().encode(ENV.cookieSecret);
        const token = await new SignJWT({ 
          sub: user.openId,
          openId: user.openId,
          appId: ENV.appId,
          name: user.name || user.username || 'User',
          userId: user.id,
          role: user.role,
        })
          .setProtectedHeader({ alg: 'HS256' })
          .setIssuedAt()
          .setExpirationTime('7d')
          .sign(secret);
        
        // Set cookie
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, token, {
          ...cookieOptions,
          maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });
        
        return { 
          success: true, 
          user: {
            id: user.id,
            username: user.username,
            name: user.name,
            role: user.role,
          }
        };
      }),
    
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
    
    // Change password (for logged in users)
    changePassword: protectedProcedure
      .input(z.object({
        currentPassword: z.string(),
        newPassword: z.string().min(6).max(100),
      }))
      .mutation(async ({ input, ctx }) => {
        const user = await db.getUserById(ctx.user.id);
        if (!user || !user.passwordHash) {
          throw new TRPCError({ code: 'NOT_FOUND', message: "Utilisateur non trouv\u00e9" });
        }
        
        // Verify current password
        if (!verifyPassword(input.currentPassword, user.passwordHash)) {
          throw new TRPCError({ code: 'UNAUTHORIZED', message: "Mot de passe actuel incorrect" });
        }
        
        // Validate new password
        const validation = validatePassword(input.newPassword);
        if (!validation.valid) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: validation.message });
        }
        
        // Update password
        const newHash = hashPassword(input.newPassword);
        await db.updateUserPassword(ctx.user.id, newHash);
        
        return { success: true, message: "Mot de passe modifi\u00e9 avec succ\u00e8s" };
      }),
    
    // Update profile (for logged in users)
    updateProfile: protectedProcedure
      .input(z.object({
        username: z.string().min(3).max(50).optional(),
        name: z.string().min(1).max(100).optional(),
        email: z.string().email().optional().nullable(),
        phone: z.string().max(20).optional().nullable(),
        department: z.string().max(128).optional().nullable(),
        position: z.string().max(128).optional().nullable(),
      }))
      .mutation(async ({ input, ctx }) => {
        const user = await db.getUserById(ctx.user.id);
        if (!user) {
          throw new TRPCError({ code: 'NOT_FOUND', message: "Utilisateur non trouv\u00e9" });
        }
        
        // If username is being changed, validate it
        if (input.username && input.username !== user.username) {
          const usernameValidation = validateUsername(input.username);
          if (!usernameValidation.valid) {
            throw new TRPCError({ code: 'BAD_REQUEST', message: usernameValidation.message });
          }
          
          // Check if new username already exists
          const existingUser = await db.getUserByUsername(input.username);
          if (existingUser && existingUser.id !== ctx.user.id) {
            throw new TRPCError({ code: 'CONFLICT', message: "Ce nom d'utilisateur existe d\u00e9j\u00e0" });
          }
        }
        
        // Update profile
        await db.updateUserProfile(ctx.user.id, {
          username: input.username,
          name: input.name,
          email: input.email,
          phone: input.phone,
          department: input.department,
          position: input.position,
        });
        
        return { success: true, message: "Profil mis \u00e0 jour avec succ\u00e8s" };
      }),
    
    // Get current user profile
    getProfile: protectedProcedure.query(async ({ ctx }) => {
      const user = await db.getUserById(ctx.user.id);
      if (!user) {
        throw new TRPCError({ code: 'NOT_FOUND', message: "Utilisateur non trouv\u00e9" });
      }
      return {
        id: user.id,
        username: user.username,
        name: user.name,
        email: user.email,
        phone: user.phone,
        department: user.department,
        position: user.position,
        role: user.role,
        status: user.status,
      };
    }),
  }),
  
  // User Management (Admin only)
  users: router({
    getAll: adminProcedure.query(async () => {
      return db.getAllUsers();
    }),
    
    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getUserById(input.id);
      }),
    
    updateStatus: adminProcedure
      .input(z.object({
        userId: z.number(),
        status: z.enum(['active', 'inactive', 'pending']),
      }))
      .mutation(async ({ input }) => {
        await db.updateUserStatus(input.userId, input.status);
        return { success: true };
      }),
    
    updateRole: adminProcedure
      .input(z.object({
        userId: z.number(),
        role: z.enum(['user', 'admin']),
      }))
      .mutation(async ({ input }) => {
        await db.updateUserRole(input.userId, input.role);
        return { success: true };
      }),
    
    resetPassword: adminProcedure
      .input(z.object({
        userId: z.number(),
        newPassword: z.string().min(6).max(100),
      }))
      .mutation(async ({ input }) => {
        const validation = validatePassword(input.newPassword);
        if (!validation.valid) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: validation.message });
        }
        const newHash = hashPassword(input.newPassword);
        await db.updateUserPassword(input.userId, newHash);
        return { success: true, message: "Mot de passe r\u00e9initialis\u00e9 avec succ\u00e8s" };
      }),
    
    delete: adminProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        // Prevent self-deletion
        if (input.userId === ctx.user.id) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: "Vous ne pouvez pas supprimer votre propre compte" });
        }
        await db.deleteUser(input.userId);
        return { success: true };
      }),
  }),

  // Dashboard
  dashboard: router({
    stats: protectedProcedure.query(async () => {
      return db.getDashboardStats();
    }),
  }),

  // E-Gouvernorat Module
  gouvernorat: router({
    // Correspondences
    createCorrespondence: adminProcedure
      .input(z.object({
        subject: z.string().min(1),
        content: z.string().optional(),
        type: z.enum(['incoming', 'outgoing', 'internal']),
        priority: z.enum(['low', 'normal', 'high', 'urgent']).default('normal'),
        sender: z.string().optional(),
        recipient: z.string().optional(),
        department: z.string().optional(),
        attachmentUrl: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const referenceNumber = `CORR-${new Date().getFullYear()}-${nanoid(8).toUpperCase()}`;
        await db.createCorrespondence({
          ...input,
          referenceNumber,
          createdBy: ctx.user.id,
        });
        return { success: true, referenceNumber };
      }),
    
    getCorrespondences: protectedProcedure.query(async () => {
      return db.getCorrespondences();
    }),
    
    getCorrespondence: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getCorrespondenceById(input.id);
      }),
    
    updateCorrespondence: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(['draft', 'pending', 'approved', 'sent', 'archived']).optional(),
        content: z.string().optional(),
        priority: z.enum(['low', 'normal', 'high', 'urgent']).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateCorrespondence(id, data);
        return { success: true };
      }),

    // Documents
    createDocument: adminProcedure
      .input(z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        category: z.enum(['decree', 'circular', 'report', 'contract', 'other']),
        fileUrl: z.string(),
        fileType: z.string().optional(),
        fileSize: z.number().optional(),
        department: z.string().optional(),
        isPublic: z.boolean().default(false),
      }))
      .mutation(async ({ input, ctx }) => {
        await db.createDocument({
          ...input,
          createdBy: ctx.user.id,
        });
        return { success: true };
      }),
    
    getDocuments: protectedProcedure.query(async () => {
      return db.getDocuments();
    }),

    // Governor Decisions
    createDecision: adminProcedure
      .input(z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        category: z.enum(['appointment', 'budget', 'policy', 'infrastructure', 'other']),
        responsibleMinistry: z.string().optional(),
        deadline: z.string().optional(),
        attachmentUrl: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const decisionNumber = `DEC-${new Date().getFullYear()}-${nanoid(6).toUpperCase()}`;
        await db.createGovernorDecision({
          ...input,
          decisionNumber,
          deadline: input.deadline ? new Date(input.deadline) : undefined,
          createdBy: ctx.user.id,
        });
        return { success: true, decisionNumber };
      }),
    
    getDecisions: protectedProcedure.query(async () => {
      return db.getGovernorDecisions();
    }),
    
    updateDecision: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(['pending', 'approved', 'implemented', 'cancelled']).optional(),
        progress: z.number().min(0).max(100).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateGovernorDecision(id, data);
        return { success: true };
      }),
  }),

  // E-Recettes Module
  recettes: router({
    // Tax Payers
    createTaxPayer: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        type: z.enum(['individual', 'business']),
        businessType: z.string().optional(),
        address: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().email().optional(),
        sector: z.enum(['market', 'transport', 'commerce', 'other']),
      }))
      .mutation(async ({ input }) => {
        const taxId = `TAX-${nanoid(10).toUpperCase()}`;
        const qrCode = `QR-${nanoid(12).toUpperCase()}`;
        await db.createTaxPayer({
          ...input,
          taxId,
          qrCode,
        });
        return { success: true, taxId, qrCode };
      }),
    
    getTaxPayers: protectedProcedure.query(async () => {
      return db.getTaxPayers();
    }),
    
    getTaxPayer: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getTaxPayerById(input.id);
      }),
    
    updateTaxPayer: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(['active', 'suspended', 'inactive']).optional(),
        address: z.string().optional(),
        phone: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateTaxPayer(id, data);
        return { success: true };
      }),

    // Tax Payments
    createPayment: protectedProcedure
      .input(z.object({
        taxPayerId: z.number(),
        taxType: z.enum(['market_fee', 'transport_fee', 'business_license', 'property_tax', 'other']),
        amount: z.string(),
        paymentMethod: z.enum(['mobile_money', 'cash', 'bank_transfer', 'qr_code']),
        mobileMoneyProvider: z.string().optional(),
        mobileMoneyRef: z.string().optional(),
        period: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const transactionId = `TXN-${Date.now()}-${nanoid(6).toUpperCase()}`;
        await db.createTaxPayment({
          ...input,
          transactionId,
          status: 'completed',
          collectedBy: ctx.user.id,
        });
        return { success: true, transactionId };
      }),
    
    getPayments: protectedProcedure.query(async () => {
      return db.getTaxPayments();
    }),
    
    getRevenueStats: protectedProcedure.query(async () => {
      return db.getRevenueStats();
    }),
  }),

  // Agri-Kasaï Module
  agriculture: router({
    // Farmers
    createFarmer: protectedProcedure
      .input(z.object({
        firstName: z.string().min(1),
        lastName: z.string().min(1),
        gender: z.enum(['male', 'female', 'other']),
        dateOfBirth: z.string().optional(),
        phone: z.string().optional(),
        village: z.string().optional(),
        territory: z.string().optional(),
        farmSize: z.string().optional(),
        primaryCrop: z.enum(['manioc', 'mais', 'riz', 'other']).optional(),
        cooperativeName: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const farmerId = `FARM-${nanoid(8).toUpperCase()}`;
        await db.createFarmer({
          ...input,
          farmerId,
          dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : undefined,
          farmSize: input.farmSize,
        });
        return { success: true, farmerId };
      }),
    
    getFarmers: protectedProcedure.query(async () => {
      return db.getFarmers();
    }),
    
    getFarmer: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getFarmerById(input.id);
      }),
    
    updateFarmer: protectedProcedure
      .input(z.object({
        id: z.number(),
        phone: z.string().optional(),
        farmSize: z.string().optional(),
        subsidyEligible: z.boolean().optional(),
        status: z.enum(['active', 'inactive']).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateFarmer(id, data);
        return { success: true };
      }),

    // Crops
    createCrop: protectedProcedure
      .input(z.object({
        farmerId: z.number(),
        cropType: z.enum(['manioc', 'mais', 'riz', 'other']),
        season: z.string(),
        year: z.number(),
        plantedArea: z.string().optional(),
        expectedYield: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.createCrop(input);
        return { success: true };
      }),
    
    getCrops: protectedProcedure.query(async () => {
      return db.getCrops();
    }),
    
    getCropsByFarmer: protectedProcedure
      .input(z.object({ farmerId: z.number() }))
      .query(async ({ input }) => {
        return db.getCropsByFarmer(input.farmerId);
      }),
    
    updateCrop: protectedProcedure
      .input(z.object({
        id: z.number(),
        actualYield: z.string().optional(),
        status: z.enum(['planted', 'growing', 'harvested', 'sold']).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateCrop(id, data);
        return { success: true };
      }),

    // Subsidies
    createSubsidy: adminProcedure
      .input(z.object({
        farmerId: z.number(),
        programName: z.string(),
        type: z.enum(['seeds', 'fertilizer', 'equipment', 'training', 'cash']),
        amount: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.createSubsidy(input);
        return { success: true };
      }),
    
    getSubsidies: protectedProcedure.query(async () => {
      return db.getSubsidies();
    }),
    
    approveSubsidy: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(['approved', 'rejected', 'disbursed']),
      }))
      .mutation(async ({ input, ctx }) => {
        await db.updateSubsidy(input.id, {
          status: input.status,
          approvedBy: ctx.user.id,
          disbursedAt: input.status === 'disbursed' ? new Date() : undefined,
        });
        return { success: true };
      }),

    // Market Connections
    createMarketConnection: protectedProcedure
      .input(z.object({
        farmerId: z.number(),
        buyerName: z.string(),
        buyerType: z.enum(['wholesaler', 'retailer', 'cooperative', 'exporter', 'individual']),
        buyerPhone: z.string().optional(),
        cropType: z.enum(['manioc', 'mais', 'riz', 'other']),
        quantity: z.string().optional(),
        pricePerUnit: z.string().optional(),
        transactionDate: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const totalValue = input.quantity && input.pricePerUnit 
          ? (parseFloat(input.quantity) * parseFloat(input.pricePerUnit)).toString()
          : undefined;
        await db.createMarketConnection({
          ...input,
          totalValue,
          transactionDate: input.transactionDate ? new Date(input.transactionDate) : undefined,
        });
        return { success: true };
      }),
    
    getMarketConnections: protectedProcedure.query(async () => {
      return db.getMarketConnections();
    }),
    
    getStats: protectedProcedure.query(async () => {
      return db.getAgricultureStats();
    }),
  }),

  // Education Module
  education: router({
    // Schools
    createSchool: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        type: z.enum(['primary', 'secondary', 'technical', 'university']),
        address: z.string().optional(),
        territory: z.string().optional(),
        principalName: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().email().optional(),
        studentCount: z.number().optional(),
        teacherCount: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const schoolCode = `SCH-${nanoid(8).toUpperCase()}`;
        await db.createSchool({
          ...input,
          schoolCode,
        });
        return { success: true, schoolCode };
      }),
    
    getSchools: protectedProcedure.query(async () => {
      return db.getSchools();
    }),
    
    updateSchool: adminProcedure
      .input(z.object({
        id: z.number(),
        isDigitalized: z.boolean().optional(),
        digitalizationPhase: z.enum(['not_started', 'pilot', 'in_progress', 'completed']).optional(),
        hasInternet: z.boolean().optional(),
        computerCount: z.number().optional(),
        studentCount: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateSchool(id, data);
        return { success: true };
      }),

    // Training Centers
    createTrainingCenter: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        address: z.string().optional(),
        territory: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().email().optional(),
        capacity: z.number().optional(),
        specializations: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const centerCode = `CTR-${nanoid(8).toUpperCase()}`;
        await db.createTrainingCenter({
          ...input,
          centerCode,
        });
        return { success: true, centerCode };
      }),
    
    getTrainingCenters: protectedProcedure.query(async () => {
      return db.getTrainingCenters();
    }),

    // Courses
    createCourse: adminProcedure
      .input(z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        category: z.enum(['software_dev', 'qa_testing', 'electrical', 'maintenance', 'other']),
        centerId: z.number().optional(),
        duration: z.number().optional(),
        maxStudents: z.number().optional(),
        instructorName: z.string().optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const courseCode = `CRS-${nanoid(8).toUpperCase()}`;
        await db.createCourse({
          ...input,
          courseCode,
          startDate: input.startDate ? new Date(input.startDate) : undefined,
          endDate: input.endDate ? new Date(input.endDate) : undefined,
        });
        return { success: true, courseCode };
      }),
    
    getCourses: protectedProcedure.query(async () => {
      return db.getCourses();
    }),

    // Enrollments
    createEnrollment: protectedProcedure
      .input(z.object({
        studentName: z.string().min(1),
        courseId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const studentId = `STU-${nanoid(8).toUpperCase()}`;
        await db.createStudentEnrollment({
          ...input,
          studentId,
          enrollmentDate: new Date(),
        });
        return { success: true, studentId };
      }),
    
    getEnrollments: protectedProcedure.query(async () => {
      return db.getStudentEnrollments();
    }),
    
    getStats: protectedProcedure.query(async () => {
      return db.getEducationStats();
    }),
  }),

  // Health Module
  health: router({
    // Facilities
    createFacility: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        type: z.enum(['hospital', 'health_center', 'clinic', 'pharmacy']),
        address: z.string().optional(),
        territory: z.string().optional(),
        directorName: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().email().optional(),
        bedCount: z.number().optional(),
        staffCount: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const facilityCode = `FAC-${nanoid(8).toUpperCase()}`;
        await db.createHealthFacility({
          ...input,
          facilityCode,
        });
        return { success: true, facilityCode };
      }),
    
    getFacilities: protectedProcedure.query(async () => {
      return db.getHealthFacilities();
    }),
    
    updateFacility: adminProcedure
      .input(z.object({
        id: z.number(),
        hasDigitalRecords: z.boolean().optional(),
        bedCount: z.number().optional(),
        staffCount: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateHealthFacility(id, data);
        return { success: true };
      }),

    // Medical Records
    createRecord: protectedProcedure
      .input(z.object({
        patientName: z.string().min(1),
        dateOfBirth: z.string().optional(),
        gender: z.enum(['male', 'female', 'other']).optional(),
        facilityId: z.number(),
        diagnosis: z.string().optional(),
        treatment: z.string().optional(),
        prescription: z.string().optional(),
        doctorName: z.string().optional(),
        followUpDate: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const recordNumber = `MED-${Date.now()}-${nanoid(6).toUpperCase()}`;
        const patientId = `PAT-${nanoid(8).toUpperCase()}`;
        await db.createMedicalRecord({
          ...input,
          recordNumber,
          patientId,
          visitDate: new Date(),
          dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : undefined,
          followUpDate: input.followUpDate ? new Date(input.followUpDate) : undefined,
        });
        return { success: true, recordNumber };
      }),
    
    getRecords: protectedProcedure.query(async () => {
      return db.getMedicalRecords();
    }),

    // Pharmacy Inventory
    createInventoryItem: protectedProcedure
      .input(z.object({
        facilityId: z.number(),
        medicationName: z.string().min(1),
        genericName: z.string().optional(),
        category: z.string().optional(),
        quantity: z.number(),
        reorderLevel: z.number().optional(),
        expiryDate: z.string().optional(),
        batchNumber: z.string().optional(),
        supplier: z.string().optional(),
        unitPrice: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const status = input.quantity <= (input.reorderLevel || 10) 
          ? (input.quantity === 0 ? 'out_of_stock' : 'low_stock')
          : 'in_stock';
        await db.createPharmacyItem({
          ...input,
          status,
          expiryDate: input.expiryDate ? new Date(input.expiryDate) : undefined,
        });
        return { success: true };
      }),
    
    getInventory: protectedProcedure
      .input(z.object({ facilityId: z.number().optional() }).optional())
      .query(async ({ input }) => {
        return db.getPharmacyInventory(input?.facilityId);
      }),
    
    updateInventoryItem: protectedProcedure
      .input(z.object({
        id: z.number(),
        quantity: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, quantity } = input;
        if (quantity !== undefined) {
          const status = quantity === 0 ? 'out_of_stock' : quantity <= 10 ? 'low_stock' : 'in_stock';
          await db.updatePharmacyItem(id, { quantity, status });
        }
        return { success: true };
      }),
    
    getStats: protectedProcedure.query(async () => {
      return db.getHealthStats();
    }),
  }),

  // Youth Employment Module
  employment: router({
    // Startups
    createStartup: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        sector: z.enum(['tech', 'agriculture', 'commerce', 'services', 'manufacturing', 'other']),
        founderName: z.string().min(1),
        founderPhone: z.string().optional(),
        founderEmail: z.string().email().optional(),
        teamSize: z.number().optional(),
        incubatorId: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const startupId = `STP-${nanoid(8).toUpperCase()}`;
        await db.createStartup({
          ...input,
          startupId,
        });
        return { success: true, startupId };
      }),
    
    getStartups: protectedProcedure.query(async () => {
      return db.getStartups();
    }),
    
    updateStartup: protectedProcedure
      .input(z.object({
        id: z.number(),
        stage: z.enum(['idea', 'prototype', 'mvp', 'growth', 'scaling']).optional(),
        fundingReceived: z.string().optional(),
        revenue: z.string().optional(),
        jobsCreated: z.number().optional(),
        status: z.enum(['active', 'graduated', 'inactive']).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateStartup(id, data);
        return { success: true };
      }),

    // Incubators
    createIncubator: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        address: z.string().optional(),
        territory: z.string().optional(),
        managerName: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().email().optional(),
        capacity: z.number().optional(),
        servicesOffered: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const incubatorCode = `INC-${nanoid(8).toUpperCase()}`;
        await db.createIncubator({
          ...input,
          incubatorCode,
        });
        return { success: true, incubatorCode };
      }),
    
    getIncubators: protectedProcedure.query(async () => {
      return db.getIncubators();
    }),

    // Freelancers
    createFreelancer: protectedProcedure
      .input(z.object({
        firstName: z.string().min(1),
        lastName: z.string().min(1),
        email: z.string().email().optional(),
        phone: z.string().optional(),
        skills: z.string().optional(),
        primarySkill: z.enum(['web_dev', 'mobile_dev', 'design', 'writing', 'marketing', 'data_entry', 'other']),
        experienceLevel: z.enum(['beginner', 'intermediate', 'expert']).optional(),
        hourlyRate: z.string().optional(),
        portfolioUrl: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const freelancerId = `FRL-${nanoid(8).toUpperCase()}`;
        await db.createFreelancer({
          ...input,
          freelancerId,
        });
        return { success: true, freelancerId };
      }),
    
    getFreelancers: protectedProcedure.query(async () => {
      return db.getFreelancers();
    }),
    
    updateFreelancer: protectedProcedure
      .input(z.object({
        id: z.number(),
        completedProjects: z.number().optional(),
        totalEarnings: z.string().optional(),
        rating: z.string().optional(),
        isAvailable: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateFreelancer(id, data);
        return { success: true };
      }),

    // Remote Training
    createTraining: protectedProcedure
      .input(z.object({
        participantName: z.string().min(1),
        programName: z.string().min(1),
        category: z.enum(['remote_work_basics', 'digital_tools', 'freelancing', 'entrepreneurship', 'other']),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const participantId = `PRT-${nanoid(8).toUpperCase()}`;
        await db.createRemoteTraining({
          ...input,
          participantId,
          startDate: input.startDate ? new Date(input.startDate) : undefined,
          endDate: input.endDate ? new Date(input.endDate) : undefined,
        });
        return { success: true, participantId };
      }),
    
    getTrainings: protectedProcedure.query(async () => {
      return db.getRemoteTrainings();
    }),
    
    getStats: protectedProcedure.query(async () => {
      return db.getEmploymentStats();
    }),
  }),

  // Roadmap & Partnerships
  roadmap: router({
    // Phases
    createPhase: adminProcedure
      .input(z.object({
        phaseName: z.string().min(1),
        phaseNumber: z.number(),
        description: z.string().optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
        budget: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.createRoadmapPhase({
          ...input,
          startDate: input.startDate ? new Date(input.startDate) : undefined,
          endDate: input.endDate ? new Date(input.endDate) : undefined,
        });
        return { success: true };
      }),
    
    getPhases: protectedProcedure.query(async () => {
      return db.getRoadmapPhases();
    }),
    
    updatePhase: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(['not_started', 'in_progress', 'completed', 'delayed']).optional(),
        progress: z.number().min(0).max(100).optional(),
        actualSpend: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateRoadmapPhase(id, data);
        return { success: true };
      }),

    // Milestones
    createMilestone: adminProcedure
      .input(z.object({
        phaseId: z.number(),
        title: z.string().min(1),
        description: z.string().optional(),
        module: z.enum(['gouvernorat', 'recettes', 'agriculture', 'education', 'health', 'employment']),
        dueDate: z.string().optional(),
        assignedTo: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.createRoadmapMilestone({
          ...input,
          dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
        });
        return { success: true };
      }),
    
    getMilestones: protectedProcedure
      .input(z.object({ phaseId: z.number().optional() }).optional())
      .query(async ({ input }) => {
        return db.getRoadmapMilestones(input?.phaseId);
      }),
    
    updateMilestone: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(['pending', 'in_progress', 'completed', 'delayed']).optional(),
        completedDate: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateRoadmapMilestone(id, {
          ...data,
          completedDate: data.completedDate ? new Date(data.completedDate) : undefined,
        });
        return { success: true };
      }),
  }),

  // Administrative Tools - Meetings
  meetings: router({
    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        type: z.enum(['internal', 'external', 'council', 'ministerial', 'public']),
        location: z.string().optional(),
        isVirtual: z.boolean().optional(),
        meetingLink: z.string().optional(),
        startDateTime: z.string(),
        endDateTime: z.string().optional(),
        attendees: z.string().optional(),
        organizer: z.string().optional(),
        priority: z.enum(['low', 'normal', 'high', 'urgent']).optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.createMeeting({
          ...input,
          startDateTime: new Date(input.startDateTime),
          endDateTime: input.endDateTime ? new Date(input.endDateTime) : undefined,
          createdBy: ctx.user.id,
        });
        return { success: true };
      }),
    
    getAll: protectedProcedure
      .input(z.object({ status: z.string().optional(), type: z.string().optional() }).optional())
      .query(async ({ input }) => {
        return db.getMeetings(input);
      }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getMeetingById(input.id);
      }),
    
    getUpcoming: protectedProcedure
      .input(z.object({ limit: z.number().optional() }).optional())
      .query(async ({ input }) => {
        return db.getUpcomingMeetings(input?.limit);
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(['scheduled', 'in_progress', 'completed', 'cancelled', 'postponed']).optional(),
        outcome: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateMeeting(id, data);
        return { success: true };
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteMeeting(input.id);
        return { success: true };
      }),
  }),

  // Administrative Tools - Phone Calls
  phoneCalls: router({
    create: protectedProcedure
      .input(z.object({
        direction: z.enum(['incoming', 'outgoing', 'missed']),
        contactName: z.string().min(1),
        contactPhone: z.string().min(1),
        contactOrganization: z.string().optional(),
        subject: z.string().optional(),
        notes: z.string().optional(),
        callDateTime: z.string(),
        duration: z.number().optional(),
        status: z.enum(['pending', 'completed', 'to_call_back', 'no_answer']).optional(),
        priority: z.enum(['low', 'normal', 'high', 'urgent']).optional(),
        followUpRequired: z.boolean().optional(),
        followUpDate: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.createPhoneCall({
          ...input,
          callDateTime: new Date(input.callDateTime),
          followUpDate: input.followUpDate ? new Date(input.followUpDate) : undefined,
          createdBy: ctx.user.id,
        });
        return { success: true };
      }),
    
    getAll: protectedProcedure
      .input(z.object({ direction: z.string().optional(), status: z.string().optional() }).optional())
      .query(async ({ input }) => {
        return db.getPhoneCalls(input);
      }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getPhoneCallById(input.id);
      }),
    
    getPendingCallbacks: protectedProcedure.query(async () => {
      return db.getPendingCallbacks();
    }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(['pending', 'completed', 'to_call_back', 'no_answer']).optional(),
        notes: z.string().optional(),
        followUpRequired: z.boolean().optional(),
        followUpDate: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, followUpDate, ...data } = input;
        await db.updatePhoneCall(id, {
          ...data,
          followUpDate: followUpDate ? new Date(followUpDate) : undefined,
        });
        return { success: true };
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deletePhoneCall(input.id);
        return { success: true };
      }),
  }),

  // Administrative Tools - Trips
  trips: router({
    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1),
        purpose: z.string().optional(),
        type: z.enum(['official', 'inspection', 'conference', 'diplomatic', 'other']),
        destination: z.string().min(1),
        departureLocation: z.string().optional(),
        departureDate: z.string(),
        returnDate: z.string().optional(),
        travelers: z.string().optional(),
        transportMode: z.enum(['car', 'plane', 'boat', 'train', 'other']).optional(),
        accommodationDetails: z.string().optional(),
        estimatedBudget: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.createTrip({
          ...input,
          departureDate: new Date(input.departureDate),
          returnDate: input.returnDate ? new Date(input.returnDate) : undefined,
          createdBy: ctx.user.id,
        });
        return { success: true };
      }),
    
    getAll: protectedProcedure
      .input(z.object({ status: z.string().optional(), type: z.string().optional() }).optional())
      .query(async ({ input }) => {
        return db.getTrips(input);
      }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getTripById(input.id);
      }),
    
    getUpcoming: protectedProcedure
      .input(z.object({ limit: z.number().optional() }).optional())
      .query(async ({ input }) => {
        return db.getUpcomingTrips(input?.limit);
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(['planned', 'approved', 'in_progress', 'completed', 'cancelled']).optional(),
        actualCost: z.string().optional(),
        report: z.string().optional(),
        approvedBy: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateTrip(id, data);
        return { success: true };
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteTrip(input.id);
        return { success: true };
      }),
  }),

  // Administrative Stats
  adminStats: router({
    get: protectedProcedure.query(async () => {
      return db.getAdminStats();
    }),
  }),

  // Partnerships
  partnerships: router({
    create: adminProcedure
      .input(z.object({
        partnerName: z.string().min(1),
        type: z.enum(['private_sector', 'diaspora', 'international', 'ngo', 'government']),
        country: z.string().optional(),
        contactPerson: z.string().optional(),
        contactEmail: z.string().email().optional(),
        contactPhone: z.string().optional(),
        description: z.string().optional(),
        contributionType: z.enum(['financial', 'technical', 'equipment', 'training', 'other']),
        contributionValue: z.string().optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.createPartnership({
          ...input,
          startDate: input.startDate ? new Date(input.startDate) : undefined,
          endDate: input.endDate ? new Date(input.endDate) : undefined,
        });
        return { success: true };
      }),
    
    getAll: protectedProcedure.query(async () => {
      return db.getPartnerships();
    }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(['prospective', 'active', 'completed', 'suspended']).optional(),
        contributionValue: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updatePartnership(id, data);
        return { success: true };
      }),
  }),

  // Citizen Portal Module
  citizen: router({
    // Document Requests
    createDocumentRequest: publicProcedure
      .input(z.object({
        citizenName: z.string().min(1),
        citizenPhone: z.string().min(1),
        citizenEmail: z.string().optional(),
        citizenAddress: z.string().optional(),
        documentType: z.enum(['birth_certificate', 'residence_certificate', 'business_permit', 'land_title', 'tax_clearance', 'other']),
        purpose: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.createDocumentRequest(input as any);
        return { success: true };
      }),
    
    getDocumentRequests: protectedProcedure
      .input(z.object({ status: z.string().optional() }).optional())
      .query(async ({ input }) => {
        return db.getDocumentRequests(input);
      }),
    
    updateDocumentRequest: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(['submitted', 'processing', 'ready', 'delivered', 'rejected']).optional(),
        rejectionReason: z.string().optional(),
        notes: z.string().optional(),
        estimatedDate: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const { id, estimatedDate, ...data } = input;
        await db.updateDocumentRequest(id, {
          ...data,
          processedBy: ctx.user.id,
          estimatedDate: estimatedDate ? new Date(estimatedDate) : undefined,
          deliveredAt: data.status === 'delivered' ? new Date() : undefined,
        } as any);
        return { success: true };
      }),
    
    // Citizen Feedback
    createFeedback: publicProcedure
      .input(z.object({
        citizenName: z.string().min(1),
        citizenPhone: z.string().optional(),
        citizenEmail: z.string().optional(),
        category: z.enum(['complaint', 'suggestion', 'inquiry', 'appreciation']),
        subject: z.string().min(1),
        message: z.string().min(1),
        department: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.createCitizenFeedback(input as any);
        return { success: true };
      }),
    
    getFeedback: protectedProcedure
      .input(z.object({ status: z.string().optional(), category: z.string().optional() }).optional())
      .query(async ({ input }) => {
        return db.getCitizenFeedback(input);
      }),
    
    respondToFeedback: protectedProcedure
      .input(z.object({
        id: z.number(),
        response: z.string().min(1),
        status: z.enum(['in_review', 'responded', 'closed']),
      }))
      .mutation(async ({ input, ctx }) => {
        const { id, ...data } = input;
        await db.updateCitizenFeedback(id, {
          ...data,
          respondedBy: ctx.user.id,
          respondedAt: new Date(),
        } as any);
        return { success: true };
      }),
    
    getStats: protectedProcedure.query(async () => {
      return db.getCitizenPortalStats();
    }),
  }),

  // Budget Management Module
  budget: router({
    createAllocation: adminProcedure
      .input(z.object({
        fiscalYear: z.number(),
        department: z.string().min(1),
        category: z.enum(['personnel', 'operations', 'infrastructure', 'programs', 'other']),
        allocatedAmount: z.string(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.createBudgetAllocation(input as any);
        return { success: true };
      }),
    
    getAllocations: protectedProcedure
      .input(z.object({ fiscalYear: z.number().optional(), department: z.string().optional() }).optional())
      .query(async ({ input }) => {
        return db.getBudgetAllocations(input);
      }),
    
    updateAllocation: adminProcedure
      .input(z.object({
        id: z.number(),
        allocatedAmount: z.string().optional(),
        spentAmount: z.string().optional(),
        status: z.enum(['draft', 'approved', 'active', 'closed']).optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const { id, ...data } = input;
        await db.updateBudgetAllocation(id, {
          ...data,
          approvedBy: data.status === 'approved' ? ctx.user.id : undefined,
          approvedAt: data.status === 'approved' ? new Date() : undefined,
        } as any);
        return { success: true };
      }),
    
    createExpenditure: protectedProcedure
      .input(z.object({
        budgetAllocationId: z.number(),
        description: z.string().min(1),
        amount: z.string(),
        vendor: z.string().optional(),
        invoiceNumber: z.string().optional(),
        attachmentUrl: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        await db.createExpenditure({ ...input, createdBy: ctx.user.id } as any);
        return { success: true };
      }),
    
    getExpenditures: protectedProcedure
      .input(z.object({ budgetAllocationId: z.number().optional(), status: z.string().optional() }).optional())
      .query(async ({ input }) => {
        return db.getExpenditures(input);
      }),
    
    approveExpenditure: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(['approved', 'paid', 'rejected']),
      }))
      .mutation(async ({ input, ctx }) => {
        const { id, status } = input;
        await db.updateExpenditure(id, {
          status,
          approvedBy: ctx.user.id,
          approvedAt: new Date(),
          paidAt: status === 'paid' ? new Date() : undefined,
        } as any);
        return { success: true };
      }),
    
    getStats: protectedProcedure
      .input(z.object({ fiscalYear: z.number() }))
      .query(async ({ input }) => {
        return db.getBudgetStats(input.fiscalYear);
      }),
  }),

  // Announcements Module
  announcements: router({
    create: adminProcedure
      .input(z.object({
        title: z.string().min(1),
        content: z.string().min(1),
        category: z.enum(['general', 'policy', 'event', 'emergency', 'press_release']),
        priority: z.enum(['low', 'normal', 'high', 'urgent']).default('normal'),
        isPublic: z.boolean().default(true),
        attachmentUrl: z.string().optional(),
        expiresAt: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        await db.createAnnouncement({
          ...input,
          createdBy: ctx.user.id,
          publishedAt: new Date(),
          expiresAt: input.expiresAt ? new Date(input.expiresAt) : undefined,
        } as any);
        return { success: true };
      }),
    
    getAll: publicProcedure
      .input(z.object({ isPublic: z.boolean().optional() }).optional())
      .query(async ({ input }) => {
        return db.getAnnouncements(input);
      }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        await db.incrementAnnouncementViews(input.id);
        return db.getAnnouncementById(input.id);
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        content: z.string().optional(),
        category: z.enum(['general', 'policy', 'event', 'emergency', 'press_release']).optional(),
        priority: z.enum(['low', 'normal', 'high', 'urgent']).optional(),
        isPublic: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateAnnouncement(id, data as any);
        return { success: true };
      }),
    
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteAnnouncement(input.id);
        return { success: true };
      }),
  }),

  // Messaging Module
  messaging: router({
    send: protectedProcedure
      .input(z.object({
        recipientId: z.number(),
        subject: z.string().optional(),
        content: z.string().min(1),
        attachmentUrl: z.string().optional(),
        parentMessageId: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        await db.sendMessage({ ...input, senderId: ctx.user.id });
        return { success: true };
      }),
    
    getInbox: protectedProcedure.query(async ({ ctx }) => {
      return db.getMessages(ctx.user.id, 'inbox');
    }),
    
    getSent: protectedProcedure.query(async ({ ctx }) => {
      return db.getMessages(ctx.user.id, 'sent');
    }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getMessageById(input.id);
      }),
    
    markAsRead: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.markMessageAsRead(input.id);
        return { success: true };
      }),
    
    getUnreadCount: protectedProcedure.query(async ({ ctx }) => {
      return db.getUnreadMessageCount(ctx.user.id);
    }),
    
    // Group messaging
    createGroup: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        memberIds: z.array(z.number()),
      }))
      .mutation(async ({ input, ctx }) => {
        await db.createMessageGroup({ name: input.name, description: input.description, createdBy: ctx.user.id });
        return { success: true };
      }),
    
    getGroups: protectedProcedure.query(async ({ ctx }) => {
      return db.getMessageGroups(ctx.user.id);
    }),
    
    sendGroupMessage: protectedProcedure
      .input(z.object({
        groupId: z.number(),
        content: z.string().min(1),
        attachmentUrl: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        await db.sendGroupMessage({ ...input, senderId: ctx.user.id });
        return { success: true };
      }),
    
    getGroupMessages: protectedProcedure
      .input(z.object({ groupId: z.number() }))
      .query(async ({ input }) => {
        return db.getGroupMessages(input.groupId);
      }),
    
    getUsers: protectedProcedure.query(async () => {
      return db.getAllUsers();
    }),
  }),

  // Péages (Toll Taxes) Module
  peages: router({
    getStats: protectedProcedure.query(async () => {
      return db.getTollStats();
    }),
    
    getAllStations: protectedProcedure.query(async () => {
      return db.getAllTollStations();
    }),
    
    getStationById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getTollStationById(input.id);
      }),
    
    createStation: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        location: z.string().min(1),
        route: z.string().min(1),
        type: z.enum(['national', 'provincial', 'local']).default('provincial'),
        status: z.enum(['active', 'inactive', 'maintenance']).default('active'),
        dailyTarget: z.number().optional(),
        latitude: z.string().optional(),
        longitude: z.string().optional(),
        managerId: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        return db.createTollStation(input);
      }),
    
    updateStation: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        location: z.string().optional(),
        route: z.string().optional(),
        type: z.enum(['national', 'provincial', 'local']).optional(),
        status: z.enum(['active', 'inactive', 'maintenance']).optional(),
        dailyTarget: z.number().optional(),
        latitude: z.string().optional(),
        longitude: z.string().optional(),
        managerId: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return db.updateTollStation(id, data);
      }),
    
    deleteStation: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return db.deleteTollStation(input.id);
      }),
    
    getRatesByStation: protectedProcedure
      .input(z.object({ stationId: z.number() }))
      .query(async ({ input }) => {
        return db.getTollRatesByStation(input.stationId);
      }),
    
    createRate: adminProcedure
      .input(z.object({
        stationId: z.number(),
        vehicleType: z.enum(['moto', 'voiture', 'minibus', 'bus', 'camion_leger', 'camion_lourd', 'remorque']),
        rate: z.number(),
        description: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return db.createTollRate(input);
      }),
    
    updateRate: adminProcedure
      .input(z.object({
        id: z.number(),
        vehicleType: z.enum(['moto', 'voiture', 'minibus', 'bus', 'camion_leger', 'camion_lourd', 'remorque']).optional(),
        rate: z.number().optional(),
        description: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return db.updateTollRate(id, data);
      }),
    
    deleteRate: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return db.deleteTollRate(input.id);
      }),
    
    getAllPayments: protectedProcedure.query(async () => {
      return db.getAllTollPayments();
    }),
    
    getPaymentsByStation: protectedProcedure
      .input(z.object({ stationId: z.number() }))
      .query(async ({ input }) => {
        return db.getTollPaymentsByStation(input.stationId);
      }),
    
    createPayment: protectedProcedure
      .input(z.object({
        stationId: z.number(),
        vehicleType: z.enum(['moto', 'voiture', 'minibus', 'bus', 'camion_leger', 'camion_lourd', 'remorque']),
        plateNumber: z.string().optional(),
        amount: z.number(),
        paymentMethod: z.enum(['cash', 'mobile_money', 'card']).default('cash'),
        collectorId: z.number().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return db.createTollPayment(input);
      }),
  }),

  // Entités Territoriales Module
  entites: router({
    getStats: protectedProcedure.query(async () => {
      return db.getTerritorialStats();
    }),
    
    getAll: protectedProcedure.query(async () => {
      return db.getAllTerritorialEntities();
    }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getTerritorialEntityById(input.id);
      }),
    
    getByType: protectedProcedure
      .input(z.object({ type: z.string() }))
      .query(async ({ input }) => {
        return db.getTerritorialEntitiesByType(input.type);
      }),
    
    getByParent: protectedProcedure
      .input(z.object({ parentId: z.number() }))
      .query(async ({ input }) => {
        return db.getTerritorialEntitiesByParent(input.parentId);
      }),
    
    create: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        type: z.enum(['province', 'ville', 'commune', 'secteur', 'chefferie', 'groupement', 'village']),
        parentId: z.number().optional(),
        code: z.string().optional(),
        population: z.number().optional(),
        area: z.number().optional(),
        chiefName: z.string().optional(),
        chiefTitle: z.string().optional(),
        chiefPhone: z.string().optional(),
        chiefEmail: z.string().optional(),
        address: z.string().optional(),
        latitude: z.string().optional(),
        longitude: z.string().optional(),
        status: z.enum(['active', 'inactive']).default('active'),
      }))
      .mutation(async ({ input }) => {
        return db.createTerritorialEntity(input);
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        type: z.enum(['province', 'ville', 'commune', 'secteur', 'chefferie', 'groupement', 'village']).optional(),
        parentId: z.number().optional(),
        code: z.string().optional(),
        population: z.number().optional(),
        area: z.number().optional(),
        chiefName: z.string().optional(),
        chiefTitle: z.string().optional(),
        chiefPhone: z.string().optional(),
        chiefEmail: z.string().optional(),
        address: z.string().optional(),
        latitude: z.string().optional(),
        longitude: z.string().optional(),
        status: z.enum(['active', 'inactive']).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return db.updateTerritorialEntity(id, data);
      }),
    
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return db.deleteTerritorialEntity(input.id);
      }),
    
    // Entity Reports
    getAllReports: protectedProcedure.query(async () => {
      return db.getAllEntityReports();
    }),
    
    getReportsByEntity: protectedProcedure
      .input(z.object({ entityId: z.number() }))
      .query(async ({ input }) => {
        return db.getEntityReportsByEntity(input.entityId);
      }),
    
    createReport: protectedProcedure
      .input(z.object({
        entityId: z.number(),
        reportType: z.enum(['monthly', 'quarterly', 'annual', 'special']),
        title: z.string().min(1),
        period: z.string().min(1),
        population: z.number().optional(),
        births: z.number().optional(),
        deaths: z.number().optional(),
        marriages: z.number().optional(),
        revenueCollected: z.number().optional(),
        expenditures: z.number().optional(),
        projects: z.number().optional(),
        projectsCompleted: z.number().optional(),
        issues: z.string().optional(),
        achievements: z.string().optional(),
        recommendations: z.string().optional(),
        status: z.enum(['draft', 'submitted', 'reviewed', 'approved']).default('draft'),
      }))
      .mutation(async ({ input, ctx }) => {
        return db.createEntityReport({ ...input, submittedBy: ctx.user.id });
      }),
    
    updateReport: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(['draft', 'submitted', 'reviewed', 'approved']).optional(),
        issues: z.string().optional(),
        achievements: z.string().optional(),
        recommendations: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return db.updateEntityReport(id, data);
      }),
    
    // Entity Projects
    getAllProjects: protectedProcedure.query(async () => {
      return db.getAllEntityProjects();
    }),
    
    getProjectsByEntity: protectedProcedure
      .input(z.object({ entityId: z.number() }))
      .query(async ({ input }) => {
        return db.getEntityProjectsByEntity(input.entityId);
      }),
    
    createProject: adminProcedure
      .input(z.object({
        entityId: z.number(),
        name: z.string().min(1),
        description: z.string().optional(),
        category: z.enum(['infrastructure', 'education', 'health', 'agriculture', 'water', 'electricity', 'security', 'other']),
        budget: z.number().optional(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
        status: z.enum(['planned', 'in_progress', 'completed', 'suspended', 'cancelled']).default('planned'),
        contractor: z.string().optional(),
        supervisorId: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        return db.createEntityProject(input);
      }),
    
    updateProject: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        category: z.enum(['infrastructure', 'education', 'health', 'agriculture', 'water', 'electricity', 'security', 'other']).optional(),
        budget: z.number().optional(),
        spent: z.number().optional(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
        progress: z.number().optional(),
        status: z.enum(['planned', 'in_progress', 'completed', 'suspended', 'cancelled']).optional(),
        contractor: z.string().optional(),
        supervisorId: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return db.updateEntityProject(id, data);
      }),
    
    deleteProject: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return db.deleteEntityProject(input.id);
      }),
  }),
});

export type AppRouter = typeof appRouter;
