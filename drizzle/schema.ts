import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, decimal, json, double } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  citizenId: varchar("citizenId", { length: 13 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", [
    // Legacy roles (backward compatibility)
    "citizen", "officer", "governor", "committee", "admin",
    // HQ (กรมป่าไม้ ส่วนกลาง)
    "RFD-SYS-ADMIN",
    "RFD-HQ-RECEIVER", "RFD-HQ-FOREST-INSPECTOR", "RFD-HQ-AGENDA-OFFICER",
    "RFD-HQ-FINANCE", "RFD-HQ-PERMIT-ISSUER", "RFD-HQ-PERMIT-APPROVER",
    // Regional (สจป.)
    "RFD-REG-DIRECTOR",
    "RFD-REG-RECEIVER", "RFD-REG-FOREST-INSPECTOR", "RFD-REG-PERMIT-ISSUER",
    // FieldCenter (ศูนย์ป่าไม้)
    "RFD-FC-HEAD", "RFD-FC-OFFICER",
    // External (ประชาชน/นิติบุคคล)
    "EXT-CITIZEN", "EXT-BUSINESS-REP"
  ]).default("citizen").notNull(),
  department: varchar("department", { length: 255 }),
  position: varchar("position", { length: 255 }),
  province: varchar("province", { length: 100 }),
  orgUnitCode: varchar("orgUnitCode", { length: 20 }),
  regionCode: varchar("regionCode", { length: 20 }),
  division: varchar("division", { length: 50 }),
  regionalOffice: varchar("regionalOffice", { length: 50 }),
  isCentralOfficer: boolean("isCentralOfficer").default(false).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  twoFactorEnabled: boolean("twoFactorEnabled").default(false),
  lastPasswordChange: timestamp("lastPasswordChange"),
  failedLoginAttempts: int("failedLoginAttempts").default(0),
  lockedUntil: timestamp("lockedUntil"),
  avatarUrl: text("avatarUrl"),
  address: text("address"),
  organization: varchar("organization", { length: 255 }),
  preferredLanguage: varchar("preferredLanguage", { length: 5 }).default("th"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
  lastActiveAt: timestamp("lastActiveAt").defaultNow(),
});

export const applications = mysqlTable("applications", {
  id: int("id").autoincrement().primaryKey(),
  applicationNumber: varchar("applicationNumber", { length: 20 }).notNull().unique(),
  applicantId: int("applicantId").notNull(),
  serviceType: mysqlEnum("serviceType", [
    "section_4_1_bangkok",
    "section_4_1_regional",
    "section_13_1",
    "section_16",
    "section_17",
    "section_18",
    "section_20"
  ]).notNull(),
  status: mysqlEnum("status", [
    "draft",
    "pending_documents",
    "submitted",
    "under_review",
    "pending_verification",
    "pending_inspection",
    "additional_docs_required",
    "officer_approved",
    "governor_review",
    "governor_approved",
    "committee_review",
    "committee_approved",
    "payment_pending",
    "payment_completed",
    "permit_issued",
    "rejected",
    "cancelled",
    "expired"
  ]).default("draft").notNull(),
  formData: json("formData"),
  applicantName: varchar("applicantName", { length: 255 }),
  applicantType: mysqlEnum("applicantType", ["individual", "juristic"]).default("individual"),
  companyName: varchar("companyName", { length: 255 }),
  purpose: text("purpose"),
  locationProvince: varchar("locationProvince", { length: 100 }),
  locationDistrict: varchar("locationDistrict", { length: 100 }),
  locationSubdistrict: varchar("locationSubdistrict", { length: 100 }),
  areaSize: decimal("areaSize", { precision: 12, scale: 2 }),
  areaSizeUnit: varchar("areaSizeUnit", { length: 20 }).default("rai"),
  forestAreaName: varchar("forestAreaName", { length: 255 }),
  permitDuration: int("permitDuration"),
  permitDurationUnit: varchar("permitDurationUnit", { length: 20 }).default("years"),
  currentOfficerId: int("currentOfficerId"),
  assignedAt: timestamp("assignedAt"),
  slaDeadline: timestamp("slaDeadline"),
  qualificationVerified: boolean("qualificationVerified").default(false),
  qualificationResult: json("qualificationResult"),
  notes: text("notes"),
  rejectionReason: text("rejectionReason"),
  submittedAt: timestamp("submittedAt"),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const applicationDocuments = mysqlTable("application_documents", {
  id: int("id").autoincrement().primaryKey(),
  applicationId: int("applicationId").notNull(),
  documentType: varchar("documentType", { length: 100 }).notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileUrl: text("fileUrl").notNull(),
  fileKey: varchar("fileKey", { length: 500 }).notNull(),
  fileSize: int("fileSize"),
  mimeType: varchar("mimeType", { length: 100 }),
  uploadedBy: int("uploadedBy").notNull(),
  versionNumber: int("versionNumber").default(1).notNull(),
  parentDocumentId: int("parentDocumentId"),
  isLatest: boolean("isLatest").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const applicationWorkflow = mysqlTable("application_workflow", {
  id: int("id").autoincrement().primaryKey(),
  applicationId: int("applicationId").notNull(),
  fromStatus: varchar("fromStatus", { length: 50 }).notNull(),
  toStatus: varchar("toStatus", { length: 50 }).notNull(),
  actionBy: int("actionBy").notNull(),
  actionByRole: varchar("actionByRole", { length: 50 }).notNull(),
  actionType: varchar("actionType", { length: 50 }).notNull(),
  comments: text("comments"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  applicationId: int("applicationId").notNull(),
  paymentNumber: varchar("paymentNumber", { length: 20 }).notNull().unique(),
  totalAmount: decimal("totalAmount", { precision: 12, scale: 2 }).notNull(),
  feeAmount: decimal("feeAmount", { precision: 12, scale: 2 }).default("0"),
  royaltyAmount: decimal("royaltyAmount", { precision: 12, scale: 2 }).default("0"),
  compensationAmount: decimal("compensationAmount", { precision: 12, scale: 2 }).default("0"),
  status: mysqlEnum("status", ["pending", "partial", "completed", "refunded", "cancelled"]).default("pending").notNull(),
  paymentMethod: varchar("paymentMethod", { length: 50 }),
  installmentPlan: boolean("installmentPlan").default(false),
  totalInstallments: int("totalInstallments").default(1),
  paidInstallments: int("paidInstallments").default(0),
  qrCodeData: text("qrCodeData"),
  receiptUrl: text("receiptUrl"),
  paidAt: timestamp("paidAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const paymentInstallments = mysqlTable("payment_installments", {
  id: int("id").autoincrement().primaryKey(),
  paymentId: int("paymentId").notNull(),
  installmentNumber: int("installmentNumber").notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  dueDate: timestamp("dueDate").notNull(),
  status: mysqlEnum("status", ["pending", "paid", "overdue"]).default("pending").notNull(),
  paidAt: timestamp("paidAt"),
  transactionRef: varchar("transactionRef", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  type: mysqlEnum("type", ["status_change", "sla_warning", "permit_expiry", "payment_due", "system", "document_request", "document_uploaded"]).notNull(),
  titleTh: varchar("titleTh", { length: 255 }).notNull(),
  titleEn: varchar("titleEn", { length: 255 }).notNull(),
  messageTh: text("messageTh").notNull(),
  messageEn: text("messageEn").notNull(),
  relatedApplicationId: int("relatedApplicationId"),
  isRead: boolean("isRead").default(false).notNull(),
  channel: varchar("channel", { length: 20 }).default("in_app"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const auditLogs = mysqlTable("audit_logs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId"),
  userName: varchar("userName", { length: 255 }),
  action: varchar("action", { length: 100 }).notNull(),
  resource: varchar("resource", { length: 100 }).notNull(),
  resourceId: varchar("resourceId", { length: 50 }),
  details: json("details"),
  ipAddress: varchar("ipAddress", { length: 45 }),
  userAgent: text("userAgent"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const permits = mysqlTable("permits", {
  id: int("id").autoincrement().primaryKey(),
  applicationId: int("applicationId").notNull(),
  permitNumber: varchar("permitNumber", { length: 30 }).notNull().unique(),
  serviceType: varchar("serviceType", { length: 50 }).notNull(),
  holderName: varchar("holderName", { length: 255 }).notNull(),
  holderId: int("holderId").notNull(),
  issuedDate: timestamp("issuedDate").notNull(),
  expiryDate: timestamp("expiryDate"),
  status: mysqlEnum("status", ["active", "expired", "revoked", "renewed"]).default("active").notNull(),
  permitDocumentUrl: text("permitDocumentUrl"),
  digitalSignatureHash: varchar("digitalSignatureHash", { length: 128 }),
  verificationCode: varchar("verificationCode", { length: 32 }),
  signedBy: varchar("signedBy", { length: 255 }),
  signedAt: timestamp("signedAt"),
  signatureImageUrl: text("signatureImageUrl"),
  issuedBy: int("issuedBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const notificationPreferences = mysqlTable("notification_preferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  emailEnabled: boolean("emailEnabled").default(true).notNull(),
  smsEnabled: boolean("smsEnabled").default(false).notNull(),
  inAppEnabled: boolean("inAppEnabled").default(true).notNull(),
  lineNotifyEnabled: boolean("lineNotifyEnabled").default(false).notNull(),
  lineNotifyToken: varchar("lineNotifyToken", { length: 255 }),
  statusChangeNotify: boolean("statusChangeNotify").default(true).notNull(),
  paymentNotify: boolean("paymentNotify").default(true).notNull(),
  permitExpiryNotify: boolean("permitExpiryNotify").default(true).notNull(),
  slaWarningNotify: boolean("slaWarningNotify").default(true).notNull(),
  documentRequestNotify: boolean("documentRequestNotify").default(true).notNull(),
  assignmentNotify: boolean("assignmentNotify").default(true).notNull(),
  reassignmentNotify: boolean("reassignmentNotify").default(true).notNull(),
  escalationNotify: boolean("escalationNotify").default(true).notNull(),
  documentUploadNotify: boolean("documentUploadNotify").default(true).notNull(),
  emailAddress: varchar("emailAddress", { length: 320 }),
  phoneNumber: varchar("phoneNumber", { length: 20 }),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const feedback = mysqlTable("feedback", {
  id: int("id").autoincrement().primaryKey(),
  applicationId: int("applicationId").notNull(),
  userId: int("userId").notNull(),
  rating: int("rating").notNull(),
  comment: text("comment"),
  serviceType: varchar("serviceType", { length: 50 }),
  category: mysqlEnum("category", ["service_quality", "speed", "officer_attitude", "system_usability", "overall"]).default("overall").notNull(),
  isAnonymous: boolean("isAnonymous").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const systemConfig = mysqlTable("system_config", {
  id: int("id").autoincrement().primaryKey(),
  configKey: varchar("configKey", { length: 100 }).notNull().unique(),
  configValue: text("configValue").notNull(),
  description: text("description"),
  updatedBy: int("updatedBy"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Application = typeof applications.$inferSelect;
export type InsertApplication = typeof applications.$inferInsert;
export type Payment = typeof payments.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
export type Permit = typeof permits.$inferSelect;
export type NotificationPreference = typeof notificationPreferences.$inferSelect;
export const pushSubscriptions = mysqlTable("push_subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  endpoint: text("endpoint").notNull(),
  p256dh: text("p256dh").notNull(),
  auth: text("auth").notNull(),
  userAgent: varchar("userAgent", { length: 500 }),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Feedback = typeof feedback.$inferSelect;
export type InsertFeedback = typeof feedback.$inferInsert;
export type PushSubscription = typeof pushSubscriptions.$inferSelect;

export const siteInspections = mysqlTable("site_inspections", {
  id: int("id").autoincrement().primaryKey(),
  applicationId: int("applicationId").notNull(),
  applicationNumber: varchar("applicationNumber", { length: 20 }).notNull(),
  inspectorId: int("inspectorId").notNull(),
  inspectorName: varchar("inspectorName", { length: 255 }),
  applicantId: int("applicantId").notNull(),
  applicantName: varchar("applicantName", { length: 255 }),
  scheduledDate: timestamp("scheduledDate").notNull(),
  scheduledEndDate: timestamp("scheduledEndDate"),
  location: text("location"),
  locationProvince: varchar("locationProvince", { length: 100 }),
  locationDistrict: varchar("locationDistrict", { length: 100 }),
  locationLat: double("locationLat"),
  locationLng: double("locationLng"),
  notes: text("notes"),
  status: mysqlEnum("status", ["scheduled", "confirmed", "in_progress", "completed", "cancelled", "rescheduled"]).default("scheduled").notNull(),
  result: mysqlEnum("result", ["passed", "failed", "conditional", "pending"]).default("pending"),
  resultNotes: text("resultNotes"),
  resultPhotos: json("resultPhotos"),
  signatureUrl: text("signatureUrl"),
  signedByName: varchar("signedByName", { length: 255 }),
  signedAt: timestamp("signedAt"),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type SiteInspection = typeof siteInspections.$inferSelect;
export type InsertSiteInspection = typeof siteInspections.$inferInsert;

// ─── Inspection Attachments ───
export const inspectionAttachments = mysqlTable("inspection_attachments", {
  id: int("id").autoincrement().primaryKey(),
  inspectionId: int("inspectionId").notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileUrl: text("fileUrl").notNull(),
  fileKey: varchar("fileKey", { length: 500 }).notNull(),
  fileType: varchar("fileType", { length: 100 }).notNull(), // e.g. image/jpeg, application/pdf
  fileSize: int("fileSize"), // bytes
  uploadedById: int("uploadedById").notNull(),
  uploadedByName: varchar("uploadedByName", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type InspectionAttachment = typeof inspectionAttachments.$inferSelect;
export type InsertInspectionAttachment = typeof inspectionAttachments.$inferInsert;

// ─── Messages / Chat ───
export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  conversationKey: varchar("conversationKey", { length: 100 }).notNull(), // e.g. "app-{applicationId}" or "user-{userId1}-{userId2}"
  applicationId: int("applicationId"),
  senderId: int("senderId").notNull(),
  senderName: varchar("senderName", { length: 255 }),
  senderRole: varchar("senderRole", { length: 50 }),
  receiverId: int("receiverId"),
  content: text("content").notNull(),
  messageType: mysqlEnum("messageType", ["text", "file", "system"]).default("text").notNull(),
  fileUrl: text("fileUrl"),
  fileName: varchar("fileName", { length: 255 }),
  readAt: timestamp("readAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

// ─── Application Templates ───
export const applicationTemplates = mysqlTable("application_templates", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  serviceType: varchar("serviceType", { length: 50 }).notNull(),
  applicantType: varchar("applicantType", { length: 20 }).default("individual"),
  locationProvince: varchar("locationProvince", { length: 100 }),
  formData: json("formData"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type ApplicationTemplate = typeof applicationTemplates.$inferSelect;
export type InsertApplicationTemplate = typeof applicationTemplates.$inferInsert;

// ─── Canned Responses ───
export const cannedResponses = mysqlTable("canned_responses", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(),
  category: varchar("category", { length: 50 }).default("general"),
  createdBy: int("createdBy"),
  isGlobal: boolean("isGlobal").default(true),
  sortOrder: int("sortOrder").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type CannedResponse = typeof cannedResponses.$inferSelect;
export type InsertCannedResponse = typeof cannedResponses.$inferInsert;

// ─── Permissions ───
export const permissions = mysqlTable("permissions", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 100 }).notNull().unique(),
  resource: varchar("resource", { length: 50 }).notNull(),
  action: varchar("action", { length: 50 }).notNull(),
  description: text("description"),
  sensitivity: mysqlEnum("sensitivity", ["Normal", "High", "Critical"]).default("Normal"),
  auditLevel: mysqlEnum("auditLevel", ["Standard", "Full"]).default("Standard"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type Permission = typeof permissions.$inferSelect;

// ─── Role Permissions ───
export const rolePermissions = mysqlTable("role_permissions", {
  id: int("id").autoincrement().primaryKey(),
  roleId: varchar("roleId", { length: 50 }).notNull(),
  permissionCode: varchar("permissionCode", { length: 100 }).notNull(),
  isGranted: boolean("isGranted").default(true),
  conditions: json("conditions"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type RolePermission = typeof rolePermissions.$inferSelect;

// ─── Org Units ───
export const orgUnits = mysqlTable("org_units", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 20 }).notNull().unique(),
  unitType: mysqlEnum("unitType", ["HQ", "Regional", "Regional Branch", "Province"]).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  coverage: text("coverage"),
  parentCode: varchar("parentCode", { length: 20 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type OrgUnit = typeof orgUnits.$inferSelect;

// ─── Role Change Requests (Maker-Checker) ───
export const roleChangeRequests = mysqlTable("role_change_requests", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  requestedBy: int("requestedBy").notNull(),
  requestedByName: varchar("requestedByName", { length: 255 }),
  currentRole: varchar("currentRole", { length: 50 }).notNull(),
  requestedRole: varchar("requestedRole", { length: 50 }).notNull(),
  reason: text("reason"),
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  reviewedBy: int("reviewedBy"),
  reviewedByName: varchar("reviewedByName", { length: 255 }),
  reviewNote: text("reviewNote"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  reviewedAt: timestamp("reviewedAt"),
});
export type RoleChangeRequest = typeof roleChangeRequests.$inferSelect;

// ─── FAQ Categories ───
export const faqCategories = mysqlTable("faq_categories", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  labelTh: varchar("labelTh", { length: 255 }).notNull(),
  labelEn: varchar("labelEn", { length: 255 }).notNull(),
  sortOrder: int("sortOrder").default(0).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type FaqCategory = typeof faqCategories.$inferSelect;
export type InsertFaqCategory = typeof faqCategories.$inferInsert;

// ─── FAQ Entries ───
export const faqEntries = mysqlTable("faq_entries", {
  id: int("id").autoincrement().primaryKey(),
  faqId: varchar("faqId", { length: 100 }).notNull().unique(),
  categoryCode: varchar("categoryCode", { length: 50 }).notNull(),
  questionTh: text("questionTh").notNull(),
  questionEn: text("questionEn").notNull(),
  answerTh: text("answerTh").notNull(),
  answerEn: text("answerEn").notNull(),
  keywords: json("keywords").notNull(), // string[]
  sortOrder: int("sortOrder").default(0).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdBy: int("createdBy"),
  updatedBy: int("updatedBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type FaqEntry = typeof faqEntries.$inferSelect;
export type InsertFaqEntry = typeof faqEntries.$inferInsert;

// ─── Archived Conversations ───
export const archivedConversations = mysqlTable("archived_conversations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  conversationKey: varchar("conversationKey", { length: 100 }).notNull(),
  archivedAt: timestamp("archivedAt").defaultNow().notNull(),
});
export type ArchivedConversation = typeof archivedConversations.$inferSelect;
export type InsertArchivedConversation = typeof archivedConversations.$inferInsert;

// ─── Auto-assign Rules (Role-based Routing) ───
export const autoAssignRules = mysqlTable("auto_assign_rules", {
  id: int("id").autoincrement().primaryKey(),
  // Matching criteria
  province: varchar("province", { length: 100 }),
  serviceType: varchar("serviceType", { length: 50 }),
  workflowStep: varchar("workflowStep", { length: 50 }),
  // Role-based routing target
  assignToRole: varchar("assignToRole", { length: 50 }),
  assignToDivision: varchar("assignToDivision", { length: 50 }),
  assignToRegionalOffice: varchar("assignToRegionalOffice", { length: 50 }),
  // Specific user (optional, overrides role-based)
  assignToUserId: int("assignToUserId"),
  assignToUserName: varchar("assignToUserName", { length: 255 }),
  // Rule metadata
  ruleName: varchar("ruleName", { length: 255 }),
  ruleDescription: text("ruleDescription"),
  routingStrategy: varchar("routingStrategy", { length: 30 }).default("least_loaded").notNull(), // least_loaded, round_robin, specific_user
  priority: int("priority").default(0).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type AutoAssignRule = typeof autoAssignRules.$inferSelect;
export type InsertAutoAssignRule = typeof autoAssignRules.$inferInsert;

// ─── Application Assignments (Assignment History) ───
export const applicationAssignments = mysqlTable("application_assignments", {
  id: int("id").autoincrement().primaryKey(),
  applicationId: int("applicationId").notNull(),
  assignedUserId: int("assignedUserId").notNull(),
  assignedUserName: varchar("assignedUserName", { length: 255 }),
  assignedRole: varchar("assignedRole", { length: 50 }),
  assignedDivision: varchar("assignedDivision", { length: 50 }),
  assignedRegionalOffice: varchar("assignedRegionalOffice", { length: 50 }),
  workflowStep: varchar("workflowStep", { length: 50 }),
  assignedBy: varchar("assignedBy", { length: 50 }).default("system").notNull(), // system, manual
  assignedByUserId: int("assignedByUserId"),
  matchedRuleId: int("matchedRuleId"),
  status: varchar("status", { length: 20 }).default("active").notNull(), // active, completed, reassigned
  notes: text("notes"),
  assignedAt: timestamp("assignedAt").defaultNow().notNull(),
  completedAt: timestamp("completedAt"),
});
export type ApplicationAssignment = typeof applicationAssignments.$inferSelect;
export type InsertApplicationAssignment = typeof applicationAssignments.$inferInsert;

// ─── Chat Ratings ───
export const chatRatings = mysqlTable("chat_ratings", {
  id: int("id").autoincrement().primaryKey(),
  conversationId: int("conversationId").notNull(),
  userId: int("userId").notNull(),
  rating: int("rating").notNull(), // 1-5 stars
  feedback: text("feedback"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type ChatRating = typeof chatRatings.$inferSelect;
export type InsertChatRating = typeof chatRatings.$inferInsert;


// ─── Verification Checklist Items ───
export const verificationChecklistItems = mysqlTable("verification_checklist_items", {
  id: int("id").autoincrement().primaryKey(),
  applicationId: int("applicationId").notNull(),
  checkItemKey: varchar("checkItemKey", { length: 100 }).notNull(), // e.g. "id_card", "land_doc", "purpose_letter"
  checkItemLabel: varchar("checkItemLabel", { length: 500 }).notNull(), // Thai label for display
  category: varchar("category", { length: 100 }).notNull(), // e.g. "applicant_info", "area_info", "documents", "legal_conditions"
  status: mysqlEnum("status", ["pending", "passed", "failed"]).default("pending").notNull(),
  remarks: text("remarks"),
  reviewerId: int("reviewerId"),
  reviewerName: varchar("reviewerName", { length: 255 }),
  reviewerPosition: varchar("reviewerPosition", { length: 255 }),
  reviewedAt: timestamp("reviewedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type VerificationChecklistItem = typeof verificationChecklistItems.$inferSelect;
export type InsertVerificationChecklistItem = typeof verificationChecklistItems.$inferInsert;

// ─── Document Comments / Annotations ───
export const documentComments = mysqlTable("document_comments", {
  id: int("id").autoincrement().primaryKey(),
  applicationId: int("applicationId").notNull(),
  documentId: int("documentId").notNull(), // references applicationDocuments.id
  userId: int("userId").notNull(),
  userName: varchar("userName", { length: 255 }).notNull(),
  userRole: varchar("userRole", { length: 100 }),
  content: text("content").notNull(),
  commentType: mysqlEnum("commentType", ["note", "revision_request", "approval_note", "rejection_reason"]).default("note").notNull(),
  isResolved: boolean("isResolved").default(false).notNull(),
  resolvedBy: int("resolvedBy"),
  resolvedAt: timestamp("resolvedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type DocumentComment = typeof documentComments.$inferSelect;
export type InsertDocumentComment = typeof documentComments.$inferInsert;

// ─── Document Signatures (for application verification reports) ───
export const documentSignatures = mysqlTable("document_signatures", {
  id: int("id").autoincrement().primaryKey(),
  applicationId: int("applicationId").notNull(),
  documentType: mysqlEnum("documentType", ["verification_report", "inspection_report", "permit_certificate"]).default("verification_report").notNull(),
  signatureHash: varchar("signatureHash", { length: 128 }).notNull(),
  verificationCode: varchar("verificationCode", { length: 32 }).notNull().unique(),
  signedById: int("signedById").notNull(),
  signedByName: varchar("signedByName", { length: 255 }).notNull(),
  signedByPosition: varchar("signedByPosition", { length: 255 }),
  signedByRole: varchar("signedByRole", { length: 50 }),
  signatureImageUrl: text("signatureImageUrl"),
  qrCodeDataUrl: text("qrCodeDataUrl"),
  documentSummary: text("documentSummary"),
  isRevoked: boolean("isRevoked").default(false).notNull(),
  revokedAt: timestamp("revokedAt"),
  revokedReason: text("revokedReason"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type DocumentSignature = typeof documentSignatures.$inferSelect;
export type InsertDocumentSignature = typeof documentSignatures.$inferInsert;

// =============================================
// SLA Configuration & Tracking
// =============================================

export const slaConfigs = mysqlTable("sla_configs", {
  id: int("id").autoincrement().primaryKey(),
  workflowStep: varchar("workflowStep", { length: 50 }).notNull(),
  stepNameTh: varchar("stepNameTh", { length: 255 }).notNull(),
  stepNameEn: varchar("stepNameEn", { length: 255 }).notNull(),
  responsibleRole: varchar("responsibleRole", { length: 50 }).notNull(),
  slaDays: int("slaDays").notNull(),
  warningDays: int("warningDays").notNull(),
  criticalDays: int("criticalDays").notNull(),
  serviceType: varchar("serviceType", { length: 50 }),
  escalationRole: varchar("escalationRole", { length: 50 }),
  isActive: boolean("isActive").default(true).notNull(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const slaTracking = mysqlTable("sla_tracking", {
  id: int("id").autoincrement().primaryKey(),
  applicationId: int("applicationId").notNull(),
  slaConfigId: int("slaConfigId").notNull(),
  workflowStep: varchar("workflowStep", { length: 50 }).notNull(),
  responsibleUserId: int("responsibleUserId"),
  responsibleRole: varchar("responsibleRole", { length: 50 }).notNull(),
  startedAt: timestamp("startedAt").notNull(),
  dueAt: timestamp("dueAt").notNull(),
  completedAt: timestamp("completedAt"),
  status: mysqlEnum("status", ["on_track", "warning", "overdue", "completed", "paused"]).default("on_track").notNull(),
  daysElapsed: int("daysElapsed").default(0),
  daysRemaining: int("daysRemaining"),
  pausedAt: timestamp("pausedAt"),
  pauseReason: text("pauseReason"),
  notifiedWarning: boolean("notifiedWarning").default(false),
  notifiedOverdue: boolean("notifiedOverdue").default(false),
  notifiedEscalation: boolean("notifiedEscalation").default(false),
  escalatedAt: timestamp("escalatedAt"),
  escalatedTo: int("escalatedTo"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type InsertSlaConfig = typeof slaConfigs.$inferInsert;
export type InsertSlaTracking = typeof slaTracking.$inferInsert;


// ─── Permission Templates ───
export const permissionTemplates = mysqlTable("permission_templates", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  nameTh: varchar("nameTh", { length: 200 }),
  description: text("description"),
  descriptionTh: text("descriptionTh"),
  tier: varchar("tier", { length: 50 }),
  permissions: json("permissions").notNull(), // string[] of permission codes
  isDefault: boolean("isDefault").default(false).notNull(),
  createdBy: int("createdBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type InsertPermissionTemplate = typeof permissionTemplates.$inferInsert;


// ─── API Integrations (External System Credentials) ───
export const apiIntegrations = mysqlTable("api_integrations", {
  id: int("id").autoincrement().primaryKey(),
  serviceCode: varchar("serviceCode", { length: 50 }).notNull().unique(),
  serviceName: varchar("serviceName", { length: 200 }).notNull(),
  serviceNameTh: varchar("serviceNameTh", { length: 200 }),
  description: text("description"),
  descriptionTh: text("descriptionTh"),
  provider: varchar("provider", { length: 200 }),
  baseUrl: text("baseUrl"),
  apiKey: text("apiKey"),
  apiSecret: text("apiSecret"),
  clientId: varchar("clientId", { length: 500 }),
  clientSecret: text("clientSecret"),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  tokenExpiresAt: timestamp("tokenExpiresAt"),
  additionalConfig: json("additionalConfig"), // JSON for extra fields like scope, well-known URL, etc.
  isActive: boolean("isActive").default(false).notNull(),
  lastTestedAt: timestamp("lastTestedAt"),
  lastTestResult: mysqlEnum("lastTestResult", ["success", "failed", "untested"]).default("untested"),
  lastTestMessage: text("lastTestMessage"),
  updatedBy: int("updatedBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ApiIntegration = typeof apiIntegrations.$inferSelect;
export type InsertApiIntegration = typeof apiIntegrations.$inferInsert;

// ─── ThaID Verification Records ───
export const thaidVerifications = mysqlTable("thaid_verifications", {
  id: int("id").autoincrement().primaryKey(),
  applicationId: int("applicationId"),
  userId: int("userId"),
  citizenId: varchar("citizenId", { length: 13 }),
  fullName: varchar("fullName", { length: 255 }),
  verificationMethod: mysqlEnum("verificationMethod", ["thaid_real", "thaid_simulation"]).notNull(),
  verified: boolean("verified").default(false).notNull(),
  rawResponse: json("rawResponse"),
  sessionState: text("sessionState"),
  errorMessage: text("errorMessage"),
  verifiedAt: timestamp("verifiedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ThaIDVerification = typeof thaidVerifications.$inferSelect;
export type InsertThaIDVerification = typeof thaidVerifications.$inferInsert;

// ─── External Verifications (Agency Checks) ───
export const externalVerifications = mysqlTable("external_verifications", {
  id: int("id").autoincrement().primaryKey(),
  applicationId: int("applicationId").notNull(),
  agencyCode: varchar("agencyCode", { length: 50 }).notNull(), // thaid, dbd, court, led
  agencyName: varchar("agencyName", { length: 255 }).notNull(),
  status: mysqlEnum("status", ["pending", "in_progress", "passed", "failed", "error", "expired", "not_required"]).default("pending").notNull(),
  requestedAt: timestamp("requestedAt"),
  respondedAt: timestamp("respondedAt"),
  requestData: json("requestData"), // data sent to external agency
  responseData: json("responseData"), // data received from external agency
  expiresAt: timestamp("expiresAt"), // verification result expiry
  requestedById: int("requestedById"),
  requestedByName: varchar("requestedByName", { length: 255 }),
  errorMessage: text("errorMessage"),
  retryCount: int("retryCount").default(0),
  notes: text("notes"),
  // SLA fields
  slaDeadline: timestamp("slaDeadline"),
  escalated: boolean("escalated").default(false),
  escalatedAt: timestamp("escalatedAt"),
  escalatedTo: varchar("escalatedTo", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type ExternalVerification = typeof externalVerifications.$inferSelect;
export type InsertExternalVerification = typeof externalVerifications.$inferInsert;

// ─── Verification Gates (tracks which gates an application must pass) ───
export const verificationGates = mysqlTable("verification_gates", {
  id: int("id").autoincrement().primaryKey(),
  applicationId: int("applicationId").notNull(),
  gateType: mysqlEnum("gateType", ["external_verification", "field_inspection", "governor_approval", "committee_approval"]).notNull(),
  status: mysqlEnum("status", ["pending", "in_progress", "passed", "failed", "waived", "not_required"]).default("pending").notNull(),
  requiredAgencies: json("requiredAgencies"), // e.g. ["thaid", "court", "led"] for external_verification gate
  passedAt: timestamp("passedAt"),
  failedAt: timestamp("failedAt"),
  waivedById: int("waivedById"),
  waivedByName: varchar("waivedByName", { length: 255 }),
  waivedReason: text("waivedReason"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type VerificationGate = typeof verificationGates.$inferSelect;
export type InsertVerificationGate = typeof verificationGates.$inferInsert;

// ─── Recurring Inspections ───
export const recurringInspections = mysqlTable("recurring_inspections", {
  id: int("id").autoincrement().primaryKey(),
  applicationId: int("applicationId").notNull(),
  applicationNumber: varchar("applicationNumber", { length: 20 }).notNull(),
  inspectorId: int("inspectorId").notNull(),
  inspectorName: varchar("inspectorName", { length: 255 }),
  applicantId: int("applicantId").notNull(),
  applicantName: varchar("applicantName", { length: 255 }),
  frequency: mysqlEnum("frequency", ["weekly", "biweekly", "monthly", "quarterly", "yearly"]).notNull(),
  dayOfWeek: int("dayOfWeek"), // 0-6 for weekly/biweekly
  dayOfMonth: int("dayOfMonth"), // 1-31 for monthly
  startDate: timestamp("startDate").notNull(),
  endDate: timestamp("endDate"),
  nextScheduledDate: timestamp("nextScheduledDate").notNull(),
  location: text("location"),
  locationProvince: varchar("locationProvince", { length: 100 }),
  locationDistrict: varchar("locationDistrict", { length: 100 }),
  notes: text("notes"),
  isActive: boolean("isActive").default(true).notNull(),
  totalGenerated: int("totalGenerated").default(0).notNull(),
  lastGeneratedAt: timestamp("lastGeneratedAt"),
  createdById: int("createdById").notNull(),
  createdByName: varchar("createdByName", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type RecurringInspection = typeof recurringInspections.$inferSelect;
export type InsertRecurringInspection = typeof recurringInspections.$inferInsert;

// ─── Inspector Availability ───
export const inspectorAvailability = mysqlTable("inspector_availability", {
  id: int("id").autoincrement().primaryKey(),
  inspectorId: int("inspectorId").notNull(),
  inspectorName: varchar("inspectorName", { length: 255 }),
  date: timestamp("date").notNull(),
  status: mysqlEnum("status", ["available", "busy", "leave", "training", "field_work"]).default("available").notNull(),
  startTime: varchar("startTime", { length: 5 }), // HH:MM
  endTime: varchar("endTime", { length: 5 }), // HH:MM
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type InspectorAvailabilityType = typeof inspectorAvailability.$inferSelect;
export type InsertInspectorAvailability = typeof inspectorAvailability.$inferInsert;


// ─── Permit Renewals ───────────────────────────────────────────────
export const permitRenewals = mysqlTable("permit_renewals", {
  id: int("id").autoincrement().primaryKey(),
  permitId: int("permitId").notNull(),
  requestedBy: int("requestedBy").notNull(),
  reason: text("reason").notNull(),
  currentExpiryDate: timestamp("currentExpiryDate").notNull(),
  requestedExpiryDate: timestamp("requestedExpiryDate").notNull(),
  newExpiryDate: timestamp("newExpiryDate"),
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  reviewedBy: int("reviewedBy"),
  reviewedAt: timestamp("reviewedAt"),
  reviewNotes: text("reviewNotes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type PermitRenewalType = typeof permitRenewals.$inferSelect;
export type InsertPermitRenewal = typeof permitRenewals.$inferInsert;

// ─── PDPA Consent Records ──────────────────────────────────────────
export const pdpaConsents = mysqlTable("pdpa_consents", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  consentType: mysqlEnum("consentType", ["privacy_policy", "terms_of_service", "data_collection", "all"]).notNull(),
  consentVersion: varchar("consentVersion", { length: 20 }).notNull().default("1.0"),
  accepted: boolean("accepted").notNull(),
  ipAddress: varchar("ipAddress", { length: 45 }),
  userAgent: text("userAgent"),
  consentedAt: timestamp("consentedAt").defaultNow().notNull(),
  revokedAt: timestamp("revokedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type PdpaConsentType = typeof pdpaConsents.$inferSelect;
export type InsertPdpaConsent = typeof pdpaConsents.$inferInsert;

// ─── Dynamic Permit Condition Templates ───
export const permitConditionTemplates = mysqlTable("permit_condition_templates", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  serviceType: varchar("serviceType", { length: 100 }).notNull(),
  conditions: json("conditions").notNull(), // Array of { textTh: string, textEn: string }
  headerTh: varchar("headerTh", { length: 500 }).default("ผู้รับอนุญาตจะต้องปฏิบัติตามเงื่อนไขที่แนบท้ายหนังสืออนุญาตนี้"),
  headerEn: varchar("headerEn", { length: 500 }).default("The permit holder must comply with the conditions attached to this permit."),
  isDefault: boolean("isDefault").default(false).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdBy: int("createdBy"),
  updatedBy: int("updatedBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type PermitConditionTemplateType = typeof permitConditionTemplates.$inferSelect;
export type InsertPermitConditionTemplate = typeof permitConditionTemplates.$inferInsert;

// ─── Officer E-Signatures ───
export const officerSignatures = mysqlTable("officer_signatures", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  signatureUrl: text("signatureUrl").notNull(),
  signatureType: mysqlEnum("signatureType", ["draw", "upload"]).notNull(),
  isDefault: boolean("isDefault").default(true).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type OfficerSignatureType = typeof officerSignatures.$inferSelect;
export type InsertOfficerSignature = typeof officerSignatures.$inferInsert;

// ─── Email Templates ───
export const emailTemplates = mysqlTable("email_templates", {
  id: int("id").autoincrement().primaryKey(),
  templateCode: varchar("templateCode", { length: 100 }).notNull().unique(),
  category: mysqlEnum("category", [
    "status_change", "document_revision", "payment", "permit", "sla", "assignment", "system"
  ]).notNull(),
  subjectTh: varchar("subjectTh", { length: 500 }).notNull(),
  subjectEn: varchar("subjectEn", { length: 500 }).notNull(),
  bodyTh: text("bodyTh").notNull(),
  bodyEn: text("bodyEn").notNull(),
  variables: json("variables").notNull(), // string[] of available template variables e.g. ["applicationNumber", "applicantName"]
  description: text("description"),
  descriptionTh: text("descriptionTh"),
  isActive: boolean("isActive").default(true).notNull(),
  isDefault: boolean("isDefault").default(false).notNull(),
  createdBy: int("createdBy"),
  updatedBy: int("updatedBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type EmailTemplate = typeof emailTemplates.$inferSelect;
export type InsertEmailTemplate = typeof emailTemplates.$inferInsert;


// ─── CA Configurations (Admin-managed) ───
export const caConfigurations = mysqlTable("ca_configurations", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  providerType: mysqlEnum("providerType", [
    "self_signed",      // Internal PKI (Type 2 มาตรา 26)
    "thai_digital_id",  // Thai Digital ID CA (Type 3 มาตรา 26+28)
    "inet_ca",          // Internet Thailand CA (Type 3)
    "nrca",             // National Root CA of Thailand
    "custom_ca",        // Custom external CA
  ]).notNull(),
  description: text("description"),
  descriptionTh: text("descriptionTh"),
  // CA connection settings (encrypted JSON)
  endpoint: varchar("endpoint", { length: 500 }),
  apiKey: text("apiKey"),           // encrypted
  certChain: text("certChain"),     // PEM-encoded CA certificate chain
  rootCert: text("rootCert"),       // PEM-encoded root certificate
  // Signing algorithm preferences
  keyAlgorithm: mysqlEnum("keyAlgorithm", ["RSA-2048", "RSA-4096", "ECDSA-P256", "ECDSA-P384"]).default("RSA-2048").notNull(),
  hashAlgorithm: mysqlEnum("hashAlgorithm", ["SHA-256", "SHA-384", "SHA-512"]).default("SHA-256").notNull(),
  // Status
  isActive: boolean("isActive").default(false).notNull(),
  isPrimary: boolean("isPrimary").default(false).notNull(),
  // Compliance level
  complianceLevel: mysqlEnum("complianceLevel", [
    "type2_section26",    // มาตรา 26
    "type3_section26_28", // มาตรา 26 + 28
  ]).default("type2_section26").notNull(),
  // Timestamps
  lastTestedAt: timestamp("lastTestedAt"),
  testResult: mysqlEnum("testResult", ["success", "failed", "untested"]).default("untested"),
  createdBy: int("createdBy"),
  updatedBy: int("updatedBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type CaConfiguration = typeof caConfigurations.$inferSelect;
export type InsertCaConfiguration = typeof caConfigurations.$inferInsert;

// ─── User Signing Keys (personal keys per officer) ───
export const userSigningKeys = mysqlTable("user_signing_keys", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  caConfigId: int("caConfigId"), // null = self-signed
  // Key metadata
  keyAlias: varchar("keyAlias", { length: 255 }).notNull(),
  keyAlgorithm: mysqlEnum("keyAlgorithm", ["RSA-2048", "RSA-4096", "ECDSA-P256", "ECDSA-P384"]).default("RSA-2048").notNull(),
  // Public key (PEM)
  publicKey: text("publicKey").notNull(),
  // Private key (encrypted PEM — encrypted with user's passphrase)
  encryptedPrivateKey: text("encryptedPrivateKey").notNull(),
  // Certificate (if issued by CA)
  certificate: text("certificate"),          // X.509 PEM
  certificateSerial: varchar("certificateSerial", { length: 100 }),
  certificateIssuer: varchar("certificateIssuer", { length: 500 }),
  certificateExpiry: timestamp("certificateExpiry"),
  // Key fingerprint for quick lookup
  fingerprint: varchar("fingerprint", { length: 128 }).notNull(),
  // Status
  status: mysqlEnum("status", [
    "active",     // Ready to sign
    "pending_ca", // Waiting for CA to issue certificate
    "suspended",  // Temporarily disabled
    "revoked",    // Permanently revoked
    "expired",    // Certificate expired
  ]).default("active").notNull(),
  isDefault: boolean("isDefault").default(false).notNull(),
  // Source tracking
  source: mysqlEnum("source", [
    "generated",   // System-generated key pair
    "imported",    // User imported external key
    "ca_issued",   // CA issued after key request
  ]).default("generated").notNull(),
  // Revocation info
  revokedAt: timestamp("revokedAt"),
  revokedBy: int("revokedBy"),
  revocationReason: text("revocationReason"),
  // Timestamps
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type UserSigningKey = typeof userSigningKeys.$inferSelect;
export type InsertUserSigningKey = typeof userSigningKeys.$inferInsert;

// ─── Signing Key Requests (officer requests keys from admin) ───
export const signingKeyRequests = mysqlTable("signing_key_requests", {
  id: int("id").autoincrement().primaryKey(),
  requesterId: int("requesterId").notNull(),
  requesterName: varchar("requesterName", { length: 255 }),
  requesterRole: varchar("requesterRole", { length: 100 }),
  requesterDepartment: varchar("requesterDepartment", { length: 255 }),
  // Request details
  requestType: mysqlEnum("requestType", [
    "new_key",        // Request new key pair
    "ca_certificate", // Request CA-signed certificate for existing key
    "key_renewal",    // Renew expiring key/certificate
    "key_revocation", // Request key revocation
  ]).notNull(),
  purpose: text("purpose"),           // Why they need the key
  preferredAlgorithm: mysqlEnum("preferredAlgorithm", ["RSA-2048", "RSA-4096", "ECDSA-P256", "ECDSA-P384"]).default("RSA-2048"),
  preferredCaId: int("preferredCaId"), // Which CA they prefer
  // For renewal: reference to existing key
  existingKeyId: int("existingKeyId"),
  // Status
  status: mysqlEnum("status", [
    "pending",     // Waiting for admin review
    "approved",    // Admin approved, key generation in progress
    "rejected",    // Admin rejected
    "completed",   // Key/certificate issued
    "cancelled",   // Requester cancelled
  ]).default("pending").notNull(),
  // Admin review
  reviewedBy: int("reviewedBy"),
  reviewerName: varchar("reviewerName", { length: 255 }),
  reviewedAt: timestamp("reviewedAt"),
  reviewNotes: text("reviewNotes"),
  // Result: link to created key
  resultKeyId: int("resultKeyId"),
  // Timestamps
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type SigningKeyRequest = typeof signingKeyRequests.$inferSelect;
export type InsertSigningKeyRequest = typeof signingKeyRequests.$inferInsert;

// ─── Document Digital Signatures (actual signatures on documents) ───
export const documentDigitalSignatures = mysqlTable("document_digital_signatures", {
  id: int("id").autoincrement().primaryKey(),
  // What was signed
  documentType: mysqlEnum("documentType", [
    "permit",             // ใบอนุญาต
    "certificate",        // หนังสือรับรอง
    "approval_order",     // คำสั่งอนุมัติ
    "rejection_order",    // คำสั่งปฏิเสธ
    "inspection_report",  // รายงานการตรวจสอบ
    "payment_receipt",    // ใบเสร็จรับเงิน
    "official_document",  // เอกสารราชการทั่วไป
  ]).notNull(),
  documentId: int("documentId").notNull(),
  applicationId: int("applicationId"),
  // Who signed
  signerId: int("signerId").notNull(),
  signerName: varchar("signerName", { length: 255 }).notNull(),
  signerRole: varchar("signerRole", { length: 100 }),
  signerPosition: varchar("signerPosition", { length: 255 }),
  signingKeyId: int("signingKeyId").notNull(),
  // Signature data
  signatureValue: text("signatureValue").notNull(),  // Base64-encoded signature
  signatureAlgorithm: varchar("signatureAlgorithm", { length: 50 }).notNull(),
  documentHash: varchar("documentHash", { length: 128 }).notNull(), // SHA-256 hash of document
  hashAlgorithm: varchar("hashAlgorithm", { length: 20 }).default("SHA-256").notNull(),
  // Certificate info at time of signing
  certificateSerial: varchar("certificateSerial", { length: 100 }),
  certificateIssuer: varchar("certificateIssuer", { length: 500 }),
  // Verification
  verificationCode: varchar("verificationCode", { length: 50 }).notNull().unique(),
  verificationUrl: varchar("verificationUrl", { length: 500 }),
  isValid: boolean("isValid").default(true).notNull(),
  // Timestamp (RFC 3161)
  signedAt: timestamp("signedAt").defaultNow().notNull(),
  timestampToken: text("timestampToken"), // RFC 3161 timestamp token
  // Compliance
  complianceLevel: mysqlEnum("complianceLevel", [
    "type1_section9",     // มาตรา 9
    "type2_section26",    // มาตรา 26
    "type3_section26_28", // มาตรา 26 + 28
  ]).default("type2_section26").notNull(),
  // Revocation
  revokedAt: timestamp("revokedAt"),
  revokedBy: int("revokedBy"),
  revocationReason: text("revocationReason"),
  // Timestamps
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type DocumentDigitalSignature = typeof documentDigitalSignatures.$inferSelect;
export type InsertDocumentDigitalSignature = typeof documentDigitalSignatures.$inferInsert;

// ─── CRL (Certificate Revocation List) Entries ───
export const crlEntries = mysqlTable("crl_entries", {
  id: int("id").primaryKey().autoincrement(),
  signingKeyId: int("signingKeyId"),
  userId: int("userId"),
  userName: varchar("userName", { length: 255 }),
  certificateSerial: varchar("certificateSerial", { length: 255 }),
  fingerprint: varchar("fingerprint", { length: 512 }),
  caConfigId: int("caConfigId"),
  caName: varchar("caName", { length: 255 }),
  revocationReason: mysqlEnum("revocationReason", [
    "key_compromise",
    "ca_compromise",
    "affiliation_changed",
    "superseded",
    "cessation_of_operation",
    "certificate_hold",
    "privilege_withdrawn",
    "unspecified",
  ]).default("unspecified").notNull(),
  status: mysqlEnum("status", ["revoked", "hold", "reinstated"]).default("revoked").notNull(),
  revokedAt: timestamp("revokedAt").defaultNow().notNull(),
  revokedBy: int("revokedBy"),
  revokedByName: varchar("revokedByName", { length: 255 }),
  reinstatedAt: timestamp("reinstatedAt"),
  reinstatedBy: int("reinstatedBy"),
  reinstatedByName: varchar("reinstatedByName", { length: 255 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type CrlEntry = typeof crlEntries.$inferSelect;
export type InsertCrlEntry = typeof crlEntries.$inferInsert;

// ─── Bulk Key Provisioning Batches ───
export const bulkKeyBatches = mysqlTable("bulk_key_batches", {
  id: int("id").primaryKey().autoincrement(),
  batchName: varchar("batchName", { length: 255 }).notNull(),
  status: mysqlEnum("status", ["pending", "processing", "completed", "partial", "failed"]).default("pending").notNull(),
  keyAlgorithm: mysqlEnum("keyAlgorithm", ["RSA-2048", "RSA-4096", "ECDSA-P256", "ECDSA-P384"]).default("RSA-2048").notNull(),
  caConfigId: int("caConfigId"),
  caName: varchar("caName", { length: 255 }),
  totalKeys: int("totalKeys").default(0).notNull(),
  successCount: int("successCount").default(0).notNull(),
  failedCount: int("failedCount").default(0).notNull(),
  createdBy: int("createdBy").notNull(),
  createdByName: varchar("createdByName", { length: 255 }),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type BulkKeyBatch = typeof bulkKeyBatches.$inferSelect;
export type InsertBulkKeyBatch = typeof bulkKeyBatches.$inferInsert;

// ─── Bulk Key Provisioning Items ───
export const bulkKeyItems = mysqlTable("bulk_key_items", {
  id: int("id").primaryKey().autoincrement(),
  batchId: int("batchId").notNull(),
  userId: int("userId").notNull(),
  userName: varchar("userName", { length: 255 }),
  userRole: varchar("userRole", { length: 100 }),
  userDepartment: varchar("userDepartment", { length: 255 }),
  status: mysqlEnum("status", ["pending", "processing", "success", "failed", "skipped"]).default("pending").notNull(),
  signingKeyId: int("signingKeyId"),
  fingerprint: varchar("fingerprint", { length: 512 }),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type BulkKeyItem = typeof bulkKeyItems.$inferSelect;
export type InsertBulkKeyItem = typeof bulkKeyItems.$inferInsert;

// ─── CA Health Checks ───
export const caHealthChecks = mysqlTable("ca_health_checks", {
  id: int("id").primaryKey().autoincrement(),
  caConfigId: int("caConfigId").notNull(),
  caName: varchar("caName", { length: 255 }),
  status: mysqlEnum("status", ["healthy", "degraded", "down", "error"]).default("healthy").notNull(),
  latencyMs: int("latencyMs"),
  responseCode: int("responseCode"),
  errorMessage: text("errorMessage"),
  activeCertCount: int("activeCertCount").default(0),
  expiringCertCount: int("expiringCertCount").default(0),
  revokedCertCount: int("revokedCertCount").default(0),
  checkedAt: timestamp("checkedAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type CaHealthCheck = typeof caHealthChecks.$inferSelect;
export type InsertCaHealthCheck = typeof caHealthChecks.$inferInsert;

// ─── Step Duration Logs ───
export const stepDurationLogs = mysqlTable("step_duration_logs", {
  id: int("id").primaryKey().autoincrement(),
  applicationId: int("applicationId").notNull(),
  serviceType: varchar("serviceType", { length: 100 }),
  fromStatus: varchar("fromStatus", { length: 100 }).notNull(),
  toStatus: varchar("toStatus", { length: 100 }).notNull(),
  enteredAt: timestamp("enteredAt").notNull(),
  exitedAt: timestamp("exitedAt").notNull(),
  durationMs: int("durationMs").notNull(),
  officerId: int("officerId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type StepDurationLog = typeof stepDurationLogs.$inferSelect;
export type InsertStepDurationLog = typeof stepDurationLogs.$inferInsert;
