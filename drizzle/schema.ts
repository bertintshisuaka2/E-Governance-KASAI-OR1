import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean, date } from "drizzle-orm/mysql-core";

// ==================== USERS & AUTH ====================
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  username: varchar("username", { length: 64 }).unique(),
  passwordHash: varchar("passwordHash", { length: 256 }),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  status: mysqlEnum("status", ["active", "inactive", "pending"]).default("pending").notNull(),
  department: varchar("department", { length: 128 }),
  position: varchar("position", { length: 128 }),
  phone: varchar("phone", { length: 20 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ==================== E-GOUVERNORAT MODULE ====================
export const correspondences = mysqlTable("correspondences", {
  id: int("id").autoincrement().primaryKey(),
  referenceNumber: varchar("referenceNumber", { length: 64 }).notNull().unique(),
  subject: varchar("subject", { length: 512 }).notNull(),
  content: text("content"),
  type: mysqlEnum("type", ["incoming", "outgoing", "internal"]).notNull(),
  status: mysqlEnum("status", ["draft", "pending", "approved", "sent", "archived"]).default("draft").notNull(),
  priority: mysqlEnum("priority", ["low", "normal", "high", "urgent"]).default("normal").notNull(),
  sender: varchar("sender", { length: 256 }),
  recipient: varchar("recipient", { length: 256 }),
  department: varchar("department", { length: 128 }),
  attachmentUrl: text("attachmentUrl"),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const documents = mysqlTable("documents", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 256 }).notNull(),
  description: text("description"),
  category: mysqlEnum("category", ["decree", "circular", "report", "contract", "other"]).notNull(),
  fileUrl: text("fileUrl").notNull(),
  fileType: varchar("fileType", { length: 64 }),
  fileSize: int("fileSize"),
  department: varchar("department", { length: 128 }),
  isPublic: boolean("isPublic").default(false).notNull(),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const governorDecisions = mysqlTable("governor_decisions", {
  id: int("id").autoincrement().primaryKey(),
  decisionNumber: varchar("decisionNumber", { length: 64 }).notNull().unique(),
  title: varchar("title", { length: 512 }).notNull(),
  description: text("description"),
  category: mysqlEnum("category", ["appointment", "budget", "policy", "infrastructure", "other"]).notNull(),
  status: mysqlEnum("status", ["pending", "approved", "implemented", "cancelled"]).default("pending").notNull(),
  responsibleMinistry: varchar("responsibleMinistry", { length: 128 }),
  deadline: date("deadline"),
  progress: int("progress").default(0),
  attachmentUrl: text("attachmentUrl"),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// ==================== E-RECETTES MODULE ====================
export const taxPayers = mysqlTable("tax_payers", {
  id: int("id").autoincrement().primaryKey(),
  taxId: varchar("taxId", { length: 32 }).notNull().unique(),
  name: varchar("name", { length: 256 }).notNull(),
  type: mysqlEnum("type", ["individual", "business"]).notNull(),
  businessType: varchar("businessType", { length: 128 }),
  address: text("address"),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 320 }),
  sector: mysqlEnum("sector", ["market", "transport", "commerce", "other"]).notNull(),
  qrCode: varchar("qrCode", { length: 256 }),
  status: mysqlEnum("status", ["active", "suspended", "inactive"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const taxPayments = mysqlTable("tax_payments", {
  id: int("id").autoincrement().primaryKey(),
  transactionId: varchar("transactionId", { length: 64 }).notNull().unique(),
  taxPayerId: int("taxPayerId").notNull(),
  taxType: mysqlEnum("taxType", ["market_fee", "transport_fee", "business_license", "property_tax", "other"]).notNull(),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default("CDF").notNull(),
  paymentMethod: mysqlEnum("paymentMethod", ["mobile_money", "cash", "bank_transfer", "qr_code"]).notNull(),
  mobileMoneyProvider: varchar("mobileMoneyProvider", { length: 64 }),
  mobileMoneyRef: varchar("mobileMoneyRef", { length: 128 }),
  status: mysqlEnum("status", ["pending", "completed", "failed", "refunded"]).default("pending").notNull(),
  period: varchar("period", { length: 32 }),
  notes: text("notes"),
  collectedBy: int("collectedBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// ==================== AGRI-KASAÏ MODULE ====================
export const farmers = mysqlTable("farmers", {
  id: int("id").autoincrement().primaryKey(),
  farmerId: varchar("farmerId", { length: 32 }).notNull().unique(),
  firstName: varchar("firstName", { length: 128 }).notNull(),
  lastName: varchar("lastName", { length: 128 }).notNull(),
  gender: mysqlEnum("gender", ["male", "female", "other"]).notNull(),
  dateOfBirth: date("dateOfBirth"),
  phone: varchar("phone", { length: 20 }),
  village: varchar("village", { length: 128 }),
  territory: varchar("territory", { length: 128 }),
  farmSize: decimal("farmSize", { precision: 10, scale: 2 }),
  farmSizeUnit: varchar("farmSizeUnit", { length: 16 }).default("hectares"),
  primaryCrop: mysqlEnum("primaryCrop", ["manioc", "mais", "riz", "other"]),
  cooperativeName: varchar("cooperativeName", { length: 256 }),
  subsidyEligible: boolean("subsidyEligible").default(false),
  status: mysqlEnum("status", ["active", "inactive"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const crops = mysqlTable("crops", {
  id: int("id").autoincrement().primaryKey(),
  farmerId: int("farmerId").notNull(),
  cropType: mysqlEnum("cropType", ["manioc", "mais", "riz", "other"]).notNull(),
  season: varchar("season", { length: 32 }).notNull(),
  year: int("year").notNull(),
  plantedArea: decimal("plantedArea", { precision: 10, scale: 2 }),
  expectedYield: decimal("expectedYield", { precision: 10, scale: 2 }),
  actualYield: decimal("actualYield", { precision: 10, scale: 2 }),
  yieldUnit: varchar("yieldUnit", { length: 16 }).default("kg"),
  status: mysqlEnum("status", ["planted", "growing", "harvested", "sold"]).default("planted").notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const subsidies = mysqlTable("subsidies", {
  id: int("id").autoincrement().primaryKey(),
  farmerId: int("farmerId").notNull(),
  programName: varchar("programName", { length: 256 }).notNull(),
  type: mysqlEnum("type", ["seeds", "fertilizer", "equipment", "training", "cash"]).notNull(),
  amount: decimal("amount", { precision: 15, scale: 2 }),
  currency: varchar("currency", { length: 3 }).default("CDF"),
  status: mysqlEnum("status", ["pending", "approved", "disbursed", "rejected"]).default("pending").notNull(),
  approvedBy: int("approvedBy"),
  disbursedAt: timestamp("disbursedAt"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const marketConnections = mysqlTable("market_connections", {
  id: int("id").autoincrement().primaryKey(),
  farmerId: int("farmerId").notNull(),
  buyerName: varchar("buyerName", { length: 256 }).notNull(),
  buyerType: mysqlEnum("buyerType", ["wholesaler", "retailer", "cooperative", "exporter", "individual"]).notNull(),
  buyerPhone: varchar("buyerPhone", { length: 20 }),
  cropType: mysqlEnum("cropType", ["manioc", "mais", "riz", "other"]).notNull(),
  quantity: decimal("quantity", { precision: 10, scale: 2 }),
  unit: varchar("unit", { length: 16 }).default("kg"),
  pricePerUnit: decimal("pricePerUnit", { precision: 10, scale: 2 }),
  totalValue: decimal("totalValue", { precision: 15, scale: 2 }),
  status: mysqlEnum("status", ["pending", "confirmed", "completed", "cancelled"]).default("pending").notNull(),
  transactionDate: date("transactionDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// ==================== DIGITAL EDUCATION MODULE ====================
export const schools = mysqlTable("schools", {
  id: int("id").autoincrement().primaryKey(),
  schoolCode: varchar("schoolCode", { length: 32 }).notNull().unique(),
  name: varchar("name", { length: 256 }).notNull(),
  type: mysqlEnum("type", ["primary", "secondary", "technical", "university"]).notNull(),
  address: text("address"),
  territory: varchar("territory", { length: 128 }),
  principalName: varchar("principalName", { length: 256 }),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 320 }),
  studentCount: int("studentCount").default(0),
  teacherCount: int("teacherCount").default(0),
  isDigitalized: boolean("isDigitalized").default(false),
  digitalizationPhase: mysqlEnum("digitalizationPhase", ["not_started", "pilot", "in_progress", "completed"]).default("not_started"),
  hasInternet: boolean("hasInternet").default(false),
  computerCount: int("computerCount").default(0),
  status: mysqlEnum("status", ["active", "inactive"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const trainingCenters = mysqlTable("training_centers", {
  id: int("id").autoincrement().primaryKey(),
  centerCode: varchar("centerCode", { length: 32 }).notNull().unique(),
  name: varchar("name", { length: 256 }).notNull(),
  address: text("address"),
  territory: varchar("territory", { length: 128 }),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 320 }),
  capacity: int("capacity").default(0),
  currentEnrollment: int("currentEnrollment").default(0),
  specializations: text("specializations"),
  status: mysqlEnum("status", ["active", "inactive"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const courses = mysqlTable("courses", {
  id: int("id").autoincrement().primaryKey(),
  courseCode: varchar("courseCode", { length: 32 }).notNull().unique(),
  title: varchar("title", { length: 256 }).notNull(),
  description: text("description"),
  category: mysqlEnum("category", ["software_dev", "qa_testing", "electrical", "maintenance", "other"]).notNull(),
  centerId: int("centerId"),
  duration: int("duration"),
  durationUnit: varchar("durationUnit", { length: 16 }).default("weeks"),
  maxStudents: int("maxStudents").default(30),
  currentStudents: int("currentStudents").default(0),
  instructorName: varchar("instructorName", { length: 256 }),
  startDate: date("startDate"),
  endDate: date("endDate"),
  status: mysqlEnum("status", ["upcoming", "ongoing", "completed", "cancelled"]).default("upcoming").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const studentEnrollments = mysqlTable("student_enrollments", {
  id: int("id").autoincrement().primaryKey(),
  studentId: varchar("studentId", { length: 32 }).notNull(),
  studentName: varchar("studentName", { length: 256 }).notNull(),
  courseId: int("courseId").notNull(),
  enrollmentDate: date("enrollmentDate").notNull(),
  status: mysqlEnum("status", ["enrolled", "in_progress", "completed", "dropped"]).default("enrolled").notNull(),
  grade: varchar("grade", { length: 8 }),
  certificateIssued: boolean("certificateIssued").default(false),
  completionDate: date("completionDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// ==================== DIGITAL HEALTH MODULE ====================
export const healthFacilities = mysqlTable("health_facilities", {
  id: int("id").autoincrement().primaryKey(),
  facilityCode: varchar("facilityCode", { length: 32 }).notNull().unique(),
  name: varchar("name", { length: 256 }).notNull(),
  type: mysqlEnum("type", ["hospital", "health_center", "clinic", "pharmacy"]).notNull(),
  address: text("address"),
  territory: varchar("territory", { length: 128 }),
  directorName: varchar("directorName", { length: 256 }),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 320 }),
  bedCount: int("bedCount").default(0),
  staffCount: int("staffCount").default(0),
  hasDigitalRecords: boolean("hasDigitalRecords").default(false),
  status: mysqlEnum("status", ["active", "inactive"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const medicalRecords = mysqlTable("medical_records", {
  id: int("id").autoincrement().primaryKey(),
  recordNumber: varchar("recordNumber", { length: 64 }).notNull().unique(),
  patientId: varchar("patientId", { length: 32 }).notNull(),
  patientName: varchar("patientName", { length: 256 }).notNull(),
  dateOfBirth: date("dateOfBirth"),
  gender: mysqlEnum("gender", ["male", "female", "other"]),
  facilityId: int("facilityId").notNull(),
  visitDate: date("visitDate").notNull(),
  diagnosis: text("diagnosis"),
  treatment: text("treatment"),
  prescription: text("prescription"),
  doctorName: varchar("doctorName", { length: 256 }),
  followUpDate: date("followUpDate"),
  status: mysqlEnum("status", ["active", "discharged", "referred"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const pharmacyInventory = mysqlTable("pharmacy_inventory", {
  id: int("id").autoincrement().primaryKey(),
  facilityId: int("facilityId").notNull(),
  medicationName: varchar("medicationName", { length: 256 }).notNull(),
  genericName: varchar("genericName", { length: 256 }),
  category: varchar("category", { length: 128 }),
  quantity: int("quantity").default(0),
  unit: varchar("unit", { length: 32 }).default("units"),
  reorderLevel: int("reorderLevel").default(10),
  expiryDate: date("expiryDate"),
  batchNumber: varchar("batchNumber", { length: 64 }),
  supplier: varchar("supplier", { length: 256 }),
  unitPrice: decimal("unitPrice", { precision: 10, scale: 2 }),
  status: mysqlEnum("status", ["in_stock", "low_stock", "out_of_stock", "expired"]).default("in_stock").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// ==================== YOUTH EMPLOYMENT MODULE ====================
export const startups = mysqlTable("startups", {
  id: int("id").autoincrement().primaryKey(),
  startupId: varchar("startupId", { length: 32 }).notNull().unique(),
  name: varchar("name", { length: 256 }).notNull(),
  description: text("description"),
  sector: mysqlEnum("sector", ["tech", "agriculture", "commerce", "services", "manufacturing", "other"]).notNull(),
  founderName: varchar("founderName", { length: 256 }).notNull(),
  founderPhone: varchar("founderPhone", { length: 20 }),
  founderEmail: varchar("founderEmail", { length: 320 }),
  teamSize: int("teamSize").default(1),
  stage: mysqlEnum("stage", ["idea", "prototype", "mvp", "growth", "scaling"]).default("idea").notNull(),
  incubatorId: int("incubatorId"),
  fundingReceived: decimal("fundingReceived", { precision: 15, scale: 2 }).default("0"),
  revenue: decimal("revenue", { precision: 15, scale: 2 }).default("0"),
  jobsCreated: int("jobsCreated").default(0),
  status: mysqlEnum("status", ["active", "graduated", "inactive"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const incubators = mysqlTable("incubators", {
  id: int("id").autoincrement().primaryKey(),
  incubatorCode: varchar("incubatorCode", { length: 32 }).notNull().unique(),
  name: varchar("name", { length: 256 }).notNull(),
  description: text("description"),
  address: text("address"),
  territory: varchar("territory", { length: 128 }),
  managerName: varchar("managerName", { length: 256 }),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 320 }),
  capacity: int("capacity").default(20),
  currentStartups: int("currentStartups").default(0),
  servicesOffered: text("servicesOffered"),
  status: mysqlEnum("status", ["active", "inactive"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const freelancers = mysqlTable("freelancers", {
  id: int("id").autoincrement().primaryKey(),
  freelancerId: varchar("freelancerId", { length: 32 }).notNull().unique(),
  firstName: varchar("firstName", { length: 128 }).notNull(),
  lastName: varchar("lastName", { length: 128 }).notNull(),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  skills: text("skills"),
  primarySkill: mysqlEnum("primarySkill", ["web_dev", "mobile_dev", "design", "writing", "marketing", "data_entry", "other"]).notNull(),
  experienceLevel: mysqlEnum("experienceLevel", ["beginner", "intermediate", "expert"]).default("beginner").notNull(),
  hourlyRate: decimal("hourlyRate", { precision: 10, scale: 2 }),
  currency: varchar("currency", { length: 3 }).default("USD"),
  portfolioUrl: text("portfolioUrl"),
  completedProjects: int("completedProjects").default(0),
  totalEarnings: decimal("totalEarnings", { precision: 15, scale: 2 }).default("0"),
  rating: decimal("rating", { precision: 3, scale: 2 }),
  isAvailable: boolean("isAvailable").default(true),
  status: mysqlEnum("status", ["active", "inactive"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const remoteTraining = mysqlTable("remote_training", {
  id: int("id").autoincrement().primaryKey(),
  participantId: varchar("participantId", { length: 32 }).notNull(),
  participantName: varchar("participantName", { length: 256 }).notNull(),
  programName: varchar("programName", { length: 256 }).notNull(),
  category: mysqlEnum("category", ["remote_work_basics", "digital_tools", "freelancing", "entrepreneurship", "other"]).notNull(),
  startDate: date("startDate"),
  endDate: date("endDate"),
  progress: int("progress").default(0),
  status: mysqlEnum("status", ["enrolled", "in_progress", "completed", "dropped"]).default("enrolled").notNull(),
  certificateIssued: boolean("certificateIssued").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// ==================== ADMINISTRATIVE TOOLS ====================
export const meetings = mysqlTable("meetings", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 256 }).notNull(),
  description: text("description"),
  type: mysqlEnum("type", ["internal", "external", "council", "ministerial", "public"]).notNull(),
  location: varchar("location", { length: 256 }),
  isVirtual: boolean("isVirtual").default(false),
  meetingLink: text("meetingLink"),
  startDateTime: timestamp("startDateTime").notNull(),
  endDateTime: timestamp("endDateTime"),
  attendees: text("attendees"),
  organizer: varchar("organizer", { length: 256 }),
  status: mysqlEnum("status", ["scheduled", "in_progress", "completed", "cancelled", "postponed"]).default("scheduled").notNull(),
  priority: mysqlEnum("priority", ["low", "normal", "high", "urgent"]).default("normal").notNull(),
  notes: text("notes"),
  outcome: text("outcome"),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const phoneCalls = mysqlTable("phone_calls", {
  id: int("id").autoincrement().primaryKey(),
  direction: mysqlEnum("direction", ["incoming", "outgoing", "missed"]).notNull(),
  contactName: varchar("contactName", { length: 256 }).notNull(),
  contactPhone: varchar("contactPhone", { length: 20 }).notNull(),
  contactOrganization: varchar("contactOrganization", { length: 256 }),
  subject: varchar("subject", { length: 256 }),
  notes: text("notes"),
  callDateTime: timestamp("callDateTime").notNull(),
  duration: int("duration"),
  status: mysqlEnum("status", ["pending", "completed", "to_call_back", "no_answer"]).default("pending").notNull(),
  priority: mysqlEnum("priority", ["low", "normal", "high", "urgent"]).default("normal").notNull(),
  followUpRequired: boolean("followUpRequired").default(false),
  followUpDate: date("followUpDate"),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const trips = mysqlTable("trips", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 256 }).notNull(),
  purpose: text("purpose"),
  type: mysqlEnum("type", ["official", "inspection", "conference", "diplomatic", "other"]).notNull(),
  destination: varchar("destination", { length: 256 }).notNull(),
  departureLocation: varchar("departureLocation", { length: 256 }),
  departureDate: date("departureDate").notNull(),
  returnDate: date("returnDate"),
  travelers: text("travelers"),
  transportMode: mysqlEnum("transportMode", ["car", "plane", "boat", "train", "other"]).default("car"),
  accommodationDetails: text("accommodationDetails"),
  estimatedBudget: decimal("estimatedBudget", { precision: 15, scale: 2 }),
  actualCost: decimal("actualCost", { precision: 15, scale: 2 }),
  currency: varchar("currency", { length: 3 }).default("CDF"),
  status: mysqlEnum("status", ["planned", "approved", "in_progress", "completed", "cancelled"]).default("planned").notNull(),
  approvedBy: int("approvedBy"),
  report: text("report"),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// ==================== ROADMAP & PARTNERSHIPS ====================
export const roadmapPhases = mysqlTable("roadmap_phases", {
  id: int("id").autoincrement().primaryKey(),
  phaseName: varchar("phaseName", { length: 128 }).notNull(),
  phaseNumber: int("phaseNumber").notNull(),
  description: text("description"),
  startDate: date("startDate"),
  endDate: date("endDate"),
  status: mysqlEnum("status", ["not_started", "in_progress", "completed", "delayed"]).default("not_started").notNull(),
  progress: int("progress").default(0),
  budget: decimal("budget", { precision: 15, scale: 2 }),
  actualSpend: decimal("actualSpend", { precision: 15, scale: 2 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const roadmapMilestones = mysqlTable("roadmap_milestones", {
  id: int("id").autoincrement().primaryKey(),
  phaseId: int("phaseId").notNull(),
  title: varchar("title", { length: 256 }).notNull(),
  description: text("description"),
  module: mysqlEnum("module", ["gouvernorat", "recettes", "agriculture", "education", "health", "employment"]).notNull(),
  dueDate: date("dueDate"),
  completedDate: date("completedDate"),
  status: mysqlEnum("status", ["pending", "in_progress", "completed", "delayed"]).default("pending").notNull(),
  assignedTo: varchar("assignedTo", { length: 256 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const partnerships = mysqlTable("partnerships", {
  id: int("id").autoincrement().primaryKey(),
  partnerName: varchar("partnerName", { length: 256 }).notNull(),
  type: mysqlEnum("type", ["private_sector", "diaspora", "international", "ngo", "government"]).notNull(),
  country: varchar("country", { length: 128 }),
  contactPerson: varchar("contactPerson", { length: 256 }),
  contactEmail: varchar("contactEmail", { length: 320 }),
  contactPhone: varchar("contactPhone", { length: 20 }),
  description: text("description"),
  contributionType: mysqlEnum("contributionType", ["financial", "technical", "equipment", "training", "other"]).notNull(),
  contributionValue: decimal("contributionValue", { precision: 15, scale: 2 }),
  currency: varchar("currency", { length: 3 }).default("USD"),
  startDate: date("startDate"),
  endDate: date("endDate"),
  status: mysqlEnum("status", ["prospective", "active", "completed", "suspended"]).default("prospective").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// Type exports for all tables
export type Correspondence = typeof correspondences.$inferSelect;
export type InsertCorrespondence = typeof correspondences.$inferInsert;
export type Document = typeof documents.$inferSelect;
export type InsertDocument = typeof documents.$inferInsert;
export type GovernorDecision = typeof governorDecisions.$inferSelect;
export type InsertGovernorDecision = typeof governorDecisions.$inferInsert;
export type TaxPayer = typeof taxPayers.$inferSelect;
export type InsertTaxPayer = typeof taxPayers.$inferInsert;
export type TaxPayment = typeof taxPayments.$inferSelect;
export type InsertTaxPayment = typeof taxPayments.$inferInsert;
export type Farmer = typeof farmers.$inferSelect;
export type InsertFarmer = typeof farmers.$inferInsert;
export type Crop = typeof crops.$inferSelect;
export type InsertCrop = typeof crops.$inferInsert;
export type Subsidy = typeof subsidies.$inferSelect;
export type InsertSubsidy = typeof subsidies.$inferInsert;
export type MarketConnection = typeof marketConnections.$inferSelect;
export type InsertMarketConnection = typeof marketConnections.$inferInsert;
export type School = typeof schools.$inferSelect;
export type InsertSchool = typeof schools.$inferInsert;
export type TrainingCenter = typeof trainingCenters.$inferSelect;
export type InsertTrainingCenter = typeof trainingCenters.$inferInsert;
export type Course = typeof courses.$inferSelect;
export type InsertCourse = typeof courses.$inferInsert;
export type StudentEnrollment = typeof studentEnrollments.$inferSelect;
export type InsertStudentEnrollment = typeof studentEnrollments.$inferInsert;
export type HealthFacility = typeof healthFacilities.$inferSelect;
export type InsertHealthFacility = typeof healthFacilities.$inferInsert;
export type MedicalRecord = typeof medicalRecords.$inferSelect;
export type InsertMedicalRecord = typeof medicalRecords.$inferInsert;
export type PharmacyInventory = typeof pharmacyInventory.$inferSelect;
export type InsertPharmacyInventory = typeof pharmacyInventory.$inferInsert;
export type Startup = typeof startups.$inferSelect;
export type InsertStartup = typeof startups.$inferInsert;
export type Incubator = typeof incubators.$inferSelect;
export type InsertIncubator = typeof incubators.$inferInsert;
export type Freelancer = typeof freelancers.$inferSelect;
export type InsertFreelancer = typeof freelancers.$inferInsert;
export type RemoteTraining = typeof remoteTraining.$inferSelect;
export type InsertRemoteTraining = typeof remoteTraining.$inferInsert;
export type RoadmapPhase = typeof roadmapPhases.$inferSelect;
export type InsertRoadmapPhase = typeof roadmapPhases.$inferInsert;
export type RoadmapMilestone = typeof roadmapMilestones.$inferSelect;
export type InsertRoadmapMilestone = typeof roadmapMilestones.$inferInsert;
export type Partnership = typeof partnerships.$inferSelect;
export type InsertPartnership = typeof partnerships.$inferInsert;
export type Meeting = typeof meetings.$inferSelect;
export type InsertMeeting = typeof meetings.$inferInsert;
export type PhoneCall = typeof phoneCalls.$inferSelect;
export type InsertPhoneCall = typeof phoneCalls.$inferInsert;
export type Trip = typeof trips.$inferSelect;
export type InsertTrip = typeof trips.$inferInsert;

// ==================== CITIZEN PORTAL MODULE ====================
export const documentRequests = mysqlTable("document_requests", {
  id: int("id").autoincrement().primaryKey(),
  requestNumber: varchar("requestNumber", { length: 32 }).notNull().unique(),
  citizenName: varchar("citizenName", { length: 256 }).notNull(),
  citizenPhone: varchar("citizenPhone", { length: 20 }).notNull(),
  citizenEmail: varchar("citizenEmail", { length: 320 }),
  citizenAddress: text("citizenAddress"),
  documentType: mysqlEnum("documentType", ["birth_certificate", "residence_certificate", "business_permit", "land_title", "tax_clearance", "other"]).notNull(),
  purpose: text("purpose"),
  status: mysqlEnum("status", ["submitted", "processing", "ready", "delivered", "rejected"]).default("submitted").notNull(),
  rejectionReason: text("rejectionReason"),
  processedBy: int("processedBy"),
  deliveredAt: timestamp("deliveredAt"),
  estimatedDate: date("estimatedDate"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const citizenFeedback = mysqlTable("citizen_feedback", {
  id: int("id").autoincrement().primaryKey(),
  feedbackNumber: varchar("feedbackNumber", { length: 32 }).notNull().unique(),
  citizenName: varchar("citizenName", { length: 256 }).notNull(),
  citizenPhone: varchar("citizenPhone", { length: 20 }),
  citizenEmail: varchar("citizenEmail", { length: 320 }),
  category: mysqlEnum("category", ["complaint", "suggestion", "inquiry", "appreciation"]).notNull(),
  subject: varchar("subject", { length: 256 }).notNull(),
  message: text("message").notNull(),
  department: varchar("department", { length: 128 }),
  status: mysqlEnum("status", ["new", "in_review", "responded", "closed"]).default("new").notNull(),
  response: text("response"),
  respondedBy: int("respondedBy"),
  respondedAt: timestamp("respondedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// ==================== BUDGET MANAGEMENT MODULE ====================
export const budgetAllocations = mysqlTable("budget_allocations", {
  id: int("id").autoincrement().primaryKey(),
  fiscalYear: int("fiscalYear").notNull(),
  department: varchar("department", { length: 128 }).notNull(),
  category: mysqlEnum("category", ["personnel", "operations", "infrastructure", "programs", "other"]).notNull(),
  allocatedAmount: decimal("allocatedAmount", { precision: 18, scale: 2 }).notNull(),
  spentAmount: decimal("spentAmount", { precision: 18, scale: 2 }).default("0"),
  currency: varchar("currency", { length: 3 }).default("CDF").notNull(),
  status: mysqlEnum("status", ["draft", "approved", "active", "closed"]).default("draft").notNull(),
  approvedBy: int("approvedBy"),
  approvedAt: timestamp("approvedAt"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const expenditures = mysqlTable("expenditures", {
  id: int("id").autoincrement().primaryKey(),
  expenditureNumber: varchar("expenditureNumber", { length: 32 }).notNull().unique(),
  budgetAllocationId: int("budgetAllocationId").notNull(),
  description: varchar("description", { length: 512 }).notNull(),
  amount: decimal("amount", { precision: 18, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default("CDF").notNull(),
  vendor: varchar("vendor", { length: 256 }),
  invoiceNumber: varchar("invoiceNumber", { length: 64 }),
  status: mysqlEnum("status", ["pending", "approved", "paid", "rejected"]).default("pending").notNull(),
  approvedBy: int("approvedBy"),
  approvedAt: timestamp("approvedAt"),
  paidAt: timestamp("paidAt"),
  attachmentUrl: text("attachmentUrl"),
  notes: text("notes"),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// ==================== ANNOUNCEMENTS MODULE ====================
export const announcements = mysqlTable("announcements", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 256 }).notNull(),
  content: text("content").notNull(),
  category: mysqlEnum("category", ["general", "policy", "event", "emergency", "press_release"]).notNull(),
  priority: mysqlEnum("priority", ["low", "normal", "high", "urgent"]).default("normal").notNull(),
  isPublic: boolean("isPublic").default(true).notNull(),
  publishedAt: timestamp("publishedAt"),
  expiresAt: timestamp("expiresAt"),
  attachmentUrl: text("attachmentUrl"),
  viewCount: int("viewCount").default(0),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// ==================== INTERNAL MESSAGING MODULE ====================
export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  senderId: int("senderId").notNull(),
  recipientId: int("recipientId").notNull(),
  subject: varchar("subject", { length: 256 }),
  content: text("content").notNull(),
  isRead: boolean("isRead").default(false).notNull(),
  readAt: timestamp("readAt"),
  attachmentUrl: text("attachmentUrl"),
  parentMessageId: int("parentMessageId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const messageGroups = mysqlTable("message_groups", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 128 }).notNull(),
  description: text("description"),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const messageGroupMembers = mysqlTable("message_group_members", {
  id: int("id").autoincrement().primaryKey(),
  groupId: int("groupId").notNull(),
  userId: int("userId").notNull(),
  role: mysqlEnum("role", ["member", "admin"]).default("member").notNull(),
  joinedAt: timestamp("joinedAt").defaultNow().notNull(),
});

export const groupMessages = mysqlTable("group_messages", {
  id: int("id").autoincrement().primaryKey(),
  groupId: int("groupId").notNull(),
  senderId: int("senderId").notNull(),
  content: text("content").notNull(),
  attachmentUrl: text("attachmentUrl"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// Phase 2 Type Exports
export type DocumentRequest = typeof documentRequests.$inferSelect;
export type InsertDocumentRequest = typeof documentRequests.$inferInsert;
export type CitizenFeedback = typeof citizenFeedback.$inferSelect;
export type InsertCitizenFeedback = typeof citizenFeedback.$inferInsert;
export type BudgetAllocation = typeof budgetAllocations.$inferSelect;
export type InsertBudgetAllocation = typeof budgetAllocations.$inferInsert;
export type Expenditure = typeof expenditures.$inferSelect;
export type InsertExpenditure = typeof expenditures.$inferInsert;
export type Announcement = typeof announcements.$inferSelect;
export type InsertAnnouncement = typeof announcements.$inferInsert;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;
export type MessageGroup = typeof messageGroups.$inferSelect;
export type InsertMessageGroup = typeof messageGroups.$inferInsert;
export type MessageGroupMember = typeof messageGroupMembers.$inferSelect;
export type InsertMessageGroupMember = typeof messageGroupMembers.$inferInsert;
export type GroupMessage = typeof groupMessages.$inferSelect;
export type InsertGroupMessage = typeof groupMessages.$inferInsert;

// ==================== PÉAGES (TOLL TAXES) ====================

export const tollStations = mysqlTable("toll_stations", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  location: varchar("location", { length: 255 }).notNull(),
  route: varchar("route", { length: 255 }).notNull(), // e.g., "Mbujimayi - Kananga"
  type: mysqlEnum("type", ["national", "provincial", "local"]).default("provincial").notNull(),
  status: mysqlEnum("status", ["active", "inactive", "maintenance"]).default("active").notNull(),
  dailyTarget: int("dailyTarget").default(0), // Daily revenue target in CDF
  latitude: varchar("latitude", { length: 20 }),
  longitude: varchar("longitude", { length: 20 }),
  managerId: int("managerId"), // User responsible for this station
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const tollRates = mysqlTable("toll_rates", {
  id: int("id").autoincrement().primaryKey(),
  stationId: int("stationId").notNull(),
  vehicleType: mysqlEnum("vehicleType", ["moto", "voiture", "minibus", "bus", "camion_leger", "camion_lourd", "remorque"]).notNull(),
  rate: int("rate").notNull(), // Amount in CDF
  description: varchar("description", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const tollPayments = mysqlTable("toll_payments", {
  id: int("id").autoincrement().primaryKey(),
  stationId: int("stationId").notNull(),
  vehicleType: mysqlEnum("vehicleType", ["moto", "voiture", "minibus", "bus", "camion_leger", "camion_lourd", "remorque"]).notNull(),
  plateNumber: varchar("plateNumber", { length: 20 }),
  amount: int("amount").notNull(),
  paymentMethod: mysqlEnum("paymentMethod", ["cash", "mobile_money", "card"]).default("cash").notNull(),
  receiptNumber: varchar("receiptNumber", { length: 50 }),
  collectorId: int("collectorId"), // User who collected the payment
  notes: text("notes"),
  paidAt: timestamp("paidAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// ==================== ENTITÉS TERRITORIALES ====================

export const territorialEntities = mysqlTable("territorial_entities", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  type: mysqlEnum("type", ["province", "ville", "commune", "secteur", "chefferie", "groupement", "village"]).notNull(),
  parentId: int("parentId"), // For hierarchical structure
  code: varchar("code", { length: 20 }), // Administrative code
  population: int("population"),
  area: int("area"), // Area in km²
  chiefName: varchar("chiefName", { length: 255 }), // Name of the chief/administrator
  chiefTitle: varchar("chiefTitle", { length: 100 }), // e.g., "Bourgmestre", "Chef de Secteur"
  chiefPhone: varchar("chiefPhone", { length: 20 }),
  chiefEmail: varchar("chiefEmail", { length: 255 }),
  address: text("address"),
  latitude: varchar("latitude", { length: 20 }),
  longitude: varchar("longitude", { length: 20 }),
  status: mysqlEnum("status", ["active", "inactive"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const entityReports = mysqlTable("entity_reports", {
  id: int("id").autoincrement().primaryKey(),
  entityId: int("entityId").notNull(),
  reportType: mysqlEnum("reportType", ["monthly", "quarterly", "annual", "special"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  period: varchar("period", { length: 50 }).notNull(), // e.g., "Janvier 2025", "Q1 2025"
  population: int("population"),
  births: int("births"),
  deaths: int("deaths"),
  marriages: int("marriages"),
  revenueCollected: int("revenueCollected"),
  expenditures: int("expenditures"),
  projects: int("projects"),
  projectsCompleted: int("projectsCompleted"),
  issues: text("issues"),
  achievements: text("achievements"),
  recommendations: text("recommendations"),
  submittedBy: int("submittedBy"),
  submittedAt: timestamp("submittedAt").defaultNow().notNull(),
  status: mysqlEnum("status", ["draft", "submitted", "reviewed", "approved"]).default("draft").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const entityProjects = mysqlTable("entity_projects", {
  id: int("id").autoincrement().primaryKey(),
  entityId: int("entityId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  category: mysqlEnum("category", ["infrastructure", "education", "health", "agriculture", "water", "electricity", "security", "other"]).notNull(),
  budget: int("budget"),
  spent: int("spent").default(0),
  startDate: timestamp("startDate"),
  endDate: timestamp("endDate"),
  progress: int("progress").default(0), // Percentage 0-100
  status: mysqlEnum("status", ["planned", "in_progress", "completed", "suspended", "cancelled"]).default("planned").notNull(),
  contractor: varchar("contractor", { length: 255 }),
  supervisorId: int("supervisorId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// Types for Péages
export type TollStation = typeof tollStations.$inferSelect;
export type InsertTollStation = typeof tollStations.$inferInsert;
export type TollRate = typeof tollRates.$inferSelect;
export type InsertTollRate = typeof tollRates.$inferInsert;
export type TollPayment = typeof tollPayments.$inferSelect;
export type InsertTollPayment = typeof tollPayments.$inferInsert;

// Types for Entités Territoriales
export type TerritorialEntity = typeof territorialEntities.$inferSelect;
export type InsertTerritorialEntity = typeof territorialEntities.$inferInsert;
export type EntityReport = typeof entityReports.$inferSelect;
export type InsertEntityReport = typeof entityReports.$inferInsert;
export type EntityProject = typeof entityProjects.$inferSelect;
export type InsertEntityProject = typeof entityProjects.$inferInsert;
