import { eq, desc, asc, and, sql, count, like, or, inArray, gte, lte, lt, isNotNull, ne, notInArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser, users, applications, applicationWorkflow, applicationDocuments,
  payments, paymentInstallments, permits, notifications, auditLogs, systemConfig,
  notificationPreferences, feedback, siteInspections, messages, applicationTemplates, cannedResponses,
  permissions, rolePermissions, orgUnits, roleChangeRequests, inspectionAttachments,
  faqCategories, faqEntries,  chatRatings, archivedConversations, autoAssignRules, verificationChecklistItems,
  documentComments, documentSignatures, slaConfigs, slaTracking, applicationAssignments, permissionTemplates,
  apiIntegrations, thaidVerifications, externalVerifications, verificationGates,
  recurringInspections, inspectorAvailability, permitRenewals, pdpaConsents, permitConditionTemplates, officerSignatures, emailTemplates,
  caConfigurations, userSigningKeys, signingKeyRequests, documentDigitalSignatures,
  crlEntries, bulkKeyBatches, bulkKeyItems, caHealthChecks, stepDurationLogs,
  type InsertCaConfiguration, type InsertUserSigningKey, type InsertSigningKeyRequest, type InsertDocumentDigitalSignature,
  type InsertCrlEntry, type InsertBulkKeyBatch, type InsertBulkKeyItem, type InsertCaHealthCheck,
  type InsertFaqCategory, type InsertFaqEntry, type InsertChatRating,
  type InsertVerificationChecklistItem, type InsertDocumentComment,
  type InsertDocumentSignature, type InsertSlaConfig, type InsertSlaTracking,
  type InsertApiIntegration, type InsertThaIDVerification,
  type InsertExternalVerification, type InsertVerificationGate,
  type InsertOfficerSignature,
  type InsertStepDurationLog,
} from "../drizzle/schema";
import { ENV } from './_core/env';
import type { ServiceType, ApplicationStatus } from "../shared/services";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try { _db = drizzle(process.env.DATABASE_URL); }
    catch (error) { console.warn("[Database] Failed to connect:", error); _db = null; }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot upsert user: database not available"); return; }
  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field]; if (value === undefined) return;
      const normalized = value ?? null; values[field] = normalized; updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
    if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
    else if (user.openId === ENV.ownerOpenId) { values.role = 'admin'; updateSet.role = 'admin'; }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) { console.error("[Database] Failed to upsert user:", error); throw error; }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ─── Application Helpers ───
function generateAppNumber() {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = (now.getMonth() + 1).toString().padStart(2, "0");
  const rand = Math.floor(Math.random() * 10000).toString().padStart(4, "0");
  return `FSS${y}${m}-${rand}`;
}

export async function createApplication(data: {
  applicantId: number; serviceType: ServiceType; applicantType?: string;
  applicantName?: string; companyName?: string; purpose?: string;
  locationProvince?: string; locationDistrict?: string; locationSubdistrict?: string;
  forestAreaName?: string; areaSize?: number; permitDuration?: number; formData?: any;
  hasAllDocuments?: boolean;
}) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  const appNumber = generateAppNumber();
  const slaDeadline = new Date(); slaDeadline.setDate(slaDeadline.getDate() + 90);
  const initialStatus = data.hasAllDocuments === false ? "pending_documents" : "submitted";
  await db.insert(applications).values({
    applicationNumber: appNumber,
    applicantId: data.applicantId,
    serviceType: data.serviceType,
    status: initialStatus,
    applicantType: (data.applicantType as any) || "individual",
    applicantName: data.applicantName,
    companyName: data.companyName,
    purpose: data.purpose,
    locationProvince: data.locationProvince,
    locationDistrict: data.locationDistrict,
    locationSubdistrict: data.locationSubdistrict,
    forestAreaName: data.forestAreaName,
    areaSize: data.areaSize?.toString(),
    permitDuration: data.permitDuration,
    formData: data.formData,
    slaDeadline,
    submittedAt: new Date(),
  });
  const [inserted] = await db.select({ id: applications.id }).from(applications).where(eq(applications.applicationNumber, appNumber)).limit(1);
  return { applicationNumber: appNumber, id: inserted?.id || 0 };
}

export async function getApplicationsByUser(userId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(applications).where(eq(applications.applicantId, userId)).orderBy(desc(applications.createdAt));
}

export async function getApplicationById(id: number) {
  const db = await getDb(); if (!db) return undefined;
  const result = await db.select().from(applications).where(eq(applications.id, id)).limit(1);
  return result[0];
}

export async function getAllApplications(filters?: { status?: string; serviceType?: string; search?: string }) {
  const db = await getDb(); if (!db) return [];
  const conditions = [];
  if (filters?.status && filters.status !== "all") conditions.push(eq(applications.status, filters.status as any));
  if (filters?.serviceType && filters.serviceType !== "all") conditions.push(eq(applications.serviceType, filters.serviceType as any));
  if (filters?.search) conditions.push(or(like(applications.applicationNumber, `%${filters.search}%`), like(applications.applicantName, `%${filters.search}%`)));
  const where = conditions.length > 0 ? and(...conditions) : undefined;
  return db.select().from(applications).where(where).orderBy(desc(applications.createdAt)).limit(200);
}

export async function updateApplicationStatus(id: number, status: ApplicationStatus, actionBy: number, actionByRole: string, actionType: string, comments?: string) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  const app = await getApplicationById(id); if (!app) throw new Error("Application not found");
  await db.update(applications).set({
    status,
    ...(status === "permit_issued" ? { completedAt: new Date() } : {}),
  }).where(eq(applications.id, id));
  await db.insert(applicationWorkflow).values({
    applicationId: id, fromStatus: app.status, toStatus: status,
    actionBy, actionByRole, actionType, comments,
  });
  return { success: true };
}

export async function getWorkflowHistory(applicationId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(applicationWorkflow).where(eq(applicationWorkflow.applicationId, applicationId)).orderBy(desc(applicationWorkflow.createdAt));
}

// ─── Payment Helpers ───
function generatePaymentNumber() {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = (now.getMonth() + 1).toString().padStart(2, "0");
  const rand = Math.floor(Math.random() * 10000).toString().padStart(4, "0");
  return `PAY${y}${m}-${rand}`;
}

export async function createPayment(data: {
  applicationId: number; feeAmount: number; royaltyAmount: number;
  compensationAmount: number; installmentPlan?: boolean; totalInstallments?: number;
}) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  const total = data.feeAmount + data.royaltyAmount + data.compensationAmount;
  const paymentNumber = generatePaymentNumber();
  await db.insert(payments).values({
    applicationId: data.applicationId, paymentNumber, totalAmount: total.toString(),
    feeAmount: data.feeAmount.toString(), royaltyAmount: data.royaltyAmount.toString(),
    compensationAmount: data.compensationAmount.toString(),
    installmentPlan: data.installmentPlan || false,
    totalInstallments: data.totalInstallments || 1,
  });
  return { paymentNumber, totalAmount: total };
}

export async function getPaymentsByUser(userId: number) {
  const db = await getDb(); if (!db) return [];
  const userApps = await db.select({ id: applications.id }).from(applications).where(eq(applications.applicantId, userId));
  if (userApps.length === 0) return [];
  const appIds = userApps.map(a => a.id);
  return db.select().from(payments).where(inArray(payments.applicationId, appIds)).orderBy(desc(payments.createdAt));
}

export async function getPaymentByApplication(applicationId: number) {
  const db = await getDb(); if (!db) return undefined;
  const result = await db.select().from(payments).where(eq(payments.applicationId, applicationId)).limit(1);
  return result[0];
}

// ─── Notification Helpers ───
export async function createNotification(data: {
  userId: number; type: string; titleTh: string; titleEn: string;
  messageTh: string; messageEn: string; relatedApplicationId?: number;
}) {
  const db = await getDb(); if (!db) return;
  await db.insert(notifications).values({
    userId: data.userId, type: data.type as any,
    titleTh: data.titleTh, titleEn: data.titleEn,
    messageTh: data.messageTh, messageEn: data.messageEn,
    relatedApplicationId: data.relatedApplicationId,
  });
}

export async function getNotificationsByUser(userId: number, role?: string) {
  const db = await getDb(); if (!db) return [];
  // Officers/admins see all their notifications
  if (role && role !== 'user' && role !== 'citizen') {
    return db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt)).limit(50);
  }
  // Citizens: only see notifications related to their own applications
  const userApps = await db.select({ id: applications.id })
    .from(applications)
    .where(eq(applications.applicantId, userId));
  const userAppIds = userApps.map(a => a.id);
  if (userAppIds.length === 0) return [];
  return db.select().from(notifications)
    .where(and(
      eq(notifications.userId, userId),
      or(
        inArray(notifications.relatedApplicationId, userAppIds),
        sql`${notifications.relatedApplicationId} IS NULL` // system-wide notifications
      )
    ))
    .orderBy(desc(notifications.createdAt)).limit(50);
}

export async function markNotificationRead(id: number) {
  const db = await getDb(); if (!db) return;
  await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, id));
}

export async function markAllNotificationsRead(userId: number) {
  const db = await getDb(); if (!db) return;
  await db.update(notifications).set({ isRead: true }).where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
}

export async function getUnreadNotificationCount(userId: number, role?: string) {
  const db = await getDb(); if (!db) return 0;
  // Officers/admins see all their unread count
  if (role && role !== 'user' && role !== 'citizen') {
    const result = await db.select({ count: count() }).from(notifications).where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
    return result[0]?.count || 0;
  }
  // Citizens: only count unread from their own applications
  const userApps = await db.select({ id: applications.id })
    .from(applications)
    .where(eq(applications.applicantId, userId));
  const userAppIds = userApps.map(a => a.id);
  if (userAppIds.length === 0) return 0;
  const result = await db.select({ count: count() }).from(notifications)
    .where(and(
      eq(notifications.userId, userId),
      eq(notifications.isRead, false),
      or(
        inArray(notifications.relatedApplicationId, userAppIds),
        sql`${notifications.relatedApplicationId} IS NULL`
      )
    ));
  return result[0]?.count || 0;
}

// ─── Permit Helpers ───
export async function getPermitsByUser(userId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(permits).where(eq(permits.holderId, userId)).orderBy(desc(permits.createdAt));
}

export async function getAllPermits() {
  const db = await getDb(); if (!db) return [];
  return db.select().from(permits).orderBy(desc(permits.createdAt)).limit(200);
}

export async function getAllPermitsFiltered(filters?: {
  serviceType?: string;
  status?: string;
  search?: string;
}) {
  const db = await getDb(); if (!db) return [];
  const conditions = [];
  if (filters?.serviceType && filters.serviceType !== "all") conditions.push(eq(permits.serviceType, filters.serviceType));
  if (filters?.status && filters.status !== "all") conditions.push(eq(permits.status, filters.status as any));
  if (filters?.search) conditions.push(or(like(permits.permitNumber, `%${filters.search}%`), like(permits.holderName, `%${filters.search}%`)));
  const where = conditions.length > 0 ? and(...conditions) : undefined;
  return db.select().from(permits).where(where).orderBy(desc(permits.createdAt)).limit(200);
}

// ─── Dashboard Helpers ───
export async function getDashboardStats() {
  const db = await getDb(); if (!db) return { total: 0, pending: 0, approved: 0, permits: 0, revenue: 0 };
  const [totalResult] = await db.select({ count: count() }).from(applications);
  const [pendingResult] = await db.select({ count: count() }).from(applications).where(
    inArray(applications.status, ["submitted", "under_review", "governor_review", "committee_review"])
  );
  const [approvedResult] = await db.select({ count: count() }).from(applications).where(
    inArray(applications.status, ["permit_issued", "payment_completed", "committee_approved", "governor_approved", "officer_approved"])
  );
  const [permitResult] = await db.select({ count: count() }).from(permits);
  const [revenueResult] = await db.select({ total: sql<number>`COALESCE(SUM(totalAmount), 0)` }).from(payments).where(eq(payments.status, "completed"));
  return {
    total: totalResult?.count || 0,
    pending: pendingResult?.count || 0,
    approved: approvedResult?.count || 0,
    permits: permitResult?.count || 0,
    revenue: Number(revenueResult?.total) || 0,
  };
}

export async function getApplicationsByServiceType() {
  const db = await getDb(); if (!db) return [];
  return db.select({ serviceType: applications.serviceType, count: count() })
    .from(applications).groupBy(applications.serviceType);
}

export async function getMonthlyApplicationTrend() {
  const db = await getDb(); if (!db) return [];
  return db.select({
    month: sql<string>`DATE_FORMAT(createdAt, '%Y-%m')`,
    count: count(),
  }).from(applications).groupBy(sql`DATE_FORMAT(createdAt, '%Y-%m')`).orderBy(sql`DATE_FORMAT(createdAt, '%Y-%m')`).limit(12);
}

// ─── Audit Log Helpers ───
export async function createAuditLog(data: {
  userId?: number; userName?: string; action: string; resource: string;
  resourceId?: string; details?: any; ipAddress?: string; userAgent?: string;
}) {
  const db = await getDb(); if (!db) return;
  await db.insert(auditLogs).values(data);
}

export async function getAuditLogs(limit = 100) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(limit);
}

export async function getPermissionAuditLogs(limit = 200) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(auditLogs)
    .where(sql`${auditLogs.resource} = 'role_permission'`)
    .orderBy(desc(auditLogs.createdAt))
    .limit(limit);
}

// ─── Permission Templates ───
export async function getPermissionTemplates() {
  const db = await getDb(); if (!db) return [];
  return db.select().from(permissionTemplates).orderBy(permissionTemplates.name);
}

export async function getPermissionTemplateById(id: number) {
  const db = await getDb(); if (!db) return null;
  const rows = await db.select().from(permissionTemplates).where(eq(permissionTemplates.id, id)).limit(1);
  return rows[0] || null;
}

export async function createPermissionTemplate(data: {
  name: string; nameTh?: string; description?: string; descriptionTh?: string;
  tier?: string; permissions: string[]; isDefault?: boolean; createdBy?: number;
}) {
  const db = await getDb(); if (!db) return null;
  const [result] = await db.insert(permissionTemplates).values({
    name: data.name, nameTh: data.nameTh, description: data.description,
    descriptionTh: data.descriptionTh, tier: data.tier,
    permissions: data.permissions, isDefault: data.isDefault ?? false,
    createdBy: data.createdBy,
  });
  return { id: result.insertId };
}

export async function updatePermissionTemplate(id: number, data: {
  name?: string; nameTh?: string; description?: string; descriptionTh?: string;
  tier?: string; permissions?: string[]; isDefault?: boolean;
}) {
  const db = await getDb(); if (!db) return;
  const updates: Record<string, any> = {};
  if (data.name !== undefined) updates.name = data.name;
  if (data.nameTh !== undefined) updates.nameTh = data.nameTh;
  if (data.description !== undefined) updates.description = data.description;
  if (data.descriptionTh !== undefined) updates.descriptionTh = data.descriptionTh;
  if (data.tier !== undefined) updates.tier = data.tier;
  if (data.permissions !== undefined) updates.permissions = data.permissions;
  if (data.isDefault !== undefined) updates.isDefault = data.isDefault;
  await db.update(permissionTemplates).set(updates).where(eq(permissionTemplates.id, id));
}

export async function deletePermissionTemplate(id: number) {
  const db = await getDb(); if (!db) return;
  await db.delete(permissionTemplates).where(eq(permissionTemplates.id, id));
}

export async function applyPermissionTemplate(roleId: string, templateId: number) {
  const db = await getDb(); if (!db) return { added: 0, removed: 0 };
  const template = await getPermissionTemplateById(templateId);
  if (!template) throw new Error('Template not found');
  const templatePerms = template.permissions as string[];
  
  // Get current permissions for this role
  const currentPerms = await db.select().from(rolePermissions)
    .where(eq(rolePermissions.roleId, roleId));
  const currentCodes = new Set(currentPerms.map(p => p.permissionCode));
  const targetCodes = new Set(templatePerms);
  
  // Determine what to add and remove
  const toAdd = templatePerms.filter(c => !currentCodes.has(c));
  const toRemove = currentPerms.filter(p => !targetCodes.has(p.permissionCode)).map(p => p.permissionCode);
  
  // Apply changes
  for (const code of toAdd) {
    await db.insert(rolePermissions).values({ roleId, permissionCode: code }).onDuplicateKeyUpdate({ set: { roleId } });
  }
  for (const code of toRemove) {
    await db.delete(rolePermissions).where(
      and(eq(rolePermissions.roleId, roleId), eq(rolePermissions.permissionCode, code))
    );
  }
  
  return { added: toAdd.length, removed: toRemove.length, toAdd, toRemove };
}

export async function getAuditLogsFiltered(filters: {
  action?: string; resource?: string; userId?: number;
  search?: string; limit?: number; offset?: number;
  startDate?: Date; endDate?: Date;
}) {
  const db = await getDb(); if (!db) return { logs: [], total: 0 };
  const conditions: any[] = [];
  if (filters.action) conditions.push(eq(auditLogs.action, filters.action));
  if (filters.resource) conditions.push(eq(auditLogs.resource, filters.resource));
  if (filters.userId) conditions.push(eq(auditLogs.userId, filters.userId));
  if (filters.search) conditions.push(sql`(${auditLogs.userName} LIKE ${`%${filters.search}%`} OR ${auditLogs.resourceId} LIKE ${`%${filters.search}%`})`);
  if (filters.startDate) conditions.push(sql`${auditLogs.createdAt} >= ${filters.startDate}`);
  if (filters.endDate) conditions.push(sql`${auditLogs.createdAt} <= ${filters.endDate}`);
  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
  const [logs, countResult] = await Promise.all([
    db.select().from(auditLogs).where(whereClause).orderBy(desc(auditLogs.createdAt)).limit(filters.limit || 50).offset(filters.offset || 0),
    db.select({ count: sql<number>`count(*)` }).from(auditLogs).where(whereClause),
  ]);
  return { logs, total: Number(countResult[0]?.count || 0) };
}

// ─── User Management Helpers ───
export async function getAllUsers() {
  const db = await getDb(); if (!db) return [];
  return db.select().from(users).orderBy(desc(users.createdAt));
}

export async function createUser(data: {
  name: string;
  email?: string;
  phone?: string;
  citizenId?: string;
  role: string;
  department?: string;
  position?: string;
  province?: string;
  orgUnitCode?: string;
  regionCode?: string;
  division?: string;
  regionalOffice?: string;
  isCentralOfficer?: boolean;
}) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  const openId = `manual-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  await db.insert(users).values({
    openId,
    name: data.name,
    email: data.email || null,
    phone: data.phone || null,
    citizenId: data.citizenId || null,
    role: data.role as any,
    department: data.department || null,
    position: data.position || null,
    province: data.province || null,
    orgUnitCode: data.orgUnitCode || null,
    regionCode: data.regionCode || null,
    division: data.division || null,
    regionalOffice: data.regionalOffice || null,
    isCentralOfficer: data.isCentralOfficer || false,
    isActive: true,
    lastSignedIn: new Date(),
  });
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

export async function updateUserRole(userId: number, role: string) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  await db.update(users).set({ role: role as any }).where(eq(users.id, userId));
}

export async function updateUserStatus(userId: number, isActive: boolean) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  await db.update(users).set({ isActive }).where(eq(users.id, userId));
}

// ─── System Config Helpers ───
export async function getSystemConfigs() {
  const db = await getDb(); if (!db) return [];
  return db.select().from(systemConfig);
}

export async function upsertSystemConfig(key: string, value: string, description?: string, updatedBy?: number) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  await db.insert(systemConfig).values({ configKey: key, configValue: value, description, updatedBy })
    .onDuplicateKeyUpdate({ set: { configValue: value, description, updatedBy } });
}

// ─── Document Helpers ───
export async function addDocument(data: {
  applicationId: number; documentType: string; fileName: string;
  fileUrl: string; fileKey: string; fileSize?: number; mimeType?: string; uploadedBy: number;
}) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  await db.insert(applicationDocuments).values(data);
  return { success: true };
}

export async function getDocumentsByApplication(applicationId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(applicationDocuments)
    .where(and(eq(applicationDocuments.applicationId, applicationId), eq(applicationDocuments.isLatest, true)))
    .orderBy(desc(applicationDocuments.createdAt));
}

export async function deleteDocument(id: number) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  await db.delete(applicationDocuments).where(eq(applicationDocuments.id, id));
  return { success: true };
}

export async function uploadNewDocumentVersion(data: {
  applicationId: number; documentType: string; fileName: string;
  fileUrl: string; fileKey: string; fileSize?: number; mimeType?: string; uploadedBy: number;
  parentDocumentId: number;
}) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  // Get the parent document to determine version number
  const [parent] = await db.select().from(applicationDocuments).where(eq(applicationDocuments.id, data.parentDocumentId));
  if (!parent) throw new Error("Parent document not found");
  const newVersion = (parent.versionNumber || 1) + 1;
  // Mark old latest as not latest (all versions of this doc type for this app)
  await db.update(applicationDocuments)
    .set({ isLatest: false })
    .where(and(
      eq(applicationDocuments.applicationId, data.applicationId),
      eq(applicationDocuments.documentType, data.documentType),
      eq(applicationDocuments.isLatest, true)
    ));
  // Insert new version
  await db.insert(applicationDocuments).values({
    applicationId: data.applicationId,
    documentType: data.documentType,
    fileName: data.fileName,
    fileUrl: data.fileUrl,
    fileKey: data.fileKey,
    fileSize: data.fileSize,
    mimeType: data.mimeType,
    uploadedBy: data.uploadedBy,
    versionNumber: newVersion,
    parentDocumentId: data.parentDocumentId,
    isLatest: true,
  });
  return { success: true, versionNumber: newVersion };
}

export async function getDocumentVersionHistory(applicationId: number, documentType: string) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(applicationDocuments)
    .where(and(
      eq(applicationDocuments.applicationId, applicationId),
      eq(applicationDocuments.documentType, documentType)
    ))
    .orderBy(desc(applicationDocuments.versionNumber));
}

// ─── Export Helpers ───
export async function getAllApplicationsForExport() {
  const db = await getDb(); if (!db) return [];
  return db.select().from(applications).orderBy(desc(applications.createdAt));
}

export async function getAllPaymentsForExport() {
  const db = await getDb(); if (!db) return [];
  return db.select().from(payments).orderBy(desc(payments.createdAt));
}

export async function getAllPermitsForExport() {
  const db = await getDb(); if (!db) return [];
  return db.select().from(permits).orderBy(desc(permits.createdAt));
}

// ─── Qualification Verification Helpers ───
// ─── Activity Timeline Helpers ───
export async function getApplicationTimeline(applicationId: number) {
  const db = await getDb(); if (!db) return [];
  const workflowEvents = await db.select({
    id: applicationWorkflow.id,
    action: applicationWorkflow.actionType,
    fromStatus: applicationWorkflow.fromStatus,
    toStatus: applicationWorkflow.toStatus,
    comment: applicationWorkflow.comments,
    actorRole: applicationWorkflow.actionByRole,
    actionBy: applicationWorkflow.actionBy,
    createdAt: applicationWorkflow.createdAt,
  }).from(applicationWorkflow)
    .where(eq(applicationWorkflow.applicationId, applicationId))
    .orderBy(applicationWorkflow.createdAt);

  // Enrich with user names
  const actorIds = Array.from(new Set(workflowEvents.map(e => e.actionBy).filter(Boolean)));
  let actorMap: Record<number, string> = {};
  if (actorIds.length > 0) {
    const actors = await db.select({ id: users.id, name: users.name }).from(users).where(inArray(users.id, actorIds));
    actorMap = Object.fromEntries(actors.map(a => [a.id, a.name || `User #${a.id}`]));
  }

  return workflowEvents.map(e => ({
    id: e.id,
    action: e.action,
    fromStatus: e.fromStatus,
    toStatus: e.toStatus,
    comment: e.comment,
    actorName: actorMap[e.actionBy] || null,
    actorRole: e.actorRole,
    createdAt: e.createdAt,
  }));
}

// ─── Reports Helpers ───
export async function getReportsByProvince() {
  const db = await getDb(); if (!db) return [];
  return db.select({
    province: applications.locationProvince,
    count: count(),
  }).from(applications)
    .where(sql`${applications.locationProvince} IS NOT NULL AND ${applications.locationProvince} != ''`)
    .groupBy(applications.locationProvince)
    .orderBy(desc(count()));
}

export async function getReportsByStatus() {
  const db = await getDb(); if (!db) return [];
  return db.select({
    status: applications.status,
    count: count(),
  }).from(applications).groupBy(applications.status);
}

export async function getReportsByMonth(startDate?: string, endDate?: string) {
  const db = await getDb(); if (!db) return [];
  let whereClause = "1=1";
  if (startDate) { whereClause += ` AND \`createdAt\` >= '${startDate}'`; }
  if (endDate) { whereClause += ` AND \`createdAt\` <= '${endDate}'`; }
  const rows = await db.execute(sql.raw(
    `SELECT DATE_FORMAT(createdAt, '%Y-%m') as month, COUNT(*) as count FROM applications WHERE ${whereClause} GROUP BY DATE_FORMAT(createdAt, '%Y-%m') ORDER BY month`
  ));
  return (Array.isArray(rows) && Array.isArray(rows[0]) ? rows[0] : []) as { month: string; count: number }[];
}

export async function getReportsByServiceAndProvince() {
  const db = await getDb(); if (!db) return [];
  return db.select({
    serviceType: applications.serviceType,
    province: applications.locationProvince,
    count: count(),
  }).from(applications)
    .groupBy(applications.serviceType, applications.locationProvince)
    .orderBy(desc(count()));
}

export async function getRevenueByMonth(startDate?: string, endDate?: string) {
  const db = await getDb(); if (!db) return [];
  let whereClause = "1=1";
  if (startDate) { whereClause += ` AND \`createdAt\` >= '${startDate}'`; }
  if (endDate) { whereClause += ` AND \`createdAt\` <= '${endDate}'`; }
  const rows = await db.execute(sql.raw(
    `SELECT DATE_FORMAT(createdAt, '%Y-%m') as month, COALESCE(SUM(totalAmount), 0) as total, COUNT(*) as count FROM payments WHERE ${whereClause} GROUP BY DATE_FORMAT(createdAt, '%Y-%m') ORDER BY month`
  ));
  return (Array.isArray(rows) && Array.isArray(rows[0]) ? rows[0] : []) as { month: string; total: number; count: number }[];
}

export async function getReportSummary() {
  const db = await getDb(); if (!db) return { totalApplications: 0, totalPermits: 0, totalRevenue: 0, avgProcessingDays: 0, approvalRate: 0 };
  const [totalApps] = await db.select({ count: count() }).from(applications);
  const [totalPermits] = await db.select({ count: count() }).from(permits);
  const [totalRevenue] = await db.select({ total: sql<number>`COALESCE(SUM(totalAmount), 0)` }).from(payments).where(eq(payments.status, "completed"));
  const [approved] = await db.select({ count: count() }).from(applications).where(
    inArray(applications.status, ["permit_issued", "payment_completed", "committee_approved", "governor_approved", "officer_approved"])
  );
  const [rejected] = await db.select({ count: count() }).from(applications).where(eq(applications.status, "rejected"));
  const total = (approved?.count || 0) + (rejected?.count || 0);
  const approvalRate = total > 0 ? Math.round(((approved?.count || 0) / total) * 100) : 0;
  return {
    totalApplications: totalApps?.count || 0,
    totalPermits: totalPermits?.count || 0,
    totalRevenue: Number(totalRevenue?.total) || 0,
    avgProcessingDays: 45, // mock average
    approvalRate,
  };
}

export async function updateQualificationResult(applicationId: number, result: any) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  await db.update(applications).set({
    qualificationVerified: true,
    qualificationResult: result,
  }).where(eq(applications.id, applicationId));
  return { success: true };
}

// ─── Executive Analytics Helpers ───
export async function getExecutiveKPIs() {
  const db = await getDb();
  if (!db) return { totalApplications: 0, totalPermits: 0, totalRevenue: 0, avgProcessingDays: 0, approvalRate: 0, pendingCount: 0, thisMonthApps: 0, lastMonthApps: 0, thisMonthRevenue: 0, lastMonthRevenue: 0 };

  const [totalApps] = await db.select({ count: count() }).from(applications);
  const [totalPermits] = await db.select({ count: count() }).from(permits);
  const [totalRevenue] = await db.select({ total: sql<number>`COALESCE(SUM(totalAmount), 0)` }).from(payments).where(eq(payments.status, "completed"));
  const [pendingCount] = await db.select({ count: count() }).from(applications).where(
    inArray(applications.status, ["submitted", "under_review", "additional_docs_required", "governor_review", "committee_review"])
  );
  const [approved] = await db.select({ count: count() }).from(applications).where(
    inArray(applications.status, ["permit_issued", "payment_completed", "committee_approved", "governor_approved", "officer_approved"])
  );
  const [rejected] = await db.select({ count: count() }).from(applications).where(eq(applications.status, "rejected"));
  const total = (approved?.count || 0) + (rejected?.count || 0);
  const approvalRate = total > 0 ? Math.round(((approved?.count || 0) / total) * 100) : 0;

  // This month vs last month
  const now = new Date();
  const thisMonthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthStart = `${lastMonth.getFullYear()}-${String(lastMonth.getMonth() + 1).padStart(2, "0")}-01`;
  const lastMonthEnd = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;

  const thisMonthRows = await db.execute(sql.raw(
    `SELECT COUNT(*) as count FROM applications WHERE createdAt >= '${thisMonthStart}'`
  ));
  const lastMonthRows = await db.execute(sql.raw(
    `SELECT COUNT(*) as count FROM applications WHERE createdAt >= '${lastMonthStart}' AND createdAt < '${lastMonthEnd}'`
  ));
  const thisMonthRevRows = await db.execute(sql.raw(
    `SELECT COALESCE(SUM(totalAmount), 0) as total FROM payments WHERE status = 'completed' AND createdAt >= '${thisMonthStart}'`
  ));
  const lastMonthRevRows = await db.execute(sql.raw(
    `SELECT COALESCE(SUM(totalAmount), 0) as total FROM payments WHERE status = 'completed' AND createdAt >= '${lastMonthStart}' AND createdAt < '${lastMonthEnd}'`
  ));

  const extractVal = (rows: any, field: string) => {
    const arr = Array.isArray(rows) && Array.isArray(rows[0]) ? rows[0] : [];
    return arr.length > 0 ? Number(arr[0][field]) || 0 : 0;
  };

  return {
    totalApplications: totalApps?.count || 0,
    totalPermits: totalPermits?.count || 0,
    totalRevenue: Number(totalRevenue?.total) || 0,
    avgProcessingDays: 45,
    approvalRate,
    pendingCount: pendingCount?.count || 0,
    thisMonthApps: extractVal(thisMonthRows, "count"),
    lastMonthApps: extractVal(lastMonthRows, "count"),
    thisMonthRevenue: extractVal(thisMonthRevRows, "total"),
    lastMonthRevenue: extractVal(lastMonthRevRows, "total"),
  };
}

export async function getTopOfficers(limit = 10) {
  const db = await getDb(); if (!db) return [];
  const rows = await db.execute(sql.raw(
    `SELECT aw.actionBy, u.name, u.role, COUNT(*) as processedCount
     FROM application_workflow aw
     LEFT JOIN users u ON aw.actionBy = u.id
     WHERE aw.actionByRole IN ('officer','governor','committee','admin')
     GROUP BY aw.actionBy, u.name, u.role
     ORDER BY processedCount DESC
     LIMIT ${limit}`
  ));
  return (Array.isArray(rows) && Array.isArray(rows[0]) ? rows[0] : []) as { actionBy: number; name: string; role: string; processedCount: number }[];
}

export async function getYearlyComparison() {
  const db = await getDb(); if (!db) return [];
  const rows = await db.execute(sql.raw(
    `SELECT YEAR(createdAt) as year, MONTH(createdAt) as month, COUNT(*) as count
     FROM applications
     WHERE createdAt >= DATE_SUB(NOW(), INTERVAL 2 YEAR)
     GROUP BY YEAR(createdAt), MONTH(createdAt)
     ORDER BY year, month`
  ));
  return (Array.isArray(rows) && Array.isArray(rows[0]) ? rows[0] : []) as { year: number; month: number; count: number }[];
}

export async function getSLACompliance() {
  const db = await getDb(); if (!db) return { onTime: 0, overdue: 0, total: 0, complianceRate: 0 };
  const [total] = await db.select({ count: count() }).from(applications).where(
    inArray(applications.status, ["permit_issued", "rejected", "payment_completed"])
  );
  // Mock SLA compliance (in real system, compare completedAt vs slaDeadline)
  const totalCount = total?.count || 0;
  const onTime = Math.round(totalCount * 0.85);
  const overdue = totalCount - onTime;
  return {
    onTime,
    overdue,
    total: totalCount,
    complianceRate: totalCount > 0 ? Math.round((onTime / totalCount) * 100) : 0,
  };
}

// ===== Province-based Tenant Helpers =====
export async function getAllApplicationsFiltered(filters?: {
  status?: string;
  serviceType?: string;
  search?: string;
  province?: string;
  userProvince?: string | null;
  isCentralOfficer?: boolean;
}) {
  const db = await getDb(); if (!db) return [];
  const conditions = [];
  if (filters?.status && filters.status !== "all") conditions.push(eq(applications.status, filters.status as any));
  if (filters?.serviceType && filters.serviceType !== "all") conditions.push(eq(applications.serviceType, filters.serviceType as any));
  if (filters?.search) conditions.push(or(like(applications.applicationNumber, `%${filters.search}%`), like(applications.applicantName, `%${filters.search}%`)));
  // Province-based tenant filtering
  if (filters?.province && filters.province !== "all") {
    conditions.push(eq(applications.locationProvince, filters.province));
  } else if (!filters?.isCentralOfficer && filters?.userProvince) {
    // Non-central officers can only see their province
    conditions.push(eq(applications.locationProvince, filters.userProvince));
  }
  const where = conditions.length > 0 ? and(...conditions) : undefined;
  return db.select().from(applications).where(where).orderBy(desc(applications.createdAt)).limit(200);
}

export async function getDistinctProvinces() {
  const db = await getDb(); if (!db) return [];
  const rows = await db.execute(sql.raw(
    `SELECT DISTINCT locationProvince FROM applications WHERE locationProvince IS NOT NULL AND locationProvince != '' ORDER BY locationProvince`
  ));
  return (Array.isArray(rows) && Array.isArray(rows[0]) ? rows[0] : []).map((r: any) => r.locationProvince) as string[];
}

export async function updateUserCentralOfficer(userId: number, isCentralOfficer: boolean) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  await db.update(users).set({ isCentralOfficer }).where(eq(users.id, userId));
}

export async function updateUserProvince(userId: number, province: string | null) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  await db.update(users).set({ province }).where(eq(users.id, userId));
}

export async function updateUserDivision(userId: number, division: string | null) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  await db.update(users).set({ division }).where(eq(users.id, userId));
}

export async function updateUserRegionalOffice(userId: number, regionalOffice: string | null) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  await db.update(users).set({ regionalOffice }).where(eq(users.id, userId));
}

export async function getDashboardStatsFiltered(province?: string | null, isCentralOfficer?: boolean) {
  const db = await getDb(); if (!db) return { total: 0, pending: 0, approved: 0, permits: 0, revenue: 0 };
  const provFilter = (!isCentralOfficer && province) ? sql` AND ${applications.locationProvince} = ${province}` : sql``;
  const [totalResult] = await db.select({ count: count() }).from(applications).where(
    (!isCentralOfficer && province) ? eq(applications.locationProvince, province) : undefined
  );
  const pendingConditions = [inArray(applications.status, ["submitted", "under_review", "governor_review", "committee_review"])];
  if (!isCentralOfficer && province) pendingConditions.push(eq(applications.locationProvince, province));
  const [pendingResult] = await db.select({ count: count() }).from(applications).where(and(...pendingConditions));
  const approvedConditions = [inArray(applications.status, ["permit_issued", "payment_completed", "committee_approved", "governor_approved", "officer_approved"])];
  if (!isCentralOfficer && province) approvedConditions.push(eq(applications.locationProvince, province));
  const [approvedResult] = await db.select({ count: count() }).from(applications).where(and(...approvedConditions));
  const [permitResult] = await db.select({ count: count() }).from(permits);
  const [revenueResult] = await db.select({ total: sql<number>`COALESCE(SUM(totalAmount), 0)` }).from(payments).where(eq(payments.status, "completed"));
  return {
    total: totalResult?.count || 0,
    pending: pendingResult?.count || 0,
    approved: approvedResult?.count || 0,
    permits: permitResult?.count || 0,
    revenue: Number(revenueResult?.total) || 0,
  };
}

// ===== Dashboard Report Filtered =====
export async function getApplicationsByServiceTypeFiltered(province?: string | null, isCentral?: boolean) {
  const db = await getDb(); if (!db) return [];
  const conditions: any[] = [];
  if (!isCentral && province) conditions.push(eq(applications.locationProvince, province));
  return db.select({ serviceType: applications.serviceType, count: count() })
    .from(applications)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .groupBy(applications.serviceType);
}

export async function getMonthlyTrendFiltered(province?: string | null, isCentral?: boolean) {
  const db = await getDb(); if (!db) return [];
  const provWhere = (!isCentral && province) ? `AND locationProvince = '${province}'` : '';
  const rows = await db.execute(sql.raw(
    `SELECT DATE_FORMAT(createdAt, '%Y-%m') as month, COUNT(*) as count FROM applications WHERE 1=1 ${provWhere} GROUP BY DATE_FORMAT(createdAt, '%Y-%m') ORDER BY month DESC LIMIT 12`
  ));
  return (Array.isArray(rows) && Array.isArray(rows[0]) ? rows[0] : []) as { month: string; count: number }[];
}

export async function getReportsByStatusFiltered(province?: string | null, isCentral?: boolean) {
  const db = await getDb(); if (!db) return [];
  const conditions: any[] = [];
  if (!isCentral && province) conditions.push(eq(applications.locationProvince, province));
  return db.select({ status: applications.status, count: count() })
    .from(applications)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .groupBy(applications.status);
}

export async function getReportsByProvinceFiltered(province?: string | null, isCentral?: boolean) {
  const db = await getDb(); if (!db) return [];
  const conditions: any[] = [sql`${applications.locationProvince} IS NOT NULL AND ${applications.locationProvince} != ''`];
  if (!isCentral && province) conditions.push(eq(applications.locationProvince, province));
  return db.select({ province: applications.locationProvince, count: count() })
    .from(applications)
    .where(and(...conditions))
    .groupBy(applications.locationProvince)
    .orderBy(desc(count()));
}

export async function getServiceByProvinceFiltered(province?: string | null, isCentral?: boolean) {
  const db = await getDb(); if (!db) return [];
  const conditions: any[] = [];
  if (!isCentral && province) conditions.push(eq(applications.locationProvince, province));
  return db.select({
    serviceType: applications.serviceType,
    province: applications.locationProvince,
    status: applications.status,
    count: count(),
  }).from(applications)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .groupBy(applications.serviceType, applications.locationProvince, applications.status)
    .orderBy(desc(count()));
}

// ===== User Profile =====
export async function getUserProfile(userId: number) {
  const db = await getDb();
  if (!db) return null;
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return user || null;
}

export async function updateUserProfile(userId: number, data: {
  name?: string;
  email?: string;
  phone?: string;
  citizenId?: string;
  department?: string;
  position?: string;
  province?: string;
  preferredLanguage?: string;
  avatarUrl?: string;
  address?: string;
  organization?: string;
}) {
  const db = await getDb();
  if (!db) return null;
  await db.update(users).set(data).where(eq(users.id, userId));
  const [updated] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return updated;
}

export async function getUserLoginHistory(userId: number) {
  const db = await getDb();
  if (!db) return [];
  const logs = await db.select({
    id: auditLogs.id,
    action: auditLogs.action,
    ipAddress: auditLogs.ipAddress,
    userAgent: auditLogs.userAgent,
    createdAt: auditLogs.createdAt,
  }).from(auditLogs)
    .where(and(eq(auditLogs.userId, userId), eq(auditLogs.action, "login")))
    .orderBy(desc(auditLogs.createdAt))
    .limit(20);
  return logs;
}

export async function getUserActivityStats(userId: number) {
  const db = await getDb();
  if (!db) return { totalApplications: 0, totalPermits: 0, totalPayments: 0 };
  const [appCount] = await db.select({ count: sql<number>`COUNT(*)` }).from(applications).where(eq(applications.applicantId, userId));
  const [permitCount] = await db.select({ count: sql<number>`COUNT(*)` }).from(permits).where(eq(permits.holderId, userId));
  const [paymentCount] = await db.select({ count: sql<number>`COUNT(*)` }).from(payments);
  return {
    totalApplications: appCount?.count || 0,
    totalPermits: permitCount?.count || 0,
    totalPayments: paymentCount?.count || 0,
  };
}

// ─── Notification Preferences Helpers ───
export async function getNotificationPreferences(userId: number) {
  const db = await getDb(); if (!db) return null;
  const [pref] = await db.select().from(notificationPreferences).where(eq(notificationPreferences.userId, userId)).limit(1);
  return pref || null;
}

export async function upsertNotificationPreferences(userId: number, data: Partial<{
  emailEnabled: boolean;
  smsEnabled: boolean;
  inAppEnabled: boolean;
  lineNotifyEnabled: boolean;
  lineNotifyToken: string | null;
  statusChangeNotify: boolean;
  paymentNotify: boolean;
  permitExpiryNotify: boolean;
  slaWarningNotify: boolean;
  documentRequestNotify: boolean;
  emailAddress: string | null;
  phoneNumber: string | null;
}>) {
  const db = await getDb(); if (!db) return null;
  const existing = await getNotificationPreferences(userId);
  if (existing) {
    await db.update(notificationPreferences).set(data).where(eq(notificationPreferences.userId, userId));
    return { ...existing, ...data };
  } else {
    const [result] = await db.insert(notificationPreferences).values({ userId, ...data } as any);
    return { id: result.insertId, userId, ...data };
  }
}

// ─── Feedback Helpers ───
export async function createFeedback(data: {
  applicationId: number;
  userId: number;
  rating: number;
  comment?: string;
  serviceType?: string;
  category?: string;
  isAnonymous?: boolean;
}) {
  const db = await getDb(); if (!db) return null;
  const [result] = await db.insert(feedback).values(data as any);
  return { id: result.insertId, ...data };
}

export async function getFeedbackByApplication(applicationId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(feedback).where(eq(feedback.applicationId, applicationId)).orderBy(desc(feedback.createdAt));
}

export async function getFeedbackByUser(userId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(feedback).where(eq(feedback.userId, userId)).orderBy(desc(feedback.createdAt));
}

export async function getAllFeedback(limit = 100) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(feedback).orderBy(desc(feedback.createdAt)).limit(limit);
}

export async function getFeedbackStats() {
  const db = await getDb(); if (!db) return { total: 0, avgRating: 0, distribution: {} as Record<number, number> };
  const [totalResult] = await db.select({ count: count(), avg: sql<number>`COALESCE(AVG(rating), 0)` }).from(feedback);
  const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  const distRows = await db.select({ rating: feedback.rating, count: count() }).from(feedback).groupBy(feedback.rating);
  for (const row of distRows) {
    distribution[row.rating] = row.count;
  }
  return {
    total: totalResult?.count || 0,
    avgRating: Number(totalResult?.avg || 0),
    distribution,
  };
}

// ─── Site Inspection Helpers ───
export async function createSiteInspection(data: {
  applicationId: number; applicationNumber: string;
  inspectorId: number; inspectorName?: string;
  applicantId: number; applicantName?: string;
  scheduledDate: Date; scheduledEndDate?: Date;
  location?: string; locationProvince?: string; locationDistrict?: string;
  notes?: string;
}) {
  const db = await getDb(); if (!db) return null;
  const result = await db.insert(siteInspections).values(data);
  return result[0].insertId;
}

export async function getSiteInspectionsByApplication(applicationId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(siteInspections).where(eq(siteInspections.applicationId, applicationId)).orderBy(desc(siteInspections.scheduledDate));
}

export async function getSiteInspectionsByInspector(inspectorId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(siteInspections).where(eq(siteInspections.inspectorId, inspectorId)).orderBy(desc(siteInspections.scheduledDate));
}

export async function getSiteInspectionsByApplicant(applicantId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(siteInspections).where(eq(siteInspections.applicantId, applicantId)).orderBy(desc(siteInspections.scheduledDate));
}

export async function getAllSiteInspections(filters?: {
  status?: string; province?: string; search?: string;
  startDate?: Date; endDate?: Date; limit?: number; offset?: number;
}) {
  const db = await getDb(); if (!db) return { inspections: [], total: 0 };
  const conditions: any[] = [];
  if (filters?.status) conditions.push(eq(siteInspections.status, filters.status as any));
  if (filters?.province) conditions.push(eq(siteInspections.locationProvince, filters.province));
  if (filters?.search) conditions.push(or(
    like(siteInspections.applicationNumber, `%${filters.search}%`),
    like(siteInspections.applicantName, `%${filters.search}%`),
    like(siteInspections.inspectorName, `%${filters.search}%`),
  ));
  if (filters?.startDate) conditions.push(gte(siteInspections.scheduledDate, filters.startDate));
  if (filters?.endDate) conditions.push(lte(siteInspections.scheduledDate, filters.endDate));
  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
  const [inspections, countResult] = await Promise.all([
    db.select().from(siteInspections).where(whereClause).orderBy(desc(siteInspections.scheduledDate)).limit(filters?.limit || 50).offset(filters?.offset || 0),
    db.select({ count: sql<number>`count(*)` }).from(siteInspections).where(whereClause),
  ]);
  return { inspections, total: Number(countResult[0]?.count || 0) };
}

export async function updateSiteInspection(id: number, data: {
  status?: string; result?: string; resultNotes?: string;
  resultPhotos?: any; completedAt?: Date;
  scheduledDate?: Date; scheduledEndDate?: Date;
  notes?: string; location?: string;
  locationLat?: number; locationLng?: number;
  signatureUrl?: string; signedByName?: string; signedAt?: Date;
}) {
  const db = await getDb(); if (!db) return;
  const updateData: any = { ...data };
  await db.update(siteInspections).set(updateData).where(eq(siteInspections.id, id));
}

export async function getSiteInspectionById(id: number) {
  const db = await getDb(); if (!db) return null;
  const rows = await db.select().from(siteInspections).where(eq(siteInspections.id, id)).limit(1);
  return rows[0] || null;
}

export async function getUpcomingInspections(days = 7) {
  const db = await getDb(); if (!db) return [];
  const now = new Date();
  const future = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  return db.select().from(siteInspections)
    .where(and(
      gte(siteInspections.scheduledDate, now),
      lte(siteInspections.scheduledDate, future),
      or(eq(siteInspections.status, "scheduled"), eq(siteInspections.status, "confirmed")),
    ))
    .orderBy(siteInspections.scheduledDate);
}

// ─── Inspection Statistics ───
export async function getInspectionStats() {
  const db = await getDb(); if (!db) return { total: 0, byStatus: [], byResult: [], byProvince: [], monthlyTrend: [] };
  const [totalResult, byStatus, byResult, byProvince, monthlyTrend] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(siteInspections),
    db.select({
      status: siteInspections.status,
      count: sql<number>`count(*)`,
    }).from(siteInspections).groupBy(siteInspections.status),
    db.select({
      result: siteInspections.result,
      count: sql<number>`count(*)`,
    }).from(siteInspections).where(eq(siteInspections.status, "completed")).groupBy(siteInspections.result),
    db.select({
      province: siteInspections.locationProvince,
      count: sql<number>`count(*)`,
      passed: sql<number>`SUM(CASE WHEN result = 'passed' THEN 1 ELSE 0 END)`,
      failed: sql<number>`SUM(CASE WHEN result = 'failed' THEN 1 ELSE 0 END)`,
      conditional: sql<number>`SUM(CASE WHEN result = 'conditional' THEN 1 ELSE 0 END)`,
    }).from(siteInspections).where(eq(siteInspections.status, "completed")).groupBy(siteInspections.locationProvince),
    db.select({
      month: sql<string>`DATE_FORMAT(scheduledDate, '%Y-%m')`,
      count: sql<number>`count(*)`,
      completed: sql<number>`SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END)`,
    }).from(siteInspections).groupBy(sql`DATE_FORMAT(scheduledDate, '%Y-%m')`).orderBy(sql`DATE_FORMAT(scheduledDate, '%Y-%m')`),
  ]);
  return {
    total: Number(totalResult[0]?.count || 0),
    byStatus: byStatus.map(r => ({ status: r.status, count: Number(r.count) })),
    byResult: byResult.map(r => ({ result: r.result, count: Number(r.count) })),
    byProvince: byProvince.map(r => ({
      province: r.province || "ไม่ระบุ",
      count: Number(r.count),
      passed: Number(r.passed || 0),
      failed: Number(r.failed || 0),
      conditional: Number(r.conditional || 0),
    })),
    monthlyTrend: monthlyTrend.map(r => ({
      month: r.month,
      count: Number(r.count),
      completed: Number(r.completed || 0),
    })),
  };
}

// ─── Inspection Export ───
export async function getInspectionsForExport(filters?: {
  status?: string; province?: string; result?: string;
  startDate?: Date; endDate?: Date;
}) {
  const db = await getDb(); if (!db) return [];
  const conditions: any[] = [];
  if (filters?.status) conditions.push(eq(siteInspections.status, filters.status as any));
  if (filters?.province) conditions.push(eq(siteInspections.locationProvince, filters.province));
  if (filters?.result) conditions.push(eq(siteInspections.result, filters.result as any));
  if (filters?.startDate) conditions.push(gte(siteInspections.scheduledDate, filters.startDate));
  if (filters?.endDate) conditions.push(lte(siteInspections.scheduledDate, filters.endDate));
  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
  return db.select().from(siteInspections).where(whereClause).orderBy(desc(siteInspections.scheduledDate));
}

// ─── Inspection Reminder ───
export async function getInspectionsNeedingReminder(hoursAhead = 24) {
  const db = await getDb(); if (!db) return [];
  const now = new Date();
  const future = new Date(now.getTime() + hoursAhead * 60 * 60 * 1000);
  return db.select().from(siteInspections)
    .where(and(
      gte(siteInspections.scheduledDate, now),
      lte(siteInspections.scheduledDate, future),
      or(eq(siteInspections.status, "scheduled"), eq(siteInspections.status, "confirmed")),
    ))
    .orderBy(siteInspections.scheduledDate);
}

// ─── Messages / Chat ───

export async function sendMessage(data: {
  conversationKey: string;
  applicationId?: number;
  senderId: number;
  senderName?: string;
  senderRole?: string;
  receiverId?: number;
  content: string;
  messageType?: "text" | "file" | "system";
  fileUrl?: string;
  fileName?: string;
}) {
  const db = await getDb(); if (!db) return null;
  const [result] = await db.insert(messages).values({
    conversationKey: data.conversationKey,
    applicationId: data.applicationId || null,
    senderId: data.senderId,
    senderName: data.senderName || null,
    senderRole: data.senderRole || null,
    receiverId: data.receiverId || null,
    content: data.content,
    messageType: data.messageType || "text",
    fileUrl: data.fileUrl || null,
    fileName: data.fileName || null,
  });
  return result.insertId;
}

export async function getMessagesByConversation(conversationKey: string, limit = 50, offset = 0) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(messages)
    .where(eq(messages.conversationKey, conversationKey))
    .orderBy(desc(messages.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getConversationsForUser(userId: number) {
  const db = await getDb(); if (!db) return [];
  // Get user's own application IDs
  const userApps = await db.select({ id: applications.id })
    .from(applications)
    .where(eq(applications.applicantId, userId));
  const userAppIds = userApps.map(a => a.id);

  if (userAppIds.length === 0) return [];

  // Build conversationKey patterns for user's apps (e.g. "app-123" prefix)
  const appKeyPatterns = userAppIds.map(id => `app-${id}`);

  // Get distinct conversations where:
  // 1. User is sender or receiver, AND
  // 2. The conversation is linked to one of the user's own applications
  //    (via applicationId column OR conversationKey starting with app-{appId})
  const rows = await db.select({
    conversationKey: messages.conversationKey,
    applicationId: messages.applicationId,
    lastMessage: sql<string>`(SELECT content FROM messages m2 WHERE m2.conversationKey = messages.conversationKey ORDER BY m2.createdAt DESC LIMIT 1)`,
    lastMessageAt: sql<Date>`MAX(messages.createdAt)`,
    unreadCount: sql<number>`SUM(CASE WHEN messages.receiverId = ${userId} AND messages.readAt IS NULL THEN 1 ELSE 0 END)`,
  }).from(messages)
    .where(and(
      or(eq(messages.senderId, userId), eq(messages.receiverId, userId)),
      or(
        inArray(messages.applicationId, userAppIds),
        // Match conversationKey patterns like "app-123", "app-123-xxx"
        sql`(${sql.join(appKeyPatterns.map(p => sql`messages.conversationKey = ${p} OR messages.conversationKey LIKE ${p + '-%'}`), sql` OR `)})`
      )
    ))
    .groupBy(messages.conversationKey, messages.applicationId)
    .orderBy(desc(sql`MAX(messages.createdAt)`));
  return rows;
}

export async function markMessagesAsRead(conversationKey: string, userId: number) {
  const db = await getDb(); if (!db) return;
  await db.update(messages)
    .set({ readAt: new Date() })
    .where(and(
      eq(messages.conversationKey, conversationKey),
      eq(messages.receiverId, userId),
      sql`readAt IS NULL`
    ));
}

export async function getUnreadMessageCount(userId: number) {
  const db = await getDb(); if (!db) return 0;
  // Get user's own application IDs to scope unread count
  const userApps = await db.select({ id: applications.id })
    .from(applications)
    .where(eq(applications.applicantId, userId));
  const userAppIds = userApps.map(a => a.id);
  if (userAppIds.length === 0) return 0;

  const appKeyPatterns = userAppIds.map(id => `app-${id}`);
  const [result] = await db.select({ count: sql<number>`count(*)` })
    .from(messages)
    .where(and(
      eq(messages.receiverId, userId),
      sql`readAt IS NULL`,
      or(
        inArray(messages.applicationId, userAppIds),
        sql`(${sql.join(appKeyPatterns.map(p => sql`messages.conversationKey = ${p} OR messages.conversationKey LIKE ${p + '-%'}`), sql` OR `)})`
      )
    ));
  return Number(result?.count || 0);
}

export async function getConversationParticipants(conversationKey: string) {
  const db = await getDb(); if (!db) return [];
  const rows = await db.selectDistinct({
    userId: messages.senderId,
    name: messages.senderName,
    role: messages.senderRole,
  }).from(messages)
    .where(eq(messages.conversationKey, conversationKey));
  return rows;
}

// ─── Province-based Chat for Officers ───
export async function getConversationsForOfficer(userId: number, userProvince: string | null, isCentralOfficer: boolean) {
  const db = await getDb(); if (!db) return [];
  // Central officers see all conversations linked to applications
  // Province officers see only conversations linked to applications in their province
  // Also include direct conversations where officer is sender/receiver
  if (isCentralOfficer) {
    // Central: see all app-based conversations + own direct conversations
    const rows = await db.select({
      conversationKey: messages.conversationKey,
      applicationId: messages.applicationId,
      lastMessage: sql<string>`(SELECT content FROM messages m2 WHERE m2.conversationKey = messages.conversationKey ORDER BY m2.createdAt DESC LIMIT 1)`,
      lastMessageAt: sql<Date>`MAX(messages.createdAt)`,
      unreadCount: sql<number>`SUM(CASE WHEN messages.receiverId = ${userId} AND messages.readAt IS NULL THEN 1 ELSE 0 END)`,
      senderName: sql<string>`(SELECT senderName FROM messages m3 WHERE m3.conversationKey = messages.conversationKey AND m3.senderRole IN ('citizen','EXT-CITIZEN','EXT-BUSINESS-REP') ORDER BY m3.createdAt DESC LIMIT 1)`,
      province: sql<string>`(SELECT a.locationProvince FROM applications a WHERE a.id = messages.applicationId LIMIT 1)`,
    }).from(messages)
      .groupBy(messages.conversationKey, messages.applicationId)
      .orderBy(desc(sql`MAX(messages.createdAt)`));
    return rows;
  } else if (userProvince) {
    // Province officer: see conversations for apps in their province + own direct conversations
    const rows = await db.select({
      conversationKey: messages.conversationKey,
      applicationId: messages.applicationId,
      lastMessage: sql<string>`(SELECT content FROM messages m2 WHERE m2.conversationKey = messages.conversationKey ORDER BY m2.createdAt DESC LIMIT 1)`,
      lastMessageAt: sql<Date>`MAX(messages.createdAt)`,
      unreadCount: sql<number>`SUM(CASE WHEN messages.receiverId = ${userId} AND messages.readAt IS NULL THEN 1 ELSE 0 END)`,
      senderName: sql<string>`(SELECT senderName FROM messages m3 WHERE m3.conversationKey = messages.conversationKey AND m3.senderRole IN ('citizen','EXT-CITIZEN','EXT-BUSINESS-REP') ORDER BY m3.createdAt DESC LIMIT 1)`,
      province: sql<string>`(SELECT a.locationProvince FROM applications a WHERE a.id = messages.applicationId LIMIT 1)`,
    }).from(messages)
      .where(or(
        // Direct conversations
        or(eq(messages.senderId, userId), eq(messages.receiverId, userId)),
        // App-based conversations where app is in officer's province
        sql`messages.applicationId IN (SELECT id FROM applications WHERE locationProvince = ${userProvince})`
      ))
      .groupBy(messages.conversationKey, messages.applicationId)
      .orderBy(desc(sql`MAX(messages.createdAt)`));
    return rows;
  }
  // Fallback: only own conversations
  return getConversationsForUser(userId);
}

export async function getUnreadCountForOfficer(userId: number, userProvince: string | null, isCentralOfficer: boolean) {
  const db = await getDb(); if (!db) return 0;
  if (isCentralOfficer) {
    // Central officers: count all unread messages where they could be receiver
    const [result] = await db.select({ count: sql<number>`count(*)` })
      .from(messages)
      .where(and(eq(messages.receiverId, userId), sql`readAt IS NULL`));
    return Number(result?.count || 0);
  } else if (userProvince) {
    // Province officers: count unread from their province apps + direct messages
    const [result] = await db.select({ count: sql<number>`count(*)` })
      .from(messages)
      .where(and(
        eq(messages.receiverId, userId),
        sql`readAt IS NULL`,
        or(
          sql`messages.applicationId IS NULL`,
          sql`messages.applicationId IN (SELECT id FROM applications WHERE locationProvince = ${userProvince})`
        )
      ));
    return Number(result?.count || 0);
  }
  return getUnreadMessageCount(userId);
}

/** Check if an officer can access a specific conversation based on province */
export async function canOfficerAccessConversation(conversationKey: string, userProvince: string | null, isCentralOfficer: boolean): Promise<boolean> {
  if (isCentralOfficer) return true;
  if (!userProvince) return false;
  const db = await getDb(); if (!db) return false;
  // Check if conversation is linked to an application
  const [msg] = await db.select({ applicationId: messages.applicationId })
    .from(messages)
    .where(eq(messages.conversationKey, conversationKey))
    .limit(1);
  if (!msg?.applicationId) return true; // Non-app conversations are accessible
  // Check if the application is in the officer's province
  const [app] = await db.select({ locationProvince: applications.locationProvince })
    .from(applications)
    .where(eq(applications.id, msg.applicationId))
    .limit(1);
  return app?.locationProvince === userProvince;
}

// ─── Auto-assign Helpers (Role-based Routing) ───

/** Get officers matching criteria with workload info */
export async function getOfficersForAssignment(opts?: {
  province?: string | null;
  role?: string | null;
  division?: string | null;
  regionalOffice?: string | null;
}) {
  const db = await getDb(); if (!db) return [];
  const conditions: any[] = [eq(users.isActive, true)];

  // Filter by role if specified, otherwise get all officer roles
  if (opts?.role) {
    conditions.push(eq(users.role, opts.role as any));
  } else {
    // Get all officer-capable roles
    conditions.push(sql`${users.role} NOT IN ('user', 'RFD-EXT-CITIZEN', 'RFD-EXT-BUSINESS')`);
  }

  // Filter by division (HQ officers)
  if (opts?.division) {
    conditions.push(eq(users.division, opts.division));
  }

  // Filter by regional office (Regional officers)
  if (opts?.regionalOffice) {
    conditions.push(eq(users.regionalOffice, opts.regionalOffice));
  }

  // Filter by province
  if (opts?.province) {
    conditions.push(
      or(
        eq(users.province, opts.province),
        eq(users.isCentralOfficer, true)
      )!
    );
  }

  // Single query with LEFT JOIN to count workload — avoids N+1
  const officers = await db.select({
    id: users.id,
    name: users.name,
    role: users.role,
    province: users.province,
    division: users.division,
    regionalOffice: users.regionalOffice,
    isCentralOfficer: users.isCentralOfficer,
    workload: sql<number>`COALESCE((
      SELECT COUNT(*) FROM ${applications}
      WHERE ${applications.currentOfficerId} = ${users.id}
      AND ${applications.status} IN ('submitted', 'under_review', 'additional_docs_required', 'officer_approved')
    ), 0)`.as('workload'),
  }).from(users).where(and(...conditions))
    .orderBy(sql`workload ASC`);

  return officers.map(o => ({ ...o, workload: Number(o.workload) || 0 }));
}

/** Assign application to a specific officer and record assignment */
export async function assignApplicationToOfficer(
  applicationId: number,
  officerId: number,
  opts?: {
    assignedBy?: "system" | "manual";
    assignedByUserId?: number;
    matchedRuleId?: number;
    workflowStep?: string;
    notes?: string;
  }
) {
  const db = await getDb(); if (!db) throw new Error("Database not available");

  // Get officer info
  const [officer] = await db.select({
    name: users.name,
    role: users.role,
    division: users.division,
    regionalOffice: users.regionalOffice,
  }).from(users).where(eq(users.id, officerId));

  // Update application
  await db.update(applications).set({
    currentOfficerId: officerId,
    assignedAt: new Date(),
  }).where(eq(applications.id, applicationId));

  // Mark previous active assignments as reassigned
  await db.update(applicationAssignments).set({
    status: "reassigned",
    completedAt: new Date(),
  }).where(
    and(
      eq(applicationAssignments.applicationId, applicationId),
      eq(applicationAssignments.status, "active")
    )
  );

  // Create assignment record
  await db.insert(applicationAssignments).values({
    applicationId,
    assignedUserId: officerId,
    assignedUserName: officer?.name || null,
    assignedRole: officer?.role || null,
    assignedDivision: officer?.division || null,
    assignedRegionalOffice: officer?.regionalOffice || null,
    workflowStep: opts?.workflowStep || null,
    assignedBy: opts?.assignedBy || "manual",
    assignedByUserId: opts?.assignedByUserId || null,
    matchedRuleId: opts?.matchedRuleId || null,
    notes: opts?.notes || null,
  });
}

/** Get matching routing rules for an application */
export async function getMatchingRoutingRules(opts: {
  province?: string | null;
  serviceType?: string | null;
  workflowStep?: string | null;
}) {
  const db = await getDb(); if (!db) return [];
  const rules = await db.select().from(autoAssignRules)
    .where(eq(autoAssignRules.isActive, true))
    .orderBy(desc(autoAssignRules.priority));

  // Score and filter rules by match quality
  return rules.filter(rule => {
    if (rule.province && rule.province !== opts.province) return false;
    if (rule.serviceType && rule.serviceType !== opts.serviceType) return false;
    if (rule.workflowStep && rule.workflowStep !== opts.workflowStep) return false;
    return true;
  }).sort((a, b) => {
    // More specific rules first (more non-null criteria = higher priority)
    const scoreA = (a.province ? 1 : 0) + (a.serviceType ? 1 : 0) + (a.workflowStep ? 1 : 0) + a.priority;
    const scoreB = (b.province ? 1 : 0) + (b.serviceType ? 1 : 0) + (b.workflowStep ? 1 : 0) + b.priority;
    return scoreB - scoreA;
  });
}

/** Auto-assign application using routing rules engine */
export async function autoAssignApplication(applicationId: number, opts?: {
  workflowStep?: string;
  assignedByUserId?: number;
}) {
  const app = await getApplicationById(applicationId);
  if (!app) throw new Error("Application not found");

  // Step 1: Find matching routing rules
  const rules = await getMatchingRoutingRules({
    province: app.locationProvince,
    serviceType: app.serviceType,
    workflowStep: opts?.workflowStep || app.status,
  });

  // Step 2: Try each rule in priority order
  for (const rule of rules) {
    // If rule specifies a specific user
    if (rule.routingStrategy === "specific_user" && rule.assignToUserId) {
      await assignApplicationToOfficer(applicationId, rule.assignToUserId, {
        assignedBy: "system",
        assignedByUserId: opts?.assignedByUserId,
        matchedRuleId: rule.id,
        workflowStep: opts?.workflowStep || app.status,
        notes: `Matched rule: ${rule.ruleName || rule.id}`,
      });
      return { officerId: rule.assignToUserId, officerName: rule.assignToUserName, ruleId: rule.id, ruleName: rule.ruleName };
    }

    // Role-based routing: find officers matching the rule criteria
    const officers = await getOfficersForAssignment({
      province: rule.province || app.locationProvince,
      role: rule.assignToRole || undefined,
      division: rule.assignToDivision || undefined,
      regionalOffice: rule.assignToRegionalOffice || undefined,
    });

    if (officers.length > 0) {
      // Select officer based on strategy
      let selected = officers[0]; // least_loaded (already sorted)
      if (rule.routingStrategy === "round_robin") {
        // Get the last assigned officer for this rule and pick the next one
        const db = await getDb();
        if (db) {
          const [lastAssignment] = await db.select({ assignedUserId: applicationAssignments.assignedUserId })
            .from(applicationAssignments)
            .where(eq(applicationAssignments.matchedRuleId, rule.id))
            .orderBy(desc(applicationAssignments.assignedAt))
            .limit(1);
          if (lastAssignment) {
            const lastIdx = officers.findIndex(o => o.id === lastAssignment.assignedUserId);
            selected = officers[(lastIdx + 1) % officers.length];
          }
        }
      }

      await assignApplicationToOfficer(applicationId, selected.id, {
        assignedBy: "system",
        assignedByUserId: opts?.assignedByUserId,
        matchedRuleId: rule.id,
        workflowStep: opts?.workflowStep || app.status,
        notes: `Matched rule: ${rule.ruleName || rule.id} (${rule.routingStrategy})`,
      });
      return { officerId: selected.id, officerName: selected.name, ruleId: rule.id, ruleName: rule.ruleName };
    }
  }

  // Step 3: Fallback — no rules matched, use province-based least-loaded
  const fallbackOfficers = await getOfficersForAssignment({ province: app.locationProvince });
  if (fallbackOfficers.length > 0) {
    const selected = fallbackOfficers[0];
    await assignApplicationToOfficer(applicationId, selected.id, {
      assignedBy: "system",
      assignedByUserId: opts?.assignedByUserId,
      workflowStep: opts?.workflowStep || app.status,
      notes: "Fallback: province-based least-loaded (no matching rules)",
    });
    return { officerId: selected.id, officerName: selected.name, ruleId: null, ruleName: null };
  }

  return null;
}

/** Get unassigned applications */
export async function getUnassignedApplications() {
  const db = await getDb(); if (!db) return [];
  return db.select().from(applications).where(
    and(
      sql`${applications.currentOfficerId} IS NULL`,
      inArray(applications.status, ["submitted", "under_review"] as any)
    )
  ).orderBy(applications.createdAt);
}

/** Get assignment history for an application */
export async function getAssignmentHistory(applicationId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(applicationAssignments)
    .where(eq(applicationAssignments.applicationId, applicationId))
    .orderBy(desc(applicationAssignments.assignedAt));
}

/** Get active assignments for a specific officer */
export async function getOfficerActiveAssignments(userId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select({
    assignment: applicationAssignments,
    applicationNumber: applications.applicationNumber,
    applicantName: applications.applicantName,
    serviceType: applications.serviceType,
    status: applications.status,
    locationProvince: applications.locationProvince,
  }).from(applicationAssignments)
    .innerJoin(applications, eq(applicationAssignments.applicationId, applications.id))
    .where(
      and(
        eq(applicationAssignments.assignedUserId, userId),
        eq(applicationAssignments.status, "active")
      )
    )
    .orderBy(desc(applicationAssignments.assignedAt));
}

/** Complete an assignment (when workflow step is done) */
export async function completeAssignment(applicationId: number, workflowStep?: string) {
  const db = await getDb(); if (!db) return;
  const conditions: any[] = [
    eq(applicationAssignments.applicationId, applicationId),
    eq(applicationAssignments.status, "active"),
  ];
  if (workflowStep) conditions.push(eq(applicationAssignments.workflowStep, workflowStep));
  await db.update(applicationAssignments).set({
    status: "completed",
    completedAt: new Date(),
  }).where(and(...conditions));
}

/** Get all officers with their workload summary */
export async function getOfficerWorkloadSummary() {
  const db = await getDb(); if (!db) return [];
  const officers = await db.select({
    id: users.id,
    name: users.name,
    role: users.role,
    province: users.province,
    division: users.division,
    regionalOffice: users.regionalOffice,
    isCentralOfficer: users.isCentralOfficer,
  }).from(users).where(
    and(
      eq(users.isActive, true),
      sql`${users.role} NOT IN ('user', 'RFD-EXT-CITIZEN', 'RFD-EXT-BUSINESS')`
    )
  );

  const result = [];
  for (const officer of officers) {
    const [activeCount] = await db.select({ count: count() }).from(applicationAssignments).where(
      and(
        eq(applicationAssignments.assignedUserId, officer.id),
        eq(applicationAssignments.status, "active")
      )
    );
    const [completedCount] = await db.select({ count: count() }).from(applicationAssignments).where(
      and(
        eq(applicationAssignments.assignedUserId, officer.id),
        eq(applicationAssignments.status, "completed")
      )
    );
    result.push({
      ...officer,
      activeAssignments: activeCount?.count || 0,
      completedAssignments: completedCount?.count || 0,
    });
  }
  return result.sort((a, b) => a.activeAssignments - b.activeAssignments);
}

// ─── SLA Escalation Helpers ───
export async function getApplicationsNearingSLA() {
  const db = await getDb(); if (!db) return [];
  const now = new Date();
  // Get applications that have SLA deadline and are still in progress
  const rows = await db.select({
    id: applications.id,
    applicationNumber: applications.applicationNumber,
    applicantName: applications.applicantName,
    serviceType: applications.serviceType,
    status: applications.status,
    slaDeadline: applications.slaDeadline,
    currentOfficerId: applications.currentOfficerId,
    locationProvince: applications.locationProvince,
    createdAt: applications.createdAt,
  }).from(applications).where(
    and(
      sql`${applications.slaDeadline} IS NOT NULL`,
      inArray(applications.status, [
        "submitted", "under_review", "additional_docs_required",
        "officer_approved", "governor_review", "committee_review",
        "payment_pending",
      ] as any)
    )
  ).orderBy(applications.slaDeadline);

  return rows.map(app => {
    const deadline = app.slaDeadline ? new Date(app.slaDeadline).getTime() : 0;
    const created = new Date(app.createdAt).getTime();
    const totalDuration = deadline - created;
    const elapsed = now.getTime() - created;
    const percentUsed = totalDuration > 0 ? Math.round((elapsed / totalDuration) * 100) : 0;
    const daysRemaining = deadline ? Math.ceil((deadline - now.getTime()) / (1000 * 60 * 60 * 24)) : 0;
    let slaLevel: "normal" | "warning" | "critical" | "overdue" = "normal";
    if (percentUsed >= 100) slaLevel = "overdue";
    else if (percentUsed >= 90) slaLevel = "critical";
    else if (percentUsed >= 75) slaLevel = "warning";
    return { ...app, percentUsed, daysRemaining, slaLevel };
  });
}

export async function getAdminAndSupervisorIds() {
  const db = await getDb(); if (!db) return [];
  const admins = await db.select({ id: users.id, name: users.name }).from(users).where(
    and(eq(users.role, "admin"), eq(users.isActive, true))
  );
  return admins;
}

// ─── Application Template Helpers ───
// applicationTemplates already imported at top

export async function saveApplicationTemplate(data: {
  userId: number;
  name: string;
  serviceType: string;
  formData: any;
  applicantType?: string;
  locationProvince?: string;
}) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  const [result] = await db.insert(applicationTemplates).values({
    userId: data.userId,
    name: data.name,
    serviceType: data.serviceType,
    formData: data.formData,
    applicantType: data.applicantType || "individual",
    locationProvince: data.locationProvince,
  });
  return result.insertId;
}

export async function getTemplatesByUser(userId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(applicationTemplates)
    .where(eq(applicationTemplates.userId, userId))
    .orderBy(desc(applicationTemplates.updatedAt));
}

export async function getTemplateById(id: number) {
  const db = await getDb(); if (!db) return undefined;
  const [result] = await db.select().from(applicationTemplates).where(eq(applicationTemplates.id, id));
  return result;
}

export async function deleteTemplate(id: number) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  await db.delete(applicationTemplates).where(eq(applicationTemplates.id, id));
}

export async function updateTemplate(id: number, data: { name?: string; formData?: any }) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  const updateSet: Record<string, any> = {};
  if (data.name !== undefined) updateSet.name = data.name;
  if (data.formData !== undefined) updateSet.formData = data.formData;
  if (Object.keys(updateSet).length > 0) {
    await db.update(applicationTemplates).set(updateSet).where(eq(applicationTemplates.id, id));
  }
}

// ─── Batch Document Verification Helper ───
export async function getApplicationsForBatchVerification(ids: number[]) {
  const db = await getDb(); if (!db) return [];
  return db.select({
    id: applications.id,
    applicationNumber: applications.applicationNumber,
    applicantName: applications.applicantName,
    applicantType: applications.applicantType,
    serviceType: applications.serviceType,
    qualificationVerified: applications.qualificationVerified,
    qualificationResult: applications.qualificationResult,
    formData: applications.formData,
  }).from(applications).where(inArray(applications.id, ids));
}

// ===== Officer Performance Dashboard =====
export async function getOfficerPerformanceStats() {
  const db = await getDb(); if (!db) return [];
  const rows = await db.execute(sql.raw(
    `SELECT 
       aw.actionBy as officerId,
       u.name as officerName,
       u.role,
       u.province,
       COUNT(*) as totalActions,
       COUNT(DISTINCT aw.applicationId) as uniqueApplications,
       SUM(CASE WHEN aw.actionType IN ('approve','officer_approve','governor_approve','committee_approve') THEN 1 ELSE 0 END) as approvedCount,
       SUM(CASE WHEN aw.actionType = 'reject' THEN 1 ELSE 0 END) as rejectedCount,
       SUM(CASE WHEN aw.actionType IN ('review','request_docs','assign') THEN 1 ELSE 0 END) as reviewedCount,
       MIN(aw.createdAt) as firstAction,
       MAX(aw.createdAt) as lastAction
     FROM application_workflow aw
     LEFT JOIN users u ON aw.actionBy = u.id
     WHERE aw.actionByRole IN ('officer','admin','governor','committee')
       AND aw.actionBy IS NOT NULL
     GROUP BY aw.actionBy, u.name, u.role, u.province
     ORDER BY totalActions DESC`
  ));
  return (Array.isArray(rows) && Array.isArray(rows[0]) ? rows[0] : []) as any[];
}

export async function getOfficerActionTimeline(officerId: number) {
  const db = await getDb(); if (!db) return [];
  const rows = await db.execute(sql.raw(
    `SELECT 
       DATE(aw.createdAt) as actionDate,
       COUNT(*) as actionCount
     FROM application_workflow aw
     WHERE aw.actionBy = ${officerId}
     GROUP BY DATE(aw.createdAt)
     ORDER BY actionDate DESC
     LIMIT 30`
  ));
  return (Array.isArray(rows) && Array.isArray(rows[0]) ? rows[0] : []) as { actionDate: string; actionCount: number }[];
}

export async function getOfficerActionBreakdown(officerId: number) {
  const db = await getDb(); if (!db) return [];
  const rows = await db.execute(sql.raw(
    `SELECT 
       aw.actionType as action,
       COUNT(*) as count
     FROM application_workflow aw
     WHERE aw.actionBy = ${officerId}
     GROUP BY aw.actionType
     ORDER BY count DESC`
  ));
  return (Array.isArray(rows) && Array.isArray(rows[0]) ? rows[0] : []) as { action: string; count: number }[];
}

// ===== Canned Responses =====
export async function getCannedResponses() {
  const db = await getDb(); if (!db) return [];
  return db.select().from(cannedResponses).orderBy(asc(cannedResponses.sortOrder));
}

export async function createCannedResponse(data: { title: string; content: string; category?: string; createdBy?: number }) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  const [result] = await db.insert(cannedResponses).values({
    title: data.title,
    content: data.content,
    category: data.category || "general",
    createdBy: data.createdBy,
  });
  return { id: result.insertId };
}

export async function updateCannedResponse(id: number, data: { title?: string; content?: string; category?: string }) {
  const db = await getDb(); if (!db) return;
  const updateSet: Record<string, unknown> = {};
  if (data.title) updateSet.title = data.title;
  if (data.content) updateSet.content = data.content;
  if (data.category) updateSet.category = data.category;
  if (Object.keys(updateSet).length > 0) {
    await db.update(cannedResponses).set(updateSet).where(eq(cannedResponses.id, id));
  }
}

export async function deleteCannedResponse(id: number) {
  const db = await getDb(); if (!db) return;
  await db.delete(cannedResponses).where(eq(cannedResponses.id, id));
}

// ===== Scheduled Reports =====
export async function getScheduledReportData() {
  const db = await getDb();
  if (!db) return { weekly: null, monthly: null };

  const now = new Date();
  
  // Weekly data (last 7 days)
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const weekStart = `${weekAgo.getFullYear()}-${String(weekAgo.getMonth() + 1).padStart(2, "0")}-${String(weekAgo.getDate()).padStart(2, "0")}`;
  
  const weeklyAppsRows = await db.execute(sql.raw(
    `SELECT COUNT(*) as newApps,
       SUM(CASE WHEN status IN ('permit_issued','payment_completed') THEN 1 ELSE 0 END) as completed,
       SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected,
       SUM(CASE WHEN status IN ('submitted','under_review','additional_docs_required') THEN 1 ELSE 0 END) as pending
     FROM applications WHERE createdAt >= '${weekStart}'`
  ));
  
  const weeklyRevenueRows = await db.execute(sql.raw(
    `SELECT COALESCE(SUM(totalAmount), 0) as revenue FROM payments WHERE status = 'completed' AND createdAt >= '${weekStart}'`
  ));

  // Monthly data (last 30 days)
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const monthStart = `${monthAgo.getFullYear()}-${String(monthAgo.getMonth() + 1).padStart(2, "0")}-${String(monthAgo.getDate()).padStart(2, "0")}`;
  
  const monthlyAppsRows = await db.execute(sql.raw(
    `SELECT COUNT(*) as newApps,
       SUM(CASE WHEN status IN ('permit_issued','payment_completed') THEN 1 ELSE 0 END) as completed,
       SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected,
       SUM(CASE WHEN status IN ('submitted','under_review','additional_docs_required') THEN 1 ELSE 0 END) as pending
     FROM applications WHERE createdAt >= '${monthStart}'`
  ));
  
  const monthlyRevenueRows = await db.execute(sql.raw(
    `SELECT COALESCE(SUM(totalAmount), 0) as revenue FROM payments WHERE status = 'completed' AND createdAt >= '${monthStart}'`
  ));

  // Top service types this month
  const topServicesRows = await db.execute(sql.raw(
    `SELECT serviceType, COUNT(*) as count FROM applications WHERE createdAt >= '${monthStart}' GROUP BY serviceType ORDER BY count DESC LIMIT 5`
  ));

  // Top provinces this month
  const topProvincesRows = await db.execute(sql.raw(
    `SELECT locationProvince, COUNT(*) as count FROM applications WHERE createdAt >= '${monthStart}' AND locationProvince IS NOT NULL GROUP BY locationProvince ORDER BY count DESC LIMIT 5`
  ));

  const extractFirst = (rows: any) => {
    const arr = Array.isArray(rows) && Array.isArray(rows[0]) ? rows[0] : [];
    return arr.length > 0 ? arr[0] : {};
  };
  const extractAll = (rows: any) => {
    return Array.isArray(rows) && Array.isArray(rows[0]) ? rows[0] : [];
  };

  return {
    weekly: {
      ...extractFirst(weeklyAppsRows),
      revenue: Number(extractFirst(weeklyRevenueRows).revenue) || 0,
    },
    monthly: {
      ...extractFirst(monthlyAppsRows),
      revenue: Number(extractFirst(monthlyRevenueRows).revenue) || 0,
      topServices: extractAll(topServicesRows),
      topProvinces: extractAll(topProvincesRows),
    },
  };
}

// ─── Enhanced User Management Helpers ───
export async function deleteUser(userId: number) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  // Soft-delete: deactivate the user rather than hard delete to preserve data integrity
  await db.update(users).set({ isActive: false }).where(eq(users.id, userId));
}

export async function hardDeleteUser(userId: number) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  const [appCount] = await db.select({ count: count() }).from(applications).where(eq(applications.applicantId, userId));
  if (appCount.count > 0) {
    throw new Error("Cannot delete user with existing applications");
  }
  await db.delete(users).where(eq(users.id, userId));
}

// ─── Permission Helpers ───
export async function getAllPermissions() {
  const db = await getDb(); if (!db) return [];
  return db.select().from(permissions).orderBy(permissions.resource, permissions.action);
}

export async function getPermissionsByRole(roleId: string) {
  const db = await getDb(); if (!db) return [];
  return db.select({
    id: rolePermissions.id,
    roleId: rolePermissions.roleId,
    permissionCode: rolePermissions.permissionCode,
    isGranted: rolePermissions.isGranted,
    conditions: rolePermissions.conditions,
    description: permissions.description,
    resource: permissions.resource,
    action: permissions.action,
    sensitivity: permissions.sensitivity,
  }).from(rolePermissions)
    .leftJoin(permissions, eq(rolePermissions.permissionCode, permissions.code))
    .where(eq(rolePermissions.roleId, roleId));
}

export async function getAllRolePermissions() {
  const db = await getDb(); if (!db) return [];
  return db.select().from(rolePermissions);
}

export async function grantPermission(roleId: string, permissionCode: string, conditions?: any) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  await db.insert(rolePermissions).values({ roleId, permissionCode, isGranted: true, conditions })
    .onDuplicateKeyUpdate({ set: { isGranted: true, conditions } });
}

export async function revokePermission(roleId: string, permissionCode: string) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  await db.delete(rolePermissions).where(
    and(eq(rolePermissions.roleId, roleId), eq(rolePermissions.permissionCode, permissionCode))
  );
}

export async function checkUserPermission(userRole: string, permissionCode: string): Promise<boolean> {
  const db = await getDb(); if (!db) return false;
  const [result] = await db.select({ count: count() }).from(rolePermissions)
    .where(and(
      eq(rolePermissions.roleId, userRole),
      eq(rolePermissions.permissionCode, permissionCode),
      eq(rolePermissions.isGranted, true)
    ));
  return (result?.count || 0) > 0;
}

// ─── Org Unit Helpers ───
export async function getAllOrgUnits() {
  const db = await getDb(); if (!db) return [];
  return db.select().from(orgUnits).orderBy(orgUnits.code);
}

export async function getOrgUnitByCode(code: string) {
  const db = await getDb(); if (!db) return null;
  const [result] = await db.select().from(orgUnits).where(eq(orgUnits.code, code)).limit(1);
  return result || null;
}

export async function updateUserOrgUnit(userId: number, orgUnitCode: string | null, regionCode: string | null) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  await db.update(users).set({ orgUnitCode, regionCode } as any).where(eq(users.id, userId));
}

// ─── Role Change Request Helpers (Maker-Checker) ───
export async function createRoleChangeRequest(data: {
  userId: number; requestedBy: number; requestedByName?: string;
  currentRole: string; requestedRole: string; reason?: string;
}) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  await db.insert(roleChangeRequests).values(data as any);
}

export async function getRoleChangeRequests(statusFilter?: string) {
  const db = await getDb(); if (!db) return [];
  if (statusFilter && statusFilter !== 'all') {
    return db.select().from(roleChangeRequests)
      .where(eq(roleChangeRequests.status, statusFilter as any))
      .orderBy(desc(roleChangeRequests.createdAt));
  }
  return db.select().from(roleChangeRequests).orderBy(desc(roleChangeRequests.createdAt));
}

export async function reviewRoleChangeRequest(id: number, data: {
  status: 'approved' | 'rejected'; reviewedBy: number; reviewedByName?: string; reviewNote?: string;
}) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  await db.update(roleChangeRequests).set({
    status: data.status, reviewedBy: data.reviewedBy,
    reviewedByName: data.reviewedByName || null, reviewNote: data.reviewNote || null,
    reviewedAt: new Date(),
  } as any).where(eq(roleChangeRequests.id, id));
  // If approved, also update the user's role
  if (data.status === 'approved') {
    const [req] = await db.select().from(roleChangeRequests).where(eq(roleChangeRequests.id, id)).limit(1);
    if (req) {
      await db.update(users).set({ role: req.requestedRole as any }).where(eq(users.id, req.userId));
    }
  }
  return { success: true };
}



// ─── Online Status Tracking ───

export async function updateLastActive(userId: number) {
  const db = await getDb(); if (!db) return;
  await db.update(users).set({ lastActiveAt: new Date() }).where(eq(users.id, userId));
}

export async function getOfficerOnlineStatus(officerIds: number[]): Promise<Array<{ userId: number; lastActiveAt: Date | null; isOnline: boolean }>> {
  const db = await getDb(); if (!db) return [];
  if (officerIds.length === 0) return [];
  const result = await db.select({
    id: users.id,
    lastActiveAt: users.lastActiveAt,
  }).from(users).where(inArray(users.id, officerIds));
  const now = Date.now();
  const ONLINE_THRESHOLD = 5 * 60 * 1000; // 5 minutes
  return result.map(u => ({
    userId: u.id,
    lastActiveAt: u.lastActiveAt,
    isOnline: u.lastActiveAt ? (now - u.lastActiveAt.getTime()) < ONLINE_THRESHOLD : false,
  }));
}


// ─── Inspection Attachments ───
export async function addInspectionAttachment(data: {
  inspectionId: number;
  fileName: string;
  fileUrl: string;
  fileKey: string;
  fileType: string;
  fileSize?: number;
  uploadedById: number;
  uploadedByName?: string;
}) {
  const db = await getDb(); if (!db) return null;
  const result = await db.insert(inspectionAttachments).values(data);
  return { id: Number(result[0].insertId), ...data };
}

export async function getInspectionAttachments(inspectionId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(inspectionAttachments)
    .where(eq(inspectionAttachments.inspectionId, inspectionId))
    .orderBy(desc(inspectionAttachments.createdAt));
}

export async function deleteInspectionAttachment(id: number, userId: number) {
  const db = await getDb(); if (!db) return false;
  // Only allow the uploader to delete
  const rows = await db.select().from(inspectionAttachments).where(eq(inspectionAttachments.id, id)).limit(1);
  if (!rows[0] || rows[0].uploadedById !== userId) return false;
  await db.delete(inspectionAttachments).where(eq(inspectionAttachments.id, id));
  return true;
}

// ─── FAQ Categories ───

export async function getAllFaqCategories(activeOnly = false) {
  const db = await getDb();
  if (!db) return [];
  const conditions = activeOnly ? eq(faqCategories.isActive, true) : undefined;
  return db.select().from(faqCategories).where(conditions).orderBy(asc(faqCategories.sortOrder), asc(faqCategories.id));
}

export async function createFaqCategory(data: InsertFaqCategory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(faqCategories).values(data);
}

export async function updateFaqCategory(id: number, data: Partial<InsertFaqCategory>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(faqCategories).set(data).where(eq(faqCategories.id, id));
}

export async function deleteFaqCategory(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Check if any entries use this category
  const cat = await db.select().from(faqCategories).where(eq(faqCategories.id, id)).limit(1);
  if (!cat[0]) throw new Error("Category not found");
  const entriesUsingCat = await db.select({ count: count() }).from(faqEntries).where(eq(faqEntries.categoryCode, cat[0].code));
  if (entriesUsingCat[0]?.count > 0) {
    throw new Error(`Cannot delete category: ${entriesUsingCat[0].count} FAQ entries are using it`);
  }
  await db.delete(faqCategories).where(eq(faqCategories.id, id));
}

// ─── FAQ Entries ───

export async function getAllFaqEntries(activeOnly = false) {
  const db = await getDb();
  if (!db) return [];
  const conditions = activeOnly ? eq(faqEntries.isActive, true) : undefined;
  return db.select().from(faqEntries).where(conditions).orderBy(asc(faqEntries.sortOrder), asc(faqEntries.id));
}

export async function getFaqEntriesByCategory(categoryCode: string, activeOnly = false) {
  const db = await getDb();
  if (!db) return [];
  const conditions = activeOnly
    ? and(eq(faqEntries.categoryCode, categoryCode), eq(faqEntries.isActive, true))
    : eq(faqEntries.categoryCode, categoryCode);
  return db.select().from(faqEntries).where(conditions).orderBy(asc(faqEntries.sortOrder), asc(faqEntries.id));
}

export async function createFaqEntry(data: InsertFaqEntry) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(faqEntries).values(data);
}

export async function updateFaqEntry(id: number, data: Partial<InsertFaqEntry>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(faqEntries).set(data).where(eq(faqEntries.id, id));
}

export async function deleteFaqEntry(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(faqEntries).where(eq(faqEntries.id, id));
}

export async function searchFaqEntries(query: string) {
  const db = await getDb();
  if (!db) return [];
  const term = `%${query}%`;
  return db.select().from(faqEntries).where(
    or(
      like(faqEntries.questionTh, term),
      like(faqEntries.questionEn, term),
      like(faqEntries.faqId, term),
    )
  ).orderBy(asc(faqEntries.sortOrder), asc(faqEntries.id));
}

// ─── FAQ Seed (migrate hardcoded data to DB) ───

export async function seedFaqData(categories: { code: string; labelTh: string; labelEn: string; sortOrder: number }[], entries: InsertFaqEntry[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Check if already seeded
  const existingCats = await db.select({ count: count() }).from(faqCategories);
  if (existingCats[0]?.count > 0) return { seeded: false, message: "Already seeded" };

  // Insert categories
  for (const cat of categories) {
    await db.insert(faqCategories).values({
      code: cat.code,
      labelTh: cat.labelTh,
      labelEn: cat.labelEn,
      sortOrder: cat.sortOrder,
      isActive: true,
    });
  }

  // Insert entries
  for (const entry of entries) {
    await db.insert(faqEntries).values(entry);
  }

  return { seeded: true, message: `Seeded ${categories.length} categories and ${entries.length} entries` };
}

// ─── Chat Ratings ───
export async function submitChatRating(data: InsertChatRating) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  const result = await db.insert(chatRatings).values(data);
  return result[0].insertId;
}

export async function getChatRatingByConversation(conversationId: number, userId: number) {
  const db = await getDb(); if (!db) return null;
  const rows = await db.select().from(chatRatings)
    .where(and(eq(chatRatings.conversationId, conversationId), eq(chatRatings.userId, userId)))
    .limit(1);
  return rows[0] || null;
}

export async function getChatRatingsStats() {
  const db = await getDb(); if (!db) return { total: 0, average: 0, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } };
  const rows = await db.select().from(chatRatings);
  if (rows.length === 0) return { total: 0, average: 0, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } };
  const total = rows.length;
  const sum = rows.reduce((acc: number, r: typeof rows[0]) => acc + r.rating, 0);
  const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  rows.forEach((r: typeof rows[0]) => { distribution[r.rating] = (distribution[r.rating] || 0) + 1; });
  return { total, average: Math.round((sum / total) * 100) / 100, distribution };
}


// ─── Archived Conversations ───
export async function archiveConversation(userId: number, conversationKey: string) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  // Check if already archived
  const existing = await db.select().from(archivedConversations)
    .where(and(eq(archivedConversations.userId, userId), eq(archivedConversations.conversationKey, conversationKey)))
    .limit(1);
  if (existing.length > 0) return existing[0].id;
  const result = await db.insert(archivedConversations).values({ userId, conversationKey });
  return result[0].insertId;
}

export async function unarchiveConversation(userId: number, conversationKey: string) {
  const db = await getDb(); if (!db) return;
  await db.delete(archivedConversations)
    .where(and(eq(archivedConversations.userId, userId), eq(archivedConversations.conversationKey, conversationKey)));
}

export async function getArchivedConversationKeys(userId: number): Promise<string[]> {
  const db = await getDb(); if (!db) return [];
  const rows = await db.select({ conversationKey: archivedConversations.conversationKey })
    .from(archivedConversations)
    .where(eq(archivedConversations.userId, userId));
  return rows.map(r => r.conversationKey);
}

// ─── Auto-assign Rules ───
export async function getAutoAssignRules() {
  const db = await getDb(); if (!db) return [];
  return db.select().from(autoAssignRules).where(eq(autoAssignRules.isActive, true)).orderBy(desc(autoAssignRules.priority));
}

export async function getAllAutoAssignRules() {
  const db = await getDb(); if (!db) return [];
  return db.select().from(autoAssignRules).orderBy(desc(autoAssignRules.priority));
}

export async function createAutoAssignRule(data: {
  ruleName: string;
  ruleDescription?: string;
  province?: string;
  serviceType?: string;
  workflowStep?: string;
  assignToRole?: string;
  assignToDivision?: string;
  assignToRegionalOffice?: string;
  assignToUserId?: number;
  assignToUserName?: string;
  routingStrategy?: string;
  priority?: number;
  isActive?: boolean;
}) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  const result = await db.insert(autoAssignRules).values({
    ruleName: data.ruleName,
    ruleDescription: data.ruleDescription || null,
    province: data.province || null,
    serviceType: data.serviceType || null,
    workflowStep: data.workflowStep || null,
    assignToRole: data.assignToRole || null,
    assignToDivision: data.assignToDivision || null,
    assignToRegionalOffice: data.assignToRegionalOffice || null,
    assignToUserId: data.assignToUserId || null,
    assignToUserName: data.assignToUserName || null,
    routingStrategy: data.routingStrategy || "least_loaded",
    priority: data.priority ?? 0,
    isActive: data.isActive ?? true,
  });
  return result[0].insertId;
}

export async function updateAutoAssignRule(id: number, data: {
  ruleName?: string;
  ruleDescription?: string;
  province?: string | null;
  serviceType?: string | null;
  workflowStep?: string | null;
  assignToRole?: string | null;
  assignToDivision?: string | null;
  assignToRegionalOffice?: string | null;
  assignToUserId?: number | null;
  assignToUserName?: string | null;
  routingStrategy?: string;
  priority?: number;
  isActive?: boolean;
}) {
  const db = await getDb(); if (!db) return;
  const updateSet: Record<string, unknown> = {};
  if (data.ruleName !== undefined) updateSet.ruleName = data.ruleName;
  if (data.ruleDescription !== undefined) updateSet.ruleDescription = data.ruleDescription;
  if (data.province !== undefined) updateSet.province = data.province;
  if (data.serviceType !== undefined) updateSet.serviceType = data.serviceType;
  if (data.workflowStep !== undefined) updateSet.workflowStep = data.workflowStep;
  if (data.assignToRole !== undefined) updateSet.assignToRole = data.assignToRole;
  if (data.assignToDivision !== undefined) updateSet.assignToDivision = data.assignToDivision;
  if (data.assignToRegionalOffice !== undefined) updateSet.assignToRegionalOffice = data.assignToRegionalOffice;
  if (data.assignToUserId !== undefined) updateSet.assignToUserId = data.assignToUserId;
  if (data.assignToUserName !== undefined) updateSet.assignToUserName = data.assignToUserName;
  if (data.routingStrategy !== undefined) updateSet.routingStrategy = data.routingStrategy;
  if (data.priority !== undefined) updateSet.priority = data.priority;
  if (data.isActive !== undefined) updateSet.isActive = data.isActive;
  if (Object.keys(updateSet).length > 0) {
    await db.update(autoAssignRules).set(updateSet).where(eq(autoAssignRules.id, id));
  }
}

export async function deleteAutoAssignRule(id: number) {
  const db = await getDb(); if (!db) return;
  await db.delete(autoAssignRules).where(eq(autoAssignRules.id, id));
}

// ─── Activity Log / Audit Trail (enhanced query) ───
export async function getAuditLogsByResource(resource: string, resourceId: string, limit = 50) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(auditLogs)
    .where(and(eq(auditLogs.resource, resource), eq(auditLogs.resourceId, resourceId)))
    .orderBy(desc(auditLogs.createdAt))
    .limit(limit);
}

export async function getAuditLogsByUser(userId: number, limit = 50) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(auditLogs)
    .where(eq(auditLogs.userId, userId))
    .orderBy(desc(auditLogs.createdAt))
    .limit(limit);
}


// ─── Verification Checklist Functions ───

export async function getChecklistForApplication(applicationId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(verificationChecklistItems)
    .where(eq(verificationChecklistItems.applicationId, applicationId))
    .orderBy(verificationChecklistItems.category, verificationChecklistItems.id);
}

export async function initializeChecklist(applicationId: number, items: InsertVerificationChecklistItem[]) {
  const db = await getDb(); if (!db) return [];
  // Only insert items that don't already exist for this application
  const existing = await getChecklistForApplication(applicationId);
  const existingKeys = new Set(existing.map(e => e.checkItemKey));
  const newItems = items.filter(item => !existingKeys.has(item.checkItemKey));
  if (newItems.length > 0) {
    await db.insert(verificationChecklistItems).values(newItems);
  }
  return getChecklistForApplication(applicationId);
}

export async function updateChecklistItem(
  id: number,
  data: { status: "passed" | "failed"; remarks?: string; reviewerId: number; reviewerName: string; reviewerPosition?: string }
) {
  const db = await getDb(); if (!db) return null;
  await db.update(verificationChecklistItems)
    .set({
      status: data.status,
      remarks: data.remarks || null,
      reviewerId: data.reviewerId,
      reviewerName: data.reviewerName,
      reviewerPosition: data.reviewerPosition || null,
      reviewedAt: new Date(),
    })
    .where(eq(verificationChecklistItems.id, id));
  return db.select().from(verificationChecklistItems)
    .where(eq(verificationChecklistItems.id, id))
    .then(rows => rows[0] || null);
}

export async function batchUpdateChecklistItems(
  ids: number[],
  data: { status: "passed" | "failed"; remarks?: string; reviewerId: number; reviewerName: string; reviewerPosition?: string }
) {
  const db = await getDb(); if (!db) return [];
  for (const id of ids) {
    await db.update(verificationChecklistItems)
      .set({
        status: data.status,
        remarks: data.remarks || null,
        reviewerId: data.reviewerId,
        reviewerName: data.reviewerName,
        reviewerPosition: data.reviewerPosition || null,
        reviewedAt: new Date(),
      })
      .where(eq(verificationChecklistItems.id, id));
  }
  return ids;
}

export async function resetChecklistItem(
  id: number,
  data: { resetBy: number; resetByName: string; resetReason?: string }
) {
  const db = await getDb(); if (!db) return null;
  await db.update(verificationChecklistItems)
    .set({
      status: "pending",
      remarks: data.resetReason ? `[รีเซ็ตโดย ${data.resetByName}] ${data.resetReason}` : `[รีเซ็ตโดย ${data.resetByName}]`,
      reviewerId: null,
      reviewerName: null,
      reviewerPosition: null,
      reviewedAt: null,
    })
    .where(eq(verificationChecklistItems.id, id));
  return db.select().from(verificationChecklistItems)
    .where(eq(verificationChecklistItems.id, id))
    .then(rows => rows[0] || null);
}

export async function batchResetChecklistItems(
  ids: number[],
  data: { resetBy: number; resetByName: string; resetReason?: string }
) {
  const db = await getDb(); if (!db) return [];
  for (const id of ids) {
    await db.update(verificationChecklistItems)
      .set({
        status: "pending",
        remarks: data.resetReason ? `[รีเซ็ตโดย ${data.resetByName}] ${data.resetReason}` : `[รีเซ็ตโดย ${data.resetByName}]`,
        reviewerId: null,
        reviewerName: null,
        reviewerPosition: null,
        reviewedAt: null,
      })
      .where(eq(verificationChecklistItems.id, id));
  }
  return ids;
}


// ─── Reinitialize Checklist (delete old items for a category and insert new ones) ───
export async function reinitializeChecklist(
  applicationId: number,
  category: string,
  newItems: InsertVerificationChecklistItem[]
) {
  const db = await getDb(); if (!db) return [];
  // Delete existing items for this category
  await db.delete(verificationChecklistItems)
    .where(and(
      eq(verificationChecklistItems.applicationId, applicationId),
      eq(verificationChecklistItems.category, category)
    ));
  // Insert new items
  if (newItems.length > 0) {
    await db.insert(verificationChecklistItems).values(newItems);
  }
  return getChecklistForApplication(applicationId);
}

// ─── Legal Check Stats by Service Type ───
export async function getLegalCheckStatsByServiceType() {
  const db = await getDb();
  if (!db) return [];
  // Get all legal_checks items with their application's serviceType
  const items = await db
    .select({
      checkItemKey: verificationChecklistItems.checkItemKey,
      checkItemLabel: verificationChecklistItems.checkItemLabel,
      status: verificationChecklistItems.status,
      category: verificationChecklistItems.category,
      serviceType: applications.serviceType,
      applicationId: verificationChecklistItems.applicationId,
      reviewedAt: verificationChecklistItems.reviewedAt,
      createdAt: verificationChecklistItems.createdAt,
    })
    .from(verificationChecklistItems)
    .innerJoin(applications, eq(verificationChecklistItems.applicationId, applications.id))
    .where(eq(verificationChecklistItems.category, "legal_checks"));
  return items;
}

// ─── Document Comments ───
export async function getDocumentComments(documentId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(documentComments).where(eq(documentComments.documentId, documentId)).orderBy(desc(documentComments.createdAt));
}

export async function getCommentsByApplication(applicationId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(documentComments).where(eq(documentComments.applicationId, applicationId)).orderBy(desc(documentComments.createdAt));
}

export async function addDocumentComment(data: InsertDocumentComment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(documentComments).values(data);
  return result.insertId;
}

export async function resolveDocumentComment(commentId: number, resolvedBy: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(documentComments)
    .set({ isResolved: true, resolvedBy, resolvedAt: new Date() })
    .where(eq(documentComments.id, commentId));
}

export async function deleteDocumentComment(commentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(documentComments).where(eq(documentComments.id, commentId));
}

// ─── Unresolved Comments Dashboard ───
export async function getUnresolvedComments(filters?: { commentType?: string; limit?: number; offset?: number }) {
  const db = await getDb();
  if (!db) return { comments: [], total: 0 };
  const conditions = [eq(documentComments.isResolved, false)];
  if (filters?.commentType) {
    conditions.push(eq(documentComments.commentType, filters.commentType as any));
  }
  const whereClause = conditions.length === 1 ? conditions[0] : and(...conditions)!;
  const [comments, countResult] = await Promise.all([
    db.select({
      id: documentComments.id,
      applicationId: documentComments.applicationId,
      documentId: documentComments.documentId,
      userId: documentComments.userId,
      userName: documentComments.userName,
      userRole: documentComments.userRole,
      content: documentComments.content,
      commentType: documentComments.commentType,
      isResolved: documentComments.isResolved,
      createdAt: documentComments.createdAt,
      // Join application info
      applicationNumber: applications.applicationNumber,
      applicationStatus: applications.status,
      applicantName: applications.applicantName,
      serviceType: applications.serviceType,
      // Join document info
      documentFileName: applicationDocuments.fileName,
      documentType: applicationDocuments.documentType,
    })
      .from(documentComments)
      .leftJoin(applications, eq(documentComments.applicationId, applications.id))
      .leftJoin(applicationDocuments, eq(documentComments.documentId, applicationDocuments.id))
      .where(whereClause)
      .orderBy(desc(documentComments.createdAt))
      .limit(filters?.limit || 50)
      .offset(filters?.offset || 0),
    db.select({ count: sql<number>`count(*)` })
      .from(documentComments)
      .where(whereClause),
  ]);
  return { comments, total: Number(countResult[0]?.count || 0) };
}

export async function getUnresolvedCommentStats() {
  const db = await getDb();
  if (!db) return { total: 0, byType: [], byAge: [] };
  const [totalResult, byTypeResult] = await Promise.all([
    db.select({ count: sql<number>`count(*)` })
      .from(documentComments)
      .where(eq(documentComments.isResolved, false)),
    db.select({
      commentType: documentComments.commentType,
      count: sql<number>`count(*)`,
    })
      .from(documentComments)
      .where(eq(documentComments.isResolved, false))
      .groupBy(documentComments.commentType),
  ]);
  return {
    total: Number(totalResult[0]?.count || 0),
    byType: byTypeResult.map(r => ({ type: r.commentType, count: Number(r.count) })),
  };
}

// ─── Document Verification Stats ───
export async function getDocumentVerificationStats() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(verificationChecklistItems);
}

// ─── Document Signatures ───
export async function createDocumentSignature(data: InsertDocumentSignature) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(documentSignatures).values(data).$returningId();
  return result;
}

export async function getDocumentSignatureByApplication(applicationId: number, documentType = "verification_report") {
  const db = await getDb();
  if (!db) return null;
  const [sig] = await db.select().from(documentSignatures)
    .where(and(
      eq(documentSignatures.applicationId, applicationId),
      eq(documentSignatures.documentType, documentType as any),
      eq(documentSignatures.isRevoked, false),
    ))
    .orderBy(desc(documentSignatures.createdAt))
    .limit(1);
  return sig || null;
}

export async function getDocumentSignatureByVerificationCode(code: string) {
  const db = await getDb();
  if (!db) return null;
  const [sig] = await db.select().from(documentSignatures)
    .where(eq(documentSignatures.verificationCode, code))
    .limit(1);
  return sig || null;
}

export async function revokeDocumentSignature(id: number, reason: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(documentSignatures).set({
    isRevoked: true,
    revokedAt: new Date(),
    revokedReason: reason,
  }).where(eq(documentSignatures.id, id));
}

export async function getDocumentSignatureHistory(applicationId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(documentSignatures)
    .where(eq(documentSignatures.applicationId, applicationId))
    .orderBy(desc(documentSignatures.createdAt));
}

// =============================================
// SLA Configuration & Tracking Helpers
// =============================================

export async function getAllSlaConfigs() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(slaConfigs).where(eq(slaConfigs.isActive, true));
}

export async function getSlaConfigByStep(workflowStep: string) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(slaConfigs)
    .where(and(eq(slaConfigs.workflowStep, workflowStep), eq(slaConfigs.isActive, true)))
    .limit(1);
  return rows[0] || null;
}

export async function updateSlaConfig(id: number, data: Partial<InsertSlaConfig>) {
  const db = await getDb();
  if (!db) return;
  await db.update(slaConfigs).set(data).where(eq(slaConfigs.id, id));
}

export async function createSlaTracking(data: InsertSlaTracking) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(slaTracking).values(data);
  return result[0].insertId;
}

export async function getSlaTrackingByApplication(applicationId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(slaTracking)
    .where(eq(slaTracking.applicationId, applicationId))
    .orderBy(desc(slaTracking.startedAt));
}

export async function getActiveSlaByApplication(applicationId: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(slaTracking)
    .where(and(
      eq(slaTracking.applicationId, applicationId),
      sql`${slaTracking.status} IN ('on_track', 'warning', 'overdue')`
    ))
    .orderBy(desc(slaTracking.startedAt))
    .limit(1);
  return rows[0] || null;
}

export async function completeSlaTracking(id: number) {
  const db = await getDb();
  if (!db) return;
  const now = new Date();
  await db.update(slaTracking).set({
    completedAt: now,
    status: "completed",
  }).where(eq(slaTracking.id, id));
}

export async function updateSlaTrackingStatus(id: number, status: "on_track" | "warning" | "overdue" | "completed" | "paused", extra?: Partial<InsertSlaTracking>) {
  const db = await getDb();
  if (!db) return;
  await db.update(slaTracking).set({ status, ...extra }).where(eq(slaTracking.id, id));
}

export async function getOverdueSlaItems() {
  const db = await getDb();
  if (!db) return [];
  const now = new Date();
  return db.select().from(slaTracking)
    .where(and(
      sql`${slaTracking.status} IN ('on_track', 'warning')`,
      sql`${slaTracking.dueAt} < ${now}`
    ));
}

export async function getWarningSlaItems() {
  const db = await getDb();
  if (!db) return [];
  const now = new Date();
  return db.select({
    tracking: slaTracking,
    config: slaConfigs,
  }).from(slaTracking)
    .innerJoin(slaConfigs, eq(slaTracking.slaConfigId, slaConfigs.id))
    .where(and(
      sql`${slaTracking.status} IN ('on_track', 'warning')`,
      sql`${slaTracking.completedAt} IS NULL`
    ));
}

export async function getSlaStatsByRole(role: string) {
  const db = await getDb();
  if (!db) return { total: 0, onTrack: 0, warning: 0, overdue: 0, completed: 0 };
  const rows = await db.select({
    status: slaTracking.status,
    count: sql<number>`COUNT(*)`,
  }).from(slaTracking)
    .where(eq(slaTracking.responsibleRole, role))
    .groupBy(slaTracking.status);
  
  const stats = { total: 0, onTrack: 0, warning: 0, overdue: 0, completed: 0 };
  for (const row of rows) {
    const c = Number(row.count);
    stats.total += c;
    if (row.status === "on_track") stats.onTrack = c;
    else if (row.status === "warning") stats.warning = c;
    else if (row.status === "overdue") stats.overdue = c;
    else if (row.status === "completed") stats.completed = c;
  }
  return stats;
}

export async function getSlaOverview() {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    workflowStep: slaTracking.workflowStep,
    responsibleRole: slaTracking.responsibleRole,
    status: slaTracking.status,
    count: sql<number>`COUNT(*)`,
    avgDaysElapsed: sql<number>`AVG(DATEDIFF(COALESCE(${slaTracking.completedAt}, NOW()), ${slaTracking.startedAt}))`,
  }).from(slaTracking)
    .groupBy(slaTracking.workflowStep, slaTracking.responsibleRole, slaTracking.status);
}

export async function pauseSlaTracking(id: number, reason: string) {
  const db = await getDb();
  if (!db) return;
  await db.update(slaTracking).set({
    status: "paused",
    pausedAt: new Date(),
    pauseReason: reason,
  }).where(eq(slaTracking.id, id));
}

export async function resumeSlaTracking(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(slaTracking).set({
    status: "on_track",
    pausedAt: null,
    pauseReason: null,
  }).where(eq(slaTracking.id, id));
}

// ─── Seed Routing Rules ───

export async function seedRoutingRules(rules: Array<{
  ruleName: string;
  ruleDescription?: string;
  province?: string | null;
  serviceType?: string | null;
  workflowStep?: string | null;
  assignToRole?: string | null;
  assignToDivision?: string | null;
  assignToRegionalOffice?: string | null;
  routingStrategy?: string;
  priority?: number;
  isActive?: boolean;
}>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Check if already seeded
  const existing = await db.select({ count: count() }).from(autoAssignRules);
  if (existing[0]?.count > 0) {
    // Delete existing rules first (re-seed)
    await db.delete(autoAssignRules);
  }

  let inserted = 0;
  for (const rule of rules) {
    await db.insert(autoAssignRules).values({
      ruleName: rule.ruleName,
      ruleDescription: rule.ruleDescription || null,
      province: rule.province || null,
      serviceType: rule.serviceType || null,
      workflowStep: rule.workflowStep || null,
      assignToRole: rule.assignToRole || null,
      assignToDivision: rule.assignToDivision || null,
      assignToRegionalOffice: rule.assignToRegionalOffice || null,
      routingStrategy: rule.routingStrategy || "least_loaded",
      priority: rule.priority ?? 0,
      isActive: rule.isActive ?? true,
    });
    inserted++;
  }
  return { seeded: true, count: inserted };
}

// ─── Reassign Application ───

export async function reassignApplication(
  applicationId: number,
  newOfficerId: number,
  opts: {
    reassignedByUserId: number;
    reassignedByUserName?: string;
    reason: string;
    workflowStep?: string;
  }
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // 1. Mark current active assignment(s) as reassigned
  await db.update(applicationAssignments)
    .set({ status: "reassigned", completedAt: new Date(), notes: `Reassigned: ${opts.reason}` })
    .where(
      and(
        eq(applicationAssignments.applicationId, applicationId),
        eq(applicationAssignments.status, "active"),
      )
    );

  // 2. Get new officer info
  const [newOfficer] = await db.select({ id: users.id, name: users.name, role: users.role, division: users.division, regionalOffice: users.regionalOffice })
    .from(users)
    .where(eq(users.id, newOfficerId))
    .limit(1);

  if (!newOfficer) throw new Error("New officer not found");

  // 3. Create new assignment
  await db.insert(applicationAssignments).values({
    applicationId,
    assignedUserId: newOfficerId,
    assignedUserName: newOfficer.name || undefined,
    assignedRole: newOfficer.role,
    assignedDivision: newOfficer.division || undefined,
    assignedRegionalOffice: newOfficer.regionalOffice || undefined,
    workflowStep: opts.workflowStep || undefined,
    assignedBy: "manual",
    assignedByUserId: opts.reassignedByUserId,
    status: "active",
    notes: `Reassigned by ${opts.reassignedByUserName || opts.reassignedByUserId}: ${opts.reason}`,
  });

  return {
    success: true,
    newOfficerId,
    newOfficerName: newOfficer.name,
    newOfficerRole: newOfficer.role,
  };
}

// ─── Bulk Create Users ───

export async function bulkCreateUsers(usersData: Array<{
  name: string;
  email?: string;
  phone?: string;
  citizenId?: string;
  role: string;
  department?: string;
  position?: string;
  province?: string;
  division?: string;
  regionalOffice?: string;
  isCentralOfficer?: boolean;
}>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const results: Array<{ row: number; success: boolean; name: string; error?: string; userId?: number }> = [];

  for (let i = 0; i < usersData.length; i++) {
    const data = usersData[i];
    try {
      // Check for duplicate email
      if (data.email) {
        const [existing] = await db.select({ id: users.id }).from(users)
          .where(eq(users.email, data.email)).limit(1);
        if (existing) {
          results.push({ row: i + 1, success: false, name: data.name, error: `Duplicate email: ${data.email}` });
          continue;
        }
      }

      // Check for duplicate citizenId
      if (data.citizenId) {
        const [existing] = await db.select({ id: users.id }).from(users)
          .where(eq(users.citizenId, data.citizenId)).limit(1);
        if (existing) {
          results.push({ row: i + 1, success: false, name: data.name, error: `Duplicate citizen ID: ${data.citizenId}` });
          continue;
        }
      }

      const openId = `bulk-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      await db.insert(users).values({
        openId,
        name: data.name,
        email: data.email || null,
        phone: data.phone || null,
        citizenId: data.citizenId || null,
        role: data.role as any,
        department: data.department || null,
        position: data.position || null,
        province: data.province || null,
        division: data.division || null,
        regionalOffice: data.regionalOffice || null,
        isCentralOfficer: data.isCentralOfficer ?? false,
      });

      // Get the inserted user ID
      const [inserted] = await db.select({ id: users.id }).from(users)
        .where(eq(users.openId, openId)).limit(1);

      results.push({ row: i + 1, success: true, name: data.name, userId: inserted?.id });
    } catch (e: any) {
      results.push({ row: i + 1, success: false, name: data.name, error: e.message || "Unknown error" });
    }
  }

  return {
    total: usersData.length,
    success: results.filter(r => r.success).length,
    failed: results.filter(r => !r.success).length,
    results,
  };
}


// ─── API Integrations Helpers ───

export async function getAllApiIntegrations() {
  const db = await getDb(); if (!db) return [];
  return db.select().from(apiIntegrations).orderBy(apiIntegrations.serviceName);
}

export async function getApiIntegrationByCode(serviceCode: string) {
  const db = await getDb(); if (!db) return null;
  const rows = await db.select().from(apiIntegrations).where(eq(apiIntegrations.serviceCode, serviceCode));
  return rows[0] || null;
}

export async function upsertApiIntegration(data: {
  serviceCode: string;
  serviceName: string;
  serviceNameTh?: string;
  description?: string;
  descriptionTh?: string;
  provider?: string;
  baseUrl?: string;
  apiKey?: string;
  apiSecret?: string;
  clientId?: string;
  clientSecret?: string;
  accessToken?: string;
  refreshToken?: string;
  additionalConfig?: any;
  isActive?: boolean;
  updatedBy?: number;
}) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  await db.insert(apiIntegrations).values({
    serviceCode: data.serviceCode,
    serviceName: data.serviceName,
    serviceNameTh: data.serviceNameTh,
    description: data.description,
    descriptionTh: data.descriptionTh,
    provider: data.provider,
    baseUrl: data.baseUrl,
    apiKey: data.apiKey,
    apiSecret: data.apiSecret,
    clientId: data.clientId,
    clientSecret: data.clientSecret,
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
    additionalConfig: data.additionalConfig,
    isActive: data.isActive ?? false,
    updatedBy: data.updatedBy,
  }).onDuplicateKeyUpdate({
    set: {
      serviceName: data.serviceName,
      serviceNameTh: data.serviceNameTh,
      description: data.description,
      descriptionTh: data.descriptionTh,
      provider: data.provider,
      baseUrl: data.baseUrl,
      apiKey: data.apiKey,
      apiSecret: data.apiSecret,
      clientId: data.clientId,
      clientSecret: data.clientSecret,
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      additionalConfig: data.additionalConfig,
      isActive: data.isActive ?? false,
      updatedBy: data.updatedBy,
    },
  });
}

export async function updateApiIntegrationTestResult(serviceCode: string, result: "success" | "failed", message?: string) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  await db.update(apiIntegrations)
    .set({ lastTestedAt: new Date(), lastTestResult: result, lastTestMessage: message })
    .where(eq(apiIntegrations.serviceCode, serviceCode));
}

export async function toggleApiIntegration(serviceCode: string, isActive: boolean, updatedBy?: number) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  await db.update(apiIntegrations)
    .set({ isActive, updatedBy })
    .where(eq(apiIntegrations.serviceCode, serviceCode));
}

export async function deleteApiIntegration(serviceCode: string) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  await db.delete(apiIntegrations).where(eq(apiIntegrations.serviceCode, serviceCode));
}

// ─── ThaID Verification Helpers ───

export async function createThaIDVerification(data: InsertThaIDVerification) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  const result = await db.insert(thaidVerifications).values(data);
  return result[0].insertId;
}

export async function getThaIDVerificationByApplication(applicationId: number) {
  const db = await getDb(); if (!db) return null;
  const rows = await db.select().from(thaidVerifications)
    .where(eq(thaidVerifications.applicationId, applicationId))
    .orderBy(desc(thaidVerifications.createdAt));
  return rows[0] || null;
}

export async function getThaIDVerificationsByUser(userId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(thaidVerifications)
    .where(eq(thaidVerifications.userId, userId))
    .orderBy(desc(thaidVerifications.createdAt));
}


// ═══════════════════════════════════════════════════════════════
// External Verifications (Agency Checks)
// ═══════════════════════════════════════════════════════════════

export async function createExternalVerification(data: InsertExternalVerification) {
  const db = await getDb(); if (!db) return 0;
  const result = await db.insert(externalVerifications).values(data);
  return result[0].insertId;
}

export async function getExternalVerificationsByApplication(applicationId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(externalVerifications)
    .where(eq(externalVerifications.applicationId, applicationId))
    .orderBy(externalVerifications.agencyCode);
}

export async function getExternalVerificationByAgency(applicationId: number, agencyCode: string) {
  const db = await getDb(); if (!db) return null;
  const rows = await db.select().from(externalVerifications)
    .where(and(
      eq(externalVerifications.applicationId, applicationId),
      eq(externalVerifications.agencyCode, agencyCode),
    ))
    .orderBy(desc(externalVerifications.createdAt))
    .limit(1);
  return rows[0] || null;
}

export async function updateExternalVerification(id: number, data: Partial<InsertExternalVerification>) {
  const db = await getDb(); if (!db) return;
  await db.update(externalVerifications).set(data).where(eq(externalVerifications.id, id));
}

// SLA days per agency (default response deadlines)
const AGENCY_SLA_DAYS: Record<string, number> = {
  thaid: 1,   // ThaID: 1 day (instant digital verification)
  dbd: 7,     // DBD: 7 days (business registration check)
  court: 14,  // Court: 14 days (criminal record check)
  led: 14,    // LED: 14 days (debt/enforcement check)
};

export async function initializeExternalVerifications(applicationId: number, applicantType: string, requestedById: number, requestedByName?: string) {
  const db = await getDb(); if (!db) return;
  // Required agencies for all applications
  const agencies = [
    { agencyCode: "thaid", agencyName: "ThaID (สำนักงานพัฒนารัฐบาลดิจิทัล)" },
    { agencyCode: "court", agencyName: "ศาลยุติธรรม (Court of Justice)" },
    { agencyCode: "led", agencyName: "กรมบังคับคดี (Legal Execution Department)" },
  ];
  // DBD only for juristic persons
  if (applicantType === "juristic") {
    agencies.push({ agencyCode: "dbd", agencyName: "กรมพัฒนาธุรกิจการค้า (DBD)" });
  }
  const now = new Date();
  for (const agency of agencies) {
    // Check if already exists
    const existing = await getExternalVerificationByAgency(applicationId, agency.agencyCode);
    if (!existing) {
      // Calculate SLA deadline based on agency type
      const slaDays = AGENCY_SLA_DAYS[agency.agencyCode] || 14;
      const slaDeadline = new Date(now.getTime() + slaDays * 24 * 60 * 60 * 1000);
      await createExternalVerification({
        applicationId,
        agencyCode: agency.agencyCode,
        agencyName: agency.agencyName,
        status: "pending",
        requestedAt: now,
        requestedById,
        requestedByName,
        slaDeadline,
      });
    }
  }
}

export async function checkAllExternalVerificationsPassed(applicationId: number): Promise<{ allPassed: boolean; total: number; passed: number; failed: number; pending: number }> {
  const db = await getDb(); if (!db) return { allPassed: false, total: 0, passed: 0, failed: 0, pending: 0 };
  const verifications = await getExternalVerificationsByApplication(applicationId);
  const total = verifications.length;
  const passed = verifications.filter(v => v.status === "passed" || v.status === "not_required").length;
  const failed = verifications.filter(v => v.status === "failed" || v.status === "error").length;
  const pending = verifications.filter(v => v.status === "pending" || v.status === "in_progress").length;
  return { allPassed: total > 0 && passed === total, total, passed, failed, pending };
}

// ═══════════════════════════════════════════════════════════════
// Verification Gates
// ═══════════════════════════════════════════════════════════════

export async function createVerificationGate(data: InsertVerificationGate) {
  const db = await getDb(); if (!db) return 0;
  const result = await db.insert(verificationGates).values(data);
  return result[0].insertId;
}

export async function getVerificationGatesByApplication(applicationId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(verificationGates)
    .where(eq(verificationGates.applicationId, applicationId))
    .orderBy(verificationGates.gateType);
}

export async function getVerificationGate(applicationId: number, gateType: string) {
  const db = await getDb(); if (!db) return null;
  const rows = await db.select().from(verificationGates)
    .where(and(
      eq(verificationGates.applicationId, applicationId),
      eq(verificationGates.gateType, gateType as any),
    ))
    .limit(1);
  return rows[0] || null;
}

export async function updateVerificationGate(id: number, data: Partial<InsertVerificationGate>) {
  const db = await getDb(); if (!db) return;
  await db.update(verificationGates).set(data).where(eq(verificationGates.id, id));
}

export async function initializeVerificationGates(applicationId: number, serviceType: string, applicantType: string) {
  const db = await getDb(); if (!db) return;
  
  // All service types require external verification and field inspection
  const gates: { gateType: "external_verification" | "field_inspection" | "governor_approval" | "committee_approval"; requiredAgencies?: string[] }[] = [
    {
      gateType: "external_verification",
      requiredAgencies: applicantType === "juristic"
        ? ["thaid", "dbd", "court", "led"]
        : ["thaid", "court", "led"],
    },
    { gateType: "field_inspection" },
  ];

  // Governor approval required for regional services
  const needsGovernor = ["section_4_1_regional", "section_13_1", "section_16", "section_18", "section_20"].includes(serviceType);
  if (needsGovernor) {
    gates.push({ gateType: "governor_approval" });
  }

  // Committee approval required for most services
  const needsCommittee = !["section_17"].includes(serviceType);
  if (needsCommittee) {
    gates.push({ gateType: "committee_approval" });
  }

  for (const gate of gates) {
    const existing = await getVerificationGate(applicationId, gate.gateType);
    if (!existing) {
      await createVerificationGate({
        applicationId,
        gateType: gate.gateType,
        status: "pending",
        requiredAgencies: gate.requiredAgencies || null,
      });
    }
  }
}

export async function checkGateStatus(applicationId: number, gateType: string): Promise<{ passed: boolean; status: string }> {
  const gate = await getVerificationGate(applicationId, gateType);
  if (!gate) return { passed: false, status: "not_found" };
  return {
    passed: gate.status === "passed" || gate.status === "waived" || gate.status === "not_required",
    status: gate.status,
  };
}

export async function canProgressToOfficerApproved(applicationId: number): Promise<{ canProgress: boolean; blockers: string[] }> {
  const blockers: string[] = [];
  
  // Check external verification gate
  const extGate = await checkGateStatus(applicationId, "external_verification");
  if (!extGate.passed) {
    blockers.push("ยังไม่ผ่านการตรวจสอบคุณสมบัติจากหน่วยงานภายนอก (External Verification)");
  }
  
  // Check field inspection gate
  const inspGate = await checkGateStatus(applicationId, "field_inspection");
  if (!inspGate.passed) {
    blockers.push("ยังไม่ผ่านการตรวจสอบพื้นที่ (Field Inspection)");
  }
  
  return { canProgress: blockers.length === 0, blockers };
}


// ═══ Verification Gates Dashboard Queries ═══

export async function getVerificationDashboardStats() {
  const db = await getDb();
  if (!db) return { byAgency: [], byGateType: [], byStatus: [], total: 0, pending: 0, passed: 0, failed: 0, overdue: 0 };

  // External verifications by agency
  const byAgency = await db.select({
    agencyCode: externalVerifications.agencyCode,
    agencyName: externalVerifications.agencyName,
    total: sql<number>`COUNT(*)`,
    pending: sql<number>`SUM(CASE WHEN ${externalVerifications.status} IN ('pending', 'in_progress') THEN 1 ELSE 0 END)`,
    passed: sql<number>`SUM(CASE WHEN ${externalVerifications.status} = 'passed' THEN 1 ELSE 0 END)`,
    failed: sql<number>`SUM(CASE WHEN ${externalVerifications.status} = 'failed' THEN 1 ELSE 0 END)`,
    error: sql<number>`SUM(CASE WHEN ${externalVerifications.status} = 'error' THEN 1 ELSE 0 END)`,
  }).from(externalVerifications).groupBy(externalVerifications.agencyCode, externalVerifications.agencyName);

  // Verification gates by type
  const byGateType = await db.select({
    gateType: verificationGates.gateType,
    total: sql<number>`COUNT(*)`,
    pending: sql<number>`SUM(CASE WHEN ${verificationGates.status} IN ('pending', 'in_progress') THEN 1 ELSE 0 END)`,
    passed: sql<number>`SUM(CASE WHEN ${verificationGates.status} = 'passed' THEN 1 ELSE 0 END)`,
    failed: sql<number>`SUM(CASE WHEN ${verificationGates.status} = 'failed' THEN 1 ELSE 0 END)`,
    waived: sql<number>`SUM(CASE WHEN ${verificationGates.status} = 'waived' THEN 1 ELSE 0 END)`,
  }).from(verificationGates).groupBy(verificationGates.gateType);

  // Overall stats
  const totalStats = await db.select({
    total: sql<number>`COUNT(*)`,
    pending: sql<number>`SUM(CASE WHEN ${externalVerifications.status} IN ('pending', 'in_progress') THEN 1 ELSE 0 END)`,
    passed: sql<number>`SUM(CASE WHEN ${externalVerifications.status} = 'passed' THEN 1 ELSE 0 END)`,
    failed: sql<number>`SUM(CASE WHEN ${externalVerifications.status} = 'failed' THEN 1 ELSE 0 END)`,
  }).from(externalVerifications);

  const stats = totalStats[0] || { total: 0, pending: 0, passed: 0, failed: 0 };

  // Overdue: verifications that have slaDeadline in the past and are still pending
  const overdue = await db.select({
    count: sql<number>`COUNT(*)`,
  }).from(externalVerifications).where(
    and(
      inArray(externalVerifications.status, ["pending", "in_progress"]),
      lt(externalVerifications.slaDeadline, new Date()),
      isNotNull(externalVerifications.slaDeadline),
    )
  );

  return {
    byAgency,
    byGateType,
    total: Number(stats.total),
    pending: Number(stats.pending),
    passed: Number(stats.passed),
    failed: Number(stats.failed),
    overdue: Number(overdue[0]?.count || 0),
  };
}

export async function getVerificationTrend(days: number = 30) {
  const db = await getDb();
  if (!db) return [];

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const trend = await db.select({
    date: sql<string>`DATE(${externalVerifications.respondedAt})`,
    passed: sql<number>`SUM(CASE WHEN ${externalVerifications.status} = 'passed' THEN 1 ELSE 0 END)`,
    failed: sql<number>`SUM(CASE WHEN ${externalVerifications.status} = 'failed' THEN 1 ELSE 0 END)`,
  }).from(externalVerifications)
    .where(gte(externalVerifications.respondedAt, startDate))
    .groupBy(sql`DATE(${externalVerifications.respondedAt})`)
    .orderBy(sql`DATE(${externalVerifications.respondedAt})`);

  return trend;
}

export async function getVerificationRecords(filters: {
  agencyCode?: string;
  status?: string;
  page?: number;
  pageSize?: number;
}) {
  const db = await getDb();
  if (!db) return { records: [], total: 0 };

  const conditions = [];
  if (filters.agencyCode) conditions.push(eq(externalVerifications.agencyCode, filters.agencyCode));
  if (filters.status) conditions.push(eq(externalVerifications.status, filters.status as any));

  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const page = filters.page || 1;
  const pageSize = filters.pageSize || 20;

  const [records, countResult] = await Promise.all([
    db.select({
      id: externalVerifications.id,
      applicationId: externalVerifications.applicationId,
      agencyCode: externalVerifications.agencyCode,
      agencyName: externalVerifications.agencyName,
      status: externalVerifications.status,
      requestedAt: externalVerifications.requestedAt,
      respondedAt: externalVerifications.respondedAt,
      slaDeadline: externalVerifications.slaDeadline,
      escalated: externalVerifications.escalated,
      escalatedAt: externalVerifications.escalatedAt,
      notes: externalVerifications.notes,
      retryCount: externalVerifications.retryCount,
      errorMessage: externalVerifications.errorMessage,
    }).from(externalVerifications)
      .where(where)
      .orderBy(desc(externalVerifications.createdAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ count: sql<number>`COUNT(*)` }).from(externalVerifications).where(where),
  ]);

  return { records, total: Number(countResult[0]?.count || 0) };
}

export async function getOverdueVerifications() {
  const db = await getDb();
  if (!db) return [];

  return db.select({
    id: externalVerifications.id,
    applicationId: externalVerifications.applicationId,
    agencyCode: externalVerifications.agencyCode,
    agencyName: externalVerifications.agencyName,
    status: externalVerifications.status,
    slaDeadline: externalVerifications.slaDeadline,
    requestedAt: externalVerifications.requestedAt,
    escalated: externalVerifications.escalated,
    escalatedAt: externalVerifications.escalatedAt,
    escalatedTo: externalVerifications.escalatedTo,
  }).from(externalVerifications)
    .where(
      and(
        inArray(externalVerifications.status, ["pending", "in_progress"]),
        lt(externalVerifications.slaDeadline, new Date()),
        isNotNull(externalVerifications.slaDeadline),
      )
    )
    .orderBy(externalVerifications.slaDeadline);
}

export async function escalateVerification(id: number, escalatedTo: string) {
  const db = await getDb();
  if (!db) return;
  await db.update(externalVerifications).set({
    escalated: true,
    escalatedAt: new Date(),
    escalatedTo,
  }).where(eq(externalVerifications.id, id));
}


// ─── Inspection Calendar Helpers ───

export async function getInspectionsForCalendar(startDate: Date, endDate: Date, inspectorId?: number) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [
    gte(siteInspections.scheduledDate, startDate),
    lte(siteInspections.scheduledDate, endDate),
  ];
  if (inspectorId) {
    conditions.push(eq(siteInspections.inspectorId, inspectorId));
  }
  return db.select().from(siteInspections)
    .where(and(...conditions))
    .orderBy(asc(siteInspections.scheduledDate));
}

export async function getInspectorWorkloadSummary(startDate: Date, endDate: Date) {
  const db = await getDb();
  if (!db) return [];
  const inspections = await db.select().from(siteInspections)
    .where(and(
      gte(siteInspections.scheduledDate, startDate),
      lte(siteInspections.scheduledDate, endDate),
    ));
  
  // Group by inspector
  const workloadMap = new Map<number, {
    inspectorId: number;
    inspectorName: string;
    total: number;
    scheduled: number;
    confirmed: number;
    in_progress: number;
    completed: number;
    cancelled: number;
    passed: number;
    failed: number;
  }>();
  
  for (const insp of inspections) {
    if (!workloadMap.has(insp.inspectorId)) {
      workloadMap.set(insp.inspectorId, {
        inspectorId: insp.inspectorId,
        inspectorName: insp.inspectorName || `Inspector #${insp.inspectorId}`,
        total: 0, scheduled: 0, confirmed: 0, in_progress: 0, completed: 0, cancelled: 0,
        passed: 0, failed: 0,
      });
    }
    const w = workloadMap.get(insp.inspectorId)!;
    w.total++;
    if (insp.status === "scheduled") w.scheduled++;
    if (insp.status === "confirmed") w.confirmed++;
    if (insp.status === "in_progress") w.in_progress++;
    if (insp.status === "completed") w.completed++;
    if (insp.status === "cancelled") w.cancelled++;
    if (insp.result === "passed") w.passed++;
    if (insp.result === "failed") w.failed++;
  }
  
  return Array.from(workloadMap.values()).sort((a, b) => b.total - a.total);
}

export async function getInspectionDaySummary(startDate: Date, endDate: Date) {
  const db = await getDb();
  if (!db) return [];
  const inspections = await db.select().from(siteInspections)
    .where(and(
      gte(siteInspections.scheduledDate, startDate),
      lte(siteInspections.scheduledDate, endDate),
    ));
  
  // Group by date
  const dayMap = new Map<string, { date: string; total: number; scheduled: number; completed: number; cancelled: number }>();
  
  for (const insp of inspections) {
    const dateKey = new Date(insp.scheduledDate).toISOString().split("T")[0];
    if (!dayMap.has(dateKey)) {
      dayMap.set(dateKey, { date: dateKey, total: 0, scheduled: 0, completed: 0, cancelled: 0 });
    }
    const d = dayMap.get(dateKey)!;
    d.total++;
    if (insp.status === "completed") d.completed++;
    else if (insp.status === "cancelled") d.cancelled++;
    else d.scheduled++;
  }
  
  return Array.from(dayMap.values()).sort((a, b) => a.date.localeCompare(b.date));
}


// ─── Quick-Create & Reschedule Helpers ───
export async function searchApplicationsForCalendar(search: string, limit = 20) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    id: applications.id,
    applicationNumber: applications.applicationNumber,
    applicantName: applications.applicantName,
    applicantId: applications.applicantId,
    serviceType: applications.serviceType,
    status: applications.status,
    locationProvince: applications.locationProvince,
    locationDistrict: applications.locationDistrict,
  }).from(applications)
    .where(
      and(
        sql`${applications.status} NOT IN ('rejected', 'cancelled', 'permit_issued', 'completed')`,
        or(
          like(applications.applicationNumber, `%${search}%`),
          like(applications.applicantName, `%${search}%`),
        ),
      )
    )
    .orderBy(desc(applications.createdAt))
    .limit(limit);
}

export async function rescheduleInspection(id: number, newDate: Date, rescheduledBy: number, reason?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const inspection = await getSiteInspectionById(id);
  if (!inspection) throw new Error("Inspection not found");
  
  // Calculate time difference to shift end date proportionally
  const oldStart = new Date(inspection.scheduledDate);
  const diff = newDate.getTime() - oldStart.getTime();
  
  const updateData: any = {
    scheduledDate: newDate,
    status: "rescheduled",
    notes: inspection.notes
      ? `${inspection.notes}\n[เลื่อนนัด] ${reason || "เปลี่ยนวันนัดหมาย"} (${oldStart.toLocaleDateString("th-TH")} → ${newDate.toLocaleDateString("th-TH")})`
      : `[เลื่อนนัด] ${reason || "เปลี่ยนวันนัดหมาย"} (${oldStart.toLocaleDateString("th-TH")} → ${newDate.toLocaleDateString("th-TH")})`,
  };
  
  if (inspection.scheduledEndDate) {
    updateData.scheduledEndDate = new Date(new Date(inspection.scheduledEndDate).getTime() + diff);
  }
  
  await db.update(siteInspections).set(updateData).where(eq(siteInspections.id, id));
  return { success: true, oldDate: oldStart, newDate, inspection };
}


// ─── Recurring Inspections ───

export async function createRecurringInspection(data: {
  applicationId: number; applicationNumber: string;
  inspectorId: number; inspectorName?: string;
  applicantId: number; applicantName?: string;
  frequency: "weekly" | "biweekly" | "monthly" | "quarterly" | "yearly";
  dayOfWeek?: number; dayOfMonth?: number;
  startDate: Date; endDate?: Date;
  nextScheduledDate: Date;
  location?: string; locationProvince?: string; locationDistrict?: string;
  notes?: string;
  createdById: number; createdByName?: string;
}) {
  const db = await getDb(); if (!db) return null;
  const result = await db.insert(recurringInspections).values(data);
  return result[0].insertId;
}

export async function getRecurringInspections(filters?: {
  isActive?: boolean; inspectorId?: number; applicationId?: number;
}) {
  const db = await getDb(); if (!db) return [];
  const conditions: any[] = [];
  if (filters?.isActive !== undefined) conditions.push(eq(recurringInspections.isActive, filters.isActive));
  if (filters?.inspectorId) conditions.push(eq(recurringInspections.inspectorId, filters.inspectorId));
  if (filters?.applicationId) conditions.push(eq(recurringInspections.applicationId, filters.applicationId));
  const where = conditions.length > 0 ? and(...conditions) : undefined;
  return db.select().from(recurringInspections).where(where).orderBy(desc(recurringInspections.createdAt));
}

export async function getRecurringInspectionById(id: number) {
  const db = await getDb(); if (!db) return null;
  const rows = await db.select().from(recurringInspections).where(eq(recurringInspections.id, id)).limit(1);
  return rows[0] || null;
}

export async function updateRecurringInspection(id: number, data: {
  frequency?: string; dayOfWeek?: number; dayOfMonth?: number;
  endDate?: Date; nextScheduledDate?: Date; notes?: string;
  isActive?: boolean; totalGenerated?: number; lastGeneratedAt?: Date;
}) {
  const db = await getDb(); if (!db) return;
  await db.update(recurringInspections).set(data as any).where(eq(recurringInspections.id, id));
}

export async function deleteRecurringInspection(id: number) {
  const db = await getDb(); if (!db) return;
  await db.delete(recurringInspections).where(eq(recurringInspections.id, id));
}

export async function getDueRecurringInspections() {
  const db = await getDb(); if (!db) return [];
  const now = new Date();
  return db.select().from(recurringInspections)
    .where(and(
      eq(recurringInspections.isActive, true),
      lte(recurringInspections.nextScheduledDate, now),
      or(
        sql`${recurringInspections.endDate} IS NULL`,
        gte(recurringInspections.endDate, now),
      ),
    ))
    .orderBy(asc(recurringInspections.nextScheduledDate));
}

export function calculateNextDate(current: Date, frequency: string, dayOfWeek?: number | null, dayOfMonth?: number | null): Date {
  const next = new Date(current);
  switch (frequency) {
    case "weekly":
      next.setDate(next.getDate() + 7);
      break;
    case "biweekly":
      next.setDate(next.getDate() + 14);
      break;
    case "monthly":
      next.setMonth(next.getMonth() + 1);
      if (dayOfMonth) next.setDate(Math.min(dayOfMonth, new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()));
      break;
    case "quarterly":
      next.setMonth(next.getMonth() + 3);
      if (dayOfMonth) next.setDate(Math.min(dayOfMonth, new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()));
      break;
    case "yearly":
      next.setFullYear(next.getFullYear() + 1);
      break;
  }
  return next;
}

// ─── Inspector Availability ───
export async function setInspectorAvailability(data: {
  inspectorId: number; inspectorName?: string;
  date: Date; status: "available" | "busy" | "leave" | "training" | "field_work";
  startTime?: string; endTime?: string; notes?: string;
}) {
  const db = await getDb(); if (!db) return null;
  // Check if entry already exists for this inspector+date
  const dateStart = new Date(data.date);
  dateStart.setHours(0, 0, 0, 0);
  const dateEnd = new Date(data.date);
  dateEnd.setHours(23, 59, 59, 999);
  const existing = await db.select().from(inspectorAvailability)
    .where(and(
      eq(inspectorAvailability.inspectorId, data.inspectorId),
      gte(inspectorAvailability.date, dateStart),
      lte(inspectorAvailability.date, dateEnd),
    )).limit(1);
  if (existing.length > 0) {
    await db.update(inspectorAvailability).set({
      status: data.status, startTime: data.startTime, endTime: data.endTime, notes: data.notes,
      inspectorName: data.inspectorName,
    }).where(eq(inspectorAvailability.id, existing[0].id));
    return existing[0].id;
  }
  const result = await db.insert(inspectorAvailability).values(data);
  return result[0].insertId;
}

export async function getInspectorAvailabilityRange(startDate: Date, endDate: Date, inspectorId?: number) {
  const db = await getDb(); if (!db) return [];
  const conditions = [
    gte(inspectorAvailability.date, startDate),
    lte(inspectorAvailability.date, endDate),
  ];
  if (inspectorId) conditions.push(eq(inspectorAvailability.inspectorId, inspectorId));
  return db.select().from(inspectorAvailability)
    .where(and(...conditions))
    .orderBy(asc(inspectorAvailability.date));
}

export async function deleteInspectorAvailability(id: number) {
  const db = await getDb(); if (!db) return;
  await db.delete(inspectorAvailability).where(eq(inspectorAvailability.id, id));
}

export async function bulkSetInspectorAvailability(entries: Array<{
  inspectorId: number; inspectorName?: string;
  date: Date; status: "available" | "busy" | "leave" | "training" | "field_work";
  startTime?: string; endTime?: string; notes?: string;
}>) {
  const results: number[] = [];
  for (const entry of entries) {
    const id = await setInspectorAvailability(entry);
    if (id) results.push(id);
  }
  return results;
}

// ─── Conflict Detection ───
export async function checkInspectorConflicts(inspectorId: number, date: Date, excludeInspectionId?: number) {
  const db = await getDb(); if (!db) return { availability: null, inspections: [], hasConflict: false, conflicts: [] };

  // 1. Check availability status
  const dateStart = new Date(date);
  dateStart.setHours(0, 0, 0, 0);
  const dateEnd = new Date(date);
  dateEnd.setHours(23, 59, 59, 999);

  const availRecords = await db.select().from(inspectorAvailability)
    .where(and(
      eq(inspectorAvailability.inspectorId, inspectorId),
      gte(inspectorAvailability.date, dateStart),
      lte(inspectorAvailability.date, dateEnd),
    )).limit(1);

  const availability = availRecords[0] || null;

  // 2. Check existing inspections on same day
  const existingInspections = await db.select().from(siteInspections)
    .where(and(
      eq(siteInspections.inspectorId, inspectorId),
      gte(siteInspections.scheduledDate, dateStart),
      lte(siteInspections.scheduledDate, dateEnd),
      ne(siteInspections.status, "cancelled" as any),
      ...(excludeInspectionId ? [ne(siteInspections.id, excludeInspectionId)] : []),
    ));

  const conflicts: Array<{ type: string; severity: "error" | "warning"; message: string; details?: any }> = [];

  // Availability conflict
  if (availability && ["busy", "leave", "training"].includes(availability.status)) {
    const statusLabels: Record<string, string> = {
      busy: "ไม่ว่าง", leave: "ลา", training: "อบรม",
    };
    conflicts.push({
      type: "availability",
      severity: availability.status === "leave" ? "error" : "warning",
      message: `เจ้าหน้าที่มีสถานะ "${statusLabels[availability.status] || availability.status}" ในวันนี้`,
      details: { status: availability.status, notes: availability.notes },
    });
  }

  // Workload conflict (3+ inspections on same day)
  if (existingInspections.length >= 3) {
    conflicts.push({
      type: "workload",
      severity: "warning",
      message: `เจ้าหน้าที่มีนัดตรวจ ${existingInspections.length} รายการในวันนี้แล้ว`,
      details: { count: existingInspections.length },
    });
  }

  // Field work conflict
  if (availability && availability.status === "field_work") {
    conflicts.push({
      type: "field_work",
      severity: "warning",
      message: "เจ้าหน้าที่มีกำหนดลงพื้นที่อื่นในวันนี้",
      details: { notes: availability.notes },
    });
  }

  return {
    availability,
    inspections: existingInspections,
    hasConflict: conflicts.length > 0,
    conflicts,
  };
}

export async function checkBulkInspectorConflicts(entries: Array<{ inspectorId: number; date: Date; inspectionId?: number }>) {
  const results: Array<{ inspectorId: number; date: Date; hasConflict: boolean; conflicts: any[] }> = [];
  for (const entry of entries) {
    const result = await checkInspectorConflicts(entry.inspectorId, entry.date, entry.inspectionId);
    results.push({
      inspectorId: entry.inspectorId,
      date: entry.date,
      hasConflict: result.hasConflict,
      conflicts: result.conflicts,
    });
  }
  return results;
}

// ─── Phase 200: Dashboard Analytics ───

export async function getInspectionAnalytics(startDate?: Date, endDate?: Date) {
  const db = await getDb();
  if (!db) return {
    summary: { total: 0, completed: 0, scheduled: 0, inProgress: 0, cancelled: 0, passRate: 0, avgPerMonth: 0, avgCompletionDays: 0 },
    monthlyTrend: [],
    resultDistribution: [],
    statusDistribution: [],
    provinceDistribution: [],
    inspectorWorkload: [],
    weekdayDistribution: [],
    gpsLocations: [],
  };

  const conditions = [];
  if (startDate) conditions.push(gte(siteInspections.scheduledDate, startDate));
  if (endDate) conditions.push(lte(siteInspections.scheduledDate, endDate));
  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [allInspections, monthlyRaw, resultRaw, statusRaw, provinceRaw, weekdayRaw] = await Promise.all([
    db.select().from(siteInspections).where(whereClause),
    db.select({
      month: sql<string>`DATE_FORMAT(scheduledDate, '%Y-%m')`,
      total: sql<number>`count(*)`,
      completed: sql<number>`SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END)`,
      passed: sql<number>`SUM(CASE WHEN result = 'passed' THEN 1 ELSE 0 END)`,
      failed: sql<number>`SUM(CASE WHEN result = 'failed' THEN 1 ELSE 0 END)`,
      conditional: sql<number>`SUM(CASE WHEN result = 'conditional' THEN 1 ELSE 0 END)`,
      cancelled: sql<number>`SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END)`,
    }).from(siteInspections).where(whereClause)
      .groupBy(sql`DATE_FORMAT(scheduledDate, '%Y-%m')`)
      .orderBy(sql`DATE_FORMAT(scheduledDate, '%Y-%m')`),
    db.select({
      result: siteInspections.result,
      count: sql<number>`count(*)`,
    }).from(siteInspections)
      .where(whereClause ? and(whereClause, eq(siteInspections.status, "completed")) : eq(siteInspections.status, "completed"))
      .groupBy(siteInspections.result),
    db.select({
      status: siteInspections.status,
      count: sql<number>`count(*)`,
    }).from(siteInspections).where(whereClause).groupBy(siteInspections.status),
    db.select({
      province: siteInspections.locationProvince,
      total: sql<number>`count(*)`,
      completed: sql<number>`SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END)`,
      passed: sql<number>`SUM(CASE WHEN result = 'passed' THEN 1 ELSE 0 END)`,
      failed: sql<number>`SUM(CASE WHEN result = 'failed' THEN 1 ELSE 0 END)`,
    }).from(siteInspections).where(whereClause).groupBy(siteInspections.locationProvince)
      .orderBy(sql`count(*) DESC`),
    db.select({
      weekday: sql<number>`DAYOFWEEK(scheduledDate)`,
      count: sql<number>`count(*)`,
    }).from(siteInspections).where(whereClause).groupBy(sql`DAYOFWEEK(scheduledDate)`),
  ]);

  // Build inspector workload
  const inspectorMap = new Map<number, {
    inspectorId: number; inspectorName: string;
    total: number; completed: number; passed: number; failed: number; pending: number;
  }>();
  for (const insp of allInspections) {
    if (!inspectorMap.has(insp.inspectorId)) {
      inspectorMap.set(insp.inspectorId, {
        inspectorId: insp.inspectorId,
        inspectorName: insp.inspectorName || `เจ้าหน้าที่ #${insp.inspectorId}`,
        total: 0, completed: 0, passed: 0, failed: 0, pending: 0,
      });
    }
    const w = inspectorMap.get(insp.inspectorId)!;
    w.total++;
    if (insp.status === "completed") w.completed++;
    if (insp.result === "passed") w.passed++;
    if (insp.result === "failed") w.failed++;
    if (["scheduled", "confirmed", "in_progress"].includes(insp.status)) w.pending++;
  }

  // Avg completion days
  const completedInspections = allInspections.filter(i => i.status === "completed" && i.completedAt);
  const avgCompletionDays = completedInspections.length > 0
    ? completedInspections.reduce((sum, i) => {
        const created = new Date(i.createdAt).getTime();
        const completed = new Date(i.completedAt!).getTime();
        return sum + (completed - created) / (1000 * 60 * 60 * 24);
      }, 0) / completedInspections.length
    : 0;

  // Summary
  const total = allInspections.length;
  const completed = allInspections.filter(i => i.status === "completed").length;
  const scheduled = allInspections.filter(i => i.status === "scheduled" || i.status === "confirmed").length;
  const inProgress = allInspections.filter(i => i.status === "in_progress").length;
  const cancelled = allInspections.filter(i => i.status === "cancelled").length;
  const passedCount = allInspections.filter(i => i.result === "passed").length;
  const passRate = completed > 0 ? Math.round((passedCount / completed) * 100) : 0;
  const monthCount = monthlyRaw.length || 1;
  const avgPerMonth = Math.round(total / monthCount);

  return {
    summary: { total, completed, scheduled, inProgress, cancelled, passRate, avgPerMonth, avgCompletionDays: Math.round(avgCompletionDays * 10) / 10 },
    monthlyTrend: monthlyRaw.map(r => ({
      month: r.month, total: Number(r.total), completed: Number(r.completed || 0),
      passed: Number(r.passed || 0), failed: Number(r.failed || 0),
      conditional: Number(r.conditional || 0), cancelled: Number(r.cancelled || 0),
    })),
    resultDistribution: resultRaw.map(r => ({ result: r.result || "pending", count: Number(r.count) })),
    statusDistribution: statusRaw.map(r => ({ status: r.status, count: Number(r.count) })),
    provinceDistribution: provinceRaw.map(r => ({
      province: r.province || "ไม่ระบุ", total: Number(r.total),
      completed: Number(r.completed || 0), passed: Number(r.passed || 0), failed: Number(r.failed || 0),
    })),
    inspectorWorkload: Array.from(inspectorMap.values()).sort((a, b) => b.total - a.total),
    weekdayDistribution: weekdayRaw.map(r => ({ weekday: Number(r.weekday), count: Number(r.count) })),
    gpsLocations: allInspections
      .filter(i => i.locationLat && i.locationLng)
      .map(i => ({
        lat: i.locationLat!,
        lng: i.locationLng!,
        status: i.status,
        result: i.result,
        applicationNumber: i.applicationNumber,
        inspectorName: i.inspectorName || "",
        scheduledDate: i.scheduledDate,
      })),
  };
}

// ─── Permit with Application Details (for official document rendering) ───
export async function getPermitWithApplicationDetails(permitId: number) {
  const db = await getDb(); if (!db) return null;
  const [result] = await db.select({
    permit: permits,
    application: {
      applicationNumber: applications.applicationNumber,
      purpose: applications.purpose,
      locationProvince: applications.locationProvince,
      locationDistrict: applications.locationDistrict,
      locationSubdistrict: applications.locationSubdistrict,
      areaSize: applications.areaSize,
      areaSizeUnit: applications.areaSizeUnit,
      forestAreaName: applications.forestAreaName,
      permitDuration: applications.permitDuration,
      permitDurationUnit: applications.permitDurationUnit,
      applicantName: applications.applicantName,
      applicantType: applications.applicantType,
      companyName: applications.companyName,
    },
  }).from(permits)
    .leftJoin(applications, eq(permits.applicationId, applications.id))
    .where(eq(permits.id, permitId))
    .limit(1);
  if (!result) return null;
  return { ...result.permit, ...result.application };
}

export async function getAllPermitsWithApplicationDetails(filters?: {
  serviceType?: string;
  status?: string;
  search?: string;
}) {
  const db = await getDb(); if (!db) return [];
  const conditions = [];
  if (filters?.serviceType && filters.serviceType !== "all") conditions.push(eq(permits.serviceType, filters.serviceType));
  if (filters?.status && filters.status !== "all") conditions.push(eq(permits.status, filters.status as any));
  if (filters?.search) conditions.push(or(like(permits.permitNumber, `%${filters.search}%`), like(permits.holderName, `%${filters.search}%`)));
  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const rows = await db.select({
    permit: permits,
    application: {
      applicationNumber: applications.applicationNumber,
      purpose: applications.purpose,
      locationProvince: applications.locationProvince,
      locationDistrict: applications.locationDistrict,
      locationSubdistrict: applications.locationSubdistrict,
      areaSize: applications.areaSize,
      areaSizeUnit: applications.areaSizeUnit,
      forestAreaName: applications.forestAreaName,
      permitDuration: applications.permitDuration,
      permitDurationUnit: applications.permitDurationUnit,
      applicantName: applications.applicantName,
      applicantType: applications.applicantType,
      companyName: applications.companyName,
    },
  }).from(permits)
    .leftJoin(applications, eq(permits.applicationId, applications.id))
    .where(where)
    .orderBy(desc(permits.createdAt))
    .limit(200);
  return rows.map(r => ({ ...r.permit, ...r.application }));
}


// ─── Permit Renewal Helpers ─────────────────────────────────────────
export async function createPermitRenewal(data: {
  permitId: number;
  requestedBy: number;
  reason: string;
  currentExpiryDate: Date;
  requestedExpiryDate: Date;
}) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  const result = await db.insert(permitRenewals).values({
    permitId: data.permitId,
    requestedBy: data.requestedBy,
    reason: data.reason,
    currentExpiryDate: data.currentExpiryDate,
    requestedExpiryDate: data.requestedExpiryDate,
    status: "pending",
  });
  return { id: result[0].insertId };
}

export async function getPermitRenewals(filters?: { status?: string; permitId?: number }) {
  const db = await getDb(); if (!db) return [];
  const rows = await db.select({
    renewal: permitRenewals,
    permit: {
      permitNumber: permits.permitNumber,
      holderName: permits.holderName,
      serviceType: permits.serviceType,
      status: permits.status,
    },
    requester: {
      name: users.name,
    },
  })
  .from(permitRenewals)
  .leftJoin(permits, eq(permits.id, permitRenewals.permitId))
  .leftJoin(users, eq(users.id, permitRenewals.requestedBy))
  .orderBy(desc(permitRenewals.createdAt));

  let result = rows.map(r => ({
    ...r.renewal,
    permitNumber: r.permit?.permitNumber,
    holderName: r.permit?.holderName,
    serviceType: r.permit?.serviceType,
    permitStatus: r.permit?.status,
    requesterName: r.requester?.name,
  }));

  if (filters?.status && filters.status !== "all") {
    result = result.filter(r => r.status === filters.status);
  }
  if (filters?.permitId) {
    result = result.filter(r => r.permitId === filters.permitId);
  }
  return result;
}

export async function approvePermitRenewal(id: number, reviewedBy: number, newExpiryDate: Date, reviewNotes?: string) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  await db.update(permitRenewals).set({
    status: "approved",
    reviewedBy,
    reviewedAt: new Date(),
    newExpiryDate,
    reviewNotes: reviewNotes || null,
  }).where(eq(permitRenewals.id, id));

  const [renewal] = await db.select().from(permitRenewals).where(eq(permitRenewals.id, id));
  if (renewal) {
    await db.update(permits).set({
      expiryDate: newExpiryDate,
      status: "active",
    }).where(eq(permits.id, renewal.permitId));
  }
  return { success: true };
}

export async function rejectPermitRenewal(id: number, reviewedBy: number, reviewNotes: string) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  await db.update(permitRenewals).set({
    status: "rejected",
    reviewedBy,
    reviewedAt: new Date(),
    reviewNotes,
  }).where(eq(permitRenewals.id, id));
  return { success: true };
}

export async function getExpiringPermits(daysAhead: number = 90) {
  const db = await getDb(); if (!db) return [];
  const now = new Date();
  const futureDate = new Date(now.getTime() + daysAhead * 24 * 60 * 60 * 1000);
  return db.select()
    .from(permits)
    .where(
      and(
        eq(permits.status, "active"),
        lte(permits.expiryDate, futureDate),
        gte(permits.expiryDate, now)
      )
    )
    .orderBy(asc(permits.expiryDate));
}

export async function getPermitRenewalStats() {
  const db = await getDb(); if (!db) return { pendingRenewals: 0, approvedRenewals: 0, rejectedRenewals: 0, expiringIn30Days: 0, expiringIn90Days: 0 };
  const [pending] = await db.select({ count: count() }).from(permitRenewals).where(eq(permitRenewals.status, "pending"));
  const [approved] = await db.select({ count: count() }).from(permitRenewals).where(eq(permitRenewals.status, "approved"));
  const [rejected] = await db.select({ count: count() }).from(permitRenewals).where(eq(permitRenewals.status, "rejected"));
  
  const now = new Date();
  const thirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const ninetyDays = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);
  
  const [expiring30] = await db.select({ count: count() }).from(permits)
    .where(and(eq(permits.status, "active"), lte(permits.expiryDate, thirtyDays), gte(permits.expiryDate, now)));
  const [expiring90] = await db.select({ count: count() }).from(permits)
    .where(and(eq(permits.status, "active"), lte(permits.expiryDate, ninetyDays), gte(permits.expiryDate, now)));

  return {
    pendingRenewals: pending?.count || 0,
    approvedRenewals: approved?.count || 0,
    rejectedRenewals: rejected?.count || 0,
    expiringIn30Days: expiring30?.count || 0,
    expiringIn90Days: expiring90?.count || 0,
  };
}

// ─── PDPA Consent Helpers ───
const CURRENT_CONSENT_VERSION = "1.0";

export async function recordPdpaConsent(data: {
  userId: number;
  consentType: "privacy_policy" | "terms_of_service" | "data_collection" | "all";
  accepted: boolean;
  ipAddress?: string;
  userAgent?: string;
}) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  await db.insert(pdpaConsents).values({
    userId: data.userId,
    consentType: data.consentType,
    consentVersion: CURRENT_CONSENT_VERSION,
    accepted: data.accepted,
    ipAddress: data.ipAddress || null,
    userAgent: data.userAgent || null,
  });
  return { success: true, version: CURRENT_CONSENT_VERSION };
}

export async function getUserConsentStatus(userId: number) {
  const db = await getDb(); if (!db) return { hasConsented: false, consents: [] };
  const consents = await db.select()
    .from(pdpaConsents)
    .where(and(
      eq(pdpaConsents.userId, userId),
      eq(pdpaConsents.accepted, true),
      eq(pdpaConsents.consentVersion, CURRENT_CONSENT_VERSION),
      sql`${pdpaConsents.revokedAt} IS NULL`
    ))
    .orderBy(desc(pdpaConsents.consentedAt));
  
  // Check if user has accepted "all" or both privacy_policy + terms_of_service
  const hasAll = consents.some(c => c.consentType === "all");
  const hasPrivacy = consents.some(c => c.consentType === "privacy_policy");
  const hasTerms = consents.some(c => c.consentType === "terms_of_service");
  const hasConsented = hasAll || (hasPrivacy && hasTerms);
  
  return { hasConsented, consents, currentVersion: CURRENT_CONSENT_VERSION };
}

export async function getUserConsentHistory(userId: number) {
  const db = await getDb(); if (!db) return [];
  return db.select()
    .from(pdpaConsents)
    .where(eq(pdpaConsents.userId, userId))
    .orderBy(desc(pdpaConsents.consentedAt));
}

export async function revokePdpaConsent(userId: number, consentType?: string) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  const conditions = [eq(pdpaConsents.userId, userId), sql`${pdpaConsents.revokedAt} IS NULL`];
  if (consentType) conditions.push(eq(pdpaConsents.consentType, consentType as any));
  await db.update(pdpaConsents).set({ revokedAt: new Date() }).where(and(...conditions));
  return { success: true };
}


// ─── Permit Condition Template Helpers ───
export async function getPermitConditionTemplates(serviceType?: string) {
  const db = await getDb(); if (!db) return [];
  const conditions = [eq(permitConditionTemplates.isActive, true)];
  if (serviceType) conditions.push(eq(permitConditionTemplates.serviceType, serviceType));
  return db.select().from(permitConditionTemplates).where(and(...conditions)).orderBy(desc(permitConditionTemplates.updatedAt));
}

export async function getDefaultPermitConditionTemplate(serviceType: string) {
  const db = await getDb(); if (!db) return null;
  const result = await db.select().from(permitConditionTemplates)
    .where(and(
      eq(permitConditionTemplates.serviceType, serviceType),
      eq(permitConditionTemplates.isDefault, true),
      eq(permitConditionTemplates.isActive, true),
    )).limit(1);
  return result[0] || null;
}

export async function getPermitConditionTemplateById(id: number) {
  const db = await getDb(); if (!db) return null;
  const result = await db.select().from(permitConditionTemplates).where(eq(permitConditionTemplates.id, id)).limit(1);
  return result[0] || null;
}

export async function createPermitConditionTemplate(data: {
  name: string; serviceType: string; conditions: any[];
  headerTh?: string; headerEn?: string; isDefault?: boolean; createdBy?: number;
}) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  // If setting as default, unset other defaults for this service type
  if (data.isDefault) {
    await db.update(permitConditionTemplates)
      .set({ isDefault: false })
      .where(and(
        eq(permitConditionTemplates.serviceType, data.serviceType),
        eq(permitConditionTemplates.isDefault, true),
      ));
  }
  await db.insert(permitConditionTemplates).values({
    name: data.name,
    serviceType: data.serviceType,
    conditions: data.conditions,
    headerTh: data.headerTh,
    headerEn: data.headerEn,
    isDefault: data.isDefault || false,
    createdBy: data.createdBy,
  });
  return { success: true };
}

export async function updatePermitConditionTemplate(id: number, data: {
  name?: string; conditions?: any[]; headerTh?: string; headerEn?: string;
  isDefault?: boolean; isActive?: boolean; updatedBy?: number;
}) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  const existing = await getPermitConditionTemplateById(id);
  if (!existing) throw new Error("Template not found");
  // If setting as default, unset other defaults for this service type
  if (data.isDefault) {
    await db.update(permitConditionTemplates)
      .set({ isDefault: false })
      .where(and(
        eq(permitConditionTemplates.serviceType, existing.serviceType),
        eq(permitConditionTemplates.isDefault, true),
        ne(permitConditionTemplates.id, id),
      ));
  }
  const updateSet: Record<string, any> = {};
  if (data.name !== undefined) updateSet.name = data.name;
  if (data.conditions !== undefined) updateSet.conditions = data.conditions;
  if (data.headerTh !== undefined) updateSet.headerTh = data.headerTh;
  if (data.headerEn !== undefined) updateSet.headerEn = data.headerEn;
  if (data.isDefault !== undefined) updateSet.isDefault = data.isDefault;
  if (data.isActive !== undefined) updateSet.isActive = data.isActive;
  if (data.updatedBy !== undefined) updateSet.updatedBy = data.updatedBy;
  await db.update(permitConditionTemplates).set(updateSet).where(eq(permitConditionTemplates.id, id));
  return { success: true };
}

export async function deletePermitConditionTemplate(id: number) {
  const db = await getDb(); if (!db) throw new Error("Database not available");
  await db.update(permitConditionTemplates).set({ isActive: false }).where(eq(permitConditionTemplates.id, id));
  return { success: true };
}

// ─── Officer E-Signatures ───
export async function getOfficerSignatures(userId: number) {
  const dbInstance = await getDb();
  if (!dbInstance) return [];
  return dbInstance.select().from(officerSignatures)
    .where(and(eq(officerSignatures.userId, userId), eq(officerSignatures.isActive, true)))
    .orderBy(desc(officerSignatures.createdAt));
}

export async function getDefaultOfficerSignature(userId: number) {
  const dbInstance = await getDb();
  if (!dbInstance) return null;
  const [sig] = await dbInstance.select().from(officerSignatures)
    .where(and(
      eq(officerSignatures.userId, userId),
      eq(officerSignatures.isDefault, true),
      eq(officerSignatures.isActive, true),
    ))
    .limit(1);
  return sig || null;
}

export async function createOfficerSignature(data: InsertOfficerSignature) {
  const dbInstance = await getDb();
  if (!dbInstance) throw new Error("DB not available");
  // If setting as default, unset other defaults first
  if (data.isDefault) {
    await dbInstance.update(officerSignatures)
      .set({ isDefault: false })
      .where(eq(officerSignatures.userId, data.userId));
  }
  const [result] = await dbInstance.insert(officerSignatures).values(data).$returningId();
  return { id: result.id };
}

export async function deleteOfficerSignature(id: number, userId: number) {
  const dbInstance = await getDb();
  if (!dbInstance) throw new Error("DB not available");
  await dbInstance.update(officerSignatures)
    .set({ isActive: false })
    .where(and(eq(officerSignatures.id, id), eq(officerSignatures.userId, userId)));
  return { success: true };
}

export async function setDefaultOfficerSignature(id: number, userId: number) {
  const dbInstance = await getDb();
  if (!dbInstance) throw new Error("DB not available");
  await dbInstance.update(officerSignatures)
    .set({ isDefault: false })
    .where(eq(officerSignatures.userId, userId));
  await dbInstance.update(officerSignatures)
    .set({ isDefault: true })
    .where(and(eq(officerSignatures.id, id), eq(officerSignatures.userId, userId)));
  return { success: true };
}


// ─── Advanced Analytics Helpers ───
export async function getAvgProcessingTimeByService() {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.execute(sql.raw(
    `SELECT serviceType, 
     ROUND(AVG(DATEDIFF(updatedAt, createdAt)), 1) as avgDays,
     MIN(DATEDIFF(updatedAt, createdAt)) as minDays,
     MAX(DATEDIFF(updatedAt, createdAt)) as maxDays,
     COUNT(*) as count
     FROM applications 
     WHERE status IN ('permit_issued','payment_completed','rejected')
     GROUP BY serviceType ORDER BY avgDays DESC`
  ));
  return (Array.isArray(rows) && Array.isArray(rows[0]) ? rows[0] : []) as { serviceType: string; avgDays: number; minDays: number; maxDays: number; count: number }[];
}

export async function getWeeklyApplicationTrend() {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.execute(sql.raw(
    `SELECT DATE_FORMAT(createdAt, '%Y-%u') as week,
     YEARWEEK(createdAt) as weekNum,
     MIN(DATE(createdAt)) as weekStart,
     COUNT(*) as count
     FROM applications
     WHERE createdAt >= DATE_SUB(NOW(), INTERVAL 12 WEEK)
     GROUP BY DATE_FORMAT(createdAt, '%Y-%u'), YEARWEEK(createdAt)
     ORDER BY weekNum`
  ));
  return (Array.isArray(rows) && Array.isArray(rows[0]) ? rows[0] : []) as { week: string; weekNum: number; weekStart: string; count: number }[];
}

export async function getHourlyDistribution() {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.execute(sql.raw(
    `SELECT HOUR(createdAt) as hour, COUNT(*) as count
     FROM applications
     GROUP BY HOUR(createdAt)
     ORDER BY hour`
  ));
  return (Array.isArray(rows) && Array.isArray(rows[0]) ? rows[0] : []) as { hour: number; count: number }[];
}

export async function getApprovalRateByMonth() {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.execute(sql.raw(
    `SELECT DATE_FORMAT(createdAt, '%Y-%m') as month,
     COUNT(*) as total,
     SUM(CASE WHEN status IN ('permit_issued','payment_completed','committee_approved','governor_approved','officer_approved') THEN 1 ELSE 0 END) as approved,
     SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected,
     ROUND(SUM(CASE WHEN status IN ('permit_issued','payment_completed','committee_approved','governor_approved','officer_approved') THEN 1 ELSE 0 END) * 100.0 / NULLIF(COUNT(*), 0), 1) as approvalRate
     FROM applications
     WHERE createdAt >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
     GROUP BY DATE_FORMAT(createdAt, '%Y-%m')
     ORDER BY month`
  ));
  return (Array.isArray(rows) && Array.isArray(rows[0]) ? rows[0] : []) as { month: string; total: number; approved: number; rejected: number; approvalRate: number }[];
}

export async function getStatusTransitionTime() {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.execute(sql.raw(
    `SELECT status,
     COUNT(*) as count,
     ROUND(AVG(DATEDIFF(updatedAt, createdAt)), 1) as avgDaysInStatus
     FROM applications
     WHERE status NOT IN ('draft')
     GROUP BY status
     ORDER BY count DESC`
  ));
  return (Array.isArray(rows) && Array.isArray(rows[0]) ? rows[0] : []) as { status: string; count: number; avgDaysInStatus: number }[];
}

export async function getTopProvincesDetailed() {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.execute(sql.raw(
    `SELECT locationProvince as province,
     COUNT(*) as total,
     SUM(CASE WHEN status IN ('permit_issued','payment_completed') THEN 1 ELSE 0 END) as approved,
     SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected,
     SUM(CASE WHEN status IN ('submitted','under_review','governor_review','committee_review') THEN 1 ELSE 0 END) as pending
     FROM applications
     WHERE locationProvince IS NOT NULL AND locationProvince != ''
     GROUP BY locationProvince
     ORDER BY total DESC
     LIMIT 15`
  ));
  return (Array.isArray(rows) && Array.isArray(rows[0]) ? rows[0] : []) as { province: string; total: number; approved: number; rejected: number; pending: number }[];
}


// ─── Email Templates ───

export async function getAllEmailTemplates(category?: string) {
  const db = await getDb();
  if (!db) return [];
  if (category) {
    return db.select().from(emailTemplates).where(eq(emailTemplates.category, category as any)).orderBy(emailTemplates.category, emailTemplates.templateCode);
  }
  return db.select().from(emailTemplates).orderBy(emailTemplates.category, emailTemplates.templateCode);
}

export async function getEmailTemplateByCode(templateCode: string) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(emailTemplates).where(eq(emailTemplates.templateCode, templateCode)).limit(1);
  return rows[0] ?? null;
}

export async function getActiveEmailTemplateByCode(templateCode: string) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(emailTemplates)
    .where(and(eq(emailTemplates.templateCode, templateCode), eq(emailTemplates.isActive, true)))
    .limit(1);
  return rows[0] ?? null;
}

export async function updateEmailTemplate(id: number, data: {
  subjectTh?: string; subjectEn?: string;
  bodyTh?: string; bodyEn?: string;
  isActive?: boolean; updatedBy?: number;
}) {
  const db = await getDb();
  if (!db) return;
  await db.update(emailTemplates).set(data).where(eq(emailTemplates.id, id));
}

export async function createEmailTemplate(data: {
  templateCode: string; category: string;
  subjectTh: string; subjectEn: string;
  bodyTh: string; bodyEn: string;
  variables: string[]; description?: string; descriptionTh?: string;
  isActive?: boolean; isDefault?: boolean; createdBy?: number;
}) {
  const db = await getDb();
  if (!db) return;
  await db.insert(emailTemplates).values(data as any);
}

export async function deleteEmailTemplate(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(emailTemplates).where(eq(emailTemplates.id, id));
}

/**
 * Render an email template by replacing {{variable}} placeholders with actual values
 */
export function renderEmailTemplate(template: string, variables: Record<string, string>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
    return variables[key] ?? match;
  });
}


// ─── CA Configurations ───

export async function getAllCaConfigurations() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(caConfigurations).orderBy(caConfigurations.createdAt);
}

export async function getActiveCaConfigurations() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(caConfigurations).where(eq(caConfigurations.isActive, true)).orderBy(caConfigurations.name);
}

export async function getPrimaryCaConfiguration() {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(caConfigurations)
    .where(and(eq(caConfigurations.isActive, true), eq(caConfigurations.isPrimary, true)))
    .limit(1);
  return rows[0] ?? null;
}

export async function getCaConfigurationById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(caConfigurations).where(eq(caConfigurations.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function createCaConfiguration(data: InsertCaConfiguration) {
  const db = await getDb();
  if (!db) return;
  await db.insert(caConfigurations).values(data);
}

export async function updateCaConfiguration(id: number, data: Partial<InsertCaConfiguration>) {
  const db = await getDb();
  if (!db) return;
  await db.update(caConfigurations).set(data).where(eq(caConfigurations.id, id));
}

export async function deleteCaConfiguration(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(caConfigurations).where(eq(caConfigurations.id, id));
}

export async function setPrimaryCaConfiguration(id: number) {
  const db = await getDb();
  if (!db) return;
  // Reset all to non-primary
  await db.update(caConfigurations).set({ isPrimary: false });
  // Set the selected one as primary
  await db.update(caConfigurations).set({ isPrimary: true }).where(eq(caConfigurations.id, id));
}

export async function updateCaTestResult(id: number, result: "success" | "failed", message?: string) {
  const db = await getDb();
  if (!db) return;
  await db.update(caConfigurations).set({
    testResult: result,
    lastTestedAt: new Date(),
  }).where(eq(caConfigurations.id, id));
}

// ─── User Signing Keys ───

export async function getUserSigningKeys(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(userSigningKeys).where(eq(userSigningKeys.userId, userId)).orderBy(userSigningKeys.createdAt);
}

export async function getUserDefaultSigningKey(userId: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(userSigningKeys)
    .where(and(eq(userSigningKeys.userId, userId), eq(userSigningKeys.isDefault, true), eq(userSigningKeys.status, "active")))
    .limit(1);
  return rows[0] ?? null;
}

export async function getSigningKeyById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(userSigningKeys).where(eq(userSigningKeys.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function createUserSigningKey(data: InsertUserSigningKey) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(userSigningKeys).values(data);
  return result[0]?.insertId;
}

export async function updateUserSigningKey(id: number, data: Partial<InsertUserSigningKey>) {
  const db = await getDb();
  if (!db) return;
  await db.update(userSigningKeys).set(data).where(eq(userSigningKeys.id, id));
}

export async function setDefaultSigningKey(id: number, userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(userSigningKeys).set({ isDefault: false }).where(eq(userSigningKeys.userId, userId));
  await db.update(userSigningKeys).set({ isDefault: true }).where(eq(userSigningKeys.id, id));
}

export async function revokeUserSigningKey(id: number, revokedBy: number, reason: string) {
  const db = await getDb();
  if (!db) return;
  await db.update(userSigningKeys).set({
    status: "revoked",
    revokedAt: new Date(),
    revokedBy,
    revocationReason: reason,
    isDefault: false,
  }).where(eq(userSigningKeys.id, id));
}

export async function getAllSigningKeys() {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    key: userSigningKeys,
    userName: users.name,
    userRole: users.role,
  }).from(userSigningKeys)
    .leftJoin(users, eq(userSigningKeys.userId, users.id))
    .orderBy(userSigningKeys.createdAt);
}

// ─── Signing Key Requests ───

export async function createSigningKeyRequest(data: InsertSigningKeyRequest) {
  const db = await getDb();
  if (!db) return;
  await db.insert(signingKeyRequests).values(data);
}

export async function getSigningKeyRequests(statusFilter?: string) {
  const db = await getDb();
  if (!db) return [];
  if (statusFilter) {
    return db.select().from(signingKeyRequests)
      .where(eq(signingKeyRequests.status, statusFilter as any))
      .orderBy(signingKeyRequests.createdAt);
  }
  return db.select().from(signingKeyRequests).orderBy(signingKeyRequests.createdAt);
}

export async function getSigningKeyRequestsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(signingKeyRequests)
    .where(eq(signingKeyRequests.requesterId, userId))
    .orderBy(signingKeyRequests.createdAt);
}

export async function getSigningKeyRequestById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(signingKeyRequests).where(eq(signingKeyRequests.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function reviewSigningKeyRequest(id: number, data: {
  status: "approved" | "rejected";
  reviewedBy: number;
  reviewerName: string;
  reviewNotes?: string;
  resultKeyId?: number;
}) {
  const db = await getDb();
  if (!db) return;
  await db.update(signingKeyRequests).set({
    ...data,
    reviewedAt: new Date(),
  }).where(eq(signingKeyRequests.id, id));
}

export async function completeSigningKeyRequest(id: number, resultKeyId: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(signingKeyRequests).set({
    status: "completed",
    resultKeyId,
  }).where(eq(signingKeyRequests.id, id));
}

// ─── Document Digital Signatures ───

export async function createDocumentDigitalSignature(data: InsertDocumentDigitalSignature) {
  const db = await getDb();
  if (!db) return;
  await db.insert(documentDigitalSignatures).values(data);
}

export async function getDocumentDigitalSignatures(documentType: string, documentId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(documentDigitalSignatures)
    .where(and(
      eq(documentDigitalSignatures.documentType, documentType as any),
      eq(documentDigitalSignatures.documentId, documentId),
    ))
    .orderBy(documentDigitalSignatures.signedAt);
}

export async function getDigitalSignatureByVerificationCode(code: string) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(documentDigitalSignatures)
    .where(eq(documentDigitalSignatures.verificationCode, code))
    .limit(1);
  return rows[0] ?? null;
}

export async function getDigitalSignaturesByApplication(applicationId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(documentDigitalSignatures)
    .where(eq(documentDigitalSignatures.applicationId, applicationId))
    .orderBy(documentDigitalSignatures.signedAt);
}

export async function revokeDigitalSignature(id: number, revokedBy: number, reason: string) {
  const db = await getDb();
  if (!db) return;
  await db.update(documentDigitalSignatures).set({
    isValid: false,
    revokedAt: new Date(),
    revokedBy,
    revocationReason: reason,
  }).where(eq(documentDigitalSignatures.id, id));
}

export async function getSigningKeyRequestStats() {
  const db = await getDb();
  if (!db) return { pending: 0, approved: 0, rejected: 0, completed: 0 };
  const all = await db.select().from(signingKeyRequests);
  return {
    pending: all.filter(r => r.status === "pending").length,
    approved: all.filter(r => r.status === "approved").length,
    rejected: all.filter(r => r.status === "rejected").length,
    completed: all.filter(r => r.status === "completed").length,
  };
}

// ─── Certificate Renewal Helpers ───
export async function getExpiringCertificates(daysAhead: number = 30) {
  const db = await getDb(); if (!db) return [];
  const futureDate = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
  return db.select()
    .from(userSigningKeys)
    .where(
      and(
        eq(userSigningKeys.status, "active"),
        isNotNull(userSigningKeys.certificateExpiry),
        lte(userSigningKeys.certificateExpiry, futureDate)
      )
    );
}

export async function getExpiredCertificates() {
  const db = await getDb(); if (!db) return [];
  return db.select()
    .from(userSigningKeys)
    .where(
      and(
        eq(userSigningKeys.status, "active"),
        isNotNull(userSigningKeys.certificateExpiry),
        lte(userSigningKeys.certificateExpiry, new Date())
      )
    );
}

export async function markCertificateExpired(keyId: number) {
  const db = await getDb(); if (!db) return;
  await db.update(userSigningKeys)
    .set({ status: "expired", updatedAt: new Date() })
    .where(eq(userSigningKeys.id, keyId));
}

// ─── Audit Trail Helpers ───
export async function getAuditTrail(options: {
  resource?: string;
  action?: string;
  userId?: number;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
  offset?: number;
}) {
  const db = await getDb(); if (!db) return { items: [], total: 0 };
  const conditions = [];
  if (options.resource) conditions.push(eq(auditLogs.resource, options.resource));
  if (options.action) conditions.push(eq(auditLogs.action, options.action));
  if (options.userId) conditions.push(eq(auditLogs.userId, options.userId));
  if (options.startDate) conditions.push(gte(auditLogs.createdAt, options.startDate));
  if (options.endDate) conditions.push(lte(auditLogs.createdAt, options.endDate));

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [items, countResult] = await Promise.all([
    db.select()
      .from(auditLogs)
      .where(whereClause)
      .orderBy(desc(auditLogs.createdAt))
      .limit(options.limit || 50)
      .offset(options.offset || 0),
    db.select({ count: sql<number>`count(*)` })
      .from(auditLogs)
      .where(whereClause),
  ]);

  return { items, total: countResult[0]?.count || 0 };
}

export async function getAuditTrailStats(startDate?: Date, endDate?: Date) {
  const db = await getDb(); if (!db) return { byAction: [], byResource: [], byUser: [] };
  const conditions = [];
  if (startDate) conditions.push(gte(auditLogs.createdAt, startDate));
  if (endDate) conditions.push(lte(auditLogs.createdAt, endDate));
  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [byAction, byResource, byUser] = await Promise.all([
    db.select({
      action: auditLogs.action,
      count: sql<number>`count(*)`,
    }).from(auditLogs).where(whereClause).groupBy(auditLogs.action).orderBy(desc(sql`count(*)`)),
    db.select({
      resource: auditLogs.resource,
      count: sql<number>`count(*)`,
    }).from(auditLogs).where(whereClause).groupBy(auditLogs.resource).orderBy(desc(sql`count(*)`)),
    db.select({
      userId: auditLogs.userId,
      userName: auditLogs.userName,
      count: sql<number>`count(*)`,
    }).from(auditLogs).where(whereClause).groupBy(auditLogs.userId, auditLogs.userName).orderBy(desc(sql`count(*)`)).limit(20),
  ]);

  return { byAction, byResource, byUser };
}

export async function exportAuditTrailCsv(options: {
  resource?: string;
  action?: string;
  userId?: number;
  startDate?: Date;
  endDate?: Date;
}) {
  const db = await getDb(); if (!db) return "";
  const conditions = [];
  if (options.resource) conditions.push(eq(auditLogs.resource, options.resource));
  if (options.action) conditions.push(eq(auditLogs.action, options.action));
  if (options.userId) conditions.push(eq(auditLogs.userId, options.userId));
  if (options.startDate) conditions.push(gte(auditLogs.createdAt, options.startDate));
  if (options.endDate) conditions.push(lte(auditLogs.createdAt, options.endDate));

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const items = await db.select()
    .from(auditLogs)
    .where(whereClause)
    .orderBy(desc(auditLogs.createdAt))
    .limit(10000);

  const headers = ["ID", "Timestamp", "User ID", "User Name", "Action", "Resource", "Resource ID", "Details", "IP Address"];
  const rows = items.map(item => [
    item.id,
    item.createdAt?.toISOString() || "",
    item.userId,
    item.userName || "",
    item.action,
    item.resource || "",
    item.resourceId || "",
    JSON.stringify(item.details || {}),
    item.ipAddress || "",
  ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(","));

  return [headers.join(","), ...rows].join("\n");
}

// ─── CRL Management ───
export async function getCrlEntries(limit = 100, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(crlEntries).orderBy(desc(crlEntries.createdAt)).limit(limit).offset(offset);
}

export async function getCrlEntryById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(crlEntries).where(eq(crlEntries.id, id)).limit(1);
  return rows[0] || null;
}

export async function createCrlEntry(data: InsertCrlEntry) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(crlEntries).values(data);
  return result[0].insertId;
}

export async function updateCrlEntryStatus(id: number, updates: Partial<InsertCrlEntry>) {
  const db = await getDb();
  if (!db) return;
  await db.update(crlEntries).set(updates).where(eq(crlEntries.id, id));
}

export async function getCrlStats() {
  const db = await getDb();
  if (!db) return { total: 0, revoked: 0, hold: 0, reinstated: 0 };
  const all = await db.select().from(crlEntries);
  return {
    total: all.length,
    revoked: all.filter((e: any) => e.status === "revoked").length,
    hold: all.filter((e: any) => e.status === "hold").length,
    reinstated: all.filter((e: any) => e.status === "reinstated").length,
  };
}

export async function getCrlEntriesBySigningKey(signingKeyId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(crlEntries).where(eq(crlEntries.signingKeyId, signingKeyId));
}

// ─── Bulk Key Provisioning ───
export async function createBulkKeyBatch(data: InsertBulkKeyBatch) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(bulkKeyBatches).values(data);
  return result[0].insertId;
}

export async function getBulkKeyBatches(limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(bulkKeyBatches).orderBy(desc(bulkKeyBatches.createdAt)).limit(limit);
}

export async function getBulkKeyBatchById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(bulkKeyBatches).where(eq(bulkKeyBatches.id, id)).limit(1);
  return rows[0] || null;
}

export async function updateBulkKeyBatch(id: number, updates: Partial<InsertBulkKeyBatch>) {
  const db = await getDb();
  if (!db) return;
  await db.update(bulkKeyBatches).set(updates).where(eq(bulkKeyBatches.id, id));
}

export async function createBulkKeyItem(data: InsertBulkKeyItem) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(bulkKeyItems).values(data);
  return result[0].insertId;
}

export async function getBulkKeyItemsByBatch(batchId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(bulkKeyItems).where(eq(bulkKeyItems.batchId, batchId));
}

export async function updateBulkKeyItem(id: number, updates: Partial<InsertBulkKeyItem>) {
  const db = await getDb();
  if (!db) return;
  await db.update(bulkKeyItems).set(updates).where(eq(bulkKeyItems.id, id));
}

// ─── CA Health Monitoring ───
export async function createCaHealthCheck(data: InsertCaHealthCheck) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(caHealthChecks).values(data);
  return result[0].insertId;
}

export async function getCaHealthChecks(caConfigId?: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  if (caConfigId) {
    return db.select().from(caHealthChecks).where(eq(caHealthChecks.caConfigId, caConfigId)).orderBy(desc(caHealthChecks.checkedAt)).limit(limit);
  }
  return db.select().from(caHealthChecks).orderBy(desc(caHealthChecks.checkedAt)).limit(limit);
}

export async function getLatestCaHealthCheck(caConfigId: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(caHealthChecks).where(eq(caHealthChecks.caConfigId, caConfigId)).orderBy(desc(caHealthChecks.checkedAt)).limit(1);
  return rows[0] || null;
}

export async function getCaHealthSummary() {
  const db = await getDb();
  if (!db) return [];
  const configs = await db.select().from(caConfigurations);
  const results: Array<{
    caConfigId: number;
    caName: string;
    isActive: boolean;
    lastCheck: any;
    activeCertCount: number;
    expiringCertCount: number;
    revokedCertCount: number;
  }> = [];
  for (const ca of configs) {
    const latestChecks = await db.select().from(caHealthChecks).where(eq(caHealthChecks.caConfigId, ca.id)).orderBy(desc(caHealthChecks.checkedAt)).limit(1);
    const latest = latestChecks[0] || null;
    results.push({
      caConfigId: ca.id,
      caName: ca.name,
      isActive: ca.isActive ?? false,
      lastCheck: latest,
      activeCertCount: latest?.activeCertCount || 0,
      expiringCertCount: latest?.expiringCertCount || 0,
      revokedCertCount: latest?.revokedCertCount || 0,
    });
  }
  return results;
}


// ─── Step Duration Logs ───
export async function logStepDuration(data: InsertStepDurationLog) {
  const db = await getDb();
  const result = await db!.insert(stepDurationLogs).values(data);
  return result[0].insertId;
}

export async function getStepDurationsForApplication(applicationId: number) {
  const db = await getDb();
  return db!.select().from(stepDurationLogs).where(eq(stepDurationLogs.applicationId, applicationId)).orderBy(stepDurationLogs.enteredAt);
}

export async function getAverageStepDurations(serviceType?: string) {
  const db = await getDb();
  const rows = serviceType
    ? await db!.select().from(stepDurationLogs).where(eq(stepDurationLogs.serviceType, serviceType))
    : await db!.select().from(stepDurationLogs);

  // Group by fromStatus -> toStatus and calculate averages
  const grouped: Record<string, { totalMs: number; count: number; minMs: number; maxMs: number }> = {};
  for (const row of rows) {
    const key = row.fromStatus;
    if (!grouped[key]) {
      grouped[key] = { totalMs: 0, count: 0, minMs: Infinity, maxMs: 0 };
    }
    grouped[key].totalMs += row.durationMs;
    grouped[key].count += 1;
    grouped[key].minMs = Math.min(grouped[key].minMs, row.durationMs);
    grouped[key].maxMs = Math.max(grouped[key].maxMs, row.durationMs);
  }

  return Object.entries(grouped).map(([status, stats]) => ({
    status,
    avgDurationMs: Math.round(stats.totalMs / stats.count),
    minDurationMs: stats.minMs === Infinity ? 0 : stats.minMs,
    maxDurationMs: stats.maxMs,
    count: stats.count,
    avgDurationDays: Math.round((stats.totalMs / stats.count) / (1000 * 60 * 60 * 24) * 10) / 10,
  }));
}


// ─── Citizen Dashboard Home Helpers ───
export async function getCitizenDashboardStats(userId: number) {
  const db = await getDb(); if (!db) return { totalApplications: 0, pendingApplications: 0, activePermits: 0, pendingPayments: 0 };
  const [totalResult] = await db.select({ count: count() }).from(applications).where(eq(applications.applicantId, userId));
  const [pendingResult] = await db.select({ count: count() }).from(applications).where(
    and(eq(applications.applicantId, userId), inArray(applications.status, ["submitted", "under_review", "pending_documents", "pending_verification", "pending_inspection", "additional_docs_required", "governor_review", "committee_review"]))
  );
  const [permitResult] = await db.select({ count: count() }).from(permits).where(and(eq(permits.holderId, userId), eq(permits.status, "active")));
  // Pending payments: get user's applications that are in payment_pending status
  const [paymentResult] = await db.select({ count: count() }).from(applications).where(
    and(eq(applications.applicantId, userId), eq(applications.status, "payment_pending"))
  );
  return {
    totalApplications: totalResult?.count || 0,
    pendingApplications: pendingResult?.count || 0,
    activePermits: permitResult?.count || 0,
    pendingPayments: paymentResult?.count || 0,
  };
}

export async function getCitizenRecentApplications(userId: number, limit = 5) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(applications).where(eq(applications.applicantId, userId)).orderBy(desc(applications.updatedAt)).limit(limit);
}

export async function getCitizenPendingActions(userId: number) {
  const db = await getDb(); if (!db) return { documentsNeeded: [], paymentsPending: [], upcomingInspections: [] };
  // Applications needing additional documents
  const documentsNeeded = await db.select({
    id: applications.id,
    applicationNumber: applications.applicationNumber,
    serviceType: applications.serviceType,
    status: applications.status,
  }).from(applications).where(
    and(eq(applications.applicantId, userId), eq(applications.status, "additional_docs_required"))
  );
  // Applications pending payment
  const paymentsPending = await db.select({
    id: applications.id,
    applicationNumber: applications.applicationNumber,
    serviceType: applications.serviceType,
  }).from(applications).where(
    and(eq(applications.applicantId, userId), eq(applications.status, "payment_pending"))
  );
  // Upcoming inspections for citizen
  const upcomingInspections = await db.select({
    id: siteInspections.id,
    applicationNumber: siteInspections.applicationNumber,
    scheduledDate: siteInspections.scheduledDate,
    location: siteInspections.location,
    status: siteInspections.status,
    inspectorName: siteInspections.inspectorName,
  }).from(siteInspections).where(
    and(
      eq(siteInspections.applicantId, userId),
      inArray(siteInspections.status, ["scheduled", "confirmed"]),
      gte(siteInspections.scheduledDate, new Date())
    )
  ).orderBy(asc(siteInspections.scheduledDate)).limit(5);
  return { documentsNeeded, paymentsPending, upcomingInspections };
}

// ─── Officer Dashboard Home Helpers ───
export async function getOfficerDashboardStats(userId: number, province?: string | null, isCentral?: boolean) {
  const db = await getDb(); if (!db) return { pendingReview: 0, todayInspections: 0, slaNearing: 0, assignedToMe: 0 };
  // Pending review applications
  const pendingConditions = [inArray(applications.status, ["submitted", "under_review", "pending_verification", "pending_inspection"])];
  if (province && !isCentral) pendingConditions.push(eq(applications.locationProvince, province));
  const [pendingResult] = await db.select({ count: count() }).from(applications).where(and(...pendingConditions));
  // Today's inspections for this officer
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const [todayResult] = await db.select({ count: count() }).from(siteInspections).where(
    and(
      eq(siteInspections.inspectorId, userId),
      gte(siteInspections.scheduledDate, today),
      lt(siteInspections.scheduledDate, tomorrow),
      inArray(siteInspections.status, ["scheduled", "confirmed", "in_progress"])
    )
  );
  // SLA nearing deadline (within 3 days)
  const slaDeadline = new Date();
  slaDeadline.setDate(slaDeadline.getDate() + 3);
  const slaConditions = [
    isNotNull(applications.slaDeadline),
    lte(applications.slaDeadline, slaDeadline),
    gte(applications.slaDeadline, new Date()),
    notInArray(applications.status, ["permit_issued", "rejected", "cancelled", "expired"]),
  ];
  if (province && !isCentral) slaConditions.push(eq(applications.locationProvince, province));
  const [slaResult] = await db.select({ count: count() }).from(applications).where(and(...slaConditions));
  // Assigned to me
  const [assignedResult] = await db.select({ count: count() }).from(applications).where(
    and(eq(applications.currentOfficerId, userId), notInArray(applications.status, ["permit_issued", "rejected", "cancelled", "expired"]))
  );
  return {
    pendingReview: pendingResult?.count || 0,
    todayInspections: todayResult?.count || 0,
    slaNearing: slaResult?.count || 0,
    assignedToMe: assignedResult?.count || 0,
  };
}

export async function getOfficerRecentActivities(userId: number, limit = 10) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(applicationWorkflow).where(eq(applicationWorkflow.actionBy, userId)).orderBy(desc(applicationWorkflow.createdAt)).limit(limit);
}

export async function getOfficerTodayInspections(userId: number) {
  const db = await getDb(); if (!db) return [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return db.select().from(siteInspections).where(
    and(
      eq(siteInspections.inspectorId, userId),
      gte(siteInspections.scheduledDate, today),
      lt(siteInspections.scheduledDate, tomorrow)
    )
  ).orderBy(asc(siteInspections.scheduledDate));
}

// ─── User Activity History Helper ───
export async function getUserActivityHistory(userId: number, limit = 30, offset = 0) {
  const db = await getDb();
  if (!db) return { items: [], total: 0 };
  const [countResult] = await db.select({ count: sql<number>`COUNT(*)` })
    .from(auditLogs).where(eq(auditLogs.userId, userId));
  const items = await db.select({
    id: auditLogs.id,
    action: auditLogs.action,
    resource: auditLogs.resource,
    resourceId: auditLogs.resourceId,
    details: auditLogs.details,
    ipAddress: auditLogs.ipAddress,
    createdAt: auditLogs.createdAt,
  }).from(auditLogs)
    .where(eq(auditLogs.userId, userId))
    .orderBy(desc(auditLogs.createdAt))
    .limit(limit).offset(offset);
  return { items, total: countResult?.count || 0 };
}
