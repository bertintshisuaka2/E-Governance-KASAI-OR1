import { eq, desc, sql, and, gte, lte, like } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  correspondences, InsertCorrespondence,
  documents, InsertDocument,
  governorDecisions, InsertGovernorDecision,
  taxPayers, InsertTaxPayer,
  taxPayments, InsertTaxPayment,
  farmers, InsertFarmer,
  crops, InsertCrop,
  subsidies, InsertSubsidy,
  marketConnections, InsertMarketConnection,
  schools, InsertSchool,
  trainingCenters, InsertTrainingCenter,
  courses, InsertCourse,
  studentEnrollments, InsertStudentEnrollment,
  healthFacilities, InsertHealthFacility,
  medicalRecords, InsertMedicalRecord,
  pharmacyInventory, InsertPharmacyInventory,
  startups, InsertStartup,
  incubators, InsertIncubator,
  freelancers, InsertFreelancer,
  remoteTraining, InsertRemoteTraining,
  roadmapPhases, InsertRoadmapPhase,
  roadmapMilestones, InsertRoadmapMilestone,
  partnerships, InsertPartnership,
  meetings, InsertMeeting,
  phoneCalls, InsertPhoneCall,
  trips, InsertTrip,
  documentRequests, InsertDocumentRequest,
  citizenFeedback, InsertCitizenFeedback,
  budgetAllocations, InsertBudgetAllocation,
  expenditures, InsertExpenditure,
  announcements, InsertAnnouncement,
  messages, InsertMessage,
  messageGroups, InsertMessageGroup,
  messageGroupMembers, InsertMessageGroupMember,
  groupMessages, InsertGroupMessage,
  tollStations, InsertTollStation,
  tollRates, InsertTollRate,
  tollPayments, InsertTollPayment,
  territorialEntities, InsertTerritorialEntity,
  entityReports, InsertEntityReport,
  entityProjects, InsertEntityProject
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ==================== USER QUERIES ====================
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(users).orderBy(desc(users.createdAt));
}

export async function getUserByUsername(username: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createUserWithPassword(data: {
  username: string;
  passwordHash: string;
  name: string;
  email?: string;
  department?: string;
  position?: string;
  phone?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const openId = `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  await db.insert(users).values({
    openId,
    username: data.username,
    passwordHash: data.passwordHash,
    name: data.name,
    email: data.email || null,
    department: data.department || null,
    position: data.position || null,
    phone: data.phone || null,
    loginMethod: "local",
    role: "user",
    status: "pending",
    lastSignedIn: new Date(),
  });
  
  return getUserByUsername(data.username);
}

export async function updateUserStatus(userId: number, status: "active" | "inactive" | "pending") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(users).set({ status }).where(eq(users.id, userId));
}

export async function updateUserRole(userId: number, role: "user" | "admin") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(users).set({ role }).where(eq(users.id, userId));
}

export async function updateUserPassword(userId: number, passwordHash: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(users).set({ passwordHash }).where(eq(users.id, userId));
}

export async function updateUserLastSignedIn(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(users).set({ lastSignedIn: new Date() }).where(eq(users.id, userId));
}

export async function deleteUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(users).where(eq(users.id, userId));
}

export async function updateUserProfile(userId: number, data: {
  username?: string;
  name?: string;
  email?: string | null;
  phone?: string | null;
  department?: string | null;
  position?: string | null;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const updateData: Record<string, any> = {};
  if (data.username !== undefined) updateData.username = data.username;
  if (data.name !== undefined) updateData.name = data.name;
  if (data.email !== undefined) updateData.email = data.email;
  if (data.phone !== undefined) updateData.phone = data.phone;
  if (data.department !== undefined) updateData.department = data.department;
  if (data.position !== undefined) updateData.position = data.position;
  
  if (Object.keys(updateData).length > 0) {
    await db.update(users).set(updateData).where(eq(users.id, userId));
  }
}

// ==================== E-GOUVERNORAT QUERIES ====================
export async function createCorrespondence(data: InsertCorrespondence) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(correspondences).values(data);
  return result;
}

export async function getCorrespondences(filters?: { type?: string; status?: string }) {
  const db = await getDb();
  if (!db) return [];
  let query = db.select().from(correspondences);
  return query.orderBy(desc(correspondences.createdAt));
}

export async function getCorrespondenceById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(correspondences).where(eq(correspondences.id, id)).limit(1);
  return result[0] || null;
}

export async function updateCorrespondence(id: number, data: Partial<InsertCorrespondence>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(correspondences).set(data).where(eq(correspondences.id, id));
}

export async function createDocument(data: InsertDocument) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(documents).values(data);
}

export async function getDocuments() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(documents).orderBy(desc(documents.createdAt));
}

export async function createGovernorDecision(data: InsertGovernorDecision) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(governorDecisions).values(data);
}

export async function getGovernorDecisions() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(governorDecisions).orderBy(desc(governorDecisions.createdAt));
}

export async function updateGovernorDecision(id: number, data: Partial<InsertGovernorDecision>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(governorDecisions).set(data).where(eq(governorDecisions.id, id));
}

// ==================== E-RECETTES QUERIES ====================
export async function createTaxPayer(data: InsertTaxPayer) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(taxPayers).values(data);
}

export async function getTaxPayers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(taxPayers).orderBy(desc(taxPayers.createdAt));
}

export async function getTaxPayerById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(taxPayers).where(eq(taxPayers.id, id)).limit(1);
  return result[0] || null;
}

export async function updateTaxPayer(id: number, data: Partial<InsertTaxPayer>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(taxPayers).set(data).where(eq(taxPayers.id, id));
}

export async function createTaxPayment(data: InsertTaxPayment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(taxPayments).values(data);
}

export async function getTaxPayments() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(taxPayments).orderBy(desc(taxPayments.createdAt));
}

export async function getRevenueStats() {
  const db = await getDb();
  if (!db) return { total: 0, byType: [], byMethod: [] };
  
  const totalResult = await db.select({
    total: sql<string>`COALESCE(SUM(amount), 0)`
  }).from(taxPayments).where(eq(taxPayments.status, 'completed'));
  
  const byTypeResult = await db.select({
    taxType: taxPayments.taxType,
    total: sql<string>`COALESCE(SUM(amount), 0)`,
    count: sql<number>`COUNT(*)`
  }).from(taxPayments)
    .where(eq(taxPayments.status, 'completed'))
    .groupBy(taxPayments.taxType);
  
  const byMethodResult = await db.select({
    paymentMethod: taxPayments.paymentMethod,
    total: sql<string>`COALESCE(SUM(amount), 0)`,
    count: sql<number>`COUNT(*)`
  }).from(taxPayments)
    .where(eq(taxPayments.status, 'completed'))
    .groupBy(taxPayments.paymentMethod);
  
  return {
    total: parseFloat(totalResult[0]?.total || '0'),
    byType: byTypeResult,
    byMethod: byMethodResult
  };
}

// ==================== AGRI-KASAÏ QUERIES ====================
export async function createFarmer(data: InsertFarmer) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(farmers).values(data);
}

export async function getFarmers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(farmers).orderBy(desc(farmers.createdAt));
}

export async function getFarmerById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(farmers).where(eq(farmers.id, id)).limit(1);
  return result[0] || null;
}

export async function updateFarmer(id: number, data: Partial<InsertFarmer>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(farmers).set(data).where(eq(farmers.id, id));
}

export async function createCrop(data: InsertCrop) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(crops).values(data);
}

export async function getCrops() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(crops).orderBy(desc(crops.createdAt));
}

export async function getCropsByFarmer(farmerId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(crops).where(eq(crops.farmerId, farmerId)).orderBy(desc(crops.createdAt));
}

export async function updateCrop(id: number, data: Partial<InsertCrop>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(crops).set(data).where(eq(crops.id, id));
}

export async function createSubsidy(data: InsertSubsidy) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(subsidies).values(data);
}

export async function getSubsidies() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(subsidies).orderBy(desc(subsidies.createdAt));
}

export async function updateSubsidy(id: number, data: Partial<InsertSubsidy>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(subsidies).set(data).where(eq(subsidies.id, id));
}

export async function createMarketConnection(data: InsertMarketConnection) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(marketConnections).values(data);
}

export async function getMarketConnections() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(marketConnections).orderBy(desc(marketConnections.createdAt));
}

export async function getAgricultureStats() {
  const db = await getDb();
  if (!db) return { totalFarmers: 0, totalCrops: 0, cropsByType: [] };
  
  const farmerCount = await db.select({ count: sql<number>`COUNT(*)` }).from(farmers);
  const cropCount = await db.select({ count: sql<number>`COUNT(*)` }).from(crops);
  
  const cropsByType = await db.select({
    cropType: crops.cropType,
    count: sql<number>`COUNT(*)`,
    totalArea: sql<string>`COALESCE(SUM(plantedArea), 0)`,
    totalYield: sql<string>`COALESCE(SUM(actualYield), 0)`
  }).from(crops).groupBy(crops.cropType);
  
  return {
    totalFarmers: farmerCount[0]?.count || 0,
    totalCrops: cropCount[0]?.count || 0,
    cropsByType
  };
}

// ==================== EDUCATION QUERIES ====================
export async function createSchool(data: InsertSchool) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(schools).values(data);
}

export async function getSchools() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(schools).orderBy(desc(schools.createdAt));
}

export async function updateSchool(id: number, data: Partial<InsertSchool>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(schools).set(data).where(eq(schools.id, id));
}

export async function createTrainingCenter(data: InsertTrainingCenter) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(trainingCenters).values(data);
}

export async function getTrainingCenters() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(trainingCenters).orderBy(desc(trainingCenters.createdAt));
}

export async function createCourse(data: InsertCourse) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(courses).values(data);
}

export async function getCourses() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(courses).orderBy(desc(courses.createdAt));
}

export async function updateCourse(id: number, data: Partial<InsertCourse>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(courses).set(data).where(eq(courses.id, id));
}

export async function createStudentEnrollment(data: InsertStudentEnrollment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(studentEnrollments).values(data);
}

export async function getStudentEnrollments() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(studentEnrollments).orderBy(desc(studentEnrollments.createdAt));
}

export async function getEducationStats() {
  const db = await getDb();
  if (!db) return { totalSchools: 0, digitalizedSchools: 0, totalStudents: 0, totalCourses: 0 };
  
  const schoolCount = await db.select({ count: sql<number>`COUNT(*)` }).from(schools);
  const digitalizedCount = await db.select({ count: sql<number>`COUNT(*)` }).from(schools).where(eq(schools.isDigitalized, true));
  const studentSum = await db.select({ total: sql<number>`COALESCE(SUM(studentCount), 0)` }).from(schools);
  const courseCount = await db.select({ count: sql<number>`COUNT(*)` }).from(courses);
  
  return {
    totalSchools: schoolCount[0]?.count || 0,
    digitalizedSchools: digitalizedCount[0]?.count || 0,
    totalStudents: studentSum[0]?.total || 0,
    totalCourses: courseCount[0]?.count || 0
  };
}

// ==================== HEALTH QUERIES ====================
export async function createHealthFacility(data: InsertHealthFacility) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(healthFacilities).values(data);
}

export async function getHealthFacilities() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(healthFacilities).orderBy(desc(healthFacilities.createdAt));
}

export async function updateHealthFacility(id: number, data: Partial<InsertHealthFacility>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(healthFacilities).set(data).where(eq(healthFacilities.id, id));
}

export async function createMedicalRecord(data: InsertMedicalRecord) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(medicalRecords).values(data);
}

export async function getMedicalRecords() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(medicalRecords).orderBy(desc(medicalRecords.createdAt));
}

export async function createPharmacyItem(data: InsertPharmacyInventory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(pharmacyInventory).values(data);
}

export async function getPharmacyInventory(facilityId?: number) {
  const db = await getDb();
  if (!db) return [];
  if (facilityId) {
    return db.select().from(pharmacyInventory).where(eq(pharmacyInventory.facilityId, facilityId)).orderBy(desc(pharmacyInventory.createdAt));
  }
  return db.select().from(pharmacyInventory).orderBy(desc(pharmacyInventory.createdAt));
}

export async function updatePharmacyItem(id: number, data: Partial<InsertPharmacyInventory>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(pharmacyInventory).set(data).where(eq(pharmacyInventory.id, id));
}

export async function getHealthStats() {
  const db = await getDb();
  if (!db) return { totalFacilities: 0, totalBeds: 0, totalRecords: 0, lowStockItems: 0 };
  
  const facilityCount = await db.select({ count: sql<number>`COUNT(*)` }).from(healthFacilities);
  const bedSum = await db.select({ total: sql<number>`COALESCE(SUM(bedCount), 0)` }).from(healthFacilities);
  const recordCount = await db.select({ count: sql<number>`COUNT(*)` }).from(medicalRecords);
  const lowStock = await db.select({ count: sql<number>`COUNT(*)` }).from(pharmacyInventory).where(eq(pharmacyInventory.status, 'low_stock'));
  
  return {
    totalFacilities: facilityCount[0]?.count || 0,
    totalBeds: bedSum[0]?.total || 0,
    totalRecords: recordCount[0]?.count || 0,
    lowStockItems: lowStock[0]?.count || 0
  };
}

// ==================== YOUTH EMPLOYMENT QUERIES ====================
export async function createStartup(data: InsertStartup) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(startups).values(data);
}

export async function getStartups() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(startups).orderBy(desc(startups.createdAt));
}

export async function updateStartup(id: number, data: Partial<InsertStartup>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(startups).set(data).where(eq(startups.id, id));
}

export async function createIncubator(data: InsertIncubator) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(incubators).values(data);
}

export async function getIncubators() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(incubators).orderBy(desc(incubators.createdAt));
}

export async function createFreelancer(data: InsertFreelancer) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(freelancers).values(data);
}

export async function getFreelancers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(freelancers).orderBy(desc(freelancers.createdAt));
}

export async function updateFreelancer(id: number, data: Partial<InsertFreelancer>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(freelancers).set(data).where(eq(freelancers.id, id));
}

export async function createRemoteTraining(data: InsertRemoteTraining) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(remoteTraining).values(data);
}

export async function getRemoteTrainings() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(remoteTraining).orderBy(desc(remoteTraining.createdAt));
}

export async function getEmploymentStats() {
  const db = await getDb();
  if (!db) return { totalStartups: 0, totalFreelancers: 0, jobsCreated: 0, totalEarnings: 0 };
  
  const startupCount = await db.select({ count: sql<number>`COUNT(*)` }).from(startups);
  const freelancerCount = await db.select({ count: sql<number>`COUNT(*)` }).from(freelancers);
  const jobsSum = await db.select({ total: sql<number>`COALESCE(SUM(jobsCreated), 0)` }).from(startups);
  const earningsSum = await db.select({ total: sql<string>`COALESCE(SUM(totalEarnings), 0)` }).from(freelancers);
  
  return {
    totalStartups: startupCount[0]?.count || 0,
    totalFreelancers: freelancerCount[0]?.count || 0,
    jobsCreated: jobsSum[0]?.total || 0,
    totalEarnings: parseFloat(earningsSum[0]?.total || '0')
  };
}

// ==================== ROADMAP & PARTNERSHIPS QUERIES ====================
export async function createRoadmapPhase(data: InsertRoadmapPhase) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(roadmapPhases).values(data);
}

export async function getRoadmapPhases() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(roadmapPhases).orderBy(roadmapPhases.phaseNumber);
}

export async function updateRoadmapPhase(id: number, data: Partial<InsertRoadmapPhase>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(roadmapPhases).set(data).where(eq(roadmapPhases.id, id));
}

export async function createRoadmapMilestone(data: InsertRoadmapMilestone) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(roadmapMilestones).values(data);
}

export async function getRoadmapMilestones(phaseId?: number) {
  const db = await getDb();
  if (!db) return [];
  if (phaseId) {
    return db.select().from(roadmapMilestones).where(eq(roadmapMilestones.phaseId, phaseId)).orderBy(roadmapMilestones.dueDate);
  }
  return db.select().from(roadmapMilestones).orderBy(roadmapMilestones.dueDate);
}

export async function updateRoadmapMilestone(id: number, data: Partial<InsertRoadmapMilestone>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(roadmapMilestones).set(data).where(eq(roadmapMilestones.id, id));
}

export async function createPartnership(data: InsertPartnership) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(partnerships).values(data);
}

export async function getPartnerships() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(partnerships).orderBy(desc(partnerships.createdAt));
}

export async function updatePartnership(id: number, data: Partial<InsertPartnership>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(partnerships).set(data).where(eq(partnerships.id, id));
}

// ==================== DASHBOARD STATS ====================
export async function getDashboardStats() {
  const [revenue, agriculture, education, health, employment] = await Promise.all([
    getRevenueStats(),
    getAgricultureStats(),
    getEducationStats(),
    getHealthStats(),
    getEmploymentStats()
  ]);
  
  return {
    revenue,
    agriculture,
    education,
    health,
    employment
  };
}

// ==================== MEETINGS QUERIES ====================
export async function createMeeting(data: InsertMeeting) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(meetings).values(data);
}

export async function getMeetings(filters?: { status?: string; type?: string }) {
  const db = await getDb();
  if (!db) return [];
  let query = db.select().from(meetings);
  if (filters?.status) {
    query = query.where(eq(meetings.status, filters.status as any)) as any;
  }
  return query.orderBy(desc(meetings.startDateTime));
}

export async function getMeetingById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(meetings).where(eq(meetings.id, id)).limit(1);
  return result[0] || null;
}

export async function updateMeeting(id: number, data: Partial<InsertMeeting>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(meetings).set(data).where(eq(meetings.id, id));
}

export async function deleteMeeting(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(meetings).where(eq(meetings.id, id));
}

export async function getUpcomingMeetings(limit: number = 5) {
  const db = await getDb();
  if (!db) return [];
  const now = new Date();
  return db.select().from(meetings)
    .where(and(
      eq(meetings.status, 'scheduled'),
      sql`${meetings.startDateTime} >= ${now}`
    ))
    .orderBy(meetings.startDateTime)
    .limit(limit);
}

// ==================== PHONE CALLS QUERIES ====================
export async function createPhoneCall(data: InsertPhoneCall) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(phoneCalls).values(data);
}

export async function getPhoneCalls(filters?: { direction?: string; status?: string }) {
  const db = await getDb();
  if (!db) return [];
  let query = db.select().from(phoneCalls);
  if (filters?.direction) {
    query = query.where(eq(phoneCalls.direction, filters.direction as any)) as any;
  }
  if (filters?.status) {
    query = query.where(eq(phoneCalls.status, filters.status as any)) as any;
  }
  return query.orderBy(desc(phoneCalls.callDateTime));
}

export async function getPhoneCallById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(phoneCalls).where(eq(phoneCalls.id, id)).limit(1);
  return result[0] || null;
}

export async function updatePhoneCall(id: number, data: Partial<InsertPhoneCall>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(phoneCalls).set(data).where(eq(phoneCalls.id, id));
}

export async function deletePhoneCall(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(phoneCalls).where(eq(phoneCalls.id, id));
}

export async function getPendingCallbacks() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(phoneCalls)
    .where(eq(phoneCalls.status, 'to_call_back'))
    .orderBy(phoneCalls.followUpDate);
}

// ==================== TRIPS QUERIES ====================
export async function createTrip(data: InsertTrip) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(trips).values(data);
}

export async function getTrips(filters?: { status?: string; type?: string }) {
  const db = await getDb();
  if (!db) return [];
  let query = db.select().from(trips);
  if (filters?.status) {
    query = query.where(eq(trips.status, filters.status as any)) as any;
  }
  return query.orderBy(desc(trips.departureDate));
}

export async function getTripById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(trips).where(eq(trips.id, id)).limit(1);
  return result[0] || null;
}

export async function updateTrip(id: number, data: Partial<InsertTrip>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(trips).set(data).where(eq(trips.id, id));
}

export async function deleteTrip(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(trips).where(eq(trips.id, id));
}

export async function getUpcomingTrips(limit: number = 5) {
  const db = await getDb();
  if (!db) return [];
  const today = new Date().toISOString().split('T')[0];
  return db.select().from(trips)
    .where(and(
      sql`${trips.status} IN ('planned', 'approved')`,
      sql`${trips.departureDate} >= ${today}`
    ))
    .orderBy(trips.departureDate)
    .limit(limit);
}

// ==================== ADMINISTRATIVE STATS ====================
export async function getAdminStats() {
  const db = await getDb();
  if (!db) return { meetings: 0, calls: 0, trips: 0, pendingCallbacks: 0 };
  
  const [meetingsCount, callsCount, tripsCount, pendingCallbacks] = await Promise.all([
    db.select({ count: sql<number>`COUNT(*)` }).from(meetings).where(eq(meetings.status, 'scheduled')),
    db.select({ count: sql<number>`COUNT(*)` }).from(phoneCalls).where(eq(phoneCalls.status, 'pending')),
    db.select({ count: sql<number>`COUNT(*)` }).from(trips).where(sql`${trips.status} IN ('planned', 'approved')`),
    db.select({ count: sql<number>`COUNT(*)` }).from(phoneCalls).where(eq(phoneCalls.status, 'to_call_back'))
  ]);
  
  return {
    meetings: meetingsCount[0]?.count || 0,
    calls: callsCount[0]?.count || 0,
    trips: tripsCount[0]?.count || 0,
    pendingCallbacks: pendingCallbacks[0]?.count || 0
  };
}

// ==================== CITIZEN PORTAL QUERIES ====================
export async function createDocumentRequest(data: InsertDocumentRequest) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const requestNumber = `DOC-${Date.now().toString(36).toUpperCase()}`;
  return db.insert(documentRequests).values({ ...data, requestNumber });
}

export async function getDocumentRequests(filters?: { status?: string }) {
  const db = await getDb();
  if (!db) return [];
  let query = db.select().from(documentRequests);
  if (filters?.status) {
    query = query.where(eq(documentRequests.status, filters.status as any)) as any;
  }
  return query.orderBy(desc(documentRequests.createdAt));
}

export async function getDocumentRequestById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(documentRequests).where(eq(documentRequests.id, id)).limit(1);
  return result[0] || null;
}

export async function updateDocumentRequest(id: number, data: Partial<InsertDocumentRequest>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(documentRequests).set(data).where(eq(documentRequests.id, id));
}

export async function createCitizenFeedback(data: InsertCitizenFeedback) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const feedbackNumber = `FB-${Date.now().toString(36).toUpperCase()}`;
  return db.insert(citizenFeedback).values({ ...data, feedbackNumber });
}

export async function getCitizenFeedback(filters?: { status?: string; category?: string }) {
  const db = await getDb();
  if (!db) return [];
  let query = db.select().from(citizenFeedback);
  if (filters?.status) {
    query = query.where(eq(citizenFeedback.status, filters.status as any)) as any;
  }
  return query.orderBy(desc(citizenFeedback.createdAt));
}

export async function updateCitizenFeedback(id: number, data: Partial<InsertCitizenFeedback>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(citizenFeedback).set(data).where(eq(citizenFeedback.id, id));
}

// ==================== BUDGET MANAGEMENT QUERIES ====================
export async function createBudgetAllocation(data: InsertBudgetAllocation) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(budgetAllocations).values(data);
}

export async function getBudgetAllocations(filters?: { fiscalYear?: number; department?: string }) {
  const db = await getDb();
  if (!db) return [];
  let query = db.select().from(budgetAllocations);
  if (filters?.fiscalYear) {
    query = query.where(eq(budgetAllocations.fiscalYear, filters.fiscalYear)) as any;
  }
  return query.orderBy(desc(budgetAllocations.createdAt));
}

export async function getBudgetAllocationById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(budgetAllocations).where(eq(budgetAllocations.id, id)).limit(1);
  return result[0] || null;
}

export async function updateBudgetAllocation(id: number, data: Partial<InsertBudgetAllocation>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(budgetAllocations).set(data).where(eq(budgetAllocations.id, id));
}

export async function createExpenditure(data: InsertExpenditure) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const expenditureNumber = `EXP-${Date.now().toString(36).toUpperCase()}`;
  return db.insert(expenditures).values({ ...data, expenditureNumber });
}

export async function getExpenditures(filters?: { budgetAllocationId?: number; status?: string }) {
  const db = await getDb();
  if (!db) return [];
  let query = db.select().from(expenditures);
  if (filters?.budgetAllocationId) {
    query = query.where(eq(expenditures.budgetAllocationId, filters.budgetAllocationId)) as any;
  }
  return query.orderBy(desc(expenditures.createdAt));
}

export async function updateExpenditure(id: number, data: Partial<InsertExpenditure>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(expenditures).set(data).where(eq(expenditures.id, id));
}

export async function getBudgetStats(fiscalYear: number) {
  const db = await getDb();
  if (!db) return { totalAllocated: 0, totalSpent: 0, byCategory: [] };
  
  const allocations = await db.select().from(budgetAllocations).where(eq(budgetAllocations.fiscalYear, fiscalYear));
  
  const totalAllocated = allocations.reduce((sum, a) => sum + Number(a.allocatedAmount || 0), 0);
  const totalSpent = allocations.reduce((sum, a) => sum + Number(a.spentAmount || 0), 0);
  
  const byCategory = allocations.reduce((acc: any[], a) => {
    const existing = acc.find(c => c.category === a.category);
    if (existing) {
      existing.allocated += Number(a.allocatedAmount || 0);
      existing.spent += Number(a.spentAmount || 0);
    } else {
      acc.push({
        category: a.category,
        allocated: Number(a.allocatedAmount || 0),
        spent: Number(a.spentAmount || 0)
      });
    }
    return acc;
  }, []);
  
  return { totalAllocated, totalSpent, byCategory };
}

// ==================== ANNOUNCEMENTS QUERIES ====================
export async function createAnnouncement(data: InsertAnnouncement) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(announcements).values(data);
}

export async function getAnnouncements(filters?: { category?: string; isPublic?: boolean }) {
  const db = await getDb();
  if (!db) return [];
  let query = db.select().from(announcements);
  if (filters?.isPublic !== undefined) {
    query = query.where(eq(announcements.isPublic, filters.isPublic)) as any;
  }
  return query.orderBy(desc(announcements.createdAt));
}

export async function getAnnouncementById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(announcements).where(eq(announcements.id, id)).limit(1);
  return result[0] || null;
}

export async function updateAnnouncement(id: number, data: Partial<InsertAnnouncement>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(announcements).set(data).where(eq(announcements.id, id));
}

export async function deleteAnnouncement(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(announcements).where(eq(announcements.id, id));
}

export async function incrementAnnouncementViews(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(announcements).set({ viewCount: sql`${announcements.viewCount} + 1` }).where(eq(announcements.id, id));
}

// ==================== MESSAGING QUERIES ====================
export async function sendMessage(data: InsertMessage) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(messages).values(data);
}

export async function getMessages(userId: number, type: 'inbox' | 'sent') {
  const db = await getDb();
  if (!db) return [];
  if (type === 'inbox') {
    return db.select().from(messages).where(eq(messages.recipientId, userId)).orderBy(desc(messages.createdAt));
  }
  return db.select().from(messages).where(eq(messages.senderId, userId)).orderBy(desc(messages.createdAt));
}

export async function getMessageById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(messages).where(eq(messages.id, id)).limit(1);
  return result[0] || null;
}

export async function markMessageAsRead(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(messages).set({ isRead: true, readAt: new Date() }).where(eq(messages.id, id));
}

export async function getUnreadMessageCount(userId: number) {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.select({ count: sql<number>`COUNT(*)` }).from(messages)
    .where(and(eq(messages.recipientId, userId), eq(messages.isRead, false)));
  return result[0]?.count || 0;
}

export async function createMessageGroup(data: InsertMessageGroup) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(messageGroups).values(data);
}

export async function getMessageGroups(userId: number) {
  const db = await getDb();
  if (!db) return [];
  const memberGroups = await db.select({ groupId: messageGroupMembers.groupId })
    .from(messageGroupMembers).where(eq(messageGroupMembers.userId, userId));
  const groupIds = memberGroups.map(m => m.groupId);
  if (groupIds.length === 0) return [];
  return db.select().from(messageGroups).where(sql`${messageGroups.id} IN (${groupIds.join(',')})`);
}

export async function addGroupMember(data: InsertMessageGroupMember) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(messageGroupMembers).values(data);
}

export async function sendGroupMessage(data: InsertGroupMessage) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(groupMessages).values(data);
}

export async function getGroupMessages(groupId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(groupMessages).where(eq(groupMessages.groupId, groupId)).orderBy(desc(groupMessages.createdAt));
}

// ==================== CITIZEN PORTAL STATS ====================
export async function getCitizenPortalStats() {
  const db = await getDb();
  if (!db) return { totalRequests: 0, pendingRequests: 0, completedRequests: 0, totalFeedback: 0, pendingFeedback: 0 };
  
  const [totalReq, pendingReq, completedReq, totalFb, pendingFb] = await Promise.all([
    db.select({ count: sql<number>`COUNT(*)` }).from(documentRequests),
    db.select({ count: sql<number>`COUNT(*)` }).from(documentRequests).where(sql`${documentRequests.status} IN ('submitted', 'processing')`),
    db.select({ count: sql<number>`COUNT(*)` }).from(documentRequests).where(eq(documentRequests.status, 'delivered')),
    db.select({ count: sql<number>`COUNT(*)` }).from(citizenFeedback),
    db.select({ count: sql<number>`COUNT(*)` }).from(citizenFeedback).where(sql`${citizenFeedback.status} IN ('new', 'in_review')`)
  ]);
  
  return {
    totalRequests: totalReq[0]?.count || 0,
    pendingRequests: pendingReq[0]?.count || 0,
    completedRequests: completedReq[0]?.count || 0,
    totalFeedback: totalFb[0]?.count || 0,
    pendingFeedback: pendingFb[0]?.count || 0
  };
}


// ==================== PÉAGES (TOLL TAXES) ====================

export async function getAllTollStations() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(tollStations).orderBy(tollStations.name);
}

export async function getTollStationById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(tollStations).where(eq(tollStations.id, id)).limit(1);
  return result[0];
}

export async function createTollStation(data: InsertTollStation) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(tollStations).values(data);
  return { success: true };
}

export async function updateTollStation(id: number, data: Partial<InsertTollStation>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(tollStations).set(data).where(eq(tollStations.id, id));
  return { success: true };
}

export async function deleteTollStation(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(tollStations).where(eq(tollStations.id, id));
  return { success: true };
}

export async function getTollRatesByStation(stationId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(tollRates).where(eq(tollRates.stationId, stationId));
}

export async function createTollRate(data: InsertTollRate) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(tollRates).values(data);
  return { success: true };
}

export async function updateTollRate(id: number, data: Partial<InsertTollRate>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(tollRates).set(data).where(eq(tollRates.id, id));
  return { success: true };
}

export async function deleteTollRate(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(tollRates).where(eq(tollRates.id, id));
  return { success: true };
}

export async function getAllTollPayments() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(tollPayments).orderBy(desc(tollPayments.paidAt));
}

export async function getTollPaymentsByStation(stationId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(tollPayments).where(eq(tollPayments.stationId, stationId)).orderBy(desc(tollPayments.paidAt));
}

export async function createTollPayment(data: InsertTollPayment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const receiptNumber = `TOLL-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
  await db.insert(tollPayments).values({ ...data, receiptNumber });
  return { success: true, receiptNumber };
}

export async function getTollStats() {
  const db = await getDb();
  if (!db) return { totalStations: 0, activeStations: 0, totalRevenue: 0, todayRevenue: 0, totalPayments: 0 };
  
  const stations = await db.select().from(tollStations);
  const payments = await db.select().from(tollPayments);
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const todayPayments = payments.filter(p => new Date(p.paidAt) >= today);
  
  return {
    totalStations: stations.length,
    activeStations: stations.filter(s => s.status === 'active').length,
    totalRevenue: payments.reduce((sum, p) => sum + p.amount, 0),
    todayRevenue: todayPayments.reduce((sum, p) => sum + p.amount, 0),
    totalPayments: payments.length
  };
}

// ==================== ENTITÉS TERRITORIALES ====================

export async function getAllTerritorialEntities() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(territorialEntities).orderBy(territorialEntities.type, territorialEntities.name);
}

export async function getTerritorialEntityById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(territorialEntities).where(eq(territorialEntities.id, id)).limit(1);
  return result[0];
}

export async function getTerritorialEntitiesByType(type: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(territorialEntities).where(eq(territorialEntities.type, type as any)).orderBy(territorialEntities.name);
}

export async function getTerritorialEntitiesByParent(parentId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(territorialEntities).where(eq(territorialEntities.parentId, parentId)).orderBy(territorialEntities.name);
}

export async function createTerritorialEntity(data: InsertTerritorialEntity) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(territorialEntities).values(data);
  return { success: true };
}

export async function updateTerritorialEntity(id: number, data: Partial<InsertTerritorialEntity>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(territorialEntities).set(data).where(eq(territorialEntities.id, id));
  return { success: true };
}

export async function deleteTerritorialEntity(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(territorialEntities).where(eq(territorialEntities.id, id));
  return { success: true };
}

export async function getAllEntityReports() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(entityReports).orderBy(desc(entityReports.submittedAt));
}

export async function getEntityReportsByEntity(entityId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(entityReports).where(eq(entityReports.entityId, entityId)).orderBy(desc(entityReports.submittedAt));
}

export async function createEntityReport(data: InsertEntityReport) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(entityReports).values(data);
  return { success: true };
}

export async function updateEntityReport(id: number, data: Partial<InsertEntityReport>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(entityReports).set(data).where(eq(entityReports.id, id));
  return { success: true };
}

export async function getAllEntityProjects() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(entityProjects).orderBy(desc(entityProjects.createdAt));
}

export async function getEntityProjectsByEntity(entityId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(entityProjects).where(eq(entityProjects.entityId, entityId)).orderBy(desc(entityProjects.createdAt));
}

export async function createEntityProject(data: InsertEntityProject) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(entityProjects).values(data);
  return { success: true };
}

export async function updateEntityProject(id: number, data: Partial<InsertEntityProject>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(entityProjects).set(data).where(eq(entityProjects.id, id));
  return { success: true };
}

export async function deleteEntityProject(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(entityProjects).where(eq(entityProjects.id, id));
  return { success: true };
}

export async function getTerritorialStats() {
  const db = await getDb();
  if (!db) return { totalEntities: 0, communes: 0, secteurs: 0, villages: 0, totalPopulation: 0, totalProjects: 0, activeProjects: 0 };
  
  const entities = await db.select().from(territorialEntities);
  const projects = await db.select().from(entityProjects);
  
  return {
    totalEntities: entities.length,
    communes: entities.filter(e => e.type === 'commune').length,
    secteurs: entities.filter(e => e.type === 'secteur').length,
    villages: entities.filter(e => e.type === 'village').length,
    totalPopulation: entities.reduce((sum, e) => sum + (e.population || 0), 0),
    totalProjects: projects.length,
    activeProjects: projects.filter(p => p.status === 'in_progress').length
  };
}
