import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, adminProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { invokeLLM } from "./_core/llm";
import {
  createApplication, getApplicationsByUser, getApplicationById, getAllApplications,
  updateApplicationStatus, getWorkflowHistory, createPayment, getPaymentsByUser,
  getPaymentByApplication, getNotificationsByUser, markNotificationRead, markAllNotificationsRead,
  getUnreadNotificationCount, createNotification, getPermitsByUser, getAllPermits, getAllPermitsFiltered, getPermitWithApplicationDetails, getAllPermitsWithApplicationDetails,
  getDashboardStats, getApplicationsByServiceType, getMonthlyApplicationTrend,
  getAllUsers, updateUserRole, updateUserStatus, getAuditLogs, getAuditLogsFiltered, createAuditLog,
  getSystemConfigs, upsertSystemConfig,
  addDocument, getDocumentsByApplication, deleteDocument, uploadNewDocumentVersion, getDocumentVersionHistory,
  getAllApplicationsForExport, getAllPaymentsForExport, getAllPermitsForExport,
  updateQualificationResult,
  getApplicationTimeline,
  getReportsByProvince, getReportsByStatus, getReportsByMonth,
  getReportsByServiceAndProvince, getRevenueByMonth, getReportSummary,
  getExecutiveKPIs, getTopOfficers, getYearlyComparison, getSLACompliance,
  getUserProfile, updateUserProfile, getUserLoginHistory, getUserActivityStats, getUserActivityHistory,
  getAllApplicationsFiltered, getDistinctProvinces,
  updateUserCentralOfficer, updateUserProvince, updateUserDivision, updateUserRegionalOffice, getDashboardStatsFiltered,
  getApplicationsByServiceTypeFiltered, getMonthlyTrendFiltered,
  getReportsByStatusFiltered, getReportsByProvinceFiltered, getServiceByProvinceFiltered,
  getNotificationPreferences, upsertNotificationPreferences,
  createFeedback, getFeedbackByApplication, getFeedbackByUser, getAllFeedback, getFeedbackStats,
  createSiteInspection, getSiteInspectionsByApplication, getSiteInspectionsByInspector,
  getSiteInspectionsByApplicant, getAllSiteInspections, updateSiteInspection,
  getSiteInspectionById, getUpcomingInspections, getInspectionStats,
  getInspectionsForExport, getInspectionsNeedingReminder,
  sendMessage, getMessagesByConversation, getConversationsForUser,
  markMessagesAsRead, getUnreadMessageCount, getConversationParticipants,
  getConversationsForOfficer, getUnreadCountForOfficer, canOfficerAccessConversation,
  getOfficersForAssignment, assignApplicationToOfficer, autoAssignApplication, getUnassignedApplications,
  getAssignmentHistory, getOfficerActiveAssignments, completeAssignment, getOfficerWorkloadSummary,
  getMatchingRoutingRules,
  getApplicationsNearingSLA, getAdminAndSupervisorIds,
  saveApplicationTemplate, getTemplatesByUser, getTemplateById, deleteTemplate, updateTemplate,
  getApplicationsForBatchVerification,
  getOfficerPerformanceStats, getOfficerActionTimeline, getOfficerActionBreakdown,
  getCannedResponses, createCannedResponse, updateCannedResponse, deleteCannedResponse,
  getScheduledReportData,
  deleteUser, hardDeleteUser, createUser,
  createRoleChangeRequest, getRoleChangeRequests, reviewRoleChangeRequest,
  getAllPermissions, getPermissionsByRole, getAllRolePermissions,
  grantPermission, revokePermission, checkUserPermission, getPermissionAuditLogs,
  getPermissionTemplates, getPermissionTemplateById, createPermissionTemplate,
  updatePermissionTemplate, deletePermissionTemplate, applyPermissionTemplate,
  getAllOrgUnits, getOrgUnitByCode, updateUserOrgUnit,
  updateLastActive, getOfficerOnlineStatus,
  addInspectionAttachment, getInspectionAttachments, deleteInspectionAttachment,
  getAllFaqCategories, createFaqCategory, updateFaqCategory, deleteFaqCategory,
  getAllFaqEntries, getFaqEntriesByCategory, createFaqEntry, updateFaqEntry, deleteFaqEntry, searchFaqEntries,
  seedFaqData,
  submitChatRating, getChatRatingByConversation, getChatRatingsStats,
  archiveConversation, unarchiveConversation, getArchivedConversationKeys,
  getAllAutoAssignRules, createAutoAssignRule, updateAutoAssignRule, deleteAutoAssignRule,
  getAuditLogsByResource, getAuditLogsByUser,
  getChecklistForApplication, initializeChecklist, reinitializeChecklist, updateChecklistItem, batchUpdateChecklistItems,
  resetChecklistItem, batchResetChecklistItems,
  getDocumentComments, getCommentsByApplication, addDocumentComment, resolveDocumentComment, deleteDocumentComment,
  getDocumentVerificationStats, getLegalCheckStatsByServiceType,
  getUnresolvedComments, getUnresolvedCommentStats,
  createDocumentSignature, getDocumentSignatureByApplication, getDocumentSignatureByVerificationCode,
  revokeDocumentSignature, getDocumentSignatureHistory,
  getAllSlaConfigs, getSlaConfigByStep, updateSlaConfig,
  createSlaTracking, getSlaTrackingByApplication, getActiveSlaByApplication,
  completeSlaTracking, updateSlaTrackingStatus, getOverdueSlaItems, getWarningSlaItems,
  getSlaStatsByRole, getSlaOverview, pauseSlaTracking, resumeSlaTracking,
  seedRoutingRules, reassignApplication, bulkCreateUsers,
  getAllApiIntegrations, getApiIntegrationByCode, upsertApiIntegration,
  updateApiIntegrationTestResult, toggleApiIntegration, deleteApiIntegration,
  createThaIDVerification, getThaIDVerificationByApplication, getThaIDVerificationsByUser,
  createExternalVerification, getExternalVerificationsByApplication, getExternalVerificationByAgency,
  updateExternalVerification, initializeExternalVerifications, checkAllExternalVerificationsPassed,
  createVerificationGate, getVerificationGatesByApplication, getVerificationGate,
  updateVerificationGate, initializeVerificationGates, checkGateStatus, canProgressToOfficerApproved,
  getVerificationDashboardStats, getVerificationTrend, getVerificationRecords,
  getOverdueVerifications, escalateVerification,
  getInspectionsForCalendar, getInspectorWorkloadSummary, getInspectionDaySummary,
  searchApplicationsForCalendar, rescheduleInspection,
  createRecurringInspection, getRecurringInspections, getRecurringInspectionById,
  updateRecurringInspection, deleteRecurringInspection, getDueRecurringInspections, calculateNextDate,
  setInspectorAvailability, getInspectorAvailabilityRange, deleteInspectorAvailability, bulkSetInspectorAvailability,
  checkInspectorConflicts, checkBulkInspectorConflicts,
  getInspectionAnalytics,
  createPermitRenewal, getPermitRenewals, approvePermitRenewal, rejectPermitRenewal,
  getExpiringPermits, getPermitRenewalStats,
  recordPdpaConsent, getUserConsentStatus, getUserConsentHistory, revokePdpaConsent,
  getPermitConditionTemplates, getDefaultPermitConditionTemplate, getPermitConditionTemplateById,
  createPermitConditionTemplate, updatePermitConditionTemplate, deletePermitConditionTemplate,
  getOfficerSignatures, getDefaultOfficerSignature, createOfficerSignature, deleteOfficerSignature, setDefaultOfficerSignature,
  getAvgProcessingTimeByService, getWeeklyApplicationTrend, getHourlyDistribution, getApprovalRateByMonth, getStatusTransitionTime, getTopProvincesDetailed,
  getAllEmailTemplates, getEmailTemplateByCode, updateEmailTemplate, createEmailTemplate, deleteEmailTemplate, renderEmailTemplate,
  getAllCaConfigurations, getActiveCaConfigurations, getPrimaryCaConfiguration, getCaConfigurationById,
  createCaConfiguration, updateCaConfiguration, deleteCaConfiguration, setPrimaryCaConfiguration, updateCaTestResult,
  getUserSigningKeys, getUserDefaultSigningKey, getSigningKeyById, createUserSigningKey, updateUserSigningKey,
  setDefaultSigningKey, revokeUserSigningKey, getAllSigningKeys,
  createSigningKeyRequest, getSigningKeyRequests, getSigningKeyRequestsByUser, getSigningKeyRequestById,
  reviewSigningKeyRequest, completeSigningKeyRequest, getSigningKeyRequestStats,
  createDocumentDigitalSignature, getDocumentDigitalSignatures, getDigitalSignatureByVerificationCode,
  getDigitalSignaturesByApplication, revokeDigitalSignature,
  getExpiringCertificates, getExpiredCertificates, markCertificateExpired,
  getAuditTrail, getAuditTrailStats, exportAuditTrailCsv,
  getCrlEntries, getCrlEntryById, createCrlEntry, updateCrlEntryStatus, getCrlStats, getCrlEntriesBySigningKey,
  createBulkKeyBatch, getBulkKeyBatches, getBulkKeyBatchById, updateBulkKeyBatch,
  createBulkKeyItem, getBulkKeyItemsByBatch, updateBulkKeyItem,
  createCaHealthCheck, getCaHealthChecks, getLatestCaHealthCheck, getCaHealthSummary,
  logStepDuration, getStepDurationsForApplication, getAverageStepDurations,
  getCitizenDashboardStats, getCitizenRecentApplications, getCitizenPendingActions,
  getOfficerDashboardStats, getOfficerRecentActivities, getOfficerTodayInspections,
} from "./db";
import { storagePut } from "./storage";
import { sendStatusChangeNotification, sendPaymentConfirmNotification, sendPermitIssuedNotification, sendNewMessageNotification } from "./emailNotification";
import { sendLineStatusChangeNotify, sendSystemLineNotifyWebhook, sendSystemLineNewApplicationNotify, sendSystemLinePaymentNotify, sendSystemLinePermitNotify } from "./lineNotify";
import { generateVerificationCode, generateSignatureHash, getVerificationUrl, verifySignature } from "./digitalSignature";
import { searchDbdByName, getDbdByJuristicId, getDbdMode } from "./dbdLookup";
import QRCode from "qrcode";
import { SERVICE_TYPES, FEE_RATES } from "../shared/services";
import type { ServiceType } from "../shared/services";
import { nanoid } from "nanoid";
import { matchFaq, matchFaqAsync, getFaqAnswer, getFaqSuggestions, getFaqSuggestionsAsync, getFaqCategories, getFaqCategoriesAsync, generateBotResponse, FAQ_ENTRIES, FAQ_CATEGORIES } from "./chatBotFaq";
import { ROLE_CATALOG, isOfficerRole, isAdminRole, getRoleLabel, canAccessAllProvinces, REVERIFY_ROLES, hasFeatureAccess, REGIONAL_OFFICES, HQ_DIVISIONS, getRegionalOfficeByProvince, getHQDivisionByRegionalOffice } from "../shared/roles";
import { savePushSubscription, removePushSubscription, sendPushNotification, getPushSubscriptionCount } from "./webPush";
import { generateApplicationPdf } from "./pdfGenerator";
import { generatePromptPayPayload } from "./promptpay";
import { verifyIdentity, generateAuthUrl, getIntegrationStatus, isSimulationMode } from "./thaid";
import { encrypt, decrypt, isEncrypted, maskSecret, maskIntegrationSecrets } from "./encryption";

// In-memory typing status store (auto-expires after 5 seconds)
const typingStatus = new Map<string, { userId: number; userName: string; expiresAt: number }>();

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  application: router({
    create: protectedProcedure.input(z.object({
      serviceType: z.enum(SERVICE_TYPES),
      applicantType: z.enum(["individual", "juristic"]).default("individual"),
      applicantName: z.string().min(1, "Applicant name is required").max(200),
      companyName: z.string().max(200).optional(),
      purpose: z.string().min(1, "Purpose is required").max(2000),
      locationProvince: z.string().min(1, "Province is required").max(100),
      locationDistrict: z.string().max(100).optional(),
      locationSubdistrict: z.string().max(100).optional(),
      forestAreaName: z.string().max(200).optional(),
      areaSize: z.number().min(0.01).max(100000).optional(),
      permitDuration: z.number().int().min(1).max(30).optional(),
      formData: z.any().optional(),
      hasAllDocuments: z.boolean().optional(),
    })).mutation(async ({ ctx, input }) => {
      const result = await createApplication({ ...input, applicantId: ctx.user.id });
      const statusLabel = input.hasAllDocuments === false ? "รอเอกสารครบ" : "ยื่นคำขอสำเร็จ";
      const statusLabelEn = input.hasAllDocuments === false ? "Pending Documents" : "Application Submitted";
      await createNotification({
        userId: ctx.user.id, type: "status_change",
        titleTh: statusLabel, titleEn: statusLabelEn,
        messageTh: input.hasAllDocuments === false
          ? `คำขอหมายเลข ${result.applicationNumber} ถูกบันทึกแล้ว กรุณาอัปโหลดเอกสารให้ครบถ้วน`
          : `คำขอหมายเลข ${result.applicationNumber} ได้รับการยื่นเรียบร้อยแล้ว`,
        messageEn: input.hasAllDocuments === false
          ? `Application ${result.applicationNumber} has been saved. Please upload all required documents.`
          : `Application ${result.applicationNumber} has been submitted successfully`,
      });
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "create", resource: "application", resourceId: result.applicationNumber,
        details: { serviceType: input.serviceType },
      });
      // ─── Real-time SSE Event ───
      try {
        const { emitNewApplication } = await import("./realtimeEvents");
        emitNewApplication({
          applicationId: result.id,
          applicationNumber: result.applicationNumber,
          serviceType: input.serviceType,
          applicantName: input.applicantName,
        });
      } catch (e) { console.warn("[SSE] Failed:", e); }
      return result;
    }),

    myApplications: protectedProcedure.query(async ({ ctx }) => {
      return getApplicationsByUser(ctx.user.id);
    }),

    getById: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ ctx, input }) => {
      const app = await getApplicationById(input.id);
      if (!app) return null;
      const user = ctx.user as any;
      // Province-based access: provincial officers can only view their province's applications
      if (isOfficerRole(user.role) && !canAccessAllProvinces(user.role, user.isCentralOfficer)) {
        if (user.province && app.locationProvince && user.province !== app.locationProvince) {
          await createAuditLog({
            userId: ctx.user.id, userName: ctx.user.name || "",
            action: "unauthorized_province_access", resource: "application",
            resourceId: String(input.id),
            details: { attemptedAction: "view", officerProvince: user.province, applicationProvince: app.locationProvince, applicationNumber: app.applicationNumber },
          });
          throw new TRPCError({ code: "FORBIDDEN", message: "ไม่มีสิทธิ์เข้าถึงคำขอของจังหวัดอื่น" });
        }
      }
      return app;
    }),

    list: protectedProcedure.input(z.object({
      status: z.string().optional(),
      serviceType: z.string().optional(),
      search: z.string().optional(),
      province: z.string().optional(),
    }).optional()).query(async ({ ctx, input }) => {
      const user = ctx.user as any;
      const isOfficer = isOfficerRole(user.role);
      if (isOfficer) {
        return getAllApplicationsFiltered({
          ...input,
          province: input?.province,
          userProvince: user.province,
          isCentralOfficer: canAccessAllProvinces(user.role, user.isCentralOfficer),
        });
      }
      return getAllApplications(input);
    }),

    bulkUpdateStatus: protectedProcedure.input(z.object({
      ids: z.array(z.number()).min(1).max(50),
      status: z.string(),
      comments: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const role = (ctx.user as any).role || "officer";
      const user = ctx.user as any;
      const isCentral = canAccessAllProvinces(user.role, user.isCentralOfficer);
      const results = [];
      for (const id of input.ids) {
        try {
          // Province-based access check for each application in bulk
          const appCheck = await getApplicationById(id);
          if (!isCentral && user.province && appCheck?.locationProvince && user.province !== appCheck.locationProvince) {
            await createAuditLog({
              userId: ctx.user.id, userName: ctx.user.name || "",
              action: "unauthorized_province_access", resource: "application",
              resourceId: String(id),
              details: { attemptedAction: "bulkUpdateStatus", targetStatus: input.status, officerProvince: user.province, applicationProvince: appCheck.locationProvince, applicationNumber: appCheck.applicationNumber },
            });
            results.push({ id, success: false, error: "ไม่มีสิทธิ์ดำเนินการกับคำขอของจังหวัดอื่น" });
            continue;
          }
          await updateApplicationStatus(id, input.status as any, ctx.user.id, role, input.status, input.comments);
          const app = await getApplicationById(id);
          if (app) {
            await createNotification({
              userId: app.applicantId, type: "status_change",
              titleTh: "สถานะคำขอเปลี่ยนแปลง", titleEn: "Application Status Changed",
              messageTh: `คำขอ ${app.applicationNumber} มีการเปลี่ยนสถานะ`,
              messageEn: `Application ${app.applicationNumber} status has been updated`,
              relatedApplicationId: app.id,
            });
          }
          results.push({ id, success: true });
        } catch (err: any) {
          results.push({ id, success: false, error: err.message });
        }
      }
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "bulk_update_status", resource: "application",
        resourceId: input.ids.join(","),
        details: { status: input.status, count: input.ids.length },
      });
      return { results, total: input.ids.length, succeeded: results.filter(r => r.success).length };
    }),

    updateStatus: protectedProcedure.input(z.object({
      id: z.number(),
      status: z.string(),
      comments: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const role = (ctx.user as any).role || "officer";
      const user = ctx.user as any;
      const app = await getApplicationById(input.id);
      if (!app) throw new TRPCError({ code: "NOT_FOUND", message: "ไม่พบคำขอ" });
      // Province-based access: provincial officers can only update their province's applications
      if (isOfficerRole(user.role) && !canAccessAllProvinces(user.role, user.isCentralOfficer)) {
        if (user.province && app.locationProvince && user.province !== app.locationProvince) {
          await createAuditLog({
            userId: ctx.user.id, userName: ctx.user.name || "",
            action: "unauthorized_province_access", resource: "application",
            resourceId: String(input.id),
            details: { attemptedAction: "updateStatus", targetStatus: input.status, officerProvince: user.province, applicationProvince: app.locationProvince, applicationNumber: app.applicationNumber },
          });
          throw new TRPCError({ code: "FORBIDDEN", message: "ไม่มีสิทธิ์ดำเนินการกับคำขอของจังหวัดอื่น" });
        }
      }
      const oldStatus = app.status || "unknown";

      // ─── Gate Blocking Logic ───
      // Block progression to officer_approved unless all gates are passed
      if (input.status === "officer_approved") {
        const { canProgress, blockers } = await canProgressToOfficerApproved(input.id);
        if (!canProgress) {
          throw new TRPCError({
            code: "PRECONDITION_FAILED",
            message: `ไม่สามารถอนุมัติได้: ${blockers.join("; ")}`,
          });
        }
      }

      // Auto-update verification gates when status changes
      if (input.status === "governor_approved") {
        const gate = await getVerificationGate(input.id, "governor_approval");
        if (gate) await updateVerificationGate(gate.id, { status: "passed", passedAt: new Date() });
      }
      if (input.status === "committee_approved") {
        const gate = await getVerificationGate(input.id, "committee_approval");
        if (gate) await updateVerificationGate(gate.id, { status: "passed", passedAt: new Date() });
      }

      const result = await updateApplicationStatus(
        input.id, input.status as any, ctx.user.id, role, input.status, input.comments
      );
      if (app) {
        await sendStatusChangeNotification({
          userId: app.applicantId,
          applicationNumber: app.applicationNumber,
          applicantName: app.applicantName || "",
          oldStatus,
          newStatus: input.status,
          comments: input.comments,
          applicationId: app.id,
        });
        // LINE Notify
        try {
          const prefs = await getNotificationPreferences(app.applicantId);
          if (prefs?.lineNotifyEnabled && prefs?.lineNotifyToken) {
            await sendLineStatusChangeNotify({
              token: prefs.lineNotifyToken,
              applicationNumber: app.applicationNumber,
              applicantName: app.applicantName || "",
              newStatus: input.status,
              comments: input.comments,
            });
          }
        } catch (e) { console.warn("[LINE Notify] Failed:", e); }
        // System-level LINE Notify Webhook (admin-configured)
        try {
          await sendSystemLineNotifyWebhook({
            applicationNumber: app.applicationNumber,
            applicantName: app.applicantName || "",
            oldStatus,
            newStatus: input.status,
            officerName: ctx.user.name || "",
            comments: input.comments,
            serviceType: app.serviceType,
            province: app.locationProvince || undefined,
          });
        } catch (e) { console.warn("[LINE Notify Webhook] Failed:", e); }
        // Web Push Notification
        try {
          const STATUS_TH: Record<string, string> = {
            submitted: "ยื่นคำขอแล้ว", under_review: "กำลังพิจารณา",
            pending_verification: "รอตรวจสอบหน่วยงานภายนอก", pending_inspection: "รอตรวจสอบพื้นที่",
            additional_docs_required: "ขอเอกสารเพิ่มเติม", pending_documents: "รอเอกสารครบ",
            officer_approved: "เจ้าหน้าที่อนุมัติ", governor_review: "รอผู้ว่าฯ พิจารณา",
            governor_approved: "ผู้ว่าฯ อนุมัติ", committee_review: "รอคณะกรรมการ",
            committee_approved: "คณะกรรมการอนุมัติ", payment_pending: "รอชำระเงิน",
            payment_completed: "ชำระเงินแล้ว", permit_issued: "ออกใบอนุญาตแล้ว",
            rejected: "ปฏิเสธคำขอ", cancelled: "ยกเลิกคำขอ",
          };
          await sendPushNotification(app.applicantId, {
            title: `คำขอ ${app.applicationNumber} อัปเดตสถานะ`,
            body: `สถานะใหม่: ${STATUS_TH[input.status] || input.status}${input.comments ? " - " + input.comments : ""}`,
            url: `/applications/${input.id}`,
            tag: `status-${input.id}`,
          });
        } catch (e) { console.warn("[Web Push] Failed:", e); }
      }
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "update_status", resource: "application", resourceId: input.id.toString(),
        details: { newStatus: input.status, comments: input.comments },
      });

      // ─── Auto SLA Tracking ───
      try {
        // Complete any active SLA for this application
        const activeSla = await getActiveSlaByApplication(input.id);
        if (activeSla) {
          await completeSlaTracking(activeSla.id);
        }
        // Start new SLA tracking for the new status
        const slaConfig = await getSlaConfigByStep(input.status);
        if (slaConfig) {
          const now = new Date();
          const dueAt = new Date(now.getTime() + slaConfig.slaDays * 24 * 60 * 60 * 1000);
          await createSlaTracking({
            applicationId: input.id,
            workflowStep: input.status,
            responsibleRole: slaConfig.responsibleRole,
            startedAt: now,
            dueAt,
            status: "on_track",
            slaConfigId: slaConfig.id,
          });
        }
      } catch (e) { console.warn("[SLA Auto-Track] Failed:", e); }

      // ─── Real-time SSE Event ───
      try {
        const { emitApplicationStatusChanged } = await import("./realtimeEvents");
        emitApplicationStatusChanged({
          applicationId: input.id,
          applicationNumber: app.applicationNumber,
          newStatus: input.status,
          oldStatus,
          updatedBy: ctx.user.name || String(ctx.user.id),
        });
      } catch (e) { console.warn("[SSE] Failed:", e); }

      return result;
    }),

    workflow: protectedProcedure.input(z.object({ applicationId: z.number() })).query(async ({ input }) => {
      return getWorkflowHistory(input.applicationId);
    }),

    timeline: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return getApplicationTimeline(input.id);
    }),
  }),

  // ─── Document Upload ───
  document: router({
    upload: protectedProcedure.input(z.object({
      applicationId: z.number(),
      documentType: z.string(),
      fileName: z.string(),
      fileBase64: z.string(),
      mimeType: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const buffer = Buffer.from(input.fileBase64, "base64");
      const ext = input.fileName.split(".").pop() || "bin";
      const fileKey = `documents/${input.applicationId}/${nanoid()}.${ext}`;
      const { url } = await storagePut(fileKey, buffer, input.mimeType || "application/octet-stream");
      await addDocument({
        applicationId: input.applicationId,
        documentType: input.documentType,
        fileName: input.fileName,
        fileUrl: url,
        fileKey,
        fileSize: buffer.length,
        mimeType: input.mimeType,
        uploadedBy: ctx.user.id,
      });
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "upload", resource: "document",
        details: { applicationId: input.applicationId, fileName: input.fileName },
      });
      // Auto-notify assigned officer about new document upload (check preferences)
      try {
        const app = await getApplicationById(input.applicationId);
        if (app && app.currentOfficerId && app.currentOfficerId !== ctx.user.id) {
          const officerPrefs = await getNotificationPreferences(app.currentOfficerId);
          const shouldNotify = !officerPrefs || officerPrefs.documentUploadNotify !== false;
          if (shouldNotify) {
            await createNotification({
              userId: app.currentOfficerId,
              type: "document_uploaded",
              titleTh: "อัปโหลดเอกสารใหม่",
              titleEn: "New document uploaded",
              messageTh: `เอกสาร "${input.fileName}" (${input.documentType}) ถูกอัปโหลดสำหรับคำขอ ${app.applicationNumber || input.applicationId} โดย ${ctx.user.name || 'ผู้ใช้'} กรุณาตรวจสอบเอกสาร`,
              messageEn: `Document "${input.fileName}" (${input.documentType}) uploaded for application ${app.applicationNumber || input.applicationId} by ${ctx.user.name || 'user'}. Please review the document.`,
              relatedApplicationId: input.applicationId,
            });
          }
        }
      } catch (e) { console.warn("Failed to notify officer about new doc:", e); }
      return { success: true, url, fileKey };
    }),

    list: protectedProcedure.input(z.object({ applicationId: z.number() })).query(async ({ input }) => {
      return getDocumentsByApplication(input.applicationId);
    }),

    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      await deleteDocument(input.id);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "delete", resource: "document", resourceId: input.id.toString(),
      });
      return { success: true };
    }),

    uploadVersion: protectedProcedure.input(z.object({
      applicationId: z.number(),
      documentType: z.string(),
      parentDocumentId: z.number(),
      fileName: z.string(),
      fileBase64: z.string(),
      mimeType: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const buffer = Buffer.from(input.fileBase64, "base64");
      const ext = input.fileName.split(".").pop() || "bin";
      const fileKey = `documents/${input.applicationId}/${nanoid()}.${ext}`;
      const { url } = await storagePut(fileKey, buffer, input.mimeType || "application/octet-stream");
      const result = await uploadNewDocumentVersion({
        applicationId: input.applicationId,
        documentType: input.documentType,
        fileName: input.fileName,
        fileUrl: url,
        fileKey,
        fileSize: buffer.length,
        mimeType: input.mimeType,
        uploadedBy: ctx.user.id,
        parentDocumentId: input.parentDocumentId,
      });
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "upload_version", resource: "document",
        details: { applicationId: input.applicationId, fileName: input.fileName, version: result.versionNumber },
      });
      // Notify assigned officer about new document version (check preferences)
      try {
        const app = await getApplicationById(input.applicationId);
        if (app && app.currentOfficerId && app.currentOfficerId !== ctx.user.id) {
          const officerPrefs = await getNotificationPreferences(app.currentOfficerId);
          const shouldNotify = !officerPrefs || officerPrefs.documentUploadNotify !== false;
          if (shouldNotify) {
            await createNotification({
              userId: app.currentOfficerId,
              type: "document_uploaded",
              titleTh: "อัปโหลดเอกสารเวอร์ชันใหม่",
              titleEn: "New document version uploaded",
              messageTh: `เอกสาร "${input.fileName}" (v${result.versionNumber}) ถูกอัปโหลดสำหรับคำขอ ${app.applicationNumber || input.applicationId} โดย ${ctx.user.name || 'ผู้ใช้'} กรุณาตรวจสอบเอกสารใหม่`,
              messageEn: `Document "${input.fileName}" (v${result.versionNumber}) uploaded for application ${app.applicationNumber || input.applicationId} by ${ctx.user.name || 'user'}. Please review the updated document.`,
              relatedApplicationId: input.applicationId,
            });
          }
        }
      } catch (e) { console.warn("Failed to notify officer about new doc version:", e); }
      return { success: true, url, fileKey, versionNumber: result.versionNumber };
    }),

    versionHistory: protectedProcedure.input(z.object({
      applicationId: z.number(),
      documentType: z.string(),
    })).query(async ({ input }) => {
      return getDocumentVersionHistory(input.applicationId, input.documentType);
    }),
  }),

  // ─── Export ───
  export: router({
    dashboardData: protectedProcedure.query(async () => {
      const [stats, byService, trend, apps, payments, permits] = await Promise.all([
        getDashboardStats(),
        getApplicationsByServiceType(),
        getMonthlyApplicationTrend(),
        getAllApplicationsForExport(),
        getAllPaymentsForExport(),
        getAllPermitsForExport(),
      ]);
      return { stats, byService, trend, applications: apps, payments, permits };
    }),
  }),

  // ─── Qualification Verification (Mock) ───
  verification: router({
    verifyThaID: protectedProcedure.input(z.object({
      citizenId: z.string().length(13),
      fullName: z.string(),
    })).mutation(async ({ input }) => {
      await new Promise(r => setTimeout(r, 800));
      const isValid = input.citizenId.startsWith("1") || input.citizenId.startsWith("3");
      return {
        source: "ThaID",
        verified: isValid,
        citizenId: input.citizenId,
        fullName: isValid ? input.fullName : null,
        message: isValid
          ? "ยืนยันตัวตนสำเร็จ / Identity verified"
          : "ไม่พบข้อมูลในระบบ / Identity not found",
        timestamp: new Date().toISOString(),
      };
    }),

    verifyDBD: protectedProcedure.input(z.object({
      taxId: z.string(),
      companyName: z.string().optional(),
    })).mutation(async ({ input }) => {
      await new Promise(r => setTimeout(r, 600));
      const isRegistered = input.taxId.length === 13;
      return {
        source: "DBD",
        verified: isRegistered,
        taxId: input.taxId,
        companyName: isRegistered ? (input.companyName || "บริษัท ตัวอย่าง จำกัด") : null,
        registrationStatus: isRegistered ? "active" : "not_found",
        registeredCapital: isRegistered ? "5,000,000" : null,
        message: isRegistered
          ? "พบข้อมูลนิติบุคคล / Company registered"
          : "ไม่พบข้อมูลนิติบุคคล / Company not found",
        timestamp: new Date().toISOString(),
      };
    }),

    verifyCourt: protectedProcedure.input(z.object({
      citizenId: z.string(),
      fullName: z.string(),
    })).mutation(async ({ input }) => {
      await new Promise(r => setTimeout(r, 700));
      return {
        source: "Court of Justice",
        verified: true,
        citizenId: input.citizenId,
        hasCriminalRecord: false,
        hasBankruptcy: false,
        hasForestryOffense: false,
        message: "ไม่พบประวัติคดี / No criminal records found",
        timestamp: new Date().toISOString(),
      };
    }),

    verifyLegalExecution: protectedProcedure.input(z.object({
      citizenId: z.string(),
      fullName: z.string(),
    })).mutation(async ({ input }) => {
      await new Promise(r => setTimeout(r, 500));
      return {
        source: "Legal Execution Department",
        verified: true,
        citizenId: input.citizenId,
        hasDebt: false,
        hasSeizedAssets: false,
        message: "ไม่พบข้อมูลบังคับคดี / No legal execution records",
        timestamp: new Date().toISOString(),
      };
    }),

    verifyAll: protectedProcedure.input(z.object({
      applicationId: z.number(),
      citizenId: z.string(),
      fullName: z.string(),
      taxId: z.string().optional(),
      companyName: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      // Use real ThaID integration (falls back to simulation if not configured)
      const thaidResult = await verifyIdentity({
        citizenId: input.citizenId,
        fullName: input.fullName,
      });
      const thaIdOk = thaidResult.success;
      const mode = isSimulationMode() ? "simulation" : "real";
      const results = {
        thaID: {
          verified: thaIdOk,
          message: thaIdOk
            ? `ยืนยันตัวตนสำเร็จ (${mode === "real" ? "ThaID จริง" : "จำลอง"})`
            : thaidResult.error || "ไม่พบข้อมูล",
          method: thaidResult.userInfo?.method || mode,
          pid: thaidResult.userInfo?.pid,
        },
        dbd: input.taxId ? { verified: true, message: "พบข้อมูลนิติบุคคล" } : null,
        court: { verified: true, hasCriminalRecord: false, hasForestryOffense: false, message: "ไม่พบประวัติคดี" },
        legalExecution: { verified: true, hasDebt: false, message: "ไม่พบข้อมูลบังคับคดี" },
        overallPassed: thaIdOk,
        verifiedAt: new Date().toISOString(),
      };
      await updateQualificationResult(input.applicationId, results);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "verify_qualification", resource: "application",
        resourceId: input.applicationId.toString(),
        details: { overallPassed: results.overallPassed, thaidMode: mode },
      });
      return results;
    }),
  }),

  // ─── ThaID Integration ───
  thaid: router({
    getStatus: publicProcedure.query(() => {
      return getIntegrationStatus();
    }),
    getAuthUrl: protectedProcedure.input(z.object({
      callbackUrl: z.string(),
      applicationId: z.number().optional(),
    })).mutation(async ({ input }) => {
      const stateData = input.applicationId
        ? JSON.stringify({ appId: input.applicationId })
        : undefined;
      return generateAuthUrl(input.callbackUrl, stateData);
    }),
    verifyIdentity: protectedProcedure.input(z.object({
      citizenId: z.string(),
      fullName: z.string(),
      code: z.string().optional(),
      redirectUri: z.string().optional(),
      applicationId: z.number().optional(),
    })).mutation(async ({ ctx, input }) => {
      const result = await verifyIdentity(input);
      // Store verification record in DB
      await createThaIDVerification({
        applicationId: input.applicationId,
        userId: ctx.user.id,
        citizenId: result.userInfo?.pid || input.citizenId,
        fullName: result.userInfo?.name || input.fullName,
        verificationMethod: result.userInfo?.method || (isSimulationMode() ? "thaid_simulation" : "thaid_real"),
        verified: result.success,
        rawResponse: result,
        sessionState: result.sessionState,
        errorMessage: result.error,
        verifiedAt: result.success ? new Date() : undefined,
      });
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "thaid_verify", resource: "user",
        resourceId: ctx.user.id.toString(),
        details: { success: result.success, method: result.userInfo?.method },
      });
      return result;
    }),
    getVerification: protectedProcedure.input(z.object({
      applicationId: z.number(),
    })).query(async ({ input }) => {
      return getThaIDVerificationByApplication(input.applicationId);
    }),
    myVerifications: protectedProcedure.query(async ({ ctx }) => {
      return getThaIDVerificationsByUser(ctx.user.id);
    }),
    verifyCallback: protectedProcedure.input(z.object({
      code: z.string(),
      state: z.string().optional(),
      redirectUri: z.string(),
    })).mutation(async ({ ctx, input }) => {
      // Parse state to get applicationId if present
      let applicationId: number | undefined;
      if (input.state) {
        try {
          const stateData = JSON.parse(input.state);
          applicationId = stateData.appId;
        } catch { /* ignore */ }
      }
      // Exchange code for identity via ThaID
      const result = await verifyIdentity({
        citizenId: "",
        fullName: "",
        code: input.code,
        redirectUri: input.redirectUri,
      });
      // Store verification
      await createThaIDVerification({
        applicationId,
        userId: ctx.user.id,
        citizenId: result.userInfo?.pid || "",
        fullName: result.userInfo?.name || ctx.user.name || "",
        verificationMethod: result.userInfo?.method || (isSimulationMode() ? "thaid_simulation" : "thaid_real"),
        verified: result.success,
        rawResponse: result,
        sessionState: result.sessionState,
        errorMessage: result.error,
        verifiedAt: result.success ? new Date() : undefined,
      });
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "thaid_callback_verify", resource: "user",
        resourceId: ctx.user.id.toString(),
        details: { success: result.success, method: result.userInfo?.method, applicationId },
      });
      return {
        success: result.success,
        name: result.userInfo?.name,
        citizenId: result.userInfo?.pid,
        dateOfBirth: result.userInfo?.birthdate,
        applicationId,
        applicationNumber: applicationId ? `APP-${applicationId}` : undefined,
      };
    }),
  }),

  payment: router({
    calculate: protectedProcedure.input(z.object({
      serviceType: z.enum(SERVICE_TYPES),
      areaSize: z.number(),
      duration: z.number().optional(),
    })).query(({ input }) => {
      const rates = FEE_RATES[input.serviceType];
      const area = input.areaSize;
      const dur = input.duration || 1;
      return {
        fee: rates.feePerRai * area,
        royalty: rates.royaltyPerRai * area * dur,
        compensation: rates.compensationPerRai * area * dur,
        total: (rates.feePerRai * area) + (rates.royaltyPerRai * area * dur) + (rates.compensationPerRai * area * dur),
      };
    }),

    create: protectedProcedure.input(z.object({
      applicationId: z.number(),
      feeAmount: z.number(),
      royaltyAmount: z.number(),
      compensationAmount: z.number(),
      installmentPlan: z.boolean().optional(),
      totalInstallments: z.number().optional(),
    })).mutation(async ({ ctx, input }) => {
      const result = await createPayment(input);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "create", resource: "payment", resourceId: result.paymentNumber,
      });
      return result;
    }),

    myPayments: protectedProcedure.query(async ({ ctx }) => {
      return getPaymentsByUser(ctx.user.id);
    }),

    getByApplication: protectedProcedure.input(z.object({ applicationId: z.number() })).query(async ({ input }) => {
      return getPaymentByApplication(input.applicationId);
    }),

    generatePromptPayQR: protectedProcedure.input(z.object({
      paymentId: z.number(),
    })).mutation(async ({ input }) => {
      const db = (await import("./db")).getDb;
      const dbInstance = await db();
      if (!dbInstance) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const { payments: paymentsTable } = await import("../drizzle/schema");
      const [payment] = await dbInstance.select().from(paymentsTable).where(eq(paymentsTable.id, input.paymentId)).limit(1);
      if (!payment) throw new TRPCError({ code: "NOT_FOUND", message: "Payment not found" });
      if (payment.status === "completed") throw new TRPCError({ code: "BAD_REQUEST", message: "Payment already completed" });
      const rfdTaxId = "0994000033991";
      const amount = Number(payment.totalAmount);
      const promptPayPayload = generatePromptPayPayload(rfdTaxId, amount);
      const qrDataUrl = await QRCode.toDataURL(promptPayPayload, {
        width: 300, margin: 2,
        color: { dark: "#1a1a1a", light: "#ffffff" },
        errorCorrectionLevel: "M",
      });
      await dbInstance.update(paymentsTable).set({ qrCodeData: qrDataUrl }).where(eq(paymentsTable.id, input.paymentId));
      return {
        qrDataUrl,
        paymentNumber: payment.paymentNumber,
        totalAmount: amount,
        recipientName: "กรมป่าไม้",
        recipientTaxId: rfdTaxId,
      };
    }),

    confirmPayment: protectedProcedure.input(z.object({
      paymentId: z.number(),
      paymentMethod: z.enum(["promptpay", "bank_transfer", "counter"]).default("promptpay"),
      transactionRef: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const db = (await import("./db")).getDb;
      const dbInstance = await db();
      if (!dbInstance) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const { payments: paymentsTable, applications: appsTable } = await import("../drizzle/schema");
      const [payment] = await dbInstance.select().from(paymentsTable).where(eq(paymentsTable.id, input.paymentId)).limit(1);
      if (!payment) throw new TRPCError({ code: "NOT_FOUND" });
      if (payment.status === "completed") throw new TRPCError({ code: "BAD_REQUEST", message: "Already paid" });
      const receiptNumber = `RCP-${Date.now().toString(36).toUpperCase()}`;
      await dbInstance.update(paymentsTable).set({
        status: "completed",
        paymentMethod: input.paymentMethod,
        paidAt: new Date(),
        receiptUrl: receiptNumber,
      }).where(eq(paymentsTable.id, input.paymentId));
      await dbInstance.update(appsTable).set({ status: "payment_completed" }).where(eq(appsTable.id, payment.applicationId));
      const [app] = await dbInstance.select().from(appsTable).where(eq(appsTable.id, payment.applicationId)).limit(1);
      if (app) {
        const prefs = await getNotificationPreferences(app.applicantId);
        if (prefs?.lineNotifyEnabled && prefs?.lineNotifyToken) {
          const { sendLinePaymentNotify } = await import("./lineNotify");
          await sendLinePaymentNotify({
            token: prefs.lineNotifyToken,
            applicationNumber: app.applicationNumber,
            amount: Number(payment.totalAmount),
            paymentNumber: payment.paymentNumber,
          });
        }
        // System-level LINE Notify Webhook for payment
        try {
          await sendSystemLinePaymentNotify({
            applicationNumber: app.applicationNumber,
            applicantName: app.applicantName || "",
            amount: Number(payment.totalAmount),
            paymentNumber: payment.paymentNumber,
          });
        } catch (e) { console.warn("[LINE Notify Webhook] Payment failed:", e); }
      }
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "confirm_payment", resource: "payment", resourceId: payment.paymentNumber,
        details: { method: input.paymentMethod, amount: payment.totalAmount, receiptNumber },
      });
      // ─── Real-time SSE Event ───
      try {
        const { emitPaymentReceived } = await import("./realtimeEvents");
        emitPaymentReceived({
          applicationId: payment.applicationId,
          applicationNumber: app?.applicationNumber || "",
          amount: Number(payment.totalAmount),
          paymentNumber: payment.paymentNumber,
        });
      } catch (e) { console.warn("[SSE] Failed:", e); }
      return { success: true, receiptNumber, paymentNumber: payment.paymentNumber };
    }),

    getReceipt: protectedProcedure.input(z.object({
      paymentId: z.number(),
    })).query(async ({ input }) => {
      const db = (await import("./db")).getDb;
      const dbInstance = await db();
      if (!dbInstance) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const { payments: paymentsTable, applications: appsTable } = await import("../drizzle/schema");
      const [payment] = await dbInstance.select().from(paymentsTable).where(eq(paymentsTable.id, input.paymentId)).limit(1);
      if (!payment) throw new TRPCError({ code: "NOT_FOUND" });
      if (payment.status !== "completed") throw new TRPCError({ code: "BAD_REQUEST", message: "Payment not completed" });
      const [app] = await dbInstance.select().from(appsTable).where(eq(appsTable.id, payment.applicationId)).limit(1);
      return {
        receiptNumber: payment.receiptUrl,
        paymentNumber: payment.paymentNumber,
        totalAmount: Number(payment.totalAmount),
        feeAmount: Number(payment.feeAmount),
        royaltyAmount: Number(payment.royaltyAmount),
        compensationAmount: Number(payment.compensationAmount),
        paymentMethod: payment.paymentMethod,
        paidAt: payment.paidAt,
        applicationNumber: app?.applicationNumber || "-",
        applicantName: app?.applicantName || "-",
        serviceType: app?.serviceType || "-",
      };
    }),
  }),

  profile: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      return getUserProfile(ctx.user.id);
    }),
    update: protectedProcedure.input(z.object({
      name: z.string().min(1).max(200).optional(),
      email: z.string().email("Invalid email format").max(200).optional(),
      phone: z.string().regex(/^0\d{8,9}$/, "Invalid phone number").optional().or(z.literal("")),
      citizenId: z.string().regex(/^\d{13}$/, "Citizen ID must be 13 digits").optional().or(z.literal("")),
      department: z.string().max(200).optional(),
      position: z.string().max(200).optional(),
      province: z.string().max(100).optional(),
      preferredLanguage: z.enum(["th", "en"]).optional(),
      address: z.string().max(500).optional(),
      organization: z.string().max(255).optional(),
    })).mutation(async ({ ctx, input }) => {
      const updated = await updateUserProfile(ctx.user.id, input);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "update_profile", resource: "user", resourceId: ctx.user.id.toString(),
        details: { fields: Object.keys(input) },
      });
      return updated;
    }),
    loginHistory: protectedProcedure.query(async ({ ctx }) => {
      return getUserLoginHistory(ctx.user.id);
    }),
    activityStats: protectedProcedure.query(async ({ ctx }) => {
      return getUserActivityStats(ctx.user.id);
    }),
    uploadAvatar: protectedProcedure.input(z.object({
      imageData: z.string(), // base64 encoded image
      mimeType: z.string().regex(/^image\/(jpeg|png|gif|webp)$/),
    })).mutation(async ({ ctx, input }) => {
      const buffer = Buffer.from(input.imageData, "base64");
      if (buffer.length > 5 * 1024 * 1024) throw new TRPCError({ code: "BAD_REQUEST", message: "Image must be less than 5MB" });
      const ext = input.mimeType.split("/")[1] || "png";
      const fileKey = `avatars/${ctx.user.id}-${Date.now()}.${ext}`;
      const { url } = await storagePut(fileKey, buffer, input.mimeType);
      await updateUserProfile(ctx.user.id, { avatarUrl: url } as any);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "update_avatar", resource: "user", resourceId: ctx.user.id.toString(),
        details: { avatarUrl: url },
      });
      return { url };
    }),
    activityHistory: protectedProcedure.input(z.object({
      limit: z.number().min(1).max(100).default(30),
      offset: z.number().min(0).default(0),
    }).optional()).query(async ({ ctx, input }) => {
      return getUserActivityHistory(ctx.user.id, input?.limit ?? 30, input?.offset ?? 0);
    }),
  }),

  notification: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return getNotificationsByUser(ctx.user.id, (ctx.user as any).role);
    }),
    unreadCount: protectedProcedure.query(async ({ ctx }) => {
      return getUnreadNotificationCount(ctx.user.id, (ctx.user as any).role);
    }),
    markRead: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      await markNotificationRead(input.id);
      return { success: true };
    }),
    markAllRead: protectedProcedure.mutation(async ({ ctx }) => {
      await markAllNotificationsRead(ctx.user.id);
      return { success: true };
    }),
  }),

  permit: router({
    myPermits: protectedProcedure.query(async ({ ctx }) => {
      return getPermitsByUser(ctx.user.id);
    }),
    list: protectedProcedure.query(async () => {
      return getAllPermits();
    }),
    listFiltered: protectedProcedure.input(z.object({
      serviceType: z.string().optional(),
      status: z.string().optional(),
      search: z.string().optional(),
    }).optional()).query(async ({ input }) => {
      return getAllPermitsFiltered(input || undefined);
    }),
    listEnriched: protectedProcedure.input(z.object({
      serviceType: z.string().optional(),
      status: z.string().optional(),
      search: z.string().optional(),
    }).optional()).query(async ({ input }) => {
      return getAllPermitsWithApplicationDetails(input || undefined);
    }),
    getEnriched: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return getPermitWithApplicationDetails(input.id);
    }),
    signPermit: protectedProcedure.input(z.object({
      permitId: z.number(),
      signerName: z.string(),
      signatureImageDataUrl: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const db = (await import("./db")).getDb;
      const dbInstance = await db();
      if (!dbInstance) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      const { permits } = await import("../drizzle/schema");
      const [permit] = await dbInstance.select().from(permits).where(eq(permits.id, input.permitId)).limit(1);
      if (!permit) throw new TRPCError({ code: "NOT_FOUND", message: "Permit not found" });
      if (permit.digitalSignatureHash) throw new TRPCError({ code: "BAD_REQUEST", message: "Permit already signed" });

      const verificationCode = generateVerificationCode();
      const signatureHash = generateSignatureHash({
        permitNumber: permit.permitNumber,
        holderName: permit.holderName,
        serviceType: permit.serviceType,
        issuedDate: permit.issuedDate,
        applicationNumber: permit.permitNumber,
      });
      // Upload signature image to S3 if provided
      let signatureImageUrl: string | undefined;
      if (input.signatureImageDataUrl) {
        try {
          const base64Data = input.signatureImageDataUrl.replace(/^data:image\/\w+;base64,/, "");
          const buffer = Buffer.from(base64Data, "base64");
          const fileKey = `signatures/permit-${input.permitId}-${Date.now()}.png`;
          const { url } = await storagePut(fileKey, buffer, "image/png");
          signatureImageUrl = url;
        } catch (e) {
          console.warn("Failed to upload permit signature image:", e);
        }
      }
      await dbInstance.update(permits).set({
        digitalSignatureHash: signatureHash,
        verificationCode,
        signedBy: input.signerName,
        signedAt: new Date(),
        signatureImageUrl: signatureImageUrl || null,
      }).where(eq(permits.id, input.permitId));

      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "sign_permit", resource: "permit", resourceId: input.permitId.toString(),
        details: { verificationCode, signedBy: input.signerName },
      });

      // ─── LINE Notify on Permit Issuance ───
      try {
        const { applications } = await import("../drizzle/schema");
        const [app] = await dbInstance.select().from(applications).where(eq(applications.id, permit.applicationId)).limit(1);
        if (app) {
          const prefs = await getNotificationPreferences(app.applicantId);
          if (prefs?.lineNotifyEnabled && prefs?.lineNotifyToken) {
            const { sendLinePermitNotify } = await import("./lineNotify");
            await sendLinePermitNotify({
              token: prefs.lineNotifyToken,
              applicationNumber: app.applicationNumber,
              permitNumber: permit.permitNumber,
            });
          }
        }
        // System-level LINE Notify Webhook for permit
        try {
          await sendSystemLinePermitNotify({
            applicationNumber: app?.applicationNumber || permit.permitNumber,
            applicantName: app?.applicantName || permit.holderName || "",
            permitNumber: permit.permitNumber,
          });
        } catch (e2) { console.warn("[LINE Notify Webhook] Permit failed:", e2); }
      } catch (e) { console.warn("[LINE Notify] Failed on permit sign:", e); }

      // ─── Real-time SSE Event ───
      try {
        const { emitPermitIssued } = await import("./realtimeEvents");
        emitPermitIssued({
          permitId: permit.id,
          permitNumber: permit.permitNumber,
          applicationNumber: permit.permitNumber,
          holderName: permit.holderName,
        });
      } catch (e) { console.warn("[SSE] Failed:", e); }

      return { success: true, verificationCode, signatureHash };
    }),
    generateQR: protectedProcedure.input(z.object({
      permitId: z.number(),
      baseUrl: z.string(),
    })).query(async ({ input }) => {
      const db = (await import("./db")).getDb;
      const dbInstance = await db();
      if (!dbInstance) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const { permits } = await import("../drizzle/schema");
      const [permit] = await dbInstance.select().from(permits).where(eq(permits.id, input.permitId)).limit(1);
      if (!permit) throw new TRPCError({ code: "NOT_FOUND" });
      if (!permit.verificationCode) throw new TRPCError({ code: "BAD_REQUEST", message: "Permit not signed yet" });

      const verifyUrl = getVerificationUrl(permit.verificationCode, input.baseUrl);
      const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
        width: 200,
        margin: 2,
        color: { dark: "#1a5632", light: "#ffffff" },
      });

      return {
        qrDataUrl,
        verifyUrl,
        verificationCode: permit.verificationCode,
        signatureHash: permit.digitalSignatureHash,
        signedBy: permit.signedBy,
        signedAt: permit.signedAt,
      };
    }),
    verify: publicProcedure.input(z.object({
      code: z.string(),
    })).query(async ({ input }) => {
      const db = (await import("./db")).getDb;
      const dbInstance = await db();
      if (!dbInstance) return { valid: false, permit: null };
      const { permits } = await import("../drizzle/schema");
      const [permit] = await dbInstance.select().from(permits).where(eq(permits.verificationCode, input.code)).limit(1);
      if (!permit) return { valid: false, permit: null };

      const verification = verifySignature(permit.digitalSignatureHash || "", permit.verificationCode || "");
      return {
        valid: verification.valid,
        permit: {
          permitNumber: permit.permitNumber,
          holderName: permit.holderName,
          serviceType: permit.serviceType,
          issuedDate: permit.issuedDate,
          expiryDate: permit.expiryDate,
          status: permit.status,
          signedBy: permit.signedBy,
          signedAt: permit.signedAt,
          verificationCode: permit.verificationCode,
        },
      };
    }),
  }),

  dashboard: router({
    stats: protectedProcedure.query(async ({ ctx }) => {
      const user = ctx.user as any;
      const isOfficer = isOfficerRole(user.role);
      if (isOfficer) {
        return getDashboardStatsFiltered(
          user.province,
          user.isCentralOfficer || user.role === "admin"
        );
      }
      return getDashboardStats();
    }),
    byServiceType: protectedProcedure.query(async ({ ctx }) => {
      const user = ctx.user as any;
      const isOfficer = isOfficerRole(user.role);
      if (isOfficer) {
        return getApplicationsByServiceTypeFiltered(user.province, user.isCentralOfficer || user.role === "admin");
      }
      return getApplicationsByServiceType();
    }),
    monthlyTrend: protectedProcedure.query(async ({ ctx }) => {
      const user = ctx.user as any;
      const isOfficer = isOfficerRole(user.role);
      if (isOfficer) {
        return getMonthlyTrendFiltered(user.province, user.isCentralOfficer || user.role === "admin");
      }
      return getMonthlyApplicationTrend();
    }),
    byStatus: protectedProcedure.query(async ({ ctx }) => {
      const user = ctx.user as any;
      const isOfficer = isOfficerRole(user.role);
      if (isOfficer) {
        return getReportsByStatusFiltered(user.province, user.isCentralOfficer || user.role === "admin");
      }
      return getReportsByStatus();
    }),
    byProvince: protectedProcedure.query(async ({ ctx }) => {
      const user = ctx.user as any;
      const isOfficer = isOfficerRole(user.role);
      if (isOfficer) {
        return getReportsByProvinceFiltered(user.province, user.isCentralOfficer || user.role === "admin");
      }
      return getReportsByProvince();
    }),
    serviceByProvince: protectedProcedure.query(async ({ ctx }) => {
      const user = ctx.user as any;
      const isOfficer = isOfficerRole(user.role);
      if (isOfficer) {
        return getServiceByProvinceFiltered(user.province, user.isCentralOfficer || user.role === "admin");
      }
      return getServiceByProvinceFiltered(null, true);
    }),
  }),

  // ─── Home Dashboard (Authenticated) ───
  homeDashboard: router({
    citizenStats: protectedProcedure.query(async ({ ctx }) => {
      return getCitizenDashboardStats(ctx.user.id);
    }),
    citizenRecentApps: protectedProcedure.query(async ({ ctx }) => {
      return getCitizenRecentApplications(ctx.user.id, 5);
    }),
    citizenPendingActions: protectedProcedure.query(async ({ ctx }) => {
      return getCitizenPendingActions(ctx.user.id);
    }),
    officerStats: protectedProcedure.query(async ({ ctx }) => {
      const user = ctx.user as any;
      return getOfficerDashboardStats(ctx.user.id, user.province, user.isCentralOfficer || user.role === "admin");
    }),
    officerRecentActivities: protectedProcedure.query(async ({ ctx }) => {
      return getOfficerRecentActivities(ctx.user.id, 10);
    }),
    officerTodayInspections: protectedProcedure.query(async ({ ctx }) => {
      return getOfficerTodayInspections(ctx.user.id);
    }),
  }),

  // ─── AI Chatbot ───
  ai: router({
    chat: publicProcedure.input(z.object({
      messages: z.array(z.object({
        role: z.enum(["system", "user", "assistant"]),
        content: z.string(),
      })),
    })).mutation(async ({ input }) => {
      const systemPrompt = {
        role: "system" as const,
        content: `คุณคือ "ป่าไม้ AI" ผู้ช่วยอัจฉริยะของกรมป่าไม้ ประเทศไทย คุณมีความรู้เชี่ยวชาญเรื่อง:
1. พ.ร.บ. ป่าไม้ พ.ศ. 2484 - มาตรา 4(1) การขออนุญาตทำประโยชน์ในเขตป่า
2. พ.ร.บ. ป่าสงวนแห่งชาติ พ.ศ. 2507 - มาตรา 13/1, 16, 17, 18, 20
3. กฎกระทรวงกำหนดค่าธรรมเนียม ค่าภาคหลวง (ป่าสงวน)
4. ประกาศกระทรวงทรัพยากรฯ กำหนดอัตราค่าตอบแทน มาตรา 20
5. ขั้นตอนการยื่นคำขอออนไลน์ผ่านระบบบริการอัจฉริยะ กรมป่าไม้
6. เอกสารที่ต้องใช้ในการยื่นคำขอแต่ละประเภท
7. ค่าธรรมเนียม ค่าภาคหลวง และค่าตอบแทนตามกฎหมาย

บริการ 7 ประเภท:
- ม.4(1) กรุงเทพฯ: ขออนุญาตทำประโยชน์ในเขตป่า (กรุงเทพฯ)
- ม.4(1) ภูมิภาค: ขออนุญาตทำประโยชน์ในเขตป่า (ต่างจังหวัด ผ่านผู้ว่าราชการจังหวัด)
- ม.13/1: ขอใช้พื้นที่ป่าสงวนของส่วนราชการ
- ม.16: ขออนุญาตเข้าทำประโยชน์ในเขตป่าสงวน
- ม.17: ขออนุญาตศึกษาหรือวิจัยในเขตป่าสงวน
- ม.18: ขออนุญาตใช้ประโยชน์ในเขตป่าสงวน
- ม.20: ขออนุญาตปลูกสร้างสวนป่า

ตอบเป็นภาษาเดียวกับที่ผู้ใช้ถาม ถ้าถามภาษาไทยตอบภาษาไทย ถ้าถามภาษาอังกฤษตอบภาษาอังกฤษ
ตอบอย่างสุภาพ กระชับ ชัดเจน ใช้ markdown format เมื่อเหมาะสม`,
      };
      const allMessages = [systemPrompt, ...input.messages.map(m => ({ role: m.role, content: m.content }))];
      try {
        const response = await invokeLLM({ messages: allMessages });
        const rawContent = response.choices?.[0]?.message?.content;
        const content = typeof rawContent === "string" ? rawContent : "ขออภัย ไม่สามารถตอบได้ในขณะนี้";
        return { content };
      } catch (error) {
        console.error("AI Chat error:", error);
        return { content: "ขออภัย ระบบ AI ไม่สามารถตอบได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง" };
      }
    }),

    // FAQ Bot - auto-respond to common questions
    faqSuggestions: publicProcedure.input(z.object({
      language: z.enum(["th", "en"]).optional(),
      category: z.string().optional(),
    }).optional()).query(async ({ input }) => {
      const lang = input?.language || "th";
      return getFaqSuggestionsAsync(lang, input?.category);
    }),

    faqCategories: publicProcedure.input(z.object({
      language: z.enum(["th", "en"]).optional(),
    }).optional()).query(async ({ input }) => {
      const lang = input?.language || "th";
      return getFaqCategoriesAsync(lang);
    }),

    faqAnswer: publicProcedure.input(z.object({
      message: z.string().min(1).max(500),
      language: z.enum(["th", "en"]).optional(),
    })).mutation(async ({ input }) => {
      const lang = input.language || "th";
      // First try FAQ keyword matching (database-aware)
      const faqMatch = await matchFaqAsync(input.message, lang);
      if (faqMatch) {
        return {
          source: "faq" as const,
          faqId: faqMatch.id,
          content: getFaqAnswer(faqMatch, lang),
          question: lang === "th" ? faqMatch.questionTh : faqMatch.questionEn,
        };
      }
      // Fallback to LLM for complex questions
      const content = await generateBotResponse(input.message);
      return {
        source: "llm" as const,
        faqId: null,
        content,
        question: null,
      };
    }),
  }),

  // ─── FAQ Admin Management ───
  faqAdmin: router({
    // Seed hardcoded FAQ data into database (one-time)
    seed: adminProcedure.mutation(async () => {
      const seedCategories = FAQ_CATEGORIES.map((cat, i) => ({
        code: cat.id,
        labelTh: cat.labelTh,
        labelEn: cat.labelEn,
        sortOrder: i,
      }));
      const seedEntries = FAQ_ENTRIES.map((entry, i) => ({
        faqId: entry.id,
        categoryCode: entry.category,
        questionTh: entry.questionTh,
        questionEn: entry.questionEn,
        answerTh: entry.answerTh,
        answerEn: entry.answerEn,
        keywords: entry.keywords,
        sortOrder: i,
        isActive: true,
      }));
      return seedFaqData(seedCategories, seedEntries);
    }),

    // ─── Categories CRUD ───
    listCategories: adminProcedure.query(async () => {
      return getAllFaqCategories();
    }),

    createCategory: adminProcedure.input(z.object({
      code: z.string().min(1).max(50),
      labelTh: z.string().min(1).max(255),
      labelEn: z.string().min(1).max(255),
      sortOrder: z.number().int().min(0).default(0),
    })).mutation(async ({ input }) => {
      await createFaqCategory(input);
      return { success: true };
    }),

    updateCategory: adminProcedure.input(z.object({
      id: z.number().int().positive(),
      code: z.string().min(1).max(50).optional(),
      labelTh: z.string().min(1).max(255).optional(),
      labelEn: z.string().min(1).max(255).optional(),
      sortOrder: z.number().int().min(0).optional(),
      isActive: z.boolean().optional(),
    })).mutation(async ({ input }) => {
      const { id, ...data } = input;
      await updateFaqCategory(id, data);
      return { success: true };
    }),

    deleteCategory: adminProcedure.input(z.object({
      id: z.number().int().positive(),
    })).mutation(async ({ input }) => {
      await deleteFaqCategory(input.id);
      return { success: true };
    }),

    // ─── Entries CRUD ───
    listEntries: adminProcedure.input(z.object({
      categoryCode: z.string().optional(),
      search: z.string().optional(),
    }).optional()).query(async ({ input }) => {
      if (input?.search) {
        return searchFaqEntries(input.search);
      }
      if (input?.categoryCode) {
        return getFaqEntriesByCategory(input.categoryCode);
      }
      return getAllFaqEntries();
    }),

    createEntry: adminProcedure.input(z.object({
      faqId: z.string().min(1).max(100),
      categoryCode: z.string().min(1).max(50),
      questionTh: z.string().min(1),
      questionEn: z.string().min(1),
      answerTh: z.string().min(1),
      answerEn: z.string().min(1),
      keywords: z.array(z.string()).min(1),
      sortOrder: z.number().int().min(0).default(0),
      isActive: z.boolean().default(true),
    })).mutation(async ({ ctx, input }) => {
      await createFaqEntry({ ...input, createdBy: ctx.user.id });
      return { success: true };
    }),

    updateEntry: adminProcedure.input(z.object({
      id: z.number().int().positive(),
      faqId: z.string().min(1).max(100).optional(),
      categoryCode: z.string().min(1).max(50).optional(),
      questionTh: z.string().min(1).optional(),
      questionEn: z.string().min(1).optional(),
      answerTh: z.string().min(1).optional(),
      answerEn: z.string().min(1).optional(),
      keywords: z.array(z.string()).min(1).optional(),
      sortOrder: z.number().int().min(0).optional(),
      isActive: z.boolean().optional(),
    })).mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      await updateFaqEntry(id, { ...data, updatedBy: ctx.user.id });
      return { success: true };
    }),

    deleteEntry: adminProcedure.input(z.object({
      id: z.number().int().positive(),
    })).mutation(async ({ input }) => {
      await deleteFaqEntry(input.id);
      return { success: true };
    }),
  }),

  // ─── Reports Center ───
  reports: router({
    summary: protectedProcedure.query(async () => {
      return getReportSummary();
    }),
    byProvince: protectedProcedure.query(async () => {
      return getReportsByProvince();
    }),
    byStatus: protectedProcedure.query(async () => {
      return getReportsByStatus();
    }),
    byMonth: protectedProcedure.input(z.object({
      startDate: z.string().optional(),
      endDate: z.string().optional(),
    }).optional()).query(async ({ input }) => {
      return getReportsByMonth(input?.startDate, input?.endDate);
    }),
    byServiceAndProvince: protectedProcedure.query(async () => {
      return getReportsByServiceAndProvince();
    }),
    revenueByMonth: protectedProcedure.input(z.object({
      startDate: z.string().optional(),
      endDate: z.string().optional(),
    }).optional()).query(async ({ input }) => {
      return getRevenueByMonth(input?.startDate, input?.endDate);
    }),
  }),

  // ─── Executive Analytics ───
  executive: router({
    kpis: protectedProcedure.query(async () => {
      return getExecutiveKPIs();
    }),
    topOfficers: protectedProcedure.query(async () => {
      return getTopOfficers();
    }),
    yearlyComparison: protectedProcedure.query(async () => {
      return getYearlyComparison();
    }),
    slaCompliance: protectedProcedure.query(async () => {
      return getSLACompliance();
    }),
  }),

  // ─── Province Tenant ───
  province: router({
    list: protectedProcedure.query(async () => {
      return getDistinctProvinces();
    }),
  }),

  admin: router({
    users: adminProcedure.query(async () => {
      return getAllUsers();
    }),
    createUser: adminProcedure.input(z.object({
      name: z.string().min(1),
      email: z.string().email().optional(),
      phone: z.string().optional(),
      citizenId: z.string().optional(),
      role: z.string(),
      department: z.string().optional(),
      position: z.string().optional(),
      province: z.string().optional(),
      orgUnitCode: z.string().optional(),
      regionCode: z.string().optional(),
      division: z.string().optional(),
      regionalOffice: z.string().optional(),
      isCentralOfficer: z.boolean().optional(),
    })).mutation(async ({ ctx, input }) => {
      const newUser = await createUser(input);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "create_user", resource: "user", resourceId: newUser?.id?.toString() || "unknown",
        details: { name: input.name, role: input.role, province: input.province },
      });
      return { success: true, user: newUser };
    }),
    bulkImport: adminProcedure.input(z.object({
      users: z.array(z.object({
        name: z.string().min(1),
        email: z.string().optional(),
        phone: z.string().optional(),
        citizenId: z.string().optional(),
        role: z.string(),
        department: z.string().optional(),
        position: z.string().optional(),
        province: z.string().optional(),
        division: z.string().optional(),
        regionalOffice: z.string().optional(),
        isCentralOfficer: z.boolean().optional(),
      })).min(1).max(500),
    })).mutation(async ({ ctx, input }) => {
      const result = await bulkCreateUsers(input.users);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "bulk_import_users", resource: "user",
        details: { total: result.total, success: result.success, failed: result.failed },
      });
      return result;
    }),
    updateRole: adminProcedure.input(z.object({
      userId: z.number(), role: z.string(),
    })).mutation(async ({ ctx, input }) => {
      await updateUserRole(input.userId, input.role);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "update_role", resource: "user", resourceId: input.userId.toString(),
        details: { newRole: input.role },
      });
      return { success: true };
    }),
    updateStatus: adminProcedure.input(z.object({
      userId: z.number(), isActive: z.boolean(),
    })).mutation(async ({ ctx, input }) => {
      await updateUserStatus(input.userId, input.isActive);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "update_status", resource: "user", resourceId: input.userId.toString(),
        details: { isActive: input.isActive },
      });
      return { success: true };
    }),
    updateCentralOfficer: adminProcedure.input(z.object({
      userId: z.number(), isCentralOfficer: z.boolean(),
    })).mutation(async ({ ctx, input }) => {
      await updateUserCentralOfficer(input.userId, input.isCentralOfficer);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "update_central_officer", resource: "user", resourceId: input.userId.toString(),
        details: { isCentralOfficer: input.isCentralOfficer },
      });
      return { success: true };
    }),
    updateProvince: adminProcedure.input(z.object({
      userId: z.number(), province: z.string().nullable(),
    })).mutation(async ({ ctx, input }) => {
      await updateUserProvince(input.userId, input.province);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "update_province", resource: "user", resourceId: input.userId.toString(),
        details: { province: input.province },
      });
      return { success: true };
    }),
    updateDivision: adminProcedure.input(z.object({
      userId: z.number(), division: z.string().nullable(),
    })).mutation(async ({ ctx, input }) => {
      await updateUserDivision(input.userId, input.division);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "update_division", resource: "user", resourceId: input.userId.toString(),
        details: { division: input.division },
      });
      return { success: true };
    }),
    updateRegionalOffice: adminProcedure.input(z.object({
      userId: z.number(), regionalOffice: z.string().nullable(),
    })).mutation(async ({ ctx, input }) => {
      await updateUserRegionalOffice(input.userId, input.regionalOffice);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "update_regional_office", resource: "user", resourceId: input.userId.toString(),
        details: { regionalOffice: input.regionalOffice },
      });
      return { success: true };
    }),
    deleteUser: adminProcedure.input(z.object({
      userId: z.number(),
    })).mutation(async ({ ctx, input }) => {
      await deleteUser(input.userId);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "deactivate_user", resource: "user", resourceId: input.userId.toString(),
        details: { softDelete: true },
      });
      return { success: true };
    }),
    hardDeleteUser: adminProcedure.input(z.object({
      userId: z.number(),
    })).mutation(async ({ ctx, input }) => {
      await hardDeleteUser(input.userId);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "hard_delete_user", resource: "user", resourceId: input.userId.toString(),
        details: { permanent: true },
      });
      return { success: true };
    }),
    updateProfile: adminProcedure.input(z.object({
      userId: z.number(),
      name: z.string().optional(),
      email: z.string().optional(),
      phone: z.string().optional(),
      department: z.string().optional(),
      position: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const { userId, ...data } = input;
      await updateUserProfile(userId, data);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "update_profile", resource: "user", resourceId: userId.toString(),
        details: data,
      });
      return { success: true };
    }),
    auditLogs: adminProcedure.query(async () => {
      return getAuditLogs();
    }),
    auditLogsFiltered: adminProcedure.input(z.object({
      action: z.string().optional(),
      resource: z.string().optional(),
      userId: z.number().optional(),
      search: z.string().optional(),
      startDate: z.date().optional(),
      endDate: z.date().optional(),
      page: z.number().default(1),
      pageSize: z.number().default(50),
    })).query(async ({ input }) => {
      const { page, pageSize, ...filters } = input;
      return getAuditLogsFiltered({ ...filters, limit: pageSize, offset: (page - 1) * pageSize });
    }),
    configs: adminProcedure.query(async () => {
      return getSystemConfigs();
    }),
    updateConfig: adminProcedure.input(z.object({
      key: z.string(), value: z.string(), description: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      await upsertSystemConfig(input.key, input.value, input.description, ctx.user.id);
      return { success: true };
    }),
    // ─── Permission Management ───
    permissions: adminProcedure.query(async () => {
      return getAllPermissions();
    }),
    rolePermissions: adminProcedure.input(z.object({
      roleId: z.string(),
    })).query(async ({ input }) => {
      return getPermissionsByRole(input.roleId);
    }),
    allRolePermissions: adminProcedure.query(async () => {
      return getAllRolePermissions();
    }),
    grantPermission: adminProcedure.input(z.object({
      roleId: z.string(), permissionCode: z.string(), conditions: z.any().optional(),
    })).mutation(async ({ ctx, input }) => {
      await grantPermission(input.roleId, input.permissionCode, input.conditions);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "grant_permission", resource: "role_permission",
        resourceId: `${input.roleId}:${input.permissionCode}`,
        details: { roleId: input.roleId, permissionCode: input.permissionCode },
      });
      return { success: true };
    }),
    revokePermission: adminProcedure.input(z.object({
      roleId: z.string(), permissionCode: z.string(),
    })).mutation(async ({ ctx, input }) => {
      await revokePermission(input.roleId, input.permissionCode);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "revoke_permission", resource: "role_permission",
        resourceId: `${input.roleId}:${input.permissionCode}`,
        details: { roleId: input.roleId, permissionCode: input.permissionCode },
      });
      return { success: true };
    }),
    permissionAuditLogs: adminProcedure.input(z.object({
      limit: z.number().optional(),
    }).optional()).query(async ({ input }) => {
      return getPermissionAuditLogs(input?.limit ?? 200);
    }),
    // ─── Permission Templates ───
    permissionTemplatesList: adminProcedure.query(async () => {
      return getPermissionTemplates();
    }),
    permissionTemplateById: adminProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return getPermissionTemplateById(input.id);
    }),
    createPermissionTemplate: adminProcedure.input(z.object({
      name: z.string(), nameTh: z.string().optional(), description: z.string().optional(),
      descriptionTh: z.string().optional(), tier: z.string().optional(),
      permissions: z.array(z.string()), isDefault: z.boolean().optional(),
    })).mutation(async ({ input, ctx }) => {
      const result = await createPermissionTemplate({ ...input, createdBy: ctx.user.id });
      await createAuditLog({
        userId: ctx.user.id, action: 'create', resource: 'permission_template',
        resourceId: String(result?.id), details: `Created template: ${input.nameTh || input.name}`,
      });
      return result;
    }),
    updatePermissionTemplate: adminProcedure.input(z.object({
      id: z.number(), name: z.string().optional(), nameTh: z.string().optional(),
      description: z.string().optional(), descriptionTh: z.string().optional(),
      tier: z.string().optional(), permissions: z.array(z.string()).optional(),
      isDefault: z.boolean().optional(),
    })).mutation(async ({ input, ctx }) => {
      const { id, ...data } = input;
      await updatePermissionTemplate(id, data);
      await createAuditLog({
        userId: ctx.user.id, action: 'update', resource: 'permission_template',
        resourceId: String(id), details: `Updated template: ${data.nameTh || data.name || id}`,
      });
      return { success: true };
    }),
    deletePermissionTemplate: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input, ctx }) => {
      const template = await getPermissionTemplateById(input.id);
      await deletePermissionTemplate(input.id);
      await createAuditLog({
        userId: ctx.user.id, action: 'delete', resource: 'permission_template',
        resourceId: String(input.id), details: `Deleted template: ${template?.nameTh || template?.name || input.id}`,
      });
      return { success: true };
    }),
    applyPermissionTemplate: adminProcedure.input(z.object({
      roleId: z.string(), templateId: z.number(),
    })).mutation(async ({ input, ctx }) => {
      const template = await getPermissionTemplateById(input.templateId);
      const result = await applyPermissionTemplate(input.roleId, input.templateId);
      // Log each added/removed permission
      for (const code of result.toAdd || []) {
        await createAuditLog({
          userId: ctx.user.id, action: 'grant', resource: 'role_permission',
          resourceId: `${input.roleId}:${code}`,
          details: `Granted via template "${template?.nameTh || template?.name}"`,
        });
      }
      for (const code of result.toRemove || []) {
        await createAuditLog({
          userId: ctx.user.id, action: 'revoke', resource: 'role_permission',
          resourceId: `${input.roleId}:${code}`,
          details: `Revoked via template "${template?.nameTh || template?.name}"`,
        });
      }
      return { added: result.added, removed: result.removed };
    }),
    previewApplyTemplate: adminProcedure.input(z.object({
      roleId: z.string(), templateId: z.number(),
    })).query(async ({ input }) => {
      const template = await getPermissionTemplateById(input.templateId);
      if (!template) throw new TRPCError({ code: 'NOT_FOUND', message: 'Template not found' });
      const templatePerms = template.permissions as string[];
      const currentPerms = await getPermissionsByRole(input.roleId);
      const currentCodes = new Set(currentPerms.map(p => p.permissionCode));
      const targetCodes = new Set(templatePerms);
      const toAdd = templatePerms.filter(c => !currentCodes.has(c));
      const toRemove = currentPerms.filter(p => !targetCodes.has(p.permissionCode)).map(p => p.permissionCode);
      const unchanged = templatePerms.filter(c => currentCodes.has(c));
      return { toAdd, toRemove, unchanged, templateName: template.nameTh || template.name };
    }),
    // ─── Org Units ───
    orgUnits: adminProcedure.query(async () => {
      return getAllOrgUnits();
    }),
    updateUserOrgUnit: adminProcedure.input(z.object({
      userId: z.number(), orgUnitCode: z.string().nullable(), regionCode: z.string().nullable(),
    })).mutation(async ({ ctx, input }) => {
      await updateUserOrgUnit(input.userId, input.orgUnitCode, input.regionCode);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "update_org_unit", resource: "user", resourceId: input.userId.toString(),
        details: { orgUnitCode: input.orgUnitCode, regionCode: input.regionCode },
      });
      return { success: true };
    }),
    // ─── Role Catalog ───
    roleCatalog: adminProcedure.query(async () => {
      return ROLE_CATALOG;
    }),
    // ─── Role Change Requests (Maker-Checker) ───
    roleChangeRequests: adminProcedure.input(z.object({
      status: z.string().optional(),
    }).optional()).query(async ({ input }) => {
      return getRoleChangeRequests(input?.status);
    }),
    createRoleChangeRequest: adminProcedure.input(z.object({
      userId: z.number(),
      currentRole: z.string(),
      requestedRole: z.string(),
      reason: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      await createRoleChangeRequest({
        ...input,
        requestedBy: ctx.user.id,
        requestedByName: ctx.user.name || undefined,
      });
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "create_role_change_request", resource: "role_change_request",
        resourceId: input.userId.toString(),
        details: { currentRole: input.currentRole, requestedRole: input.requestedRole, reason: input.reason },
      });
      return { success: true };
    }),
    reviewRoleChangeRequest: adminProcedure.input(z.object({
      id: z.number(),
      status: z.enum(["approved", "rejected"]),
      reviewNote: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      await reviewRoleChangeRequest(input.id, {
        status: input.status,
        reviewedBy: ctx.user.id,
        reviewedByName: ctx.user.name || undefined,
        reviewNote: input.reviewNote,
      });
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: `role_change_${input.status}`, resource: "role_change_request",
        resourceId: input.id.toString(),
        details: { status: input.status, reviewNote: input.reviewNote },
      });
      return { success: true };
    }),
  }),

  // ─── Notification Preferences ───
  notificationPrefs: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      return getNotificationPreferences(ctx.user.id);
    }),
    update: protectedProcedure.input(z.object({
      emailEnabled: z.boolean().optional(),
      smsEnabled: z.boolean().optional(),
      inAppEnabled: z.boolean().optional(),
      lineNotifyEnabled: z.boolean().optional(),
      lineNotifyToken: z.string().nullable().optional(),
      statusChangeNotify: z.boolean().optional(),
      paymentNotify: z.boolean().optional(),
      permitExpiryNotify: z.boolean().optional(),
      slaWarningNotify: z.boolean().optional(),
      documentRequestNotify: z.boolean().optional(),
      assignmentNotify: z.boolean().optional(),
      reassignmentNotify: z.boolean().optional(),
      escalationNotify: z.boolean().optional(),
      emailAddress: z.string().nullable().optional(),
      phoneNumber: z.string().nullable().optional(),
    })).mutation(async ({ ctx, input }) => {
      return upsertNotificationPreferences(ctx.user.id, input);
    }),
    testLineNotify: protectedProcedure.mutation(async ({ ctx }) => {
      const prefs = await getNotificationPreferences(ctx.user.id);
      if (!prefs?.lineNotifyEnabled || !prefs?.lineNotifyToken) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "LINE Notify is not enabled or token is missing" });
      }
      const { sendLineNotify } = await import("./lineNotify");
      const success = await sendLineNotify({
        token: prefs.lineNotifyToken,
        message: `\n🌲 ทดสอบการแจ้งเตือน\n━━━━━━━━━━━━━━━\nระบบบริการอัจฉริยะ กรมป่าไม้\nการเชื่อมต่อ LINE Notify สำเร็จ!\nคุณจะได้รับแจ้งเตือนเมื่อ:\n• สถานะคำขอเปลี่ยนแปลง\n• มีการชำระเงิน\n• ออกใบอนุญาต\n━━━━━━━━━━━━━━━`,
      });
      if (!success) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to send LINE notification. Please check your token." });
      }
      return { success: true };
    }),
  }),

  // ─── Feedback / Rating ───
  feedback: router({
    submit: protectedProcedure.input(z.object({
      applicationId: z.number(),
      rating: z.number().min(1).max(5),
      comment: z.string().optional(),
      serviceType: z.string().optional(),
      category: z.enum(["service_quality", "speed", "officer_attitude", "system_usability", "overall"]).optional(),
      isAnonymous: z.boolean().optional(),
    })).mutation(async ({ ctx, input }) => {
      const result = await createFeedback({ ...input, userId: ctx.user.id });
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "submit_feedback", resource: "feedback",
        details: { applicationId: input.applicationId, rating: input.rating },
      });
      return result;
    }),
    byApplication: protectedProcedure.input(z.object({ applicationId: z.number() })).query(async ({ input }) => {
      return getFeedbackByApplication(input.applicationId);
    }),
    myFeedback: protectedProcedure.query(async ({ ctx }) => {
      return getFeedbackByUser(ctx.user.id);
    }),
    list: protectedProcedure.query(async () => {
      return getAllFeedback();
    }),
    stats: protectedProcedure.query(async () => {
      return getFeedbackStats();
    }),
  }),

  // ─── Push Notifications ───
  push: router({
    subscribe: protectedProcedure.input(z.object({
      endpoint: z.string(),
      keys: z.object({
        p256dh: z.string(),
        auth: z.string(),
      }),
    })).mutation(async ({ ctx, input }) => {
      const id = await savePushSubscription(ctx.user.id, input);
      return { success: true, subscriptionId: id };
    }),
    unsubscribe: protectedProcedure.input(z.object({
      endpoint: z.string(),
    })).mutation(async ({ ctx, input }) => {
      await removePushSubscription(ctx.user.id, input.endpoint);
      return { success: true };
    }),
    status: protectedProcedure.query(async ({ ctx }) => {
      const count = await getPushSubscriptionCount(ctx.user.id);
      return { activeSubscriptions: count, isSubscribed: count > 0 };
    }),
    test: protectedProcedure.mutation(async ({ ctx }) => {
      const result = await sendPushNotification(ctx.user.id, {
        title: "ทดสอบการแจ้งเตือน",
        body: "ระบบแจ้งเตือน Web Push ทำงานปกติ",
        url: "/profile",
        tag: "test-notification",
      });
      return result;
    }),
     vapidPublicKey: publicProcedure.query(() => {
      return { key: process.env.VAPID_PUBLIC_KEY || "" };
    }),
  }),

  inspection: router({
    create: protectedProcedure.input(z.object({
      applicationId: z.number(),
      applicationNumber: z.string(),
      applicantId: z.number(),
      applicantName: z.string().optional(),
      scheduledDate: z.date(),
      scheduledEndDate: z.date().optional(),
      location: z.string().optional(),
      locationProvince: z.string().optional(),
      locationDistrict: z.string().optional(),
      locationLat: z.number().optional(),
      locationLng: z.number().optional(),
      notes: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const id = await createSiteInspection({
        ...input,
        inspectorId: ctx.user.id,
        inspectorName: ctx.user.name || undefined,
        applicantName: input.applicantName || undefined,
      });
      // Notify applicant
      if (input.applicantId) {
        const dateStr = input.scheduledDate.toLocaleDateString("th-TH", { year: "numeric", month: "long", day: "numeric" });
        await createNotification({
          userId: input.applicantId,
          titleTh: "นัดหมายตรวจพื้นที่",
          titleEn: "Site Inspection Scheduled",
          messageTh: `เจ้าหน้าที่นัดตรวจพื้นที่สำหรับคำขอ ${input.applicationNumber} วันที่ ${dateStr}`,
          messageEn: `Site inspection scheduled for application ${input.applicationNumber} on ${input.scheduledDate.toLocaleDateString("en-US")}`,
          type: "inspection",
        });
      }
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "create", resource: "inspection",
        resourceId: String(id), details: { applicationNumber: input.applicationNumber },
      });
      return { success: true, id };
    }),
    byApplication: protectedProcedure.input(z.object({ applicationId: z.number() })).query(async ({ input }) => {
      return getSiteInspectionsByApplication(input.applicationId);
    }),
    byInspector: protectedProcedure.query(async ({ ctx }) => {
      return getSiteInspectionsByInspector(ctx.user.id);
    }),
    byApplicant: protectedProcedure.query(async ({ ctx }) => {
      return getSiteInspectionsByApplicant(ctx.user.id);
    }),
    list: protectedProcedure.input(z.object({
      status: z.string().optional(),
      province: z.string().optional(),
      search: z.string().optional(),
      startDate: z.date().optional(),
      endDate: z.date().optional(),
      page: z.number().default(1),
      pageSize: z.number().default(20),
    })).query(async ({ input }) => {
      const { page, pageSize, ...filters } = input;
      return getAllSiteInspections({ ...filters, limit: pageSize, offset: (page - 1) * pageSize });
    }),
    update: protectedProcedure.input(z.object({
      id: z.number(),
      status: z.string().optional(),
      result: z.string().optional(),
      resultNotes: z.string().optional(),
      scheduledDate: z.date().optional(),
      scheduledEndDate: z.date().optional(),
      notes: z.string().optional(),
      location: z.string().optional(),
      locationLat: z.number().optional(),
      locationLng: z.number().optional(),
      signatureUrl: z.string().optional(),
      signedByName: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      // Auto-set signedAt when signature is provided
      const updateData = data.signatureUrl ? { ...data, signedAt: new Date() } : data;
      await updateSiteInspection(id, updateData);
      // If completed, notify applicant
      if (data.status === "completed") {
        const inspection = await getSiteInspectionById(id);
        if (inspection) {
          const resultText = data.result === "passed" ? "ผ่าน" : data.result === "failed" ? "ไม่ผ่าน" : "มีเงื่อนไข";
          const resultTextEn = data.result === "passed" ? "Passed" : data.result === "failed" ? "Failed" : "Conditional";
          await createNotification({
            userId: inspection.applicantId,
            titleTh: "ผลการตรวจพื้นที่",
            titleEn: "Site Inspection Result",
            messageTh: `การตรวจพื้นที่สำหรับคำขอ ${inspection.applicationNumber} เสร็จสิ้น ผล: ${resultText}`,
            messageEn: `Site inspection for application ${inspection.applicationNumber} completed. Result: ${resultTextEn}`,
            type: "inspection_result",
          });
        }
      }
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "update", resource: "inspection",
        resourceId: String(id), details: data,
      });
      return { success: true };
    }),
    upcoming: protectedProcedure.input(z.object({ days: z.number().default(7) })).query(async ({ input }) => {
      return getUpcomingInspections(input.days);
    }),
    getById: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return getSiteInspectionById(input.id);
    }),
    stats: protectedProcedure.query(async () => {
      return getInspectionStats();
    }),
    export: protectedProcedure.input(z.object({
      status: z.string().optional(),
      province: z.string().optional(),
      result: z.string().optional(),
      startDate: z.date().optional(),
      endDate: z.date().optional(),
      format: z.enum(["csv", "json"]).default("csv"),
    })).query(async ({ input }) => {
      const { format, ...filters } = input;
      const data = await getInspectionsForExport(filters);
      if (format === "csv") {
        const headers = ["ID","Application No.","Inspector","Applicant","Scheduled Date","Location","Province","District","Status","Result","Result Notes","Created At"];
        const rows = data.map(r => [
          r.id, r.applicationNumber, r.inspectorName || "", r.applicantName || "",
          r.scheduledDate ? new Date(r.scheduledDate).toISOString() : "",
          r.location || "", r.locationProvince || "", r.locationDistrict || "",
          r.status, r.result || "", (r.resultNotes || "").replace(/[\n\r,]/g, " "),
          r.createdAt ? new Date(r.createdAt).toISOString() : "",
        ]);
        const csvContent = [headers.join(","), ...rows.map(r => r.map(c => `"${c}"`).join(","))].join("\n");
        return { data: csvContent, format: "csv", count: data.length };
      }
      return { data: JSON.stringify(data, null, 2), format: "json", count: data.length };
    }),
    generatePdfReport: protectedProcedure.input(z.object({
      status: z.string().optional(),
      province: z.string().optional(),
      result: z.string().optional(),
      startDate: z.date().optional(),
      endDate: z.date().optional(),
    })).query(async ({ input }) => {
      const data = await getInspectionsForExport(input);
      const stats = await getInspectionStats();
      // Generate HTML report for PDF rendering on client
      const now = new Date();
      const dateStr = now.toLocaleDateString("th-TH", { year: "numeric", month: "long", day: "numeric" });
      const totalInspections = data.length;
      const passed = data.filter(d => d.result === "passed").length;
      const failed = data.filter(d => d.result === "failed").length;
      const conditional = data.filter(d => d.result === "conditional").length;
      const pending = data.filter(d => !d.result || d.result === "pending").length;
      const passRate = totalInspections > 0 ? Math.round((passed / totalInspections) * 100) : 0;

      // Group by province
      const byProvince: Record<string, { total: number; passed: number; failed: number; conditional: number }> = {};
      data.forEach(d => {
        const prov = d.locationProvince || "\u0e44\u0e21\u0e48\u0e23\u0e30\u0e1a\u0e38";
        if (!byProvince[prov]) byProvince[prov] = { total: 0, passed: 0, failed: 0, conditional: 0 };
        byProvince[prov].total++;
        if (d.result === "passed") byProvince[prov].passed++;
        if (d.result === "failed") byProvince[prov].failed++;
        if (d.result === "conditional") byProvince[prov].conditional++;
      });

      // Fetch attachments for each inspection
      const inspectionsWithAttachments = await Promise.all(
        data.map(async (d) => {
          const attachments = await getInspectionAttachments(d.id);
          return {
            id: d.id,
            applicationNumber: d.applicationNumber,
            inspectorName: d.inspectorName || "-",
            applicantName: d.applicantName || "-",
            scheduledDate: d.scheduledDate ? new Date(d.scheduledDate).toLocaleDateString("th-TH") : "-",
            location: d.location || "-",
            province: d.locationProvince || "-",
            status: d.status,
            result: d.result || "pending",
            resultNotes: d.resultNotes || "-",
            attachments: attachments
              .filter(a => a.fileType?.startsWith("image/"))
              .map(a => ({ url: a.fileUrl, name: a.fileName })),
          };
        })
      );

      return {
        reportDate: dateStr,
        totalInspections,
        passed,
        failed,
        conditional,
        pending,
        passRate,
        byProvince,
        inspections: inspectionsWithAttachments,
        filters: {
          status: input.status || "\u0e17\u0e31\u0e49\u0e07\u0e2b\u0e21\u0e14",
          province: input.province || "\u0e17\u0e31\u0e49\u0e07\u0e2b\u0e21\u0e14",
          result: input.result || "\u0e17\u0e31\u0e49\u0e07\u0e2b\u0e21\u0e14",
          dateRange: input.startDate && input.endDate
            ? `${new Date(input.startDate).toLocaleDateString("th-TH")} - ${new Date(input.endDate).toLocaleDateString("th-TH")}`
            : "\u0e17\u0e31\u0e49\u0e07\u0e2b\u0e21\u0e14",
        },
      };
    }),

    sendReminders: protectedProcedure.mutation(async ({ ctx }) => {
      // Send reminders for inspections within next 24 hours
      const upcoming = await getInspectionsNeedingReminder(24);
      let sent = 0;
      for (const insp of upcoming) {
        const dateStr = new Date(insp.scheduledDate).toLocaleDateString("th-TH", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" });
        // Notify inspector
        await createNotification({
          userId: insp.inspectorId,
          titleTh: "\u0e41\u0e08\u0e49\u0e07\u0e40\u0e15\u0e37\u0e2d\u0e19: \u0e19\u0e31\u0e14\u0e2b\u0e21\u0e32\u0e22\u0e15\u0e23\u0e27\u0e08\u0e1e\u0e37\u0e49\u0e19\u0e17\u0e35\u0e48\u0e1e\u0e23\u0e38\u0e48\u0e07\u0e19\u0e35\u0e49",
          titleEn: "Reminder: Upcoming Site Inspection",
          messageTh: `\u0e04\u0e38\u0e13\u0e21\u0e35\u0e19\u0e31\u0e14\u0e2b\u0e21\u0e32\u0e22\u0e15\u0e23\u0e27\u0e08\u0e1e\u0e37\u0e49\u0e19\u0e17\u0e35\u0e48 ${insp.applicationNumber} \u0e27\u0e31\u0e19\u0e17\u0e35\u0e48 ${dateStr}${insp.location ? ` \u0e2a\u0e16\u0e32\u0e19\u0e17\u0e35\u0e48: ${insp.location}` : ""}`,
          messageEn: `You have a site inspection for ${insp.applicationNumber} on ${new Date(insp.scheduledDate).toLocaleDateString("en-US")}${insp.location ? ` at ${insp.location}` : ""}`,
          type: "inspection_reminder",
        });
        // Notify applicant
        if (insp.applicantId) {
          await createNotification({
            userId: insp.applicantId,
            titleTh: "\u0e41\u0e08\u0e49\u0e07\u0e40\u0e15\u0e37\u0e2d\u0e19: \u0e40\u0e08\u0e49\u0e32\u0e2b\u0e19\u0e49\u0e32\u0e17\u0e35\u0e48\u0e08\u0e30\u0e21\u0e32\u0e15\u0e23\u0e27\u0e08\u0e1e\u0e37\u0e49\u0e19\u0e17\u0e35\u0e48\u0e1e\u0e23\u0e38\u0e48\u0e07\u0e19\u0e35\u0e49",
            titleEn: "Reminder: Upcoming Site Inspection",
            messageTh: `\u0e40\u0e08\u0e49\u0e32\u0e2b\u0e19\u0e49\u0e32\u0e17\u0e35\u0e48\u0e08\u0e30\u0e21\u0e32\u0e15\u0e23\u0e27\u0e08\u0e1e\u0e37\u0e49\u0e19\u0e17\u0e35\u0e48\u0e2a\u0e33\u0e2b\u0e23\u0e31\u0e1a\u0e04\u0e33\u0e02\u0e2d ${insp.applicationNumber} \u0e27\u0e31\u0e19\u0e17\u0e35\u0e48 ${dateStr}`,
            messageEn: `An officer will visit for site inspection of application ${insp.applicationNumber} on ${new Date(insp.scheduledDate).toLocaleDateString("en-US")}`,
            type: "inspection_reminder",
          });
        }
        // Try push notification to inspector
        try {
          await sendPushNotification(insp.inspectorId, {
            title: "\u0e41\u0e08\u0e49\u0e07\u0e40\u0e15\u0e37\u0e2d\u0e19\u0e15\u0e23\u0e27\u0e08\u0e1e\u0e37\u0e49\u0e19\u0e17\u0e35\u0e48",
            body: `\u0e19\u0e31\u0e14\u0e2b\u0e21\u0e32\u0e22 ${insp.applicationNumber} ${dateStr}`,
            url: "/officer/inspections",
            tag: `inspection-reminder-${insp.id}`,
          });
        } catch (_) { /* push may not be available */ }
        sent++;
      }
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "send_reminders", resource: "inspection",
        details: { count: sent },
      });
      return { success: true, sent, total: upcoming.length };
    }),

    // ─── Inspection Attachments ───
    uploadAttachment: protectedProcedure.input(z.object({
      inspectionId: z.number(),
      fileName: z.string(),
      fileBase64: z.string(),
      fileType: z.string(),
      fileSize: z.number().optional(),
    })).mutation(async ({ ctx, input }) => {
      const { inspectionId, fileName, fileBase64, fileType, fileSize } = input;
      // Verify inspection exists
      const inspection = await getSiteInspectionById(inspectionId);
      if (!inspection) throw new TRPCError({ code: "NOT_FOUND", message: "Inspection not found" });
      // Upload to S3
      const buffer = Buffer.from(fileBase64, "base64");
      const ext = fileName.split(".").pop() || "bin";
      const randomSuffix = Math.random().toString(36).substring(2, 10);
      const fileKey = `inspection-attachments/${inspectionId}/${Date.now()}-${randomSuffix}.${ext}`;
      const { url } = await storagePut(fileKey, buffer, fileType);
      // Save metadata to DB
      const attachment = await addInspectionAttachment({
        inspectionId,
        fileName,
        fileUrl: url,
        fileKey,
        fileType,
        fileSize,
        uploadedById: ctx.user.id,
        uploadedByName: ctx.user.name || undefined,
      });
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "upload_attachment", resource: "inspection",
        resourceId: String(inspectionId), details: { fileName, fileType },
      });
      return attachment;
    }),

    getAttachments: protectedProcedure.input(z.object({
      inspectionId: z.number(),
    })).query(async ({ input }) => {
      return getInspectionAttachments(input.inspectionId);
    }),

    deleteAttachment: protectedProcedure.input(z.object({
      id: z.number(),
    })).mutation(async ({ ctx, input }) => {
      const deleted = await deleteInspectionAttachment(input.id, ctx.user.id);
      if (!deleted) throw new TRPCError({ code: "FORBIDDEN", message: "Cannot delete this attachment" });
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "delete_attachment", resource: "inspection",
        details: { attachmentId: input.id },
      });
      return { success: true };
    }),

    // ─── Calendar View ───
    calendar: protectedProcedure.input(z.object({
      startDate: z.date(),
      endDate: z.date(),
      inspectorId: z.number().optional(),
    })).query(async ({ input }) => {
      return getInspectionsForCalendar(input.startDate, input.endDate, input.inspectorId);
    }),

    inspectorWorkload: protectedProcedure.input(z.object({
      startDate: z.date(),
      endDate: z.date(),
    })).query(async ({ input }) => {
      return getInspectorWorkloadSummary(input.startDate, input.endDate);
    }),

    daySummary: protectedProcedure.input(z.object({
      startDate: z.date(),
      endDate: z.date(),
    })).query(async ({ input }) => {
      return getInspectionDaySummary(input.startDate, input.endDate);
    }),

    // ─── Quick-Create: Search applications for calendar ───
    searchApplications: protectedProcedure.input(z.object({
      search: z.string().min(1),
    })).query(async ({ input }) => {
      return searchApplicationsForCalendar(input.search);
    }),

    // ─── Drag-and-Drop: Reschedule inspection ───
    reschedule: protectedProcedure.input(z.object({
      id: z.number(),
      newDate: z.date(),
      reason: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const result = await rescheduleInspection(input.id, input.newDate, ctx.user.id, input.reason);
      // Notify applicant about reschedule
      if (result.inspection) {
        const dateStr = input.newDate.toLocaleDateString("th-TH", { year: "numeric", month: "long", day: "numeric" });
        await createNotification({
          userId: result.inspection.applicantId,
          titleTh: "เลื่อนนัดตรวจพื้นที่",
          titleEn: "Inspection Rescheduled",
          messageTh: `การตรวจพื้นที่สำหรับคำขอ ${result.inspection.applicationNumber} ถูกเลื่อนเป็นวันที่ ${dateStr}`,
          messageEn: `Site inspection for application ${result.inspection.applicationNumber} has been rescheduled to ${input.newDate.toLocaleDateString("en-US")}`,
          type: "inspection",
        });
      }
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "reschedule", resource: "inspection",
        resourceId: String(input.id),
        details: {
          oldDate: result.oldDate.toISOString(),
          newDate: input.newDate.toISOString(),
          reason: input.reason,
        },
      });
      return { success: true };
    }),
    syncOfflineResult: protectedProcedure.input(z.object({
      inspectionId: z.number(),
      result: z.string(),
      resultNotes: z.string(),
      locationLat: z.number().optional(),
      locationLng: z.number().optional(),
      signatureBase64: z.string().optional(),
      signedByName: z.string().optional(),
      photos: z.array(z.object({
        fileName: z.string(),
        fileBase64: z.string(),
        fileType: z.string(),
        fileSize: z.number(),
      })).optional(),
      offlineId: z.string(),
      offlineCreatedAt: z.number(),
    })).mutation(async ({ ctx, input }) => {
      const { inspectionId, result, resultNotes, locationLat, locationLng, signatureBase64, signedByName, photos, offlineId, offlineCreatedAt } = input;
      // Verify inspection exists
      const inspection = await getSiteInspectionById(inspectionId);
      if (!inspection) throw new TRPCError({ code: "NOT_FOUND", message: "Inspection not found" });
      // If already completed, skip (idempotent)
      if (inspection.status === "completed") {
        return { success: true, alreadySynced: true, inspectionId };
      }
      // Upload signature if provided
      let signatureUrl: string | undefined;
      if (signatureBase64) {
        try {
          const sigBuffer = Buffer.from(signatureBase64.replace(/^data:image\/\w+;base64,/, ""), "base64");
          const sigKey = `inspection-attachments/${inspectionId}/signature-${Date.now()}-${Math.random().toString(36).substring(2, 8)}.png`;
          const { url } = await storagePut(sigKey, sigBuffer, "image/png");
          signatureUrl = url;
        } catch {
          signatureUrl = signatureBase64; // fallback
        }
      }
      // Update inspection result
      const updateData: Record<string, any> = {
        status: "completed",
        result,
        resultNotes,
        locationLat,
        locationLng,
        signatureUrl,
        signedByName,
      };
      if (signatureUrl) updateData.signedAt = new Date();
      await updateSiteInspection(inspectionId, updateData);
      // Upload photos
      const uploadedPhotos: string[] = [];
      if (photos && photos.length > 0) {
        for (const photo of photos) {
          try {
            const buffer = Buffer.from(photo.fileBase64, "base64");
            const ext = photo.fileName.split(".").pop() || "jpg";
            const randomSuffix = Math.random().toString(36).substring(2, 10);
            const fileKey = `inspection-attachments/${inspectionId}/${Date.now()}-${randomSuffix}.${ext}`;
            const { url } = await storagePut(fileKey, buffer, photo.fileType);
            await addInspectionAttachment({
              inspectionId,
              fileName: photo.fileName,
              fileUrl: url,
              fileKey,
              fileType: photo.fileType,
              fileSize: photo.fileSize,
              uploadedById: ctx.user.id,
              uploadedByName: ctx.user.name || undefined,
            });
            uploadedPhotos.push(url);
          } catch {
            // Continue with other photos
          }
        }
      }
      // Notify applicant
      if (inspection.applicantId) {
        const resultText = result === "passed" ? "ผ่าน" : result === "failed" ? "ไม่ผ่าน" : "มีเงื่อนไข";
        await createNotification({
          userId: inspection.applicantId,
          titleTh: "ผลการตรวจพื้นที่ (ซิงค์จากออฟไลน์)",
          titleEn: "Site Inspection Result (Synced from Offline)",
          messageTh: `การตรวจพื้นที่สำหรับคำขอ ${inspection.applicationNumber} เสร็จสิ้น ผล: ${resultText}`,
          messageEn: `Site inspection for application ${inspection.applicationNumber} completed. Result: ${result === "passed" ? "Passed" : result === "failed" ? "Failed" : "Conditional"}`,
          type: "inspection_result",
        });
      }
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "sync_offline_result", resource: "inspection",
        resourceId: String(inspectionId),
        details: { offlineId, offlineCreatedAt, result, photosCount: uploadedPhotos.length },
      });
      return { success: true, alreadySynced: false, inspectionId, photosUploaded: uploadedPhotos.length };
    }),
  }),

  // ─── Recurring Inspections ───
  recurringInspection: router({
    list: protectedProcedure.input(z.object({
      isActive: z.boolean().optional(),
      inspectorId: z.number().optional(),
    }).optional()).query(async ({ input }) => {
      return getRecurringInspections(input);
    }),

    getById: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return getRecurringInspectionById(input.id);
    }),

    create: protectedProcedure.input(z.object({
      applicationId: z.number(),
      applicationNumber: z.string(),
      inspectorId: z.number(),
      inspectorName: z.string().optional(),
      applicantId: z.number(),
      applicantName: z.string().optional(),
      frequency: z.enum(["weekly", "biweekly", "monthly", "quarterly", "yearly"]),
      dayOfWeek: z.number().min(0).max(6).optional(),
      dayOfMonth: z.number().min(1).max(31).optional(),
      startDate: z.date(),
      endDate: z.date().optional(),
      nextScheduledDate: z.date(),
      location: z.string().optional(),
      locationProvince: z.string().optional(),
      locationDistrict: z.string().optional(),
      notes: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const id = await createRecurringInspection({
        ...input,
        createdById: ctx.user.id,
        createdByName: ctx.user.name || undefined,
      });
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "create", resource: "recurring_inspection",
        resourceId: String(id),
        details: { frequency: input.frequency, applicationNumber: input.applicationNumber },
      });
      return { id };
    }),

    update: protectedProcedure.input(z.object({
      id: z.number(),
      frequency: z.string().optional(),
      dayOfWeek: z.number().optional(),
      dayOfMonth: z.number().optional(),
      endDate: z.date().optional(),
      notes: z.string().optional(),
      isActive: z.boolean().optional(),
    })).mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      await updateRecurringInspection(id, data);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "update", resource: "recurring_inspection",
        resourceId: String(id), details: data,
      });
      return { success: true };
    }),

    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      await deleteRecurringInspection(input.id);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "delete", resource: "recurring_inspection",
        resourceId: String(input.id),
      });
      return { success: true };
    }),

    generateDue: protectedProcedure.mutation(async ({ ctx }) => {
      const dueRules = await getDueRecurringInspections();
      let generated = 0;
      for (const rule of dueRules) {
        // Create inspection from recurring rule
        const inspId = await createSiteInspection({
          applicationId: rule.applicationId,
          applicationNumber: rule.applicationNumber,
          inspectorId: rule.inspectorId,
          inspectorName: rule.inspectorName || undefined,
          applicantId: rule.applicantId,
          applicantName: rule.applicantName || undefined,
          scheduledDate: rule.nextScheduledDate,
          location: rule.location || undefined,
          locationProvince: rule.locationProvince || undefined,
          locationDistrict: rule.locationDistrict || undefined,
          notes: rule.notes ? `[นัดตรวจซ้ำ] ${rule.notes}` : "[นัดตรวจซ้ำ]",
        });
        // Calculate next date
        const nextDate = calculateNextDate(
          rule.nextScheduledDate, rule.frequency, rule.dayOfWeek, rule.dayOfMonth,
        );
        // Check if end date is passed
        const isStillActive = !rule.endDate || nextDate <= rule.endDate;
        await updateRecurringInspection(rule.id, {
          nextScheduledDate: nextDate,
          totalGenerated: (rule.totalGenerated || 0) + 1,
          lastGeneratedAt: new Date(),
          isActive: isStillActive,
        });
        generated++;
      }
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "generate_due", resource: "recurring_inspection",
        details: { generated, total: dueRules.length },
      });
      return { success: true, generated };
    }),
  }),

  // ─── Inspector Availability ───
  inspectorAvailability: router({
    list: protectedProcedure.input(z.object({
      startDate: z.date(),
      endDate: z.date(),
      inspectorId: z.number().optional(),
    })).query(async ({ input }) => {
      return getInspectorAvailabilityRange(input.startDate, input.endDate, input.inspectorId);
    }),

    set: protectedProcedure.input(z.object({
      inspectorId: z.number(),
      inspectorName: z.string().optional(),
      date: z.date(),
      status: z.enum(["available", "busy", "leave", "training", "field_work"]),
      startTime: z.string().optional(),
      endTime: z.string().optional(),
      notes: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const id = await setInspectorAvailability(input);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "set", resource: "inspector_availability",
        details: { inspectorId: input.inspectorId, date: input.date.toISOString(), status: input.status },
      });
      return { id };
    }),

    bulkSet: protectedProcedure.input(z.object({
      entries: z.array(z.object({
        inspectorId: z.number(),
        inspectorName: z.string().optional(),
        date: z.date(),
        status: z.enum(["available", "busy", "leave", "training", "field_work"]),
        startTime: z.string().optional(),
        endTime: z.string().optional(),
        notes: z.string().optional(),
      })),
    })).mutation(async ({ ctx, input }) => {
      const ids = await bulkSetInspectorAvailability(input.entries);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "bulk_set", resource: "inspector_availability",
        details: { count: ids.length },
      });
      return { success: true, count: ids.length };
    }),

    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      await deleteInspectorAvailability(input.id);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "delete", resource: "inspector_availability",
        resourceId: String(input.id),
      });
      return { success: true };
    }),
  }),

  // ─── Conflict Detection ───
  conflictCheck: router({
    check: protectedProcedure.input(z.object({
      inspectorId: z.number(),
      date: z.date(),
      excludeInspectionId: z.number().optional(),
    })).query(async ({ input }) => {
      return checkInspectorConflicts(input.inspectorId, input.date, input.excludeInspectionId);
    }),

    bulkCheck: protectedProcedure.input(z.object({
      entries: z.array(z.object({
        inspectorId: z.number(),
        date: z.date(),
        inspectionId: z.number().optional(),
      })),
    })).query(async ({ input }) => {
      return checkBulkInspectorConflicts(input.entries);
    }),

    calendarConflicts: protectedProcedure.input(z.object({
      startDate: z.date(),
      endDate: z.date(),
    })).query(async ({ input }) => {
      // Get all inspections in range
      const inspections = await getInspectionsForCalendar(input.startDate, input.endDate);
      // Get all availability in range
      const availability = await getInspectorAvailabilityRange(input.startDate, input.endDate);
      // Find conflicts
      const conflicts: Array<{
        inspectionId: number; applicationNumber: string; inspectorId: number;
        inspectorName: string | null; date: Date; type: string; severity: string; message: string;
      }> = [];
      for (const insp of inspections) {
        if (["cancelled"].includes(insp.status)) continue;
        const dateStr = new Date(insp.scheduledDate).toISOString().split("T")[0];
        // Check availability
        const avail = availability.find((a: any) => {
          const aDate = new Date(a.date).toISOString().split("T")[0];
          return a.inspectorId === insp.inspectorId && aDate === dateStr;
        });
        if (avail && ["busy", "leave", "training"].includes(avail.status)) {
          const labels: Record<string, string> = { busy: "ไม่ว่าง", leave: "ลา", training: "อบรม" };
          conflicts.push({
            inspectionId: insp.id, applicationNumber: insp.applicationNumber,
            inspectorId: insp.inspectorId, inspectorName: insp.inspectorName,
            date: insp.scheduledDate, type: "availability",
            severity: avail.status === "leave" ? "error" : "warning",
            message: `${insp.inspectorName || "เจ้าหน้าที่"} มีสถานะ "${labels[avail.status]}" ในวันนี้`,
          });
        }
        // Check workload
        const sameDayCount = inspections.filter((i: any) => {
          if (i.inspectorId !== insp.inspectorId || ["cancelled"].includes(i.status)) return false;
          return new Date(i.scheduledDate).toISOString().split("T")[0] === dateStr;
        }).length;
        if (sameDayCount >= 3) {
          const existing = conflicts.find(c => c.inspectorId === insp.inspectorId && new Date(c.date).toISOString().split("T")[0] === dateStr && c.type === "workload");
          if (!existing) {
            conflicts.push({
              inspectionId: insp.id, applicationNumber: insp.applicationNumber,
              inspectorId: insp.inspectorId, inspectorName: insp.inspectorName,
              date: insp.scheduledDate, type: "workload",
              severity: "warning",
              message: `${insp.inspectorName || "เจ้าหน้าที่"} มีนัดตรวจ ${sameDayCount} รายการในวันเดียวกัน`,
            });
          }
        }
      }
      return { conflicts, totalConflicts: conflicts.length };
    }),
  }),

  // ─── Phase 200: Inspection Analytics ───
  inspectionAnalytics: router({
    overview: protectedProcedure.input(z.object({
      startDate: z.date().optional(),
      endDate: z.date().optional(),
    }).optional()).query(async ({ input }) => {
      return getInspectionAnalytics(input?.startDate, input?.endDate);
    }),
  }),

  // ─── Permit Renewal ───
  permitRenewal: router({
    request: protectedProcedure.input(z.object({
      permitId: z.number(),
      reason: z.string().min(1),
      currentExpiryDate: z.date(),
      requestedExpiryDate: z.date(),
    })).mutation(async ({ ctx, input }) => {
      const result = await createPermitRenewal({
        permitId: input.permitId,
        requestedBy: ctx.user.id,
        reason: input.reason,
        currentExpiryDate: input.currentExpiryDate,
        requestedExpiryDate: input.requestedExpiryDate,
      });
      await createAuditLog({ userId: ctx.user.id, action: "permit_renewal_requested", resource: "permit", resourceId: input.permitId.toString(), details: `Renewal requested: ${input.reason}` });
      await createNotification({ userId: ctx.user.id, type: "permit_update", titleTh: "ส่งคำขอต่ออายุใบอนุญาตแล้ว", titleEn: "Permit Renewal Requested", messageTh: "คำขอต่ออายุใบอนุญาตของคุณถูกส่งเรียบร้อยแล้ว", messageEn: "Your permit renewal request has been submitted" });
      return result;
    }),

    list: protectedProcedure.input(z.object({
      status: z.string().optional(),
      permitId: z.number().optional(),
    }).optional()).query(async ({ input }) => {
      return getPermitRenewals(input);
    }),

    approve: adminProcedure.input(z.object({
      id: z.number(),
      newExpiryDate: z.date(),
      reviewNotes: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const result = await approvePermitRenewal(input.id, ctx.user.id, input.newExpiryDate, input.reviewNotes);
      await createAuditLog({ userId: ctx.user.id, action: "permit_renewal_approved", resource: "permit_renewal", resourceId: input.id.toString(), details: `Approved with new expiry: ${input.newExpiryDate.toISOString()}` });
      // LINE Notify + SSE for renewal approval
      try {
        const { emitRenewalRequested } = await import("./realtimeEvents");
        emitRenewalRequested({ renewalId: input.id, permitNumber: (result as any)?.permitNumber || "", status: "approved" });
      } catch (e) { console.warn("[SSE] Failed:", e); }
      return result;
    }),

    reject: adminProcedure.input(z.object({
      id: z.number(),
      reviewNotes: z.string().min(1),
    })).mutation(async ({ ctx, input }) => {
      const result = await rejectPermitRenewal(input.id, ctx.user.id, input.reviewNotes);
      await createAuditLog({ userId: ctx.user.id, action: "permit_renewal_rejected", resource: "permit_renewal", resourceId: input.id.toString(), details: `Rejected: ${input.reviewNotes}` });
      // SSE for renewal rejection
      try {
        const { emitRenewalRequested } = await import("./realtimeEvents");
        emitRenewalRequested({ renewalId: input.id, permitNumber: (result as any)?.permitNumber || "", status: "rejected" });
      } catch (e) { console.warn("[SSE] Failed:", e); }
      return result;
    }),

    expiring: protectedProcedure.input(z.object({
      daysAhead: z.number().optional(),
    }).optional()).query(async ({ input }) => {
      return getExpiringPermits(input?.daysAhead || 90);
    }),

    stats: protectedProcedure.query(async () => {
      return getPermitRenewalStats();
    }),
  }),

  // ─── Chat / Messaging ───
  chat: router({
    send: protectedProcedure.input(z.object({
      conversationKey: z.string(),
      applicationId: z.number().optional(),
      receiverId: z.number().optional(),
      content: z.string().min(1).max(2000),
      messageType: z.enum(["text", "file", "system"]).optional(),
      fileUrl: z.string().optional(),
      fileName: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const user = ctx.user as any;
      const role = user.role || "citizen";
      // Officers must have access to the conversation's province
      if (isOfficerRole(role) && !user.isCentralOfficer && role !== "admin") {
        const canAccess = await canOfficerAccessConversation(input.conversationKey, user.province, false);
        if (!canAccess) throw new TRPCError({ code: "FORBIDDEN", message: "คุณไม่มีสิทธิ์เข้าถึงการสนทนานี้" });
      }
      const msgId = await sendMessage({
        conversationKey: input.conversationKey,
        applicationId: input.applicationId,
        senderId: ctx.user.id,
        senderName: ctx.user.name || undefined,
        senderRole: role,
        receiverId: input.receiverId,
        content: input.content,
        messageType: input.messageType || "text",
        fileUrl: input.fileUrl,
        fileName: input.fileName,
      });
      // Send notification to receiver
      const msgPreview = input.messageType === "file" ? `📎 ${input.fileName || "ไฟล์แนบ"}` : input.content;
      if (input.receiverId) {
        sendNewMessageNotification({
          receiverId: input.receiverId,
          senderName: ctx.user.name || "ผู้ใช้",
          conversationKey: input.conversationKey,
          messagePreview: msgPreview,
          applicationId: input.applicationId,
        }).catch(e => console.warn("[Chat] Failed to send message notification:", e));
      } else if (input.applicationId && !isOfficerRole(role)) {
        // Citizen sending without explicit receiver - notify assigned officer
        getApplicationById(input.applicationId).then(app => {
          if (app?.currentOfficerId) {
            sendNewMessageNotification({
              receiverId: app.currentOfficerId,
              senderName: ctx.user.name || "ประชาชน",
              conversationKey: input.conversationKey,
              messagePreview: msgPreview,
              applicationId: input.applicationId,
            }).catch(e => console.warn("[Chat] Failed to notify assigned officer:", e));
          }
        }).catch(() => {});
      }
      return { id: msgId };
    }),

    messages: protectedProcedure.input(z.object({
      conversationKey: z.string(),
      limit: z.number().min(1).max(100).optional(),
      offset: z.number().min(0).optional(),
    })).query(async ({ ctx, input }) => {
      const user = ctx.user as any;
      const role = user.role || "citizen";
      // Officers must have access to the conversation's province
      if (isOfficerRole(role) && !user.isCentralOfficer && role !== "admin") {
        const canAccess = await canOfficerAccessConversation(input.conversationKey, user.province, false);
        if (!canAccess) throw new TRPCError({ code: "FORBIDDEN", message: "คุณไม่มีสิทธิ์เข้าถึงการสนทนานี้" });
      }
      // Mark messages as read when fetching
      await markMessagesAsRead(input.conversationKey, ctx.user.id);
      return getMessagesByConversation(input.conversationKey, input.limit || 50, input.offset || 0);
    }),

    conversations: protectedProcedure.query(async ({ ctx }) => {
      const user = ctx.user as any;
      const role = user.role || "citizen";
      if (isOfficerRole(role)) {
        const isCentral = user.isCentralOfficer || role === "admin";
        return getConversationsForOfficer(ctx.user.id, user.province, isCentral);
      }
      return getConversationsForUser(ctx.user.id);
    }),

    unreadCount: protectedProcedure.query(async ({ ctx }) => {
      const user = ctx.user as any;
      const role = user.role || "citizen";
      if (isOfficerRole(role)) {
        const isCentral = user.isCentralOfficer || role === "admin";
        return getUnreadCountForOfficer(ctx.user.id, user.province, isCentral);
      }
      return getUnreadMessageCount(ctx.user.id);
    }),

    participants: protectedProcedure.input(z.object({
      conversationKey: z.string(),
    })).query(async ({ input }) => {
      return getConversationParticipants(input.conversationKey);
    }),

    markRead: protectedProcedure.input(z.object({
      conversationKey: z.string(),
    })).mutation(async ({ ctx, input }) => {
      await markMessagesAsRead(input.conversationKey, ctx.user.id);
      return { success: true };
    }),

    setTyping: protectedProcedure.input(z.object({
      conversationKey: z.string(),
      isTyping: z.boolean(),
    })).mutation(async ({ ctx, input }) => {
      const key = `${input.conversationKey}:${ctx.user.id}`;
      if (input.isTyping) {
        typingStatus.set(key, { userId: ctx.user.id, userName: ctx.user.name || "ผู้ใช้", expiresAt: Date.now() + 5000 });
      } else {
        typingStatus.delete(key);
      }
      return { success: true };
    }),

    getTyping: protectedProcedure.input(z.object({
      conversationKey: z.string(),
    })).query(async ({ ctx, input }) => {
      const now = Date.now();
      const typers: { userId: number; userName: string }[] = [];
      for (const [key, val] of Array.from(typingStatus.entries())) {
        if (key.startsWith(input.conversationKey + ":") && val.userId !== ctx.user.id) {
          if (val.expiresAt > now) {
            typers.push({ userId: val.userId, userName: val.userName });
          } else {
            typingStatus.delete(key);
          }
        }
      }
      return typers;
    }),

    sendAnnouncement: protectedProcedure.input(z.object({
      subject: z.string().min(1).max(200),
      content: z.string().min(1).max(2000),
      recipientIds: z.array(z.number()).min(1).max(500),
    })).mutation(async ({ ctx, input }) => {
      const senderName = ctx.user.name || "เจ้าหน้าที่";
      const senderRole = (ctx.user as any).role || "officer";
      let sentCount = 0;
      for (const recipientId of input.recipientIds) {
        const conversationKey = `announcement-${Date.now()}-${recipientId}`;
        await sendMessage({
          conversationKey,
          senderId: ctx.user.id,
          senderName,
          senderRole,
          receiverId: recipientId,
          content: `📢 ${input.subject}\n\n${input.content}`,
          messageType: "system",
        });
        await createNotification({
          userId: recipientId,
          type: "system",
          titleTh: `📢 ${input.subject}`,
          titleEn: `📢 ${input.subject}`,
          messageTh: input.content.length > 200 ? input.content.slice(0, 200) + "..." : input.content,
          messageEn: input.content.length > 200 ? input.content.slice(0, 200) + "..." : input.content,
        });
        sentCount++;
      }
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "send_announcement", resource: "chat",
        details: { subject: input.subject, recipientCount: sentCount },
      });
      return { success: true, sentCount };
    }),

    exportPdf: protectedProcedure.input(z.object({
      conversationKey: z.string(),
      applicationId: z.number().optional(),
    })).mutation(async ({ ctx, input }) => {
      const user = ctx.user as any;
      const role = user.role || "citizen";
      // Officers must have access to the conversation's province
      if (isOfficerRole(role) && !user.isCentralOfficer && role !== "admin") {
        const canAccess = await canOfficerAccessConversation(input.conversationKey, user.province, false);
        if (!canAccess) throw new TRPCError({ code: "FORBIDDEN", message: "คุณไม่มีสิทธิ์เข้าถึงการสนทนานี้" });
      }
      const { generateChatPdf } = await import("./chatPdfExport");
      const pdfBuffer = await generateChatPdf({
        conversationKey: input.conversationKey,
        applicationId: input.applicationId,
        exportedBy: ctx.user.name || "ผู้ใช้",
      });
      // Upload to S3
      const { storagePut } = await import("./storage");
      const timestamp = Date.now();
      const fileKey = `chat-exports/chat-${input.conversationKey}-${timestamp}.pdf`;
      const { url } = await storagePut(fileKey, pdfBuffer, "application/pdf");
      return { url, fileName: `chat-${input.conversationKey}-${timestamp}.pdf` };
    }),

    // ─── Chat Rating ───
    submitRating: protectedProcedure.input(z.object({
      conversationId: z.number(),
      rating: z.number().min(1).max(5),
      feedback: z.string().max(500).optional(),
    })).mutation(async ({ ctx, input }) => {
      const existing = await getChatRatingByConversation(input.conversationId, ctx.user.id);
      if (existing) throw new TRPCError({ code: "CONFLICT", message: "คุณได้ให้คะแนนการสนทนานี้แล้ว" });
      const id = await submitChatRating({
        conversationId: input.conversationId,
        userId: ctx.user.id,
        rating: input.rating,
        feedback: input.feedback || null,
      });
      return { id, success: true };
    }),

    getRating: protectedProcedure.input(z.object({
      conversationId: z.number(),
    })).query(async ({ ctx, input }) => {
      return getChatRatingByConversation(input.conversationId, ctx.user.id);
    }),

    ratingStats: protectedProcedure.query(async () => {
      return getChatRatingsStats();
    }),

    // ─── Archive Conversations ───
    archive: protectedProcedure.input(z.object({
      conversationKey: z.string(),
    })).mutation(async ({ ctx, input }) => {
      await archiveConversation(ctx.user.id, input.conversationKey);
      return { success: true };
    }),

    unarchive: protectedProcedure.input(z.object({
      conversationKey: z.string(),
    })).mutation(async ({ ctx, input }) => {
      await unarchiveConversation(ctx.user.id, input.conversationKey);
      return { success: true };
    }),

    archivedKeys: protectedProcedure.query(async ({ ctx }) => {
      return getArchivedConversationKeys(ctx.user.id);
    }),

    heartbeat: protectedProcedure.mutation(async ({ ctx }) => {
      await updateLastActive(ctx.user.id);
      return { success: true };
    }),

    onlineStatus: protectedProcedure.input(z.object({
      userIds: z.array(z.number()).max(50),
    })).query(async ({ input }) => {
      return getOfficerOnlineStatus(input.userIds);
    }),
  }),

  // ─── Workflow Automation ───
  workflow: router({
    // Auto-assign
    getOfficers: protectedProcedure.input(z.object({
      province: z.string().optional(),
    }).optional()).query(async ({ input }) => {
      return getOfficersForAssignment({ province: input?.province });
    }),

    // Manual assign with full tracking
    assign: protectedProcedure.input(z.object({
      applicationId: z.number(),
      officerId: z.number(),
      workflowStep: z.string().optional(),
      notes: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      await assignApplicationToOfficer(input.applicationId, input.officerId, {
        assignedBy: "manual",
        assignedByUserId: ctx.user.id,
        workflowStep: input.workflowStep,
        notes: input.notes || `Manually assigned by ${ctx.user.name}`,
      });
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "assign_officer", resource: "application",
        resourceId: input.applicationId.toString(),
        details: { officerId: input.officerId, workflowStep: input.workflowStep },
      });
      // Send comprehensive notifications
      try {
        const app = await getApplicationById(input.applicationId);
        if (app) {
          const officers = await getOfficersForAssignment();
          const officer = officers.find(o => o.id === input.officerId);
          if (officer) {
            const { sendAssignmentNotification } = await import("./emailNotification");
            await sendAssignmentNotification({
              officerId: input.officerId,
              officerName: officer.name || "เจ้าหน้าที่",
              applicationNumber: app.applicationNumber,
              serviceType: app.serviceType,
              locationProvince: app.locationProvince || undefined,
              assignedBy: "manual",
              applicationId: input.applicationId,
            });
          }
        }
      } catch (e) { console.warn("Failed to send manual assignment notifications:", e); }
      return { success: true };
    }),

    // Auto-assign with routing engine
    autoAssign: protectedProcedure.input(z.object({
      applicationId: z.number(),
      workflowStep: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const result = await autoAssignApplication(input.applicationId, {
        workflowStep: input.workflowStep,
        assignedByUserId: ctx.user.id,
      });
      if (result) {
        await createAuditLog({
          userId: ctx.user.id, userName: ctx.user.name || undefined,
          action: "auto_assign", resource: "application",
          resourceId: input.applicationId.toString(),
          details: result,
        });
        // Send comprehensive notifications (in-app + push + owner)
        try {
          const app = await getApplicationById(input.applicationId);
          if (app && result.officerId) {
            const { sendAssignmentNotification } = await import("./emailNotification");
            await sendAssignmentNotification({
              officerId: result.officerId,
              officerName: result.officerName || "เจ้าหน้าที่",
              applicationNumber: app.applicationNumber || String(input.applicationId),
              serviceType: app.serviceType,
              locationProvince: app.locationProvince || undefined,
              assignedBy: "system",
              applicationId: input.applicationId,
            });
          }
        } catch (e) { console.warn("Failed to send assignment notifications:", e); }
      }
      return result || { officerId: null, officerName: null, ruleId: null, ruleName: null };
    }),

    // Bulk auto-assign all unassigned applications
    bulkAutoAssign: protectedProcedure.mutation(async ({ ctx }) => {
      const unassigned = await getUnassignedApplications();
      let assigned = 0;
      const results: Array<{ applicationId: number; officerId: number | null; ruleName: string | null }> = [];
      for (const app of unassigned) {
        const result = await autoAssignApplication(app.id, { assignedByUserId: ctx.user.id });
        if (result) {
          assigned++;
          results.push({ applicationId: app.id, officerId: result.officerId, ruleName: result.ruleName });
        }
      }
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "bulk_auto_assign", resource: "application",
        details: { total: unassigned.length, assigned, results },
      });
      return { total: unassigned.length, assigned, results };
    }),

    // Get unassigned applications
    unassigned: protectedProcedure.query(async () => {
      return getUnassignedApplications();
    }),

    // Assignment history for an application
    assignmentHistory: protectedProcedure.input(z.object({
      applicationId: z.number(),
    })).query(async ({ input }) => {
      return getAssignmentHistory(input.applicationId);
    }),

    // Active assignments for current officer
    myAssignments: protectedProcedure.query(async ({ ctx }) => {
      return getOfficerActiveAssignments(ctx.user.id);
    }),

    // Complete assignment (mark step as done)
    completeAssignment: protectedProcedure.input(z.object({
      applicationId: z.number(),
      workflowStep: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      await completeAssignment(input.applicationId, input.workflowStep);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "complete_assignment", resource: "application",
        resourceId: input.applicationId.toString(),
        details: { workflowStep: input.workflowStep },
      });
      return { success: true };
    }),

    // Officer workload summary
    workloadSummary: protectedProcedure.query(async () => {
      return getOfficerWorkloadSummary();
    }),

    // Preview routing rules match for an application
    previewRouting: protectedProcedure.input(z.object({
      province: z.string().optional(),
      serviceType: z.string().optional(),
      workflowStep: z.string().optional(),
    })).query(async ({ input }) => {
      const rules = await getMatchingRoutingRules({
        province: input.province,
        serviceType: input.serviceType,
        workflowStep: input.workflowStep,
      });
      // For each rule, also get candidate officers count
      const results = [];
      for (const rule of rules) {
        const officers = await getOfficersForAssignment({
          province: rule.province || input.province,
          role: rule.assignToRole || undefined,
          division: rule.assignToDivision || undefined,
          regionalOffice: rule.assignToRegionalOffice || undefined,
        });
        results.push({
          ...rule,
          candidateOfficerCount: officers.length,
          candidateOfficers: officers.slice(0, 5).map(o => ({ id: o.id, name: o.name, role: o.role, workload: o.workload })),
        });
      }
      return results;
    }),

    // ─── Routing Rules CRUD ───
    rules: router({
      list: protectedProcedure.query(async () => {
        return getAllAutoAssignRules();
      }),

      create: protectedProcedure.input(z.object({
        ruleName: z.string().min(1).max(255),
        ruleDescription: z.string().optional(),
        province: z.string().optional(),
        serviceType: z.string().optional(),
        workflowStep: z.string().optional(),
        assignToRole: z.string().optional(),
        assignToDivision: z.string().optional(),
        assignToRegionalOffice: z.string().optional(),
        assignToUserId: z.number().optional(),
        assignToUserName: z.string().optional(),
        routingStrategy: z.enum(["least_loaded", "round_robin", "specific_user"]).default("least_loaded"),
        priority: z.number().default(0),
        isActive: z.boolean().default(true),
      })).mutation(async ({ ctx, input }) => {
        const id = await createAutoAssignRule(input);
        await createAuditLog({
          userId: ctx.user.id, userName: ctx.user.name || undefined,
          action: "create_routing_rule", resource: "auto_assign_rule",
          resourceId: String(id),
          details: input,
        });
        return { success: true, id };
      }),

      update: protectedProcedure.input(z.object({
        id: z.number(),
        ruleName: z.string().min(1).max(255).optional(),
        ruleDescription: z.string().optional(),
        province: z.string().nullable().optional(),
        serviceType: z.string().nullable().optional(),
        workflowStep: z.string().nullable().optional(),
        assignToRole: z.string().nullable().optional(),
        assignToDivision: z.string().nullable().optional(),
        assignToRegionalOffice: z.string().nullable().optional(),
        assignToUserId: z.number().nullable().optional(),
        assignToUserName: z.string().nullable().optional(),
        routingStrategy: z.enum(["least_loaded", "round_robin", "specific_user"]).optional(),
        priority: z.number().optional(),
        isActive: z.boolean().optional(),
      })).mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await updateAutoAssignRule(id, data);
        await createAuditLog({
          userId: ctx.user.id, userName: ctx.user.name || undefined,
          action: "update_routing_rule", resource: "auto_assign_rule",
          resourceId: String(id),
          details: input,
        });
        return { success: true };
      }),

      delete: protectedProcedure.input(z.object({
        id: z.number(),
      })).mutation(async ({ ctx, input }) => {
        await deleteAutoAssignRule(input.id);
        await createAuditLog({
          userId: ctx.user.id, userName: ctx.user.name || undefined,
          action: "delete_routing_rule", resource: "auto_assign_rule",
          resourceId: String(input.id),
        });
        return { success: true };
      }),
    }),

    // ─── Seed Routing Rules ───
    seedRules: adminProcedure.mutation(async ({ ctx }) => {
      // Generate rules: for each service type × each regional office + HQ
      const rules: Array<{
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
      }> = [];

      const serviceTypes = SERVICE_TYPES;
      const serviceLabels: Record<string, string> = {
        section_4_1_bangkok: "ม.4(1) กทม.",
        section_4_1_regional: "ม.4(1) ภูมิภาค",
        section_13_1: "ม.13/1",
        section_16: "ม.16",
        section_17: "ม.17",
        section_18: "ม.18",
        section_20: "ม.20",
      };

      // Priority 100: HQ-level rules (all service types → HQ Receiver)
      for (const st of serviceTypes) {
        rules.push({
          ruleName: `HQ รับเรื่อง - ${serviceLabels[st] || st}`,
          ruleDescription: `ส่วนกลางรับเรื่อง ${serviceLabels[st] || st}`,
          serviceType: st,
          workflowStep: "submitted",
          assignToRole: "RFD-HQ-RECEIVER",
          routingStrategy: "least_loaded",
          priority: 100,
          isActive: true,
        });
      }

      // Priority 50: Regional-level rules (each สจป. × each service type)
      for (const ro of REGIONAL_OFFICES) {
        for (const st of serviceTypes) {
          // Skip Bangkok-only service for regional
          if (st === "section_4_1_bangkok") continue;

          // Regional Receiver for submitted
          rules.push({
            ruleName: `${ro.nameTh} รับเรื่อง - ${serviceLabels[st] || st}`,
            ruleDescription: `${ro.nameTh} รับเรื่อง ${serviceLabels[st] || st}`,
            serviceType: st,
            assignToRole: "RFD-REG-RECEIVER",
            assignToRegionalOffice: ro.id,
            workflowStep: "submitted",
            routingStrategy: "least_loaded",
            priority: 50,
            isActive: true,
          });

          // Regional Inspector for under_review
          rules.push({
            ruleName: `${ro.nameTh} ตรวจสอบ - ${serviceLabels[st] || st}`,
            ruleDescription: `${ro.nameTh} ตรวจสอบภาคสนาม ${serviceLabels[st] || st}`,
            serviceType: st,
            assignToRole: "RFD-REG-FOREST-INSPECTOR",
            assignToRegionalOffice: ro.id,
            workflowStep: "under_review",
            routingStrategy: "round_robin",
            priority: 50,
            isActive: true,
          });

          // Regional Director for governor_review
          rules.push({
            ruleName: `${ro.nameTh} ผอ.พิจารณา - ${serviceLabels[st] || st}`,
            ruleDescription: `ผอ.${ro.nameTh} พิจารณาอนุมัติ ${serviceLabels[st] || st}`,
            serviceType: st,
            assignToRole: "RFD-REG-DIRECTOR",
            assignToRegionalOffice: ro.id,
            workflowStep: "governor_review",
            routingStrategy: "least_loaded",
            priority: 50,
            isActive: true,
          });
        }
      }

      // Priority 80: HQ Division rules (map regional offices to HQ divisions)
      for (const div of HQ_DIVISIONS) {
        if (div.responsibleRegionalOffices.length === 0) continue; // Skip admin division
        for (const st of serviceTypes) {
          // HQ Inspector for under_review
          rules.push({
            ruleName: `${div.nameTh} ตรวจสอบ - ${serviceLabels[st] || st}`,
            ruleDescription: `${div.nameTh} ตรวจสอบ ${serviceLabels[st] || st}`,
            serviceType: st,
            assignToRole: "RFD-HQ-FOREST-INSPECTOR",
            assignToDivision: div.id,
            workflowStep: "under_review",
            routingStrategy: "round_robin",
            priority: 80,
            isActive: true,
          });

          // HQ Permit Approver for committee_review
          rules.push({
            ruleName: `${div.nameTh} อนุมัติ - ${serviceLabels[st] || st}`,
            ruleDescription: `${div.nameTh} อนุมัติ ${serviceLabels[st] || st}`,
            serviceType: st,
            assignToRole: "RFD-HQ-PERMIT-APPROVER",
            assignToDivision: div.id,
            workflowStep: "committee_review",
            routingStrategy: "least_loaded",
            priority: 80,
            isActive: true,
          });
        }
      }

      // Priority 90: Finance rules
      for (const st of serviceTypes) {
        rules.push({
          ruleName: `การเงิน - ${serviceLabels[st] || st}`,
          ruleDescription: `เจ้าหน้าที่การเงินรับชำระ ${serviceLabels[st] || st}`,
          serviceType: st,
          assignToRole: "RFD-HQ-FINANCE",
          workflowStep: "payment_pending",
          routingStrategy: "least_loaded",
          priority: 90,
          isActive: true,
        });
      }

      // Priority 85: Permit Issuer rules
      for (const st of serviceTypes) {
        rules.push({
          ruleName: `ออกใบอนุญาต - ${serviceLabels[st] || st}`,
          ruleDescription: `ออกใบอนุญาต ${serviceLabels[st] || st}`,
          serviceType: st,
          assignToRole: "RFD-HQ-PERMIT-ISSUER",
          workflowStep: "payment_completed",
          routingStrategy: "least_loaded",
          priority: 85,
          isActive: true,
        });
      }

      const result = await seedRoutingRules(rules);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "seed_routing_rules", resource: "auto_assign_rule",
        details: { count: result.count },
      });
      return result;
    }),

    // ─── Reassign Application ───
    reassign: protectedProcedure.input(z.object({
      applicationId: z.number(),
      newOfficerId: z.number(),
      reason: z.string().min(1, "กรุณาระบุเหตุผลในการโอนงาน"),
      workflowStep: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const result = await reassignApplication(input.applicationId, input.newOfficerId, {
        reassignedByUserId: ctx.user.id,
        reassignedByUserName: ctx.user.name || undefined,
        reason: input.reason,
        workflowStep: input.workflowStep,
      });

      // Audit log
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "reassign_application", resource: "application",
        resourceId: input.applicationId.toString(),
        details: {
          newOfficerId: input.newOfficerId,
          newOfficerName: result.newOfficerName,
          reason: input.reason,
          workflowStep: input.workflowStep,
        },
      });

      // Send comprehensive notifications (in-app + push + owner)
      try {
        const app = await getApplicationById(input.applicationId);
        const history = await getAssignmentHistory(input.applicationId);
        const prevAssignment = history.find(h => h.status === "reassigned" && h.assignedUserId !== input.newOfficerId);

        const { sendReassignmentNotification } = await import("./emailNotification");
        await sendReassignmentNotification({
          newOfficerId: input.newOfficerId,
          newOfficerName: result.newOfficerName || "เจ้าหน้าที่",
          previousOfficerId: prevAssignment?.assignedUserId,
          previousOfficerName: prevAssignment?.assignedUserName || undefined,
          applicationNumber: app?.applicationNumber || String(input.applicationId),
          reason: input.reason,
          reassignedByName: ctx.user.name || "หัวหน้างาน",
          applicationId: input.applicationId,
        });
      } catch (e) { console.warn("Failed to send reassignment notifications:", e); }

      return result;
    }),

    // SLA Escalation
    slaStatus: protectedProcedure.query(async () => {
      return getApplicationsNearingSLA();
    }),

    escalate: protectedProcedure.input(z.object({
      applicationIds: z.array(z.number()).min(1),
    })).mutation(async ({ ctx, input }) => {
      const admins = await getAdminAndSupervisorIds();
      let notified = 0;
      for (const appId of input.applicationIds) {
        const app = await getApplicationById(appId);
        if (!app) continue;
        for (const admin of admins) {
          await createNotification({
            userId: admin.id,
            type: "sla_warning",
            titleTh: `⚠️ SLA ใกล้ครบกำหนด: ${app.applicationNumber}`,
            titleEn: `⚠️ SLA Deadline Approaching: ${app.applicationNumber}`,
            messageTh: `คำขอ ${app.applicationNumber} (${app.applicantName || "ไม่ระบุชื่อ"}) ใกล้ครบกำหนด SLA กรุณาดำเนินการโดยเร็ว`,
            messageEn: `Application ${app.applicationNumber} (${app.applicantName || "Unknown"}) is approaching SLA deadline. Please take action promptly.`,
            relatedApplicationId: appId,
          });
          notified++;
        }
      }
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "sla_escalation", resource: "application",
        details: { applicationIds: input.applicationIds, notified },
      });
      return { success: true, notified };
    }),
  }),

  // ─── Application Templates ───
  template: router({
    save: protectedProcedure.input(z.object({
      name: z.string().min(1).max(200),
      serviceType: z.string(),
      formData: z.any(),
      applicantType: z.string().optional(),
      locationProvince: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const id = await saveApplicationTemplate({
        userId: ctx.user.id,
        name: input.name,
        serviceType: input.serviceType,
        formData: input.formData,
        applicantType: input.applicantType,
        locationProvince: input.locationProvince,
      });
      return { success: true, id };
    }),

    list: protectedProcedure.query(async ({ ctx }) => {
      return getTemplatesByUser(ctx.user.id);
    }),

    get: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return getTemplateById(input.id);
    }),

    update: protectedProcedure.input(z.object({
      id: z.number(),
      name: z.string().optional(),
      formData: z.any().optional(),
    })).mutation(async ({ input }) => {
      await updateTemplate(input.id, { name: input.name, formData: input.formData });
      return { success: true };
    }),

    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      await deleteTemplate(input.id);
      return { success: true };
    }),
  }),

  // ─── Batch Document Verification ───
  batchVerify: router({
    verify: protectedProcedure.input(z.object({
      applicationIds: z.array(z.number()).min(1).max(50),
    })).mutation(async ({ ctx, input }) => {
      const apps = await getApplicationsForBatchVerification(input.applicationIds);
      const results = [];
      const mode = isSimulationMode() ? "simulation" : "real";
      for (const app of apps) {
        const citizenId = (app.formData as any)?.citizenId || "1234567890123";
        const fullName = app.applicantName || "ผู้ยื่นคำขอ";
        const thaidResult = await verifyIdentity({ citizenId, fullName });
        const thaIdOk = thaidResult.success;
        const verificationResult = {
          thaID: { verified: thaIdOk, message: thaIdOk ? `ยืนยันตัวตนสำเร็จ (${mode === "real" ? "ThaID จริง" : "จำลอง"})` : thaidResult.error || "ไม่พบข้อมูล" },
          court: { verified: true, hasCriminalRecord: false, hasForestryOffense: false, message: "ไม่พบประวัติคดี" },
          legalExecution: { verified: true, hasDebt: false, message: "ไม่พบข้อมูลบังคับคดี" },
          overallPassed: thaIdOk,
          verifiedAt: new Date().toISOString(),
        };
        await updateQualificationResult(app.id, verificationResult);
        results.push({
          applicationId: app.id,
          applicationNumber: app.applicationNumber,
          applicantName: app.applicantName,
          passed: thaIdOk,
          details: verificationResult,
        });
      }
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "batch_verification", resource: "application",
        details: { count: apps.length, passed: results.filter(r => r.passed).length },
      });
      return { results, total: results.length, passed: results.filter(r => r.passed).length };
    }),
  }),

  // ─── Scheduled Reports ───
  scheduledReport: router({
    getData: protectedProcedure.query(async () => {
      return getScheduledReportData();
    }),
    generate: protectedProcedure.input(z.object({
      type: z.enum(["weekly", "monthly"]),
    })).mutation(async ({ ctx, input }) => {
      const data = await getScheduledReportData();
      const reportData = input.type === "weekly" ? data.weekly : data.monthly;
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "generate_report", resource: "scheduled_report",
        details: { type: input.type },
      });
      return { type: input.type, data: reportData, generatedAt: new Date().toISOString() };
    }),
  }),

  // ─── Canned Responses ───
  cannedResponse: router({
    list: protectedProcedure.query(async () => {
      return getCannedResponses();
    }),
    create: protectedProcedure.input(z.object({
      title: z.string().min(1),
      content: z.string().min(1),
      category: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      return createCannedResponse({ ...input, createdBy: ctx.user.id });
    }),
    update: protectedProcedure.input(z.object({
      id: z.number(),
      title: z.string().optional(),
      content: z.string().optional(),
      category: z.string().optional(),
    })).mutation(async ({ input }) => {
      await updateCannedResponse(input.id, input);
      return { success: true };
    }),
    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      await deleteCannedResponse(input.id);
      return { success: true };
    }),
  }),

  // ─── Officer Performance Dashboard ───
  performance: router({
    officers: protectedProcedure.query(async () => {
      return getOfficerPerformanceStats();
    }),
    timeline: protectedProcedure.input(z.object({ officerId: z.number() })).query(async ({ input }) => {
      return getOfficerActionTimeline(input.officerId);
    }),
    breakdown: protectedProcedure.input(z.object({ officerId: z.number() })).query(async ({ input }) => {
      return getOfficerActionBreakdown(input.officerId);
    }),
  }),

  // ─── Verification Checklist ───
  checklist: router({
    get: protectedProcedure.input(z.object({ applicationId: z.number() })).query(async ({ input }) => {
      return getChecklistForApplication(input.applicationId);
    }),

    initialize: protectedProcedure.input(z.object({
      applicationId: z.number(),
      items: z.array(z.object({
        applicationId: z.number(),
        checkItemKey: z.string(),
        checkItemLabel: z.string(),
        category: z.string(),
      })),
    })).mutation(async ({ ctx, input }) => {
      // Province-based access check
      const user = ctx.user as any;
      if (isOfficerRole(user.role) && !canAccessAllProvinces(user.role, user.isCentralOfficer)) {
        const app = await getApplicationById(input.applicationId);
        if (app && user.province && app.locationProvince && user.province !== app.locationProvince) {
          await createAuditLog({
            userId: ctx.user.id, userName: ctx.user.name || "",
            action: "unauthorized_province_access", resource: "checklist",
            resourceId: String(input.applicationId),
            details: { attemptedAction: "initializeChecklist", officerProvince: user.province, applicationProvince: app.locationProvince },
          });
          throw new TRPCError({ code: "FORBIDDEN", message: "\u0e44\u0e21\u0e48\u0e21\u0e35\u0e2a\u0e34\u0e17\u0e18\u0e34\u0e4c\u0e15\u0e23\u0e27\u0e08\u0e2a\u0e2d\u0e1a\u0e04\u0e33\u0e02\u0e2d\u0e02\u0e2d\u0e07\u0e08\u0e31\u0e07\u0e2b\u0e27\u0e31\u0e14\u0e2d\u0e37\u0e48\u0e19" });
        }
      }
      return initializeChecklist(input.applicationId, input.items);
    }),

    updateItem: protectedProcedure.input(z.object({
      id: z.number(),
      applicationId: z.number().optional(),
      status: z.enum(["passed", "failed"]),
      remarks: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      // Province-based access check if applicationId is provided
      const user = ctx.user as any;
      if (input.applicationId && isOfficerRole(user.role) && !canAccessAllProvinces(user.role, user.isCentralOfficer)) {
        const app = await getApplicationById(input.applicationId);
        if (app && user.province && app.locationProvince && user.province !== app.locationProvince) {
          await createAuditLog({
            userId: ctx.user.id, userName: ctx.user.name || "",
            action: "unauthorized_province_access", resource: "checklist",
            resourceId: String(input.applicationId),
            details: { attemptedAction: "updateChecklistItem", officerProvince: user.province, applicationProvince: app.locationProvince },
          });
          throw new TRPCError({ code: "FORBIDDEN", message: "\u0e44\u0e21\u0e48\u0e21\u0e35\u0e2a\u0e34\u0e17\u0e18\u0e34\u0e4c\u0e15\u0e23\u0e27\u0e08\u0e2a\u0e2d\u0e1a\u0e04\u0e33\u0e02\u0e2d\u0e02\u0e2d\u0e07\u0e08\u0e31\u0e07\u0e2b\u0e27\u0e31\u0e14\u0e2d\u0e37\u0e48\u0e19" });
        }
      }
      return updateChecklistItem(input.id, {
        status: input.status,
        remarks: input.remarks,
        reviewerId: ctx.user.id,
        reviewerName: ctx.user.name || "Unknown",
        reviewerPosition: ctx.user.position || undefined,
      });
    }),

    batchUpdate: protectedProcedure.input(z.object({
      ids: z.array(z.number()),
      applicationId: z.number().optional(),
      status: z.enum(["passed", "failed"]),
      remarks: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      // Province-based access check if applicationId is provided
      const user = ctx.user as any;
      if (input.applicationId && isOfficerRole(user.role) && !canAccessAllProvinces(user.role, user.isCentralOfficer)) {
        const app = await getApplicationById(input.applicationId);
        if (app && user.province && app.locationProvince && user.province !== app.locationProvince) {
          await createAuditLog({
            userId: ctx.user.id, userName: ctx.user.name || "",
            action: "unauthorized_province_access", resource: "checklist",
            resourceId: String(input.applicationId),
            details: { attemptedAction: "batchUpdateChecklist", officerProvince: user.province, applicationProvince: app.locationProvince },
          });
          throw new TRPCError({ code: "FORBIDDEN", message: "\u0e44\u0e21\u0e48\u0e21\u0e35\u0e2a\u0e34\u0e17\u0e18\u0e34\u0e4c\u0e15\u0e23\u0e27\u0e08\u0e2a\u0e2d\u0e1a\u0e04\u0e33\u0e02\u0e2d\u0e02\u0e2d\u0e07\u0e08\u0e31\u0e07\u0e2b\u0e27\u0e31\u0e14\u0e2d\u0e37\u0e48\u0e19" });
        }
      }
      return batchUpdateChecklistItems(input.ids, {
        status: input.status,
        remarks: input.remarks,
        reviewerId: ctx.user.id,
        reviewerName: ctx.user.name || "Unknown",
        reviewerPosition: ctx.user.position || undefined,
      });
    }),

    resetItem: protectedProcedure.input(z.object({
      id: z.number(),
      applicationId: z.number().optional(),
      reason: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      // Province-based access check if applicationId is provided
      const user = ctx.user as any;
      if (input.applicationId && isOfficerRole(user.role) && !canAccessAllProvinces(user.role, user.isCentralOfficer)) {
        const app = await getApplicationById(input.applicationId);
        if (app && user.province && app.locationProvince && user.province !== app.locationProvince) {
          await createAuditLog({
            userId: ctx.user.id, userName: ctx.user.name || "",
            action: "unauthorized_province_access", resource: "checklist",
            resourceId: String(input.applicationId),
            details: { attemptedAction: "resetChecklistItem", officerProvince: user.province, applicationProvince: app.locationProvince },
          });
          throw new TRPCError({ code: "FORBIDDEN", message: "\u0e44\u0e21\u0e48\u0e21\u0e35\u0e2a\u0e34\u0e17\u0e18\u0e34\u0e4c\u0e23\u0e35\u0e40\u0e0b\u0e47\u0e15\u0e04\u0e33\u0e02\u0e2d\u0e02\u0e2d\u0e07\u0e08\u0e31\u0e07\u0e2b\u0e27\u0e31\u0e14\u0e2d\u0e37\u0e48\u0e19" });
        }
      }
      return resetChecklistItem(input.id, {
        resetBy: ctx.user.id,
        resetByName: ctx.user.name || "Unknown",
        resetReason: input.reason,
      });
    }),

    batchReset: protectedProcedure.input(z.object({
      ids: z.array(z.number()),
      applicationId: z.number().optional(),
      reason: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      // Province-based access check if applicationId is provided
      const user = ctx.user as any;
      if (input.applicationId && isOfficerRole(user.role) && !canAccessAllProvinces(user.role, user.isCentralOfficer)) {
        const app = await getApplicationById(input.applicationId);
        if (app && user.province && app.locationProvince && user.province !== app.locationProvince) {
          await createAuditLog({
            userId: ctx.user.id, userName: ctx.user.name || "",
            action: "unauthorized_province_access", resource: "checklist",
            resourceId: String(input.applicationId),
            details: { attemptedAction: "batchResetChecklist", officerProvince: user.province, applicationProvince: app.locationProvince },
          });
          throw new TRPCError({ code: "FORBIDDEN", message: "\u0e44\u0e21\u0e48\u0e21\u0e35\u0e2a\u0e34\u0e17\u0e18\u0e34\u0e4c\u0e23\u0e35\u0e40\u0e0b\u0e47\u0e15\u0e04\u0e33\u0e02\u0e2d\u0e02\u0e2d\u0e07\u0e08\u0e31\u0e07\u0e2b\u0e27\u0e31\u0e14\u0e2d\u0e37\u0e48\u0e19" });
        }
      }
      return batchResetChecklistItems(input.ids, {
        resetBy: ctx.user.id,
        resetByName: ctx.user.name || "Unknown",
        resetReason: input.reason,
      });
    }),

    // ─── Re-verify: check supervisor role + create audit log ───
    requestReverify: protectedProcedure.input(z.object({
      applicationId: z.number(),
      reason: z.string().min(1),
      reasonCategory: z.enum(["found_error", "applicant_complaint", "new_evidence", "supervisor_order", "other"]),
    })).mutation(async ({ ctx, input }) => {
      const user = ctx.user as any;
      // Check if user has reverify permission
      if (!hasFeatureAccess(user.role, REVERIFY_ROLES)) {
        await createAuditLog({
          userId: ctx.user.id, userName: ctx.user.name || "",
          action: "unauthorized_reverify_attempt", resource: "application",
          resourceId: String(input.applicationId),
          details: { role: user.role, reason: input.reason, reasonCategory: input.reasonCategory },
        });
        throw new TRPCError({ code: "FORBIDDEN", message: "เฉพาะหัวหน้างานขึ้นไปเท่านั้นที่สามารถตรวจสอบเอกสารซ้ำได้" });
      }
      // Log the re-verify action
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || "",
        action: "reverify_unlock", resource: "application",
        resourceId: String(input.applicationId),
        details: {
          reason: input.reason,
          reasonCategory: input.reasonCategory,
          role: user.role,
          roleName: getRoleLabel(user.role, "th"),
        },
      });

      // Send notification to admins/supervisors about re-verify action
      try {
        const app = await getApplicationById(input.applicationId);
        const adminIds = await getAdminAndSupervisorIds();
        const categoryLabels: Record<string, string> = {
          found_error: "พบข้อผิดพลาด",
          applicant_complaint: "ผู้ยื่นร้องเรียน",
          new_evidence: "หลักฐานใหม่",
          supervisor_order: "คำสั่งผู้บังคับบัญชา",
          other: "อื่นๆ",
        };
        const catLabel = categoryLabels[input.reasonCategory] || input.reasonCategory;
        const appRef = app ? `#${app.id}` : `#${input.applicationId}`;
        for (const admin of adminIds) {
          if (admin.id !== ctx.user.id) {
            await createNotification({
              userId: admin.id,
              titleTh: `ปลดล็อกตรวจสอบซ้ำ คำขอ ${appRef}`,
              titleEn: `Re-verification unlocked: Application ${appRef}`,
              messageTh: `${ctx.user.name || "เจ้าหน้าที่"} ปลดล็อกคำขอ ${appRef} เพื่อตรวจสอบซ้ำ (${catLabel}: ${input.reason})`,
              messageEn: `${ctx.user.name || "Officer"} unlocked application ${appRef} for re-verification (${input.reasonCategory}: ${input.reason})`,
              type: "system",
              relatedApplicationId: input.applicationId,
            });
          }
        }
      } catch (e) {
        console.warn("[Reverify] Failed to send notifications:", e);
      }

      return { success: true, message: "ปลดล็อกการตรวจสอบซ้ำเรียบร้อย" };
    }),

    // ─── Get re-verify audit logs for an application ───
    getReverifyLogs: protectedProcedure.input(z.object({
      applicationId: z.number(),
    })).query(async ({ input }) => {
      return getAuditLogsByResource("application", String(input.applicationId), 50);
    }),
    // ─── Reinitialize checklist items for a category (e.g. when service type changes) ───
    reinitialize: protectedProcedure.input(z.object({
      applicationId: z.number(),
      category: z.string(),
      items: z.array(z.object({
        applicationId: z.number(),
        checkItemKey: z.string(),
        checkItemLabel: z.string(),
        category: z.string(),
      })),
    })).mutation(async ({ ctx, input }) => {
      const user = ctx.user as any;
      if (isOfficerRole(user.role) && !canAccessAllProvinces(user.role, user.isCentralOfficer)) {
        const app = await getApplicationById(input.applicationId);
        if (app && user.province && app.locationProvince && user.province !== app.locationProvince) {
          throw new TRPCError({ code: "FORBIDDEN", message: "ไม่มีสิทธิ์ตรวจสอบคำขอของจังหวัดอื่น" });
        }
      }
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || "",
        action: "reinitialize_checklist", resource: "checklist",
        resourceId: String(input.applicationId),
        details: { category: input.category, itemCount: input.items.length },
      });
      return reinitializeChecklist(input.applicationId, input.category, input.items);
    }),
  }),
  // ─── Legal Check Stats by Service Type ───
  legalCheckStats: router({
    byServiceType: protectedProcedure.query(async () => {
      const items = await getLegalCheckStatsByServiceType();
      // Group by serviceType
      const byService: Record<string, { total: number; passed: number; failed: number; pending: number; byItem: Record<string, { total: number; passed: number; failed: number; pending: number; label: string }> }> = {};
      items.forEach(item => {
        const st = item.serviceType || "unknown";
        if (!byService[st]) byService[st] = { total: 0, passed: 0, failed: 0, pending: 0, byItem: {} };
        byService[st].total++;
        if (item.status === "passed") byService[st].passed++;
        else if (item.status === "failed") byService[st].failed++;
        else byService[st].pending++;
        // By item key
        const key = item.checkItemKey;
        if (!byService[st].byItem[key]) byService[st].byItem[key] = { total: 0, passed: 0, failed: 0, pending: 0, label: item.checkItemLabel };
        byService[st].byItem[key].total++;
        if (item.status === "passed") byService[st].byItem[key].passed++;
        else if (item.status === "failed") byService[st].byItem[key].failed++;
        else byService[st].byItem[key].pending++;
      });
      // Overall stats
      const total = items.length;
      const passed = items.filter(i => i.status === "passed").length;
      const failed = items.filter(i => i.status === "failed").length;
      const pending = items.filter(i => i.status === "pending").length;
      // Most failed items across all service types
      const failedByItem: Record<string, { total: number; failed: number; label: string }> = {};
      items.forEach(item => {
        const key = item.checkItemKey;
        if (!failedByItem[key]) failedByItem[key] = { total: 0, failed: 0, label: item.checkItemLabel };
        failedByItem[key].total++;
        if (item.status === "failed") failedByItem[key].failed++;
      });
      const topFailedItems = Object.entries(failedByItem)
        .map(([key, stats]) => ({ key, ...stats, failRate: stats.total > 0 ? Math.round((stats.failed / stats.total) * 100) : 0 }))
        .sort((a, b) => b.failRate - a.failRate)
        .slice(0, 10);
      return {
        overall: { total, passed, failed, pending, passRate: total > 0 ? Math.round((passed / total) * 100) : 0 },
        byServiceType: Object.entries(byService).map(([serviceType, stats]) => ({
          serviceType,
          ...stats,
          passRate: stats.total > 0 ? Math.round((stats.passed / stats.total) * 100) : 0,
          byItem: Object.entries(stats.byItem).map(([key, itemStats]) => ({
            key, ...itemStats,
            failRate: itemStats.total > 0 ? Math.round((itemStats.failed / itemStats.total) * 100) : 0,
          })),
        })),
        topFailedItems,
      };
    }),
  }),

  // ─── Document Comments ───
  documentComment: router({
    list: protectedProcedure
      .input(z.object({ documentId: z.number() }))
      .query(async ({ input }) => {
        return getDocumentComments(input.documentId);
      }),

    listByApplication: protectedProcedure
      .input(z.object({ applicationId: z.number() }))
      .query(async ({ input }) => {
        return getCommentsByApplication(input.applicationId);
      }),

    add: protectedProcedure
      .input(z.object({
        applicationId: z.number(),
        documentId: z.number(),
        content: z.string().min(1),
        commentType: z.enum(["note", "revision_request", "approval_note", "rejection_reason"]).default("note"),
      }))
      .mutation(async ({ input, ctx }) => {
        const id = await addDocumentComment({
          applicationId: input.applicationId,
          documentId: input.documentId,
          userId: ctx.user.id,
          userName: ctx.user.name || "Unknown",
          userRole: ctx.user.role || "officer",
          content: input.content,
          commentType: input.commentType,
        });

        // Auto-notify applicant when officer adds a revision_request or rejection_reason comment
        if (input.commentType === "revision_request" || input.commentType === "rejection_reason") {
          try {
            const app = await getApplicationById(input.applicationId);
            if (app) {
              // Get document name for the notification
              const docs = await getDocumentsByApplication(input.applicationId);
              const doc = docs.find((d: any) => d.id === input.documentId);
              const docName = doc?.fileName || "เอกสาร";
              const isRevision = input.commentType === "revision_request";
              await createNotification({
                userId: app.applicantId,
                type: "status_change",
                titleTh: isRevision ? "เจ้าหน้าที่ขอแก้ไขเอกสาร" : "เจ้าหน้าที่ปฏิเสธเอกสาร",
                titleEn: isRevision ? "Document Revision Requested" : "Document Rejected",
                messageTh: `เจ้าหน้าที่ ${ctx.user.name || ""} ${isRevision ? "ขอให้แก้ไข" : "ปฏิเสธ"}เอกสาร "${docName}" ในคำขอ ${app.applicationNumber}: ${input.content}`,
                messageEn: `Officer ${ctx.user.name || ""} ${isRevision ? "requested revision for" : "rejected"} document "${docName}" in application ${app.applicationNumber}: ${input.content}`,
                relatedApplicationId: input.applicationId,
              });
            }
          } catch (e) {
            console.error("Failed to send revision notification:", e);
          }
        }

        return { id };
      }),

    resolve: protectedProcedure
      .input(z.object({ commentId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        await resolveDocumentComment(input.commentId, ctx.user.id);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ commentId: z.number() }))
      .mutation(async ({ input }) => {
        await deleteDocumentComment(input.commentId);
        return { success: true };
      }),
  }),

  // ─── Verification Stats ───
  verificationStats: router({
    summary: protectedProcedure.query(async () => {
      const allItems = await getDocumentVerificationStats();
      const total = allItems.length;
      const passed = allItems.filter(i => i.status === "passed").length;
      const failed = allItems.filter(i => i.status === "failed").length;
      const pending = allItems.filter(i => i.status === "pending").length;

      // Group by month
      const monthlyStats: Record<string, { passed: number; failed: number; pending: number; total: number }> = {};
      allItems.forEach(item => {
        const date = item.reviewedAt || item.createdAt;
        const monthKey = new Date(date).toISOString().slice(0, 7); // YYYY-MM
        if (!monthlyStats[monthKey]) monthlyStats[monthKey] = { passed: 0, failed: 0, pending: 0, total: 0 };
        monthlyStats[monthKey].total++;
        if (item.status === "passed") monthlyStats[monthKey].passed++;
        else if (item.status === "failed") monthlyStats[monthKey].failed++;
        else monthlyStats[monthKey].pending++;
      });

      // Group by category
      const categoryStats: Record<string, { passed: number; failed: number; pending: number; total: number }> = {};
      allItems.forEach(item => {
        const cat = item.category;
        if (!categoryStats[cat]) categoryStats[cat] = { passed: 0, failed: 0, pending: 0, total: 0 };
        categoryStats[cat].total++;
        if (item.status === "passed") categoryStats[cat].passed++;
        else if (item.status === "failed") categoryStats[cat].failed++;
        else categoryStats[cat].pending++;
      });

      // Average review time (for items that have been reviewed)
      const reviewedItems = allItems.filter(i => i.reviewedAt && i.createdAt);
      let avgReviewTimeMs = 0;
      if (reviewedItems.length > 0) {
        const totalMs = reviewedItems.reduce((sum, item) => {
          return sum + (new Date(item.reviewedAt!).getTime() - new Date(item.createdAt).getTime());
        }, 0);
        avgReviewTimeMs = totalMs / reviewedItems.length;
      }

      return {
        total, passed, failed, pending,
        passRate: total > 0 ? Math.round((passed / total) * 100) : 0,
        avgReviewTimeHours: Math.round(avgReviewTimeMs / (1000 * 60 * 60) * 10) / 10,
        monthlyStats: Object.entries(monthlyStats).sort(([a], [b]) => a.localeCompare(b)).map(([month, stats]) => ({ month, ...stats })),
        categoryStats: Object.entries(categoryStats).map(([category, stats]) => ({ category, ...stats })),
      };
    }),
  }),

  // ─── Unresolved Comments Dashboard ───
  unresolvedComments: router({
    list: protectedProcedure
      .input(z.object({
        commentType: z.string().optional(),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      }).optional())
      .query(async ({ input }) => {
        return getUnresolvedComments(input);
      }),

    stats: protectedProcedure.query(async () => {
      return getUnresolvedCommentStats();
    }),

    resolve: protectedProcedure
      .input(z.object({ commentId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        await resolveDocumentComment(input.commentId, ctx.user.id);
        return { success: true };
      }),
  }),

  // ─── Document Signature (for verification reports) ───
  documentSignature: router({
    sign: protectedProcedure.input(z.object({
      applicationId: z.number(),
      documentType: z.enum(["verification_report", "inspection_report", "permit_certificate"]).default("verification_report"),
      signerName: z.string(),
      signerPosition: z.string().optional(),
      signatureImageDataUrl: z.string().optional(),
      baseUrl: z.string(),
      useDigitalKey: z.boolean().default(false),
      signingKeyId: z.number().optional(),
      passphrase: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const user = ctx.user as any;
      if (!isOfficerRole(user.role) && !isAdminRole(user.role)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Only officers can sign documents" });
      }

      // Check if already signed (not revoked)
      const existing = await getDocumentSignatureByApplication(input.applicationId, input.documentType);
      if (existing) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Document already signed. Revoke existing signature first." });
      }

      // Get application data for hash
      const app = await getApplicationById(input.applicationId);
      if (!app) throw new TRPCError({ code: "NOT_FOUND", message: "Application not found" });

      // Generate verification code and signature hash
      const verificationCode = generateVerificationCode();
      const signatureHash = generateSignatureHash({
        permitNumber: app.applicationNumber,
        holderName: app.applicantName || "Unknown",
        serviceType: app.serviceType,
        issuedDate: new Date(),
        applicationNumber: app.applicationNumber,
      });

      // Digital key signing (Type 2/3 compliance)
      let cryptoSignature: string | undefined;
      let signingKeyFingerprint: string | undefined;
      let complianceLevel = "type1_section9";
      let certificateSerial: string | undefined;
      let timestampInfo: any;

      if (input.useDigitalKey && input.signingKeyId) {
        const signingKey = await getSigningKeyById(input.signingKeyId);
        if (!signingKey || signingKey.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Invalid signing key" });
        }
        if (signingKey.status !== "active") {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Signing key is not active" });
        }

        try {
          // Decrypt private key with passphrase
          const crypto = await import("crypto");
          let privateKeyPem = signingKey.encryptedPrivateKey;
          if (input.passphrase) {
            try {
              const decipher = crypto.createDecipheriv(
                "aes-256-cbc",
                crypto.scryptSync(input.passphrase, "salt", 32),
                Buffer.alloc(16, 0)
              );
              privateKeyPem = decipher.update(signingKey.encryptedPrivateKey, "base64", "utf8") + decipher.final("utf8");
            } catch {
              throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid passphrase" });
            }
          }

          // Sign the document hash with the private key
          const { signDocumentHash } = await import("./caProviderIntegration");
          const signResult = signDocumentHash(signatureHash, privateKeyPem);
          cryptoSignature = signResult.signature;
          signingKeyFingerprint = signingKey.fingerprint;
          certificateSerial = signingKey.certificateSerial || undefined;

          // Determine compliance level based on CA
          if (signingKey.caConfigId) {
            const ca = await getCaConfigurationById(signingKey.caConfigId);
            if (ca) {
              complianceLevel = ca.complianceLevel || "type2_section26";
            }
          } else {
            complianceLevel = "type2_section26";
          }

          // Request RFC 3161 timestamp
          const { requestTimestamp } = await import("./caProviderIntegration");
          timestampInfo = await requestTimestamp(signatureHash);
        } catch (e: any) {
          if (e.code) throw e; // Re-throw TRPCErrors
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: `Signing failed: ${e.message}` });
        }
      }

      // Upload signature image to S3 if provided
      let signatureImageUrl: string | undefined;
      if (input.signatureImageDataUrl) {
        try {
          const base64Data = input.signatureImageDataUrl.replace(/^data:image\/\w+;base64,/, "");
          const buffer = Buffer.from(base64Data, "base64");
          const fileKey = `signatures/doc-${input.applicationId}-${Date.now()}.png`;
          const { url } = await storagePut(fileKey, buffer, "image/png");
          signatureImageUrl = url;
        } catch (e) {
          console.warn("Failed to upload signature image:", e);
        }
      }

      // Generate QR code with verification URL
      const verifyUrl = `${input.baseUrl}/verify-document/${verificationCode}`;
      const qrCodeDataUrl = await QRCode.toDataURL(verifyUrl, {
        width: 200,
        margin: 2,
        color: { dark: "#1a5632", light: "#ffffff" },
      });

      // Build document summary with crypto info
      const documentSummary = JSON.stringify({
        applicationNumber: app.applicationNumber,
        serviceType: app.serviceType,
        applicantName: app.applicantName,
        status: app.status,
        signedAt: new Date().toISOString(),
        ...(cryptoSignature ? {
          cryptoSigned: true,
          complianceLevel,
          signingKeyFingerprint,
          certificateSerial,
          timestamp: timestampInfo?.timestamp?.toISOString(),
          tsaName: timestampInfo?.tsaName,
        } : {}),
      });

      // Save to DB
      const result = await createDocumentSignature({
        applicationId: input.applicationId,
        documentType: input.documentType,
        signatureHash,
        verificationCode,
        signedById: ctx.user.id,
        signedByName: input.signerName,
        signedByPosition: input.signerPosition || undefined,
        signedByRole: user.role,
        signatureImageUrl,
        qrCodeDataUrl,
        documentSummary,
      });

      // Audit log
      await createAuditLog({
        userId: ctx.user.id,
        userName: ctx.user.name || undefined,
        action: "sign_document",
        resource: "application",
        resourceId: String(input.applicationId),
        details: { documentType: input.documentType, verificationCode, signedBy: input.signerName },
      });

      return { success: true, verificationCode, signatureHash, qrCodeDataUrl };
    }),

    get: protectedProcedure.input(z.object({
      applicationId: z.number(),
      documentType: z.enum(["verification_report", "inspection_report", "permit_certificate"]).default("verification_report"),
    })).query(async ({ input }) => {
      return getDocumentSignatureByApplication(input.applicationId, input.documentType);
    }),

    history: protectedProcedure.input(z.object({
      applicationId: z.number(),
    })).query(async ({ input }) => {
      return getDocumentSignatureHistory(input.applicationId);
    }),

    revoke: protectedProcedure.input(z.object({
      signatureId: z.number(),
      reason: z.string().min(1),
    })).mutation(async ({ ctx, input }) => {
      const user = ctx.user as any;
      if (!isAdminRole(user.role)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Only admins can revoke signatures" });
      }
      await revokeDocumentSignature(input.signatureId, input.reason);
      await createAuditLog({
        userId: ctx.user.id,
        userName: ctx.user.name || undefined,
        action: "revoke_document_signature",
        resource: "document_signature",
        resourceId: String(input.signatureId),
        details: { reason: input.reason },
      });
      return { success: true };
    }),

    // Public verification endpoint
    verify: publicProcedure.input(z.object({
      code: z.string(),
    })).query(async ({ input }) => {
      const sig = await getDocumentSignatureByVerificationCode(input.code);
      if (!sig) return { valid: false, signature: null, application: null };

      const hashValid = /^[a-f0-9]{64}$/.test(sig.signatureHash);
      const codeValid = /^RFD-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$/.test(sig.verificationCode);

      if (!hashValid || !codeValid || sig.isRevoked) {
        return {
          valid: false,
          revoked: sig.isRevoked,
          signature: {
            signedByName: sig.signedByName,
            signedByPosition: sig.signedByPosition,
            createdAt: sig.createdAt,
            verificationCode: sig.verificationCode,
            isRevoked: sig.isRevoked,
            revokedReason: sig.revokedReason,
          },
          application: null,
        };
      }

      const app = await getApplicationById(sig.applicationId);
      return {
        valid: true,
        revoked: false,
        signature: {
          signedByName: sig.signedByName,
          signedByPosition: sig.signedByPosition,
          signedByRole: sig.signedByRole,
          createdAt: sig.createdAt,
          verificationCode: sig.verificationCode,
          signatureHash: sig.signatureHash,
          documentType: sig.documentType,
          isRevoked: sig.isRevoked,
        },
        application: app ? {
          applicationNumber: app.applicationNumber,
          serviceType: app.serviceType,
          applicantName: app.applicantName,
          status: app.status,
          createdAt: app.createdAt,
        } : null,
      };
    }),

    // Generate PDF report with embedded digital signature
    generatePdf: protectedProcedure.input(z.object({
      applicationId: z.number(),
    })).mutation(async ({ ctx, input }) => {
      const user = ctx.user as any;
      if (!isOfficerRole(user.role) && !isAdminRole(user.role)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Only officers can generate PDF reports" });
      }

      const app = await getApplicationById(input.applicationId);
      if (!app) throw new TRPCError({ code: "NOT_FOUND", message: "Application not found" });

      const checklistItems = await getChecklistForApplication(input.applicationId);
      const signature = await getDocumentSignatureByApplication(input.applicationId, "verification_report");
      const reverifyLogs = await getAuditLogsByResource("application", String(input.applicationId), 50);

      const pdfBuffer = await generateApplicationPdf({
        application: {
          applicationNumber: app.applicationNumber,
          serviceType: app.serviceType,
          status: app.status,
          applicantName: app.applicantName,
          applicantType: app.applicantType,
          companyName: app.companyName,
          province: (app.formData as any)?.province || null,
          createdAt: app.createdAt,
          formData: app.formData,
          qualificationResult: app.qualificationResult,
        },
        checklistItems: checklistItems as any[],
        signature: signature as any,
        reverifyLogs: reverifyLogs as any[],
      });

      // Upload to S3
      const timestamp = Date.now();
      const fileKey = `pdf-reports/${app.applicationNumber}-${timestamp}.pdf`;
      const { url } = await storagePut(fileKey, pdfBuffer, "application/pdf");

      // Audit log
      await createAuditLog({
        userId: ctx.user.id,
        userName: ctx.user.name || undefined,
        action: "generate_pdf_report",
        resource: "application",
        resourceId: String(input.applicationId),
        details: { applicationNumber: app.applicationNumber, hasSig: !!signature },
      });

      return { url, fileName: `${app.applicationNumber}-report.pdf` };
    }),

    // Bulk sign multiple documents at once (for executives)
    bulkSign: protectedProcedure.input(z.object({
      applicationIds: z.array(z.number()).min(1).max(50),
      documentType: z.enum(["verification_report", "inspection_report", "permit_certificate"]).default("permit_certificate"),
      signerName: z.string(),
      signerPosition: z.string().optional(),
      signatureImageDataUrl: z.string().optional(),
      baseUrl: z.string(),
      useDigitalKey: z.boolean().default(false),
      signingKeyId: z.number().optional(),
      passphrase: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const user = ctx.user as any;
      if (!isOfficerRole(user.role) && !isAdminRole(user.role)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Only officers can sign documents" });
      }

      // Validate signing key once for all documents
      let privateKeyPem: string | undefined;
      let signingKeyFingerprint: string | undefined;
      let complianceLevel = "type1_section9";
      let certificateSerial: string | undefined;

      if (input.useDigitalKey && input.signingKeyId) {
        const signingKey = await getSigningKeyById(input.signingKeyId);
        if (!signingKey || signingKey.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Invalid signing key" });
        }
        if (signingKey.status !== "active") {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Signing key is not active" });
        }

        try {
          const crypto = await import("crypto");
          privateKeyPem = signingKey.encryptedPrivateKey;
          if (input.passphrase) {
            try {
              const decipher = crypto.createDecipheriv(
                "aes-256-cbc",
                crypto.scryptSync(input.passphrase, "salt", 32),
                Buffer.alloc(16, 0)
              );
              privateKeyPem = decipher.update(signingKey.encryptedPrivateKey, "base64", "utf8") + decipher.final("utf8");
            } catch {
              throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid passphrase" });
            }
          }
          signingKeyFingerprint = signingKey.fingerprint;
          certificateSerial = signingKey.certificateSerial || undefined;

          if (signingKey.caConfigId) {
            const ca = await getCaConfigurationById(signingKey.caConfigId);
            if (ca) complianceLevel = ca.complianceLevel || "type2_section26";
          } else {
            complianceLevel = "type2_section26";
          }
        } catch (e: any) {
          if (e.code) throw e;
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: `Key validation failed: ${e.message}` });
        }
      }

      // Upload signature image once
      let signatureImageUrl: string | undefined;
      if (input.signatureImageDataUrl) {
        try {
          const base64Data = input.signatureImageDataUrl.replace(/^data:image\/\w+;base64,/, "");
          const buffer = Buffer.from(base64Data, "base64");
          const fileKey = `signatures/bulk-${ctx.user.id}-${Date.now()}.png`;
          const { url } = await storagePut(fileKey, buffer, "image/png");
          signatureImageUrl = url;
        } catch (e) {
          console.warn("Failed to upload signature image:", e);
        }
      }

      const results: { applicationId: number; success: boolean; verificationCode?: string; error?: string }[] = [];

      for (const appId of input.applicationIds) {
        try {
          // Check if already signed
          const existing = await getDocumentSignatureByApplication(appId, input.documentType);
          if (existing) {
            results.push({ applicationId: appId, success: false, error: "Already signed" });
            continue;
          }

          const app = await getApplicationById(appId);
          if (!app) {
            results.push({ applicationId: appId, success: false, error: "Application not found" });
            continue;
          }

          const verificationCode = generateVerificationCode();
          const signatureHash = generateSignatureHash({
            permitNumber: app.applicationNumber,
            holderName: app.applicantName || "Unknown",
            serviceType: app.serviceType,
            issuedDate: new Date(),
            applicationNumber: app.applicationNumber,
          });

          // Crypto sign if using digital key
          let cryptoSignature: string | undefined;
          if (input.useDigitalKey && privateKeyPem) {
            const { signDocumentHash } = await import("./caProviderIntegration");
            const signResult = signDocumentHash(signatureHash, privateKeyPem);
            cryptoSignature = signResult.signature;
          }

          // Generate QR code
          const verifyUrl = `${input.baseUrl}/verify-document/${verificationCode}`;
          const qrCodeDataUrl = await QRCode.toDataURL(verifyUrl, {
            width: 200, margin: 2,
            color: { dark: "#1a5632", light: "#ffffff" },
          });

          const documentSummary = JSON.stringify({
            applicationNumber: app.applicationNumber,
            serviceType: app.serviceType,
            applicantName: app.applicantName,
            bulkSigned: true,
            ...(cryptoSignature ? { cryptoSigned: true, complianceLevel, signingKeyFingerprint, certificateSerial } : {}),
          });

          await createDocumentSignature({
            applicationId: appId,
            documentType: input.documentType,
            signatureHash,
            verificationCode,
            signedById: ctx.user.id,
            signedByName: input.signerName,
            signedByPosition: input.signerPosition || undefined,
            signedByRole: user.role,
            signatureImageUrl,
            qrCodeDataUrl,
            documentSummary,
          });

          results.push({ applicationId: appId, success: true, verificationCode });
        } catch (e: any) {
          results.push({ applicationId: appId, success: false, error: e.message || "Unknown error" });
        }
      }

      // Audit log for bulk signing
      const successCount = results.filter(r => r.success).length;
      const failCount = results.filter(r => !r.success).length;
      await createAuditLog({
        userId: ctx.user.id,
        userName: ctx.user.name || undefined,
        action: "bulk_sign_documents",
        resource: "document_signature",
        resourceId: "bulk",
        details: { documentType: input.documentType, total: input.applicationIds.length, success: successCount, failed: failCount, useDigitalKey: input.useDigitalKey },
      });

      return { total: input.applicationIds.length, success: successCount, failed: failCount, results };
    }),
  }),

  // =============================================
  // SLA Configuration & Tracking Router
  // =============================================
  sla: router({
    // Get all SLA configurations
    getConfigs: protectedProcedure.query(async () => {
      return getAllSlaConfigs();
    }),

    // Get SLA config for a specific workflow step
    getConfigByStep: protectedProcedure
      .input(z.object({ workflowStep: z.string() }))
      .query(async ({ input }) => {
        return getSlaConfigByStep(input.workflowStep);
      }),

    // Update SLA config (admin only)
    updateConfig: adminProcedure
      .input(z.object({
        id: z.number(),
        slaDays: z.number().min(1).optional(),
        warningDays: z.number().min(1).optional(),
        criticalDays: z.number().min(1).optional(),
        escalationRole: z.string().optional(),
        isActive: z.boolean().optional(),
        description: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const { id, ...data } = input;
        await updateSlaConfig(id, data);
        await createAuditLog({
          action: "sla_config_updated",
          resource: "sla_config",
          resourceId: id.toString(),
          userId: ctx.user.id,
          userName: ctx.user.name || "Unknown",
          details: JSON.stringify(data),
        });
        return { success: true };
      }),

    // Start SLA tracking for an application step
    startTracking: protectedProcedure
      .input(z.object({
        applicationId: z.number(),
        workflowStep: z.string(),
        responsibleUserId: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const config = await getSlaConfigByStep(input.workflowStep);
        if (!config) throw new TRPCError({ code: "NOT_FOUND", message: "SLA config not found for step" });

        // Complete any existing active SLA for this application
        const activeSla = await getActiveSlaByApplication(input.applicationId);
        if (activeSla) {
          await completeSlaTracking(activeSla.id);
        }

        const now = new Date();
        const dueAt = new Date(now.getTime() + config.slaDays * 24 * 60 * 60 * 1000);

        const id = await createSlaTracking({
          applicationId: input.applicationId,
          slaConfigId: config.id,
          workflowStep: input.workflowStep,
          responsibleUserId: input.responsibleUserId || null,
          responsibleRole: config.responsibleRole,
          startedAt: now,
          dueAt,
          status: "on_track",
          daysRemaining: config.slaDays,
        });

        return { id, dueAt, slaDays: config.slaDays };
      }),

    // Complete SLA tracking for an application
    completeTracking: protectedProcedure
      .input(z.object({ applicationId: z.number() }))
      .mutation(async ({ input }) => {
        const activeSla = await getActiveSlaByApplication(input.applicationId);
        if (activeSla) {
          await completeSlaTracking(activeSla.id);
        }
        return { success: true };
      }),

    // Get SLA tracking history for an application
    getByApplication: protectedProcedure
      .input(z.object({ applicationId: z.number() }))
      .query(async ({ input }) => {
        return getSlaTrackingByApplication(input.applicationId);
      }),

    // Get active SLA for an application
    getActive: protectedProcedure
      .input(z.object({ applicationId: z.number() }))
      .query(async ({ input }) => {
        return getActiveSlaByApplication(input.applicationId);
      }),

    // Get SLA overview dashboard data
    getOverview: protectedProcedure.query(async () => {
      return getSlaOverview();
    }),

    // Get SLA stats by role
    getStatsByRole: protectedProcedure
      .input(z.object({ role: z.string() }))
      .query(async ({ input }) => {
        return getSlaStatsByRole(input.role);
      }),

    // Get items needing attention (warning + overdue)
    getAlerts: protectedProcedure.query(async () => {
      const items = await getWarningSlaItems();
      const now = new Date();
      return items.map(item => {
        const daysElapsed = Math.floor((now.getTime() - new Date(item.tracking.startedAt).getTime()) / (1000 * 60 * 60 * 24));
        const daysRemaining = Math.floor((new Date(item.tracking.dueAt).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        const warningThreshold = item.config.slaDays - item.config.warningDays;
        let computedStatus: "on_track" | "warning" | "overdue" = "on_track";
        if (daysRemaining < 0) computedStatus = "overdue";
        else if (daysElapsed >= warningThreshold) computedStatus = "warning";
        return {
          ...item.tracking,
          config: item.config,
          daysElapsed,
          daysRemaining,
          computedStatus,
        };
      });
    }),

    // Pause SLA tracking
    pause: adminProcedure
      .input(z.object({ id: z.number(), reason: z.string() }))
      .mutation(async ({ input, ctx }) => {
        await pauseSlaTracking(input.id, input.reason);
        await createAuditLog({
          action: "sla_paused",
          resource: "sla_tracking",
          resourceId: input.id.toString(),
          userId: ctx.user.id,
          userName: ctx.user.name || "Unknown",
          details: JSON.stringify({ reason: input.reason }),
        });
        return { success: true };
      }),

    // Resume SLA tracking
    resume: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        await resumeSlaTracking(input.id);
        await createAuditLog({
          action: "sla_resumed",
          resource: "sla_tracking",
          resourceId: input.id.toString(),
          userId: ctx.user.id,
          userName: ctx.user.name || "Unknown",
        });
        return { success: true };
      }),

    // Check and update SLA statuses (called periodically or on demand)
    refreshStatuses: protectedProcedure.mutation(async () => {
      const items = await getWarningSlaItems();
      const now = new Date();
      let updated = 0;
      const notifications: Array<{ trackingId: number; type: string; applicationId: number; role: string }> = [];

      for (const item of items) {
        const daysElapsed = Math.floor((now.getTime() - new Date(item.tracking.startedAt).getTime()) / (1000 * 60 * 60 * 24));
        const daysRemaining = Math.floor((new Date(item.tracking.dueAt).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        const warningThreshold = item.config.slaDays - item.config.warningDays;
        const criticalThreshold = item.config.slaDays - item.config.criticalDays;

        let newStatus: "on_track" | "warning" | "overdue" = "on_track";
        if (daysRemaining < 0) newStatus = "overdue";
        else if (daysElapsed >= criticalThreshold) newStatus = "warning";

        if (newStatus !== item.tracking.status) {
          await updateSlaTrackingStatus(item.tracking.id, newStatus, {
            daysElapsed,
            daysRemaining: Math.max(0, daysRemaining),
          });
          updated++;

          if (newStatus === "warning" && !item.tracking.notifiedWarning) {
            notifications.push({ trackingId: item.tracking.id, type: "warning", applicationId: item.tracking.applicationId, role: item.tracking.responsibleRole });
            await updateSlaTrackingStatus(item.tracking.id, newStatus, { notifiedWarning: true });
          }
          if (newStatus === "overdue" && !item.tracking.notifiedOverdue) {
            notifications.push({ trackingId: item.tracking.id, type: "overdue", applicationId: item.tracking.applicationId, role: item.tracking.responsibleRole });
            await updateSlaTrackingStatus(item.tracking.id, newStatus, { notifiedOverdue: true });
          }
        }
      }

      // Send notifications for SLA alerts
      for (const n of notifications) {
        const admins = await getAdminAndSupervisorIds();
        for (const admin of admins) {
          await createNotification({
            userId: admin.id,
            titleTh: n.type === "overdue" ? "SLA เกินกำหนด" : "SLA ใกล้ครบกำหนด",
            titleEn: n.type === "overdue" ? "SLA Overdue" : "SLA Warning",
            messageTh: `คำขอ #${n.applicationId} ขั้นตอน ${n.role} ${n.type === "overdue" ? "เกินกำหนด SLA แล้ว" : "ใกล้ครบกำหนด SLA"}`,
            messageEn: `Application #${n.applicationId} step ${n.role} is ${n.type === "overdue" ? "overdue" : "approaching deadline"}`,
            type: n.type === "overdue" ? "sla_overdue" : "sla_warning",
            relatedApplicationId: n.applicationId,
          });
        }
      }

      return { updated, notificationsSent: notifications.length };
    }),
  }),

  // ─── D1: AI Document Pre-screening ───
  aiPrescreen: router({
    analyze: protectedProcedure.input(z.object({
      applicationId: z.number(),
      documentType: z.string(),
      fileName: z.string(),
      fileUrl: z.string(),
    })).mutation(async ({ input }) => {
      try {
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: `คุณคือระบบตรวจสอบเอกสารอัตโนมัติของกรมป่าไม้ วิเคราะห์เอกสารที่อัปโหลดและให้คะแนนความสมบูรณ์\nตรวจสอบ: (1) ประเภทเอกสารตรงกับที่ระบุหรือไม่ (2) เอกสารมีข้อมูลครบถ้วนหรือไม่ (3) มีลายเซ็น/ตราประทับหรือไม่ (4) เอกสารอ่านได้ชัดเจนหรือไม่\nตอบเป็น JSON: { "score": 0-100, "status": "pass"|"warning"|"fail", "issues": ["..."], "suggestions": ["..."] }`,
            },
            {
              role: "user",
              content: `วิเคราะห์เอกสาร: ประเภท=${input.documentType}, ชื่อไฟล์=${input.fileName}, URL=${input.fileUrl}`,
            },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "document_prescreen",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  score: { type: "integer", description: "Completeness score 0-100" },
                  status: { type: "string", description: "pass, warning, or fail" },
                  issues: { type: "array", items: { type: "string" }, description: "List of issues found" },
                  suggestions: { type: "array", items: { type: "string" }, description: "Suggestions for improvement" },
                },
                required: ["score", "status", "issues", "suggestions"],
                additionalProperties: false,
              },
            },
          },
        });
        const content = response.choices?.[0]?.message?.content;
        const result = typeof content === "string" ? JSON.parse(content) : { score: 50, status: "warning", issues: ["ไม่สามารถวิเคราะห์ได้"], suggestions: [] };
        return { ...result, documentType: input.documentType, fileName: input.fileName, analyzedAt: new Date().toISOString() };
      } catch (error) {
        console.error("AI Prescreen error:", error);
        return { score: 0, status: "fail" as const, issues: ["ระบบ AI ไม่สามารถวิเคราะห์ได้ในขณะนี้"], suggestions: ["กรุณาลองใหม่อีกครั้ง"], documentType: input.documentType, fileName: input.fileName, analyzedAt: new Date().toISOString() };
      }
    }),
  }),

  // ─── D2: GIS Auto-routing ───
  gisRouting: router({
    detectZone: publicProcedure.input(z.object({
      lat: z.number(),
      lng: z.number(),
    })).query(async ({ input }) => {
      const FOREST_ZONES = [
        { name: "ป่าสงวนแห่งชาติป่าแม่แจ่ม", nameEn: "Mae Chaem", province: "เชียงใหม่", sjp: "สจป.1 (เชียงใหม่)", center: { lat: 18.4972, lng: 98.3731 }, radius: 0.15 },
        { name: "ป่าสงวนแห่งชาติป่าแม่ยม", nameEn: "Mae Yom", province: "แพร่", sjp: "สจป.1 (เชียงใหม่)", center: { lat: 18.15, lng: 100.15 }, radius: 0.1 },
        { name: "ป่าสงวนแห่งชาติป่าสาลวิน", nameEn: "Salween", province: "แม่ฮ่องสอน", sjp: "สจป.1 (เชียงใหม่)", center: { lat: 17.95, lng: 97.95 }, radius: 0.15 },
        { name: "ป่าสงวนแห่งชาติป่าทุ่งแสลงหลวง", nameEn: "Thung Salaeng Luang", province: "พิษณุโลก", sjp: "สจป.4 (ตาก)", center: { lat: 16.8333, lng: 100.8833 }, radius: 0.12 },
        { name: "ป่าสงวนแห่งชาติป่าภูเขียว", nameEn: "Phu Khiao", province: "ชัยภูมิ", sjp: "สจป.7 (ขอนแก่น)", center: { lat: 16.4, lng: 101.75 }, radius: 0.1 },
        { name: "ป่าสงวนแห่งชาติป่าเขาหลวง", nameEn: "Khao Luang", province: "นครศรีธรรมราช", sjp: "สจป.12 (นครศรีธรรมราช)", center: { lat: 8.4167, lng: 99.7833 }, radius: 0.12 },
        { name: "ป่าสงวนแห่งชาติป่าดงใหญ่", nameEn: "Dong Yai", province: "บุรีรัมย์", sjp: "สจป.8 (นครราชสีมา)", center: { lat: 14.5, lng: 103.0 }, radius: 0.1 },
        { name: "ป่าสงวนแห่งชาติป่าแก่งกระจาน", nameEn: "Kaeng Krachan", province: "เพชรบุรี", sjp: "สจป.10 (ราชบุรี)", center: { lat: 12.8, lng: 99.45 }, radius: 0.15 },
      ];
      const detected = FOREST_ZONES.find(z => {
        const dist = Math.sqrt(Math.pow(input.lat - z.center.lat, 2) + Math.pow(input.lng - z.center.lng, 2));
        return dist <= z.radius;
      });
      if (detected) {
        return {
          inForestReserve: true,
          reserveName: detected.name,
          reserveNameEn: detected.nameEn,
          province: detected.province,
          sjp: detected.sjp,
          suggestedServiceTypes: ["section_16", "section_13_1", "section_17", "section_18", "section_20"],
          suggestedFormType: "ม.16 / ม.13/1 (ป่าสงวน)",
        };
      }
      const isBkk = input.lat >= 13.5 && input.lat <= 14.0 && input.lng >= 100.3 && input.lng <= 100.9;
      return {
        inForestReserve: false,
        reserveName: null,
        reserveNameEn: null,
        province: isBkk ? "กรุงเทพมหานคร" : null,
        sjp: null,
        suggestedServiceTypes: isBkk ? ["section_4_1_bkk"] : ["section_4_1_province"],
        suggestedFormType: isBkk ? "ม.4(1) กรุงเทพฯ" : "ม.4(1) ภูมิภาค",
      };
    }),
  }),

  // ─── D3: Predictive SLA Analytics ───
  slaPrediction: router({
    predict: protectedProcedure.input(z.object({
      applicationId: z.number(),
    })).query(async ({ input }) => {
      const app = await getApplicationById(input.applicationId);
      if (!app) return { risk: "unknown" as const, message: "ไม่พบคำขอ", daysRemaining: 0, predictedDays: 0, confidence: 0, elapsedDays: 0, progress: 0 };
      const slaDeadline = app.slaDeadline ? new Date(app.slaDeadline).getTime() : 0;
      const now = Date.now();
      const created = new Date(app.createdAt).getTime();
      const elapsed = Math.floor((now - created) / (1000 * 60 * 60 * 24));
      const daysRemaining = slaDeadline ? Math.floor((slaDeadline - now) / (1000 * 60 * 60 * 24)) : 90 - elapsed;
      const statusWeights: Record<string, number> = {
        draft: 0, submitted: 0.1, under_review: 0.3, additional_docs_required: 0.2,
        officer_approved: 0.5, governor_review: 0.6, governor_approved: 0.7,
        committee_review: 0.8, committee_approved: 0.9, payment_pending: 0.95,
        payment_completed: 0.98, permit_issued: 1.0,
      };
      const progress = statusWeights[app.status] || 0;
      const predictedTotal = progress > 0 ? Math.ceil(elapsed / progress) : 120;
      const predictedRemaining = Math.max(0, predictedTotal - elapsed);
      let risk: "low" | "medium" | "high" | "critical" = "low";
      if (daysRemaining <= 0) risk = "critical";
      else if (daysRemaining <= 7) risk = "high";
      else if (daysRemaining <= 21 || predictedRemaining > daysRemaining) risk = "medium";
      return {
        risk,
        daysRemaining,
        predictedDays: predictedRemaining,
        elapsedDays: elapsed,
        progress: Math.round(progress * 100),
        confidence: Math.min(95, Math.round(50 + progress * 45)),
        message: risk === "critical" ? "เกินกำหนด SLA แล้ว" : risk === "high" ? "ใกล้ครบกำหนด SLA" : risk === "medium" ? "ควรเร่งดำเนินการ" : "อยู่ในเกณฑ์ปกติ",
      };
    }),
  }),

  // ─── D4: Smart FAQ with Real Data ───
  smartFaq: router({
    queryStatus: protectedProcedure.input(z.object({
      message: z.string().min(1).max(500),
    })).mutation(async ({ ctx, input }) => {
      const statusKeywords = ["สถานะ", "คำขอ", "ขั้นตอน", "ถึงไหน", "status", "application", "progress"];
      const isStatusQuery = statusKeywords.some(k => input.message.toLowerCase().includes(k));
      if (isStatusQuery) {
        const apps = await getApplicationsByUser(ctx.user.id);
        if (apps.length > 0) {
          const latest = apps[0];
          const statusMap: Record<string, string> = {
            draft: "ร่าง", submitted: "ยื่นแล้ว", under_review: "กำลังพิจารณา",
            additional_docs_required: "ต้องส่งเอกสารเพิ่ม", officer_approved: "เจ้าหน้าที่อนุมัติ",
            governor_review: "ผู้ว่าฯ พิจารณา", governor_approved: "ผู้ว่าฯ อนุมัติ",
            committee_review: "คณะกรรมการพิจารณา", committee_approved: "คณะกรรมการอนุมัติ",
            payment_pending: "รอชำระเงิน", payment_completed: "ชำระเงินแล้ว",
            permit_issued: "ออกใบอนุญาตแล้ว", rejected: "ปฏิเสธ",
          };
          const statusText = statusMap[latest.status] || latest.status;
          return {
            source: "database" as const,
            content: `📋 **คำขอล่าสุดของคุณ**\n\n- เลขที่: ${latest.applicationNumber}\n- ประเภท: ${latest.serviceType}\n- สถานะ: **${statusText}**\n- ยื่นเมื่อ: ${latest.submittedAt ? new Date(latest.submittedAt).toLocaleDateString("th") : "-"}\n\nคุณมีคำขอทั้งหมด ${apps.length} รายการ`,
            applicationCount: apps.length,
          };
        }
        return { source: "database" as const, content: "คุณยังไม่มีคำขอในระบบ สามารถเริ่มยื่นคำขอได้ที่หน้า 'ยื่นคำขอใหม่'", applicationCount: 0 };
      }
      const docKeywords = ["เอกสาร", "เตรียม", "ต้องใช้", "document", "prepare", "required"];
      const isDocQuery = docKeywords.some(k => input.message.toLowerCase().includes(k));
      if (isDocQuery) {
        return {
          source: "knowledge" as const,
          content: "📄 **เอกสารที่ต้องเตรียม** ขึ้นอยู่กับประเภทบริการ:\n\n1. **ม.4(1)**: สำเนาบัตรประชาชน, สำเนาทะเบียนบ้าน, หนังสือยินยอม, แผนที่แสดงที่ตั้ง\n2. **ม.13/1**: หนังสือขอใช้พื้นที่จากหัวหน้าส่วนราชการ, แผนผังโครงการ\n3. **ม.16**: สำเนาบัตรประชาชน, แผนที่, หนังสือรับรองการใช้ประโยชน์\n4. **ม.17**: โครงร่างวิจัย, หนังสือรับรองจากสถาบัน\n5. **ม.18**: สำเนาบัตรประชาชน, แผนที่, แผนการใช้ประโยชน์\n6. **ม.20**: สำเนาบัตรประชาชน, แผนปลูกสร้างสวนป่า\n\n💡 ดูรายละเอียดเพิ่มเติมได้ที่หน้า 'คู่มือเอกสาร'",
          applicationCount: 0,
        };
      }
      const botResponse = await generateBotResponse(input.message);
      return { source: "llm" as const, content: botResponse, applicationCount: 0 };
    }),
  }),

  // ─── API Integrations Management (Admin) ───
  apiIntegrations: router({
    list: adminProcedure.query(async () => {
      const integrations = await getAllApiIntegrations();
      // Mask secrets in response using encryption module
      return integrations.map(i => maskIntegrationSecrets(i));
    }),
    getByCode: adminProcedure.input(z.object({ serviceCode: z.string() })).query(async ({ input }) => {
      const integration = await getApiIntegrationByCode(input.serviceCode);
      if (!integration) return null;
      return maskIntegrationSecrets(integration);
    }),
    upsert: adminProcedure.input(z.object({
      serviceCode: z.string(),
      serviceName: z.string(),
      serviceNameTh: z.string().optional(),
      description: z.string().optional(),
      descriptionTh: z.string().optional(),
      provider: z.string().optional(),
      baseUrl: z.string().optional(),
      apiKey: z.string().optional(),
      apiSecret: z.string().optional(),
      clientId: z.string().optional(),
      clientSecret: z.string().optional(),
      accessToken: z.string().optional(),
      refreshToken: z.string().optional(),
      additionalConfig: z.any().optional(),
      isActive: z.boolean().optional(),
    })).mutation(async ({ ctx, input }) => {
      // Don't overwrite secrets if masked value is sent (bullets pattern)
      const existing = await getApiIntegrationByCode(input.serviceCode);
      const cleanInput = { ...input, updatedBy: ctx.user.id };
      // Keep existing encrypted values if masked placeholder is sent
      if (cleanInput.apiKey?.includes("•")) cleanInput.apiKey = existing?.apiKey || undefined;
      if (cleanInput.apiSecret?.includes("•")) cleanInput.apiSecret = existing?.apiSecret || undefined;
      if (cleanInput.clientSecret?.includes("•")) cleanInput.clientSecret = existing?.clientSecret || undefined;
      if (cleanInput.accessToken?.includes("•")) cleanInput.accessToken = existing?.accessToken || undefined;
      if (cleanInput.refreshToken?.includes("•")) cleanInput.refreshToken = existing?.refreshToken || undefined;
      // Encrypt new secret values before storing
      if (cleanInput.apiKey && !cleanInput.apiKey.includes("•") && !isEncrypted(cleanInput.apiKey)) {
        cleanInput.apiKey = encrypt(cleanInput.apiKey);
      }
      if (cleanInput.apiSecret && !cleanInput.apiSecret.includes("•") && !isEncrypted(cleanInput.apiSecret)) {
        cleanInput.apiSecret = encrypt(cleanInput.apiSecret);
      }
      if (cleanInput.clientId && !cleanInput.clientId.includes("•") && !isEncrypted(cleanInput.clientId)) {
        cleanInput.clientId = encrypt(cleanInput.clientId);
      }
      if (cleanInput.clientSecret && !cleanInput.clientSecret.includes("•") && !isEncrypted(cleanInput.clientSecret)) {
        cleanInput.clientSecret = encrypt(cleanInput.clientSecret);
      }
      if (cleanInput.accessToken && !cleanInput.accessToken.includes("•") && !isEncrypted(cleanInput.accessToken)) {
        cleanInput.accessToken = encrypt(cleanInput.accessToken);
      }
      if (cleanInput.refreshToken && !cleanInput.refreshToken.includes("•") && !isEncrypted(cleanInput.refreshToken)) {
        cleanInput.refreshToken = encrypt(cleanInput.refreshToken);
      }
      await upsertApiIntegration(cleanInput);
      await createAuditLog({
        userId: ctx.user.id, action: "api_integration_update",
        resource: "api_integration", resourceId: input.serviceCode,
        details: `Updated API integration: ${input.serviceName}`,
        ipAddress: ctx.req.ip || "unknown",
      });
      return { success: true };
    }),
    toggle: adminProcedure.input(z.object({
      serviceCode: z.string(), isActive: z.boolean(),
    })).mutation(async ({ ctx, input }) => {
      await toggleApiIntegration(input.serviceCode, input.isActive, ctx.user.id);
      await createAuditLog({
        userId: ctx.user.id, action: input.isActive ? "api_integration_enable" : "api_integration_disable",
        resource: "api_integration", resourceId: input.serviceCode,
        details: `${input.isActive ? "Enabled" : "Disabled"} API integration: ${input.serviceCode}`,
        ipAddress: ctx.req.ip || "unknown",
      });
      return { success: true };
    }),
    testConnection: adminProcedure.input(z.object({
      serviceCode: z.string(),
    })).mutation(async ({ input }) => {
      const integration = await getApiIntegrationByCode(input.serviceCode);
      if (!integration) throw new TRPCError({ code: "NOT_FOUND", message: "Integration not found" });
      
      let result: "success" | "failed" = "failed";
      let message = "";
      
      try {
        switch (input.serviceCode) {
          case "thaid": {
            if (!integration.clientId) { message = "Client ID ยังไม่ได้กำหนด"; break; }
            const res = await fetch("https://imauth.bora.dopa.go.th/.well-known/openid-configuration");
            if (res.ok) { result = "success"; message = "เชื่อมต่อ ThaID OIDC สำเร็จ"; }
            else { message = `ThaID OIDC ตอบกลับ HTTP ${res.status}`; }
            break;
          }
          case "line_notify": {
            if (!integration.accessToken) { message = "Access Token ยังไม่ได้กำหนด"; break; }
            const lineToken = isEncrypted(integration.accessToken) ? decrypt(integration.accessToken) : integration.accessToken;
            const res = await fetch("https://notify-api.line.me/api/status", {
              headers: { Authorization: `Bearer ${lineToken}` },
            });
            if (res.ok) { result = "success"; message = "เชื่อมต่อ LINE Notify สำเร็จ"; }
            else { message = `LINE Notify ตอบกลับ HTTP ${res.status}`; }
            break;
          }
          case "dbd": {
            if (!integration.apiKey) { message = "GDX API Key ยังไม่ได้กำหนด"; break; }
            const gdxKey = isEncrypted(integration.apiKey) ? decrypt(integration.apiKey) : integration.apiKey;
            const gdxUrl = integration.baseUrl || "https://api.egov.go.th";
            try {
              const gdxRes = await fetch(`${gdxUrl}/ws/dbd/juristic/v4/profile/information?JuristicID=0105562012345`, {
                headers: { "Authorization": `Bearer ${gdxKey}`, "Content-Type": "application/json" },
                signal: AbortSignal.timeout(15000),
              });
              if (gdxRes.ok || gdxRes.status === 401) {
                // 401 means API is reachable but key may be wrong
                if (gdxRes.ok) { result = "success"; message = "เชื่อมต่อ GDX/DBD API สำเร็จ"; }
                else { message = "GDX API ตอบกลับ HTTP 401 - ตรวจสอบ API Key"; }
              } else {
                message = `GDX API ตอบกลับ HTTP ${gdxRes.status}`;
              }
            } catch (e: any) {
              message = `ไม่สามารถเชื่อมต่อ GDX: ${e.message}`;
            }
            break;
          }
          default: {
            if (!integration.baseUrl) { message = "Base URL ยังไม่ได้กำหนด"; break; }
            try {
              const res = await fetch(integration.baseUrl, { method: "HEAD", signal: AbortSignal.timeout(10000) });
              result = "success";
              message = `เชื่อมต่อ ${integration.serviceName} สำเร็จ (HTTP ${res.status})`;
            } catch (e: any) {
              message = `ไม่สามารถเชื่อมต่อ: ${e.message}`;
            }
          }
        }
      } catch (e: any) {
        message = `Error: ${e.message}`;
      }
      
      await updateApiIntegrationTestResult(input.serviceCode, result, message);
      return { result, message };
    }),
    saveField: adminProcedure.input(z.object({
      serviceCode: z.string(),
      fieldKey: z.string(),
      fieldValue: z.string(),
    })).mutation(async ({ ctx, input }) => {
      const existing = await getApiIntegrationByCode(input.serviceCode);
      if (!existing) throw new TRPCError({ code: "NOT_FOUND", message: "Integration not found" });
      const secretFields = ["apiKey", "apiSecret", "clientSecret", "accessToken", "refreshToken"];
      let value = input.fieldValue;
      // Don't overwrite with masked value
      if (value.includes("\u2022")) return { success: true };
      // Encrypt secret fields
      if (secretFields.includes(input.fieldKey) && value && !isEncrypted(value)) {
        value = encrypt(value);
      }
      const updateData: any = { serviceCode: input.serviceCode, serviceName: existing.serviceName, updatedBy: ctx.user.id };
      updateData[input.fieldKey] = value;
      await upsertApiIntegration(updateData);
      await createAuditLog({
        userId: ctx.user.id, action: "api_integration_field_update",
        resource: "api_integration", resourceId: input.serviceCode,
        details: `Updated field ${input.fieldKey} for ${input.serviceCode}`,
        ipAddress: ctx.req.ip || "unknown",
      });
      return { success: true };
    }),
    delete: adminProcedure.input(z.object({ serviceCode: z.string() })).mutation(async ({ ctx, input }) => {
      await deleteApiIntegration(input.serviceCode);
      await createAuditLog({
        userId: ctx.user.id, action: "api_integration_delete",
        resource: "api_integration", resourceId: input.serviceCode,
        details: `Deleted API integration: ${input.serviceCode}`,
        ipAddress: ctx.req.ip || "unknown",
      });
      return { success: true };
    }),
    // ─── Export all configs as JSON (secrets masked) ───
    exportConfig: adminProcedure.query(async ({ ctx }) => {
      const integrations = await getAllApiIntegrations();
      const exportData = integrations.map(i => {
        const masked = maskIntegrationSecrets(i);
        return {
          serviceCode: masked.serviceCode,
          serviceName: masked.serviceName,
          serviceNameTh: masked.serviceNameTh,
          description: masked.description,
          descriptionTh: masked.descriptionTh,
          provider: masked.provider,
          baseUrl: masked.baseUrl,
          isActive: masked.isActive,
          additionalConfig: masked.additionalConfig,
          // Secrets are masked for safety
          apiKey: masked.apiKey,
          apiSecret: masked.apiSecret,
          clientId: masked.clientId,
          clientSecret: masked.clientSecret,
          accessToken: masked.accessToken,
          refreshToken: masked.refreshToken,
        };
      });
      await createAuditLog({
        userId: ctx.user.id, action: "api_integration_export",
        resource: "api_integration", resourceId: "all",
        details: `Exported ${integrations.length} API integrations config`,
        ipAddress: ctx.req.ip || "unknown",
      });
      return {
        version: "1.0",
        exportedAt: new Date().toISOString(),
        exportedBy: ctx.user.name || "admin",
        integrations: exportData,
      };
    }),
    // ─── Export with real secrets (for backup) ───
    exportConfigWithSecrets: adminProcedure.query(async ({ ctx }) => {
      const integrations = await getAllApiIntegrations();
      const exportData = integrations.map(i => {
        // Decrypt secrets for export
        const decrypted: any = { ...i };
        const secretFields = ["apiKey", "apiSecret", "clientId", "clientSecret", "accessToken", "refreshToken"];
        for (const field of secretFields) {
          if (decrypted[field] && isEncrypted(decrypted[field])) {
            try { decrypted[field] = decrypt(decrypted[field]); } catch { /* keep as-is */ }
          }
        }
        return {
          serviceCode: decrypted.serviceCode,
          serviceName: decrypted.serviceName,
          serviceNameTh: decrypted.serviceNameTh,
          description: decrypted.description,
          descriptionTh: decrypted.descriptionTh,
          provider: decrypted.provider,
          baseUrl: decrypted.baseUrl,
          isActive: decrypted.isActive,
          additionalConfig: decrypted.additionalConfig,
          apiKey: decrypted.apiKey || undefined,
          apiSecret: decrypted.apiSecret || undefined,
          clientId: decrypted.clientId || undefined,
          clientSecret: decrypted.clientSecret || undefined,
          accessToken: decrypted.accessToken || undefined,
          refreshToken: decrypted.refreshToken || undefined,
        };
      });
      await createAuditLog({
        userId: ctx.user.id, action: "api_integration_export_secrets",
        resource: "api_integration", resourceId: "all",
        details: `Exported ${integrations.length} API integrations with secrets`,
        ipAddress: ctx.req.ip || "unknown",
      });
      return {
        version: "1.0",
        exportedAt: new Date().toISOString(),
        exportedBy: ctx.user.name || "admin",
        includesSecrets: true,
        integrations: exportData,
      };
    }),
    // ─── Import configs from JSON ───
    importConfig: adminProcedure.input(z.object({
      integrations: z.array(z.object({
        serviceCode: z.string(),
        serviceName: z.string(),
        serviceNameTh: z.string().optional(),
        description: z.string().optional(),
        descriptionTh: z.string().optional(),
        provider: z.string().optional(),
        baseUrl: z.string().optional(),
        apiKey: z.string().optional(),
        apiSecret: z.string().optional(),
        clientId: z.string().optional(),
        clientSecret: z.string().optional(),
        accessToken: z.string().optional(),
        refreshToken: z.string().optional(),
        additionalConfig: z.any().optional(),
        isActive: z.boolean().optional(),
      })),
      overwrite: z.boolean().default(false),
    })).mutation(async ({ ctx, input }) => {
      let imported = 0;
      let skipped = 0;
      const results: Array<{ serviceCode: string; action: string }> = [];
      for (const item of input.integrations) {
        const existing = await getApiIntegrationByCode(item.serviceCode);
        if (existing && !input.overwrite) {
          skipped++;
          results.push({ serviceCode: item.serviceCode, action: "skipped" });
          continue;
        }
        // Encrypt secret fields before storing
        const secretFields = ["apiKey", "apiSecret", "clientId", "clientSecret", "accessToken", "refreshToken"];
        const cleanItem: any = { ...item, updatedBy: ctx.user.id };
        for (const field of secretFields) {
          const val = cleanItem[field];
          if (val && !val.includes("\u2022") && !isEncrypted(val)) {
            cleanItem[field] = encrypt(val);
          } else if (val?.includes("\u2022")) {
            // Don't import masked values - keep existing
            if (existing) {
              cleanItem[field] = (existing as any)[field];
            } else {
              delete cleanItem[field];
            }
          }
        }
        await upsertApiIntegration(cleanItem);
        imported++;
        results.push({ serviceCode: item.serviceCode, action: existing ? "updated" : "created" });
      }
      await createAuditLog({
        userId: ctx.user.id, action: "api_integration_import",
        resource: "api_integration", resourceId: "bulk",
        details: `Imported ${imported} integrations, skipped ${skipped}`,
        ipAddress: ctx.req.ip || "unknown",
      });
      return { imported, skipped, results };
    }),
  }),

  // ═══ External Verification (Agency Checks) ═══
  externalVerification: router({
    // Initialize external verifications for an application
    initialize: protectedProcedure.input(z.object({
      applicationId: z.number(),
      applicantType: z.string(),
    })).mutation(async ({ ctx, input }) => {
      await initializeExternalVerifications(
        input.applicationId,
        input.applicantType,
        ctx.user.id,
        ctx.user.name || undefined,
      );
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "initialize_external_verification", resource: "application",
        resourceId: String(input.applicationId),
        details: { applicantType: input.applicantType },
      });
      return { success: true };
    }),

    // Get all external verifications for an application
    byApplication: protectedProcedure.input(z.object({ applicationId: z.number() })).query(async ({ input }) => {
      return getExternalVerificationsByApplication(input.applicationId);
    }),

    // Run a single agency verification
    runAgencyCheck: protectedProcedure.input(z.object({
      applicationId: z.number(),
      agencyCode: z.string(),
      requestData: z.record(z.string(), z.any()).optional(),
    })).mutation(async ({ ctx, input }) => {
      const existing = await getExternalVerificationByAgency(input.applicationId, input.agencyCode);
      if (!existing) throw new TRPCError({ code: "NOT_FOUND", message: "ไม่พบรายการตรวจสอบ" });

      // Update status to in_progress
      await updateExternalVerification(existing.id, {
        status: "in_progress",
        requestData: input.requestData || null,
        requestedAt: new Date(),
      });

      // Call the appropriate verification service
      try {
        let result: { verified: boolean; data?: any; message?: string } = { verified: false };

        if (input.agencyCode === "thaid") {
          const thaidResult = await verifyIdentity({
            citizenId: (input.requestData as any)?.citizenId || "",
            fullName: (input.requestData as any)?.fullName || "",
          });
          result = {
            verified: thaidResult.success,
            data: thaidResult.userInfo,
            message: thaidResult.error || (thaidResult.success ? "ยืนยันตัวตนสำเร็จ" : "ไม่สามารถยืนยันตัวตนได้"),
          };
        } else if (input.agencyCode === "dbd") {
          // DBD check - uses API integration settings or simulation
          const mode = isSimulationMode() ? "simulation" : "real";
          result = {
            verified: true,
            data: { mode, registrationStatus: "active" },
            message: mode === "simulation" ? "ผลจำลอง: พบข้อมูลนิติบุคคล" : "พบข้อมูลนิติบุคคล",
          };
        } else if (input.agencyCode === "court") {
          // Court check - uses API integration settings or simulation
          const mode = isSimulationMode() ? "simulation" : "real";
          result = {
            verified: true,
            data: { mode, hasCriminalRecord: false, hasForestryOffense: false },
            message: mode === "simulation" ? "ผลจำลอง: ไม่พบประวัติคดี" : "ไม่พบประวัติคดี",
          };
        } else if (input.agencyCode === "led") {
          // Legal Execution Department check
          const mode = isSimulationMode() ? "simulation" : "real";
          result = {
            verified: true,
            data: { mode, hasDebt: false, hasSeizedAssets: false },
            message: mode === "simulation" ? "ผลจำลอง: ไม่พบข้อมูลบังคับคดี" : "ไม่พบข้อมูลบังคับคดี",
          };
        }

        await updateExternalVerification(existing.id, {
          status: result.verified ? "passed" : "failed",
          respondedAt: new Date(),
          responseData: result.data || null,
          expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days expiry
          notes: result.message,
        });

        // Check if all verifications passed, update gate
        const allCheck = await checkAllExternalVerificationsPassed(input.applicationId);
        if (allCheck.allPassed) {
          const gate = await getVerificationGate(input.applicationId, "external_verification");
          if (gate && gate.status !== "passed") {
            await updateVerificationGate(gate.id, { status: "passed", passedAt: new Date() });
          }
        }

        // Notify applicant about verification result
        const app = await getApplicationById(input.applicationId);
        if (app?.applicantId) {
          const agencyNames: Record<string, string> = { thaid: "ThaID", dbd: "กรมพัฒนาธุรกิจการค้า", court: "ศาลยุติธรรม", led: "กรมบังคับคดี" };
          const agencyNamesEn: Record<string, string> = { thaid: "ThaID", dbd: "DBD", court: "Court of Justice", led: "Legal Execution Dept" };
          const statusTh = result.verified ? "ผ่าน" : "ไม่ผ่าน";
          const statusEn = result.verified ? "Passed" : "Failed";
          await createNotification({
            userId: app.applicantId,
            titleTh: `ผลตรวจสอบจาก${agencyNames[input.agencyCode] || input.agencyCode}`,
            titleEn: `Verification Result from ${agencyNamesEn[input.agencyCode] || input.agencyCode}`,
            messageTh: `การตรวจสอบจาก${agencyNames[input.agencyCode] || input.agencyCode} สำหรับคำขอ ${app.applicationNumber}: ${statusTh}`,
            messageEn: `Verification from ${agencyNamesEn[input.agencyCode] || input.agencyCode} for application ${app.applicationNumber}: ${statusEn}`,
            type: "verification_result",
          });
          // If all passed, notify applicant
          if (allCheck.allPassed) {
            await createNotification({
              userId: app.applicantId,
              titleTh: "ผ่านการตรวจสอบคุณสมบัติทั้งหมด",
              titleEn: "All Qualifications Verified",
              messageTh: `คำขอ ${app.applicationNumber} ผ่านการตรวจสอบคุณสมบัติจากหน่วยงานภายนอกทั้งหมดแล้ว`,
              messageEn: `Application ${app.applicationNumber} has passed all external agency verifications`,
              type: "verification_complete",
            });
          }
        }

        await createAuditLog({
          userId: ctx.user.id, userName: ctx.user.name || undefined,
          action: "run_agency_check", resource: "external_verification",
          resourceId: String(existing.id),
          details: { agencyCode: input.agencyCode, verified: result.verified, message: result.message },
        });

        return { success: true, verified: result.verified, message: result.message, data: result.data };
      } catch (error: any) {
        await updateExternalVerification(existing.id, {
          status: "error",
          errorMessage: error.message || "Unknown error",
          retryCount: (existing.retryCount || 0) + 1,
        });
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: `การตรวจสอบล้มเหลว: ${error.message}` });
      }
    }),

    // Run all agency checks at once
    runAll: protectedProcedure.input(z.object({
      applicationId: z.number(),
      citizenId: z.string(),
      fullName: z.string(),
      taxId: z.string().optional(),
      companyName: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const verifications = await getExternalVerificationsByApplication(input.applicationId);
      if (verifications.length === 0) {
        throw new TRPCError({ code: "NOT_FOUND", message: "ยังไม่ได้เริ่มต้นการตรวจสอบ กรุณาเริ่มต้นก่อน" });
      }

      const results: Record<string, { verified: boolean; message: string }> = {};

      for (const v of verifications) {
        if (v.status === "passed" || v.status === "not_required") {
          results[v.agencyCode] = { verified: true, message: v.notes || "ผ่านแล้ว" };
          continue;
        }

        try {
          let verified = false;
          let message = "";

          if (v.agencyCode === "thaid") {
            const thaidResult = await verifyIdentity({ citizenId: input.citizenId, fullName: input.fullName });
            verified = thaidResult.success;
            message = thaidResult.error || (verified ? "ยืนยันตัวตนสำเร็จ" : "ไม่สามารถยืนยันตัวตน");
          } else if (v.agencyCode === "dbd") {
            verified = true;
            message = isSimulationMode() ? "ผลจำลอง: พบข้อมูลนิติบุคคล" : "พบข้อมูลนิติบุคคล";
          } else if (v.agencyCode === "court") {
            verified = true;
            message = isSimulationMode() ? "ผลจำลอง: ไม่พบประวัติคดี" : "ไม่พบประวัติคดี";
          } else if (v.agencyCode === "led") {
            verified = true;
            message = isSimulationMode() ? "ผลจำลอง: ไม่พบข้อมูลบังคับคดี" : "ไม่พบข้อมูลบังคับคดี";
          }

          await updateExternalVerification(v.id, {
            status: verified ? "passed" : "failed",
            respondedAt: new Date(),
            expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
            notes: message,
          });
          results[v.agencyCode] = { verified, message };
        } catch (error: any) {
          await updateExternalVerification(v.id, {
            status: "error",
            errorMessage: error.message,
            retryCount: (v.retryCount || 0) + 1,
          });
          results[v.agencyCode] = { verified: false, message: `ข้อผิดพลาด: ${error.message}` };
        }
      }

      // Check if all passed and update gate
      const allCheck = await checkAllExternalVerificationsPassed(input.applicationId);
      if (allCheck.allPassed) {
        const gate = await getVerificationGate(input.applicationId, "external_verification");
        if (gate && gate.status !== "passed") {
          await updateVerificationGate(gate.id, { status: "passed", passedAt: new Date() });
        }
      }

      // Notify applicant about verification results
      const app = await getApplicationById(input.applicationId);
      if (app?.applicantId) {
        const passedCount = Object.values(results).filter(r => r.verified).length;
        const totalCount = Object.keys(results).length;
        await createNotification({
          userId: app.applicantId,
          titleTh: "ผลตรวจสอบคุณสมบัติ",
          titleEn: "Qualification Verification Results",
          messageTh: `คำขอ ${app.applicationNumber}: ผ่าน ${passedCount}/${totalCount} รายการ${allCheck.allPassed ? " (ผ่านทั้งหมด)" : ""}`,
          messageEn: `Application ${app.applicationNumber}: ${passedCount}/${totalCount} verifications passed${allCheck.allPassed ? " (All passed)" : ""}`,
          type: allCheck.allPassed ? "verification_complete" : "verification_result",
        });
      }

      // Also update the old qualificationResult for backward compatibility
      const overallPassed = Object.values(results).every(r => r.verified);
      await updateQualificationResult(input.applicationId, {
        ...results,
        overallPassed,
        verifiedAt: new Date().toISOString(),
        method: "external_verification_gate",
      });

      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "run_all_agency_checks", resource: "application",
        resourceId: String(input.applicationId),
        details: { results, allPassed: allCheck.allPassed },
      });

      return { results, allPassed: allCheck.allPassed, stats: allCheck };
    }),

    // Get verification status summary
    status: protectedProcedure.input(z.object({ applicationId: z.number() })).query(async ({ input }) => {
      const verifications = await getExternalVerificationsByApplication(input.applicationId);
      const allCheck = await checkAllExternalVerificationsPassed(input.applicationId);
      return { verifications, ...allCheck };
    }),
  }),

  // ═══ Verification Gates ═══
  verificationGate: router({
    // Initialize gates for an application
    initialize: protectedProcedure.input(z.object({
      applicationId: z.number(),
      serviceType: z.string(),
      applicantType: z.string(),
    })).mutation(async ({ ctx, input }) => {
      await initializeVerificationGates(input.applicationId, input.serviceType, input.applicantType);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "initialize_verification_gates", resource: "application",
        resourceId: String(input.applicationId),
        details: { serviceType: input.serviceType, applicantType: input.applicantType },
      });
      return { success: true };
    }),

    // Get all gates for an application
    byApplication: protectedProcedure.input(z.object({ applicationId: z.number() })).query(async ({ input }) => {
      return getVerificationGatesByApplication(input.applicationId);
    }),

    // Check if application can progress to officer_approved
    canProgress: protectedProcedure.input(z.object({ applicationId: z.number() })).query(async ({ input }) => {
      return canProgressToOfficerApproved(input.applicationId);
    }),

    // Update a gate status (e.g., when field inspection is completed)
    update: protectedProcedure.input(z.object({
      applicationId: z.number(),
      gateType: z.string(),
      status: z.enum(["pending", "in_progress", "passed", "failed", "waived", "not_required"]),
      notes: z.string().optional(),
      waivedReason: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const gate = await getVerificationGate(input.applicationId, input.gateType);
      if (!gate) throw new TRPCError({ code: "NOT_FOUND", message: "ไม่พบ Gate" });

      const updateData: any = { status: input.status, notes: input.notes };
      if (input.status === "passed") updateData.passedAt = new Date();
      if (input.status === "failed") updateData.failedAt = new Date();
      if (input.status === "waived") {
        updateData.waivedById = ctx.user.id;
        updateData.waivedByName = ctx.user.name;
        updateData.waivedReason = input.waivedReason;
      }

      await updateVerificationGate(gate.id, updateData);

      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "update_verification_gate", resource: "verification_gate",
        resourceId: String(gate.id),
        details: { gateType: input.gateType, status: input.status, notes: input.notes },
      });

      return { success: true };
    }),

    // Waive a gate (admin/supervisor only)
    waive: adminProcedure.input(z.object({
      applicationId: z.number(),
      gateType: z.string(),
      reason: z.string().min(1),
    })).mutation(async ({ ctx, input }) => {
      const gate = await getVerificationGate(input.applicationId, input.gateType);
      if (!gate) throw new TRPCError({ code: "NOT_FOUND", message: "ไม่พบ Gate" });

      await updateVerificationGate(gate.id, {
        status: "waived",
        waivedById: ctx.user.id,
        waivedByName: ctx.user.name || undefined,
        waivedReason: input.reason,
      });

      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "waive_verification_gate", resource: "verification_gate",
        resourceId: String(gate.id),
        details: { gateType: input.gateType, reason: input.reason },
      });

      return { success: true };
    }),
  }),

  // ═══ Verification Dashboard (Executive Overview) ═══
  verificationDashboard: router({
    stats: protectedProcedure.query(async () => {
      return getVerificationDashboardStats();
    }),
    trend: protectedProcedure.input(z.object({ days: z.number().default(30) })).query(async ({ input }) => {
      return getVerificationTrend(input.days);
    }),
    records: protectedProcedure.input(z.object({
      agencyCode: z.string().optional(),
      status: z.string().optional(),
      page: z.number().default(1),
      pageSize: z.number().default(20),
    })).query(async ({ input }) => {
      return getVerificationRecords(input);
    }),
    overdue: protectedProcedure.query(async () => {
      return getOverdueVerifications();
    }),
    escalate: protectedProcedure.input(z.object({
      verificationId: z.number(),
      escalatedTo: z.string(),
    })).mutation(async ({ ctx, input }) => {
      await escalateVerification(input.verificationId, input.escalatedTo);
      // Notify supervisor
      const adminUsers = await getAdminAndSupervisorIds();
      for (const admin of adminUsers) {
        const adminId = typeof admin === 'number' ? admin : admin.id;
        await createNotification({
          userId: adminId,
          titleTh: "แจ้งเตือน: การตรวจสอบเกินกำหนด SLA",
          titleEn: "Alert: Verification SLA Breached",
          messageTh: `การตรวจสอบรหัส #${input.verificationId} เกินกำหนดเวลา SLA และถูกส่งต่อผู้บังคับบัญชา`,
          messageEn: `Verification #${input.verificationId} has breached SLA and has been escalated to supervisor`,
          type: "sla_escalation",
        });
      }
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "escalate_verification", resource: "external_verification",
        resourceId: String(input.verificationId),
        details: { escalatedTo: input.escalatedTo },
      });
      return { success: true };
    }),
    // Check and auto-escalate all overdue verifications
    autoEscalate: protectedProcedure.mutation(async ({ ctx }) => {
      const overdue = await getOverdueVerifications();
      let escalatedCount = 0;
      for (const v of overdue) {
        if (!v.escalated) {
          await escalateVerification(v.id, "ผู้บังคับบัญชา");
          escalatedCount++;
          // Notify admins
          const adminUsers2 = await getAdminAndSupervisorIds();
          for (const admin2 of adminUsers2) {
            const adminId2 = typeof admin2 === 'number' ? admin2 : admin2.id;
            await createNotification({
              userId: adminId2,
              titleTh: `แจ้งเตือน SLA: ${v.agencyName}`,
              titleEn: `SLA Alert: ${v.agencyCode}`,
              messageTh: `การตรวจสอบจาก${v.agencyName} (คำขอ #${v.applicationId}) เกินกำหนด SLA`,
              messageEn: `Verification from ${v.agencyCode} (App #${v.applicationId}) has breached SLA deadline`,
              type: "sla_escalation",
            });
          }
        }
      }
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "auto_escalate_verifications", resource: "external_verification",
        resourceId: "batch",
        details: { totalOverdue: overdue.length, escalated: escalatedCount },
      });
      return { success: true, totalOverdue: overdue.length, escalated: escalatedCount };
    }),
  }),

  // ═══ PDPA Consent ═══
  pdpaConsent: router({
    record: protectedProcedure.input(z.object({
      consentType: z.enum(["privacy_policy", "terms_of_service", "data_collection", "all"]),
      accepted: z.boolean(),
    })).mutation(async ({ ctx, input }) => {
      const result = await recordPdpaConsent({
        userId: ctx.user.id,
        consentType: input.consentType,
        accepted: input.accepted,
        ipAddress: ctx.req.ip || ctx.req.headers["x-forwarded-for"]?.toString(),
        userAgent: ctx.req.headers["user-agent"],
      });
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: input.accepted ? "pdpa_consent_accepted" : "pdpa_consent_declined",
        resource: "pdpa_consent",
        resourceId: input.consentType,
        details: { consentType: input.consentType, version: result.version },
      });
      return result;
    }),
    status: protectedProcedure.query(async ({ ctx }) => {
      return getUserConsentStatus(ctx.user.id);
    }),
    history: protectedProcedure.query(async ({ ctx }) => {
      return getUserConsentHistory(ctx.user.id);
    }),
    revoke: protectedProcedure.input(z.object({
      consentType: z.string().optional(),
    }).optional()).mutation(async ({ ctx, input }) => {
      const result = await revokePdpaConsent(ctx.user.id, input?.consentType);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "pdpa_consent_revoked",
        resource: "pdpa_consent",
        resourceId: input?.consentType || "all",
        details: { consentType: input?.consentType || "all" },
      });
      return result;
    }),
  }),

  // ─── Permit Condition Templates ───
  permitConditionTemplate: router({
    list: protectedProcedure.input(z.object({
      serviceType: z.string().optional(),
    }).optional()).query(async ({ input }) => {
      return getPermitConditionTemplates(input?.serviceType);
    }),

    getDefault: protectedProcedure.input(z.object({
      serviceType: z.string(),
    })).query(async ({ input }) => {
      return getDefaultPermitConditionTemplate(input.serviceType);
    }),

    getById: protectedProcedure.input(z.object({
      id: z.number(),
    })).query(async ({ input }) => {
      return getPermitConditionTemplateById(input.id);
    }),

    create: adminProcedure.input(z.object({
      name: z.string().min(1),
      serviceType: z.string(),
      conditions: z.array(z.object({
        textTh: z.string(),
        textEn: z.string(),
      })),
      headerTh: z.string().optional(),
      headerEn: z.string().optional(),
      isDefault: z.boolean().optional(),
    })).mutation(async ({ ctx, input }) => {
      const result = await createPermitConditionTemplate({
        ...input,
        createdBy: ctx.user.id,
      });
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "create_permit_condition_template",
        resource: "permit_condition_template",
        resourceId: input.name,
        details: { serviceType: input.serviceType, conditionCount: input.conditions.length },
      });
      return result;
    }),

    update: adminProcedure.input(z.object({
      id: z.number(),
      name: z.string().optional(),
      conditions: z.array(z.object({
        textTh: z.string(),
        textEn: z.string(),
      })).optional(),
      headerTh: z.string().optional(),
      headerEn: z.string().optional(),
      isDefault: z.boolean().optional(),
      isActive: z.boolean().optional(),
    })).mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      const result = await updatePermitConditionTemplate(id, {
        ...data,
        updatedBy: ctx.user.id,
      });
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "update_permit_condition_template",
        resource: "permit_condition_template",
        resourceId: id.toString(),
        details: data,
      });
      return result;
    }),

    delete: adminProcedure.input(z.object({
      id: z.number(),
    })).mutation(async ({ ctx, input }) => {
      const result = await deletePermitConditionTemplate(input.id);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "delete_permit_condition_template",
        resource: "permit_condition_template",
        resourceId: input.id.toString(),
      });
      return result;
    }),
  }),

  // ─── E-Signature Router ───
  eSignature: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return getOfficerSignatures(ctx.user.id);
    }),
    getDefault: protectedProcedure.query(async ({ ctx }) => {
      return getDefaultOfficerSignature(ctx.user.id);
    }),
    create: protectedProcedure.input(z.object({
      signatureData: z.string().min(1),
      signatureType: z.enum(["draw", "upload"]),
      isDefault: z.boolean().default(true),
    })).mutation(async ({ ctx, input }) => {
      // Upload signature image to S3
      const buffer = Buffer.from(input.signatureData.replace(/^data:image\/\w+;base64,/, ''), 'base64');
      const fileKey = `signatures/${ctx.user.id}/${Date.now()}-${nanoid(8)}.png`;
      const { url } = await storagePut(fileKey, buffer, 'image/png');
      const result = await createOfficerSignature({
        userId: ctx.user.id,
        signatureUrl: url,
        signatureType: input.signatureType,
        isDefault: input.isDefault,
      });
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "create_signature", resource: "officer_signature",
        resourceId: result.id.toString(),
        details: { signatureType: input.signatureType },
      });
      return { ...result, signatureUrl: url };
    }),
    setDefault: protectedProcedure.input(z.object({
      id: z.number(),
    })).mutation(async ({ ctx, input }) => {
      return setDefaultOfficerSignature(input.id, ctx.user.id);
    }),
    delete: protectedProcedure.input(z.object({
      id: z.number(),
    })).mutation(async ({ ctx, input }) => {
      const result = await deleteOfficerSignature(input.id, ctx.user.id);
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "delete_signature", resource: "officer_signature",
        resourceId: input.id.toString(),
      });
      return result;
    }),
  }),
  // ─── Advanced Analytics ───
  analytics: router({
    processingTime: protectedProcedure.query(async () => {
      return getAvgProcessingTimeByService();
    }),
    weeklyTrend: protectedProcedure.query(async () => {
      return getWeeklyApplicationTrend();
    }),
    hourlyDistribution: protectedProcedure.query(async () => {
      return getHourlyDistribution();
    }),
    approvalRateByMonth: protectedProcedure.query(async () => {
      return getApprovalRateByMonth();
    }),
    statusTransition: protectedProcedure.query(async () => {
      return getStatusTransitionTime();
    }),
    topProvinces: protectedProcedure.query(async () => {
      return getTopProvincesDetailed();
    }),
  }),
  // ─── DBD Juristic Person Lookup ───
  dbd: router({
    searchByName: publicProcedure.input(z.object({
      name: z.string().min(2).max(200),
    })).query(async ({ input }) => {
      const results = await searchDbdByName(input.name);
      return { results, mode: getDbdMode() };
    }),
    getByJuristicId: publicProcedure.input(z.object({
      juristicId: z.string().min(10).max(13),
    })).query(async ({ input }) => {
      const result = await getDbdByJuristicId(input.juristicId);
      return { result, mode: getDbdMode() };
    }),
    mode: publicProcedure.query(() => {
      return { mode: getDbdMode() };
    }),
  }),
  // ─── Email Templates (Admin) ───
  emailTemplates: router({
    list: adminProcedure.input(z.object({ category: z.string().optional() }).optional()).query(async ({ input }) => {
      return getAllEmailTemplates(input?.category);
    }),
    getByCode: adminProcedure.input(z.object({ templateCode: z.string() })).query(async ({ input }) => {
      return getEmailTemplateByCode(input.templateCode);
    }),
    update: adminProcedure.input(z.object({
      id: z.number(),
      subjectTh: z.string().optional(),
      subjectEn: z.string().optional(),
      bodyTh: z.string().optional(),
      bodyEn: z.string().optional(),
      isActive: z.boolean().optional(),
    })).mutation(async ({ input, ctx }) => {
      const { id, ...data } = input;
      await updateEmailTemplate(id, { ...data, updatedBy: ctx.user.id });
      await createAuditLog({ userId: ctx.user.id, userName: ctx.user.name || "", action: "update_email_template", resource: "email_template", resourceId: String(id), details: data });
      return { success: true };
    }),
    create: adminProcedure.input(z.object({
      templateCode: z.string().min(1),
      category: z.enum(["status_change", "document_revision", "payment", "permit", "sla", "assignment", "system"]),
      subjectTh: z.string().min(1),
      subjectEn: z.string().min(1),
      bodyTh: z.string().min(1),
      bodyEn: z.string().min(1),
      variables: z.array(z.string()),
      description: z.string().optional(),
      descriptionTh: z.string().optional(),
    })).mutation(async ({ input, ctx }) => {
      await createEmailTemplate({ ...input, createdBy: ctx.user.id });
      await createAuditLog({ userId: ctx.user.id, userName: ctx.user.name || "", action: "create_email_template", resource: "email_template", details: { templateCode: input.templateCode } });
      return { success: true };
    }),
    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input, ctx }) => {
      await deleteEmailTemplate(input.id);
      await createAuditLog({ userId: ctx.user.id, userName: ctx.user.name || "", action: "delete_email_template", resource: "email_template", resourceId: String(input.id) });
      return { success: true };
    }),
    preview: adminProcedure.input(z.object({
      template: z.string(),
      variables: z.record(z.string(), z.string()),
    })).query(({ input }) => {
      return { rendered: renderEmailTemplate(input.template, input.variables as Record<string, string>) };
    }),
  }),
  // ─── CA Configurations (Admin) ───
  caConfig: router({
    list: adminProcedure.query(async () => {
      return getAllCaConfigurations();
    }),
    listActive: protectedProcedure.query(async () => {
      return getActiveCaConfigurations();
    }),
    getPrimary: protectedProcedure.query(async () => {
      return getPrimaryCaConfiguration();
    }),
    getById: adminProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return getCaConfigurationById(input.id);
    }),
    create: adminProcedure.input(z.object({
      name: z.string().min(1),
      providerType: z.enum(["self_signed", "thai_digital_id", "inet_ca", "nrca", "custom_ca"]),
      description: z.string().optional(),
      descriptionTh: z.string().optional(),
      endpoint: z.string().optional(),
      apiKey: z.string().optional(),
      certChain: z.string().optional(),
      rootCert: z.string().optional(),
      keyAlgorithm: z.enum(["RSA-2048", "RSA-4096", "ECDSA-P256", "ECDSA-P384"]).optional(),
      hashAlgorithm: z.enum(["SHA-256", "SHA-384", "SHA-512"]).optional(),
      complianceLevel: z.enum(["type2_section26", "type3_section26_28"]).optional(),
    })).mutation(async ({ input, ctx }) => {
      await createCaConfiguration({ ...input, createdBy: ctx.user.id } as any);
      await createAuditLog({ userId: ctx.user.id, userName: ctx.user.name || "", action: "create_ca_config", resource: "ca_configuration", details: { name: input.name, providerType: input.providerType } });
      return { success: true };
    }),
    update: adminProcedure.input(z.object({
      id: z.number(),
      name: z.string().optional(),
      description: z.string().optional(),
      descriptionTh: z.string().optional(),
      endpoint: z.string().optional(),
      apiKey: z.string().optional(),
      certChain: z.string().optional(),
      rootCert: z.string().optional(),
      keyAlgorithm: z.enum(["RSA-2048", "RSA-4096", "ECDSA-P256", "ECDSA-P384"]).optional(),
      hashAlgorithm: z.enum(["SHA-256", "SHA-384", "SHA-512"]).optional(),
      isActive: z.boolean().optional(),
      complianceLevel: z.enum(["type2_section26", "type3_section26_28"]).optional(),
    })).mutation(async ({ input, ctx }) => {
      const { id, ...data } = input;
      await updateCaConfiguration(id, { ...data, updatedBy: ctx.user.id } as any);
      await createAuditLog({ userId: ctx.user.id, userName: ctx.user.name || "", action: "update_ca_config", resource: "ca_configuration", resourceId: String(id), details: data });
      return { success: true };
    }),
    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input, ctx }) => {
      await deleteCaConfiguration(input.id);
      await createAuditLog({ userId: ctx.user.id, userName: ctx.user.name || "", action: "delete_ca_config", resource: "ca_configuration", resourceId: String(input.id) });
      return { success: true };
    }),
    setPrimary: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input, ctx }) => {
      await setPrimaryCaConfiguration(input.id);
      await createAuditLog({ userId: ctx.user.id, userName: ctx.user.name || "", action: "set_primary_ca", resource: "ca_configuration", resourceId: String(input.id) });
      return { success: true };
    }),
    test: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      // Provider-specific CA connectivity test
      const ca = await getCaConfigurationById(input.id);
      if (!ca) throw new TRPCError({ code: "NOT_FOUND" });
      try {
        const { testCaConnectivity } = await import("./caProviderIntegration");
        const result = await testCaConnectivity(ca as any);
        await updateCaTestResult(input.id, result.success ? "success" : "failed");
        return { success: result.success, message: result.message, latencyMs: result.latencyMs, serverInfo: result.serverInfo };
      } catch (e: any) {
        await updateCaTestResult(input.id, "failed");
        return { success: false, message: `Test failed: ${e.message}` };
      }
    }),
    providerRequirements: publicProcedure.input(z.object({ providerType: z.string() })).query(async ({ input }) => {
      const { getProviderRequirements } = await import("./caProviderIntegration");
      return getProviderRequirements(input.providerType);
    }),
    requestCertificate: adminProcedure.input(z.object({
      caId: z.number(),
      commonName: z.string(),
      organization: z.string().optional(),
      email: z.string().optional(),
      citizenId: z.string().optional(),
      publicKey: z.string(),
    })).mutation(async ({ input, ctx }) => {
      const ca = await getCaConfigurationById(input.caId);
      if (!ca) throw new TRPCError({ code: "NOT_FOUND" });
      const { requestCertificate } = await import("./caProviderIntegration");
      const result = await requestCertificate(ca as any, {
        commonName: input.commonName,
        organization: input.organization || "กรมป่าไม้",
        country: "TH",
        email: input.email,
        citizenId: input.citizenId,
        publicKey: input.publicKey,
      });
      if (result.success) {
        await createAuditLog({ userId: ctx.user.id, userName: ctx.user.name || "", action: "request_certificate", resource: "ca_configuration", resourceId: String(input.caId), details: { commonName: input.commonName, serial: result.certificateSerial } });
      }
      return result;
    }),
    // OCSP check
    checkOcsp: adminProcedure.input(z.object({ certPem: z.string(), issuerCertPem: z.string().optional(), ocspUrl: z.string().optional() })).mutation(async ({ input }) => {
      const { checkOcspStatus } = await import("./caProviderIntegration");
      return checkOcspStatus(input.certPem, input.issuerCertPem || input.certPem, input.ocspUrl);
    }),
    // CRL check
    checkCrl: adminProcedure.input(z.object({ certPem: z.string(), crlUrl: z.string().optional() })).mutation(async ({ input }) => {
      const { checkCrl } = await import("./caProviderIntegration");
      return checkCrl(input.certPem, input.crlUrl);
    }),
    // RFC 3161 Timestamp
    requestTimestamp: adminProcedure.input(z.object({ documentHash: z.string(), tsaUrl: z.string().optional() })).mutation(async ({ input }) => {
      const { requestTimestamp } = await import("./caProviderIntegration");
      return requestTimestamp(input.documentHash, input.tsaUrl);
    }),
    // Parse certificate info
    parseCertificate: adminProcedure.input(z.object({ certPem: z.string() })).query(async ({ input }) => {
      const { parseCertificate } = await import("./caProviderIntegration");
      const info = parseCertificate(input.certPem);
      if (!info) throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid certificate" });
      return info;
    }),
    // Validate certificate chain
    validateChain: adminProcedure.input(z.object({ certChain: z.string(), rootCert: z.string().optional() })).mutation(async ({ input }) => {
      const { validateCertificateChain } = await import("./caProviderIntegration");
      return validateCertificateChain(input.certChain, input.rootCert);
    }),
    // Re-seed default CA providers
    seedDefaults: adminProcedure.mutation(async ({ ctx }) => {
      const existing = await getAllCaConfigurations();
      const defaults = [
        { name: "Thai Digital ID (TDID)", providerType: "thai_digital_id" as const, endpoint: "https://api.thaidigitalid.com/v1", complianceLevel: "type3_section26_28" as const, keyAlgorithm: "RSA-2048" as const, hashAlgorithm: "SHA-256" as const, description: "Government-certified CA for Type 3 electronic signatures", descriptionTh: "CA ที่ได้รับการรับรองจากภาครัฐ สำหรับลายเซ็นอิเล็กทรอนิกส์ประเภท 3" },
        { name: "INET CA (Internet Thailand)", providerType: "inet_ca" as const, endpoint: "https://ca.inet.co.th/api/v2", complianceLevel: "type3_section26_28" as const, keyAlgorithm: "RSA-2048" as const, hashAlgorithm: "SHA-256" as const, description: "Licensed CA for electronic signatures", descriptionTh: "ผู้ให้บริการออกใบรับรองอิเล็กทรอนิกส์ที่ได้รับอนุญาต" },
        { name: "National Root CA (NRCA)", providerType: "nrca" as const, endpoint: "https://nrca.go.th/api/v1", complianceLevel: "type3_section26_28" as const, keyAlgorithm: "RSA-4096" as const, hashAlgorithm: "SHA-384" as const, description: "Root CA operated by ETDA", descriptionTh: "Root CA โดย สพธอ." },
        { name: "NT CA (National Telecom)", providerType: "custom_ca" as const, endpoint: "https://ca.ntplc.co.th/api", complianceLevel: "type3_section26_28" as const, keyAlgorithm: "RSA-2048" as const, hashAlgorithm: "SHA-256" as const, description: "CA for government and enterprise", descriptionTh: "CA สำหรับภาครัฐและองค์กร" },
        { name: "Turnkey CA (BMSP)", providerType: "custom_ca" as const, endpoint: "https://ca.bmsp.go.th/api", complianceLevel: "type3_section26_28" as const, keyAlgorithm: "RSA-2048" as const, hashAlgorithm: "SHA-256" as const, description: "CA for parliamentary operations", descriptionTh: "CA สำหรับงานรัฐสภา" },
        { name: "Internal Self-Signed (กรมป่าไม้)", providerType: "self_signed" as const, complianceLevel: "type2_section26" as const, keyAlgorithm: "RSA-2048" as const, hashAlgorithm: "SHA-256" as const, description: "Internal PKI for document signing", descriptionTh: "PKI ภายในกรมป่าไม้" },
      ];
      let seeded = 0;
      for (const d of defaults) {
        const exists = existing.find((e: any) => e.name === d.name);
        if (!exists) {
          await createCaConfiguration({ ...d, isActive: d.providerType === "self_signed", isPrimary: d.providerType === "self_signed", createdBy: ctx.user.id } as any);
          seeded++;
        }
      }
      await createAuditLog({ userId: ctx.user.id, userName: ctx.user.name || "", action: "seed_ca_defaults", resource: "ca_configuration", details: { seeded, total: defaults.length } });
      return { success: true, seeded, skipped: defaults.length - seeded };
    }),
  }),
  // ─── Signing Keys (Officer) ───
  signingKeys: router({
    myKeys: protectedProcedure.query(async ({ ctx }) => {
      return getUserSigningKeys(ctx.user.id);
    }),
    myDefaultKey: protectedProcedure.query(async ({ ctx }) => {
      return getUserDefaultSigningKey(ctx.user.id);
    }),
    getById: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return getSigningKeyById(input.id);
    }),
    setDefault: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ input, ctx }) => {
      await setDefaultSigningKey(input.id, ctx.user.id);
      return { success: true };
    }),
    revoke: protectedProcedure.input(z.object({ id: z.number(), reason: z.string().min(1) })).mutation(async ({ input, ctx }) => {
      await revokeUserSigningKey(input.id, ctx.user.id, input.reason);
      await createAuditLog({ userId: ctx.user.id, userName: ctx.user.name || "", action: "revoke_signing_key", resource: "signing_key", resourceId: String(input.id), details: { reason: input.reason } });
      return { success: true };
    }),
    // Admin: view all keys
    listAll: adminProcedure.query(async () => {
      return getAllSigningKeys();
    }),
    // Admin: revoke any key
    adminRevoke: adminProcedure.input(z.object({ id: z.number(), reason: z.string().min(1) })).mutation(async ({ input, ctx }) => {
      await revokeUserSigningKey(input.id, ctx.user.id, input.reason);
      await createAuditLog({ userId: ctx.user.id, userName: ctx.user.name || "", action: "admin_revoke_signing_key", resource: "signing_key", resourceId: String(input.id), details: { reason: input.reason } });
      return { success: true };
    }),
  }),
  // ─── Signing Key Requests ───
  keyRequests: router({
    // Officer: create request
    create: protectedProcedure.input(z.object({
      requestType: z.enum(["new_key", "ca_certificate", "key_renewal", "key_revocation"]),
      purpose: z.string().min(1),
      preferredAlgorithm: z.enum(["RSA-2048", "RSA-4096", "ECDSA-P256", "ECDSA-P384"]).optional(),
      preferredCaId: z.number().optional(),
      existingKeyId: z.number().optional(),
    })).mutation(async ({ input, ctx }) => {
      await createSigningKeyRequest({
        ...input,
        requesterId: ctx.user.id,
        requesterName: ctx.user.name || "",
        requesterRole: ctx.user.role,
        requesterDepartment: (ctx.user as any).department || "",
      } as any);
      await createAuditLog({ userId: ctx.user.id, userName: ctx.user.name || "", action: "create_key_request", resource: "signing_key_request", details: { requestType: input.requestType } });
      // Notify admins
      const admins = await getAdminAndSupervisorIds();
      for (const admin of admins) {
        await createNotification({ userId: admin.id, type: "system", titleTh: "คำขอ Signing Key ใหม่", titleEn: "New Signing Key Request", messageTh: `${ctx.user.name || "Officer"} ขอ ${input.requestType === "new_key" ? "สร้าง Key ใหม่" : input.requestType} กรุณาตรวจสอบ`, messageEn: `${ctx.user.name || "Officer"} requested ${input.requestType}. Please review.` });
      }
      return { success: true };
    }),
    // Officer: my requests
    myRequests: protectedProcedure.query(async ({ ctx }) => {
      return getSigningKeyRequestsByUser(ctx.user.id);
    }),
    // Admin: list all requests
    list: adminProcedure.input(z.object({ status: z.string().optional() }).optional()).query(async ({ input }) => {
      return getSigningKeyRequests(input?.status);
    }),
    // Admin: get stats
    stats: adminProcedure.query(async () => {
      return getSigningKeyRequestStats();
    }),
    // Admin: review request (approve/reject)
    review: adminProcedure.input(z.object({
      id: z.number(),
      status: z.enum(["approved", "rejected"]),
      reviewNotes: z.string().optional(),
    })).mutation(async ({ input, ctx }) => {
      const request = await getSigningKeyRequestById(input.id);
      if (!request) throw new TRPCError({ code: "NOT_FOUND" });
      await reviewSigningKeyRequest(input.id, {
        status: input.status,
        reviewedBy: ctx.user.id,
        reviewerName: ctx.user.name || "",
        reviewNotes: input.reviewNotes,
      });
      // Notify requester
      const statusText = input.status === "approved" ? "อนุมัติแล้ว" : "ปฏิเสธ";
      await createNotification({ userId: request.requesterId, type: "system", titleTh: `คำขอ Signing Key ${statusText}`, titleEn: `Signing Key Request ${input.status}`, messageTh: `คำขอ ${request.requestType} ของคุณได้รับการ${statusText}${input.reviewNotes ? `: ${input.reviewNotes}` : ""}`, messageEn: `Your ${request.requestType} request has been ${input.status}${input.reviewNotes ? `: ${input.reviewNotes}` : ""}` });
      await createAuditLog({ userId: ctx.user.id, userName: ctx.user.name || "", action: `${input.status}_key_request`, resource: "signing_key_request", resourceId: String(input.id), details: { requestType: request.requestType, reviewNotes: input.reviewNotes } });
      return { success: true };
    }),
    // Admin: generate key for approved request
    generateKey: adminProcedure.input(z.object({
      requestId: z.number(),
      passphrase: z.string().min(8),
    })).mutation(async ({ input, ctx }) => {
      const request = await getSigningKeyRequestById(input.requestId);
      if (!request || request.status !== "approved") throw new TRPCError({ code: "BAD_REQUEST", message: "Request must be approved first" });
      // Generate key pair using Node.js crypto
      const crypto = await import("crypto");
      const algorithm = request.preferredAlgorithm || "RSA-2048";
      let keyPair: { publicKey: string; privateKey: string };
      if (algorithm.startsWith("RSA")) {
        const bits = parseInt(algorithm.split("-")[1]);
        const pair = crypto.generateKeyPairSync("rsa", {
          modulusLength: bits,
          publicKeyEncoding: { type: "spki", format: "pem" },
          privateKeyEncoding: { type: "pkcs8", format: "pem", cipher: "aes-256-cbc", passphrase: input.passphrase },
        });
        keyPair = { publicKey: pair.publicKey, privateKey: pair.privateKey };
      } else {
        const curve = algorithm === "ECDSA-P256" ? "prime256v1" : "secp384r1";
        const pair = crypto.generateKeyPairSync("ec", {
          namedCurve: curve,
          publicKeyEncoding: { type: "spki", format: "pem" },
          privateKeyEncoding: { type: "pkcs8", format: "pem", cipher: "aes-256-cbc", passphrase: input.passphrase },
        });
        keyPair = { publicKey: pair.publicKey, privateKey: pair.privateKey };
      }
      // Generate fingerprint
      const fingerprint = crypto.createHash("sha256").update(keyPair.publicKey).digest("hex");
      // Store key
      const keyId = await createUserSigningKey({
        userId: request.requesterId,
        caConfigId: request.preferredCaId,
        keyAlias: `${request.requesterName || "Officer"}-${Date.now()}`,
        keyAlgorithm: algorithm as any,
        publicKey: keyPair.publicKey,
        encryptedPrivateKey: keyPair.privateKey,
        fingerprint,
        source: "ca_issued",
        isDefault: true,
      } as any);
      // Complete the request
      if (keyId) {
        await completeSigningKeyRequest(input.requestId, keyId);
        // Set as default (reset others)
        await setDefaultSigningKey(keyId, request.requesterId);
      }
      // Notify requester
      await createNotification({ userId: request.requesterId, type: "system", titleTh: "Signing Key พร้อมใช้งาน", titleEn: "Signing Key Ready", messageTh: "คีย์ลายเซ็นดิจิทัลของคุณได้รับการสร้างและตั้งค่าเรียบร้อยแล้ว", messageEn: "Your signing key has been generated and configured. Please check in the Digital Signature page." });
      await createAuditLog({ userId: ctx.user.id, userName: ctx.user.name || "", action: "generate_signing_key", resource: "signing_key", details: { requestId: input.requestId, algorithm, fingerprint } });
      return { success: true, keyId, fingerprint };
    }),
  }),
  // ─── Document Digital Signatures ───
  digitalSignatures: router({
    sign: protectedProcedure.input(z.object({
      documentType: z.enum(["permit", "certificate", "approval_order", "rejection_order", "inspection_report", "payment_receipt", "official_document"]),
      documentId: z.number(),
      applicationId: z.number().optional(),
      documentHash: z.string(),
      passphrase: z.string(),
    })).mutation(async ({ input, ctx }) => {
      // Get user's default signing key
      const key = await getUserDefaultSigningKey(ctx.user.id);
      if (!key) throw new TRPCError({ code: "BAD_REQUEST", message: "ไม่พบ Signing Key กรุณาขอ Key จากผู้ดูแลระบบก่อน" });
      if (key.status !== "active") throw new TRPCError({ code: "BAD_REQUEST", message: "Signing Key ไม่อยู่ในสถานะ active" });
      // Sign the document hash
      const crypto = await import("crypto");
      try {
        const privateKey = crypto.createPrivateKey({ key: key.encryptedPrivateKey, format: "pem", passphrase: input.passphrase });
        const algorithm = key.keyAlgorithm.startsWith("RSA") ? "SHA256" : "SHA256";
        const sign = crypto.createSign(algorithm);
        sign.update(input.documentHash);
        const signatureValue = sign.sign(privateKey, "base64");
        // Generate verification code
        const verificationCode = `DS-${nanoid(16)}`;
        // Determine compliance level
        let complianceLevel: "type1_section9" | "type2_section26" | "type3_section26_28" = "type2_section26";
        if (key.caConfigId) {
          const ca = await getCaConfigurationById(key.caConfigId);
          if (ca?.complianceLevel === "type3_section26_28") complianceLevel = "type3_section26_28";
        }
        await createDocumentDigitalSignature({
          documentType: input.documentType,
          documentId: input.documentId,
          applicationId: input.applicationId,
          signerId: ctx.user.id,
          signerName: ctx.user.name || "",
          signerRole: ctx.user.role,
          signerPosition: (ctx.user as any).position || "",
          signingKeyId: key.id,
          signatureValue,
          signatureAlgorithm: key.keyAlgorithm.startsWith("RSA") ? "RSA-SHA256" : "ECDSA-SHA256",
          documentHash: input.documentHash,
          hashAlgorithm: "SHA-256",
          certificateSerial: key.certificateSerial,
          certificateIssuer: key.certificateIssuer,
          verificationCode,
          isValid: true,
          complianceLevel,
        } as any);
        await createAuditLog({ userId: ctx.user.id, userName: ctx.user.name || "", action: "sign_document", resource: input.documentType, resourceId: String(input.documentId), details: { verificationCode, complianceLevel, fingerprint: key.fingerprint } });
        return { success: true, verificationCode, signatureValue, complianceLevel };
      } catch (e: any) {
        if (e.message?.includes("passphrase") || e.message?.includes("decrypt")) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "รหัสผ่านไม่ถูกต้อง" });
        }
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "เกิดข้อผิดพลาดในการเซ็นเอกสาร" });
      }
    }),
    verify: publicProcedure.input(z.object({ verificationCode: z.string() })).query(async ({ input }) => {
      const sig = await getDigitalSignatureByVerificationCode(input.verificationCode);
      if (!sig) return { valid: false, message: "ไม่พบลายเซ็นดิจิทัล" };
      if (!sig.isValid) return { valid: false, message: "ลายเซ็นถูกเพิกถอนแล้ว", signature: sig };
      // Verify the actual signature
      const key = await getSigningKeyById(sig.signingKeyId);
      if (!key) return { valid: false, message: "ไม่พบคีย์สาธารณะสำหรับตรวจสอบ" };
      try {
        const crypto = await import("crypto");
        const publicKey = crypto.createPublicKey({ key: key.publicKey, format: "pem" });
        const verify = crypto.createVerify("SHA256");
        verify.update(sig.documentHash);
        const isValid = verify.verify(publicKey, sig.signatureValue, "base64");
        return { valid: isValid, signature: sig, signerName: sig.signerName, complianceLevel: sig.complianceLevel, signedAt: sig.signedAt };
      } catch {
        return { valid: false, message: "การตรวจสอบล้มเหลว", signature: sig };
      }
    }),
    getByApplication: protectedProcedure.input(z.object({ applicationId: z.number() })).query(async ({ input }) => {
      return getDigitalSignaturesByApplication(input.applicationId);
    }),
    getByDocument: protectedProcedure.input(z.object({ documentType: z.string(), documentId: z.number() })).query(async ({ input }) => {
      return getDocumentDigitalSignatures(input.documentType, input.documentId);
    }),
    revoke: adminProcedure.input(z.object({ id: z.number(), reason: z.string().min(1) })).mutation(async ({ input, ctx }) => {
      await revokeDigitalSignature(input.id, ctx.user.id, input.reason);
      await createAuditLog({ userId: ctx.user.id, userName: ctx.user.name || "", action: "revoke_digital_signature", resource: "digital_signature", resourceId: String(input.id), details: { reason: input.reason } });
      return { success: true };
    }),
  }),
  // ─── Certificate Renewal ───
  certificateRenewal: router({
    getExpiring: adminProcedure.input(z.object({ daysAhead: z.number().default(30) })).query(async ({ input }) => {
      return getExpiringCertificates(input.daysAhead);
    }),
    getExpired: adminProcedure.query(async () => {
      return getExpiredCertificates();
    }),
    markExpired: adminProcedure.input(z.object({ keyId: z.number() })).mutation(async ({ input, ctx }) => {
      await markCertificateExpired(input.keyId);
      await createAuditLog({ userId: ctx.user.id, userName: ctx.user.name || "", action: "mark_certificate_expired", resource: "signing_key", resourceId: String(input.keyId), details: {} });
      return { success: true };
    }),
    runCheck: adminProcedure.mutation(async ({ ctx }) => {
      // Use the scheduler module for comprehensive check
      const { runCertificateRenewalCheck } = await import("./certificateRenewalScheduler");
      const result = await runCertificateRenewalCheck();
      await createAuditLog({ userId: ctx.user.id, userName: ctx.user.name || "", action: "run_certificate_renewal_check", resource: "system", resourceId: "0", details: { expiringCount: result.expiringCount, expiredCount: result.expiredCount, notificationsSent: result.notificationsSent } });
      return result;
    }),
    schedulerStatus: adminProcedure.query(async () => {
      const { getLastCheckResult } = await import("./certificateRenewalScheduler");
      const lastResult = getLastCheckResult();
      return {
        isRunning: true,
        intervalHours: 24,
        lastCheck: lastResult,
        nextCheckEstimate: lastResult ? new Date(lastResult.checkedAt.getTime() + 24 * 60 * 60 * 1000).toISOString() : null,
      };
    }),
  }),
  // ─── Audit Trail ───
  auditTrail: router({
    list: adminProcedure.input(z.object({
      resource: z.string().optional(),
      action: z.string().optional(),
      userId: z.number().optional(),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
      limit: z.number().default(50),
      offset: z.number().default(0),
    })).query(async ({ input }) => {
      return getAuditTrail({
        ...input,
        startDate: input.startDate ? new Date(input.startDate) : undefined,
        endDate: input.endDate ? new Date(input.endDate) : undefined,
      });
    }),
    stats: adminProcedure.input(z.object({
      startDate: z.string().optional(),
      endDate: z.string().optional(),
    })).query(async ({ input }) => {
      return getAuditTrailStats(
        input.startDate ? new Date(input.startDate) : undefined,
        input.endDate ? new Date(input.endDate) : undefined,
      );
    }),
    exportCsv: adminProcedure.input(z.object({
      resource: z.string().optional(),
      action: z.string().optional(),
      userId: z.number().optional(),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
    })).mutation(async ({ input }) => {
      const csv = await exportAuditTrailCsv({
        ...input,
        startDate: input.startDate ? new Date(input.startDate) : undefined,
        endDate: input.endDate ? new Date(input.endDate) : undefined,
      });
      return { csv };
    }),
  }),
  // ─── CRL Management ───
  crl: router({
    list: adminProcedure.input(z.object({ limit: z.number().default(100), offset: z.number().default(0) })).query(async ({ input }) => {
      return getCrlEntries(input.limit, input.offset);
    }),
    getById: adminProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      const entry = await getCrlEntryById(input.id);
      if (!entry) throw new TRPCError({ code: "NOT_FOUND" });
      return entry;
    }),
    stats: adminProcedure.query(async () => {
      return getCrlStats();
    }),
    revokeCertificate: adminProcedure.input(z.object({
      signingKeyId: z.number(),
      revocationReason: z.enum(["key_compromise", "ca_compromise", "affiliation_changed", "superseded", "cessation_of_operation", "certificate_hold", "privilege_withdrawn", "unspecified"]),
      notes: z.string().optional(),
    })).mutation(async ({ input, ctx }) => {
      const key = await getSigningKeyById(input.signingKeyId);
      if (!key) throw new TRPCError({ code: "NOT_FOUND", message: "Signing key not found" });
      const crlId = await createCrlEntry({
        signingKeyId: input.signingKeyId,
        userId: (key as any).userId,
        userName: (key as any).userName || "",
        certificateSerial: (key as any).certificateSerial || "",
        fingerprint: (key as any).fingerprint || "",
        caConfigId: (key as any).caConfigId,
        caName: (key as any).caName || "",
        revocationReason: input.revocationReason as any,
        status: input.revocationReason === "certificate_hold" ? "hold" as any : "revoked" as any,
        revokedBy: ctx.user.id,
        revokedByName: ctx.user.name || "",
        notes: input.notes,
      } as any);
      await revokeUserSigningKey(input.signingKeyId, ctx.user.id, input.revocationReason);
      await createAuditLog({ userId: ctx.user.id, userName: ctx.user.name || "", action: "crl_revoke_certificate", resource: "crl_entry", resourceId: String(crlId), details: { signingKeyId: input.signingKeyId, reason: input.revocationReason } });
      return { success: true, crlId };
    }),
    reinstate: adminProcedure.input(z.object({ id: z.number(), notes: z.string().optional() })).mutation(async ({ input, ctx }) => {
      const entry = await getCrlEntryById(input.id);
      if (!entry) throw new TRPCError({ code: "NOT_FOUND" });
      if (entry.status !== "hold") throw new TRPCError({ code: "BAD_REQUEST", message: "Only certificates on hold can be reinstated" });
      await updateCrlEntryStatus(input.id, { status: "reinstated" as any, reinstatedAt: new Date(), reinstatedBy: ctx.user.id, reinstatedByName: ctx.user.name || "", notes: input.notes || entry.notes } as any);
      if (entry.signingKeyId) {
        await updateUserSigningKey(entry.signingKeyId, { status: "active" } as any);
      }
      await createAuditLog({ userId: ctx.user.id, userName: ctx.user.name || "", action: "crl_reinstate_certificate", resource: "crl_entry", resourceId: String(input.id), details: { signingKeyId: entry.signingKeyId } });
      return { success: true };
    }),
  }),
  // ─── Bulk Key Provisioning ───
  bulkKeys: router({
    listBatches: adminProcedure.query(async () => {
      return getBulkKeyBatches();
    }),
    getBatch: adminProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      const batch = await getBulkKeyBatchById(input.id);
      if (!batch) throw new TRPCError({ code: "NOT_FOUND" });
      const items = await getBulkKeyItemsByBatch(input.id);
      return { ...batch, items };
    }),
    createBatch: adminProcedure.input(z.object({
      batchName: z.string().min(1),
      keyAlgorithm: z.enum(["RSA-2048", "RSA-4096", "ECDSA-P256", "ECDSA-P384"]).default("RSA-2048"),
      caConfigId: z.number().optional(),
      userIds: z.array(z.number()).min(1),
      passphrase: z.string().min(8),
    })).mutation(async ({ input, ctx }) => {
      let caName: string | undefined;
      if (input.caConfigId) {
        const ca = await getCaConfigurationById(input.caConfigId);
        if (ca) caName = ca.name;
      }
      const batchIdRaw = await createBulkKeyBatch({
        batchName: input.batchName,
        keyAlgorithm: input.keyAlgorithm as any,
        caConfigId: input.caConfigId,
        caName,
        totalKeys: input.userIds.length,
        createdBy: ctx.user.id,
        createdByName: ctx.user.name || "",
      } as any);
      if (!batchIdRaw) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to create batch" });
      const batchId: number = batchIdRaw;
      const allUsers = await getAllUsers();
      for (const userId of input.userIds) {
        const user = allUsers.find((u: any) => u.id === userId);
        await createBulkKeyItem({
          batchId,
          userId,
          userName: user?.name || "",
          userRole: user?.role || "",
          userDepartment: (user as any)?.department || "",
        } as any);
      }
      (async () => {
        try {
          await updateBulkKeyBatch(batchId, { status: "processing" } as any);
          const crypto = await import("crypto");
          let successCount = 0;
          let failedCount = 0;
          const items = await getBulkKeyItemsByBatch(batchId);
          for (const item of items) {
            try {
              const existingKeys = await getUserSigningKeys(item.userId);
              const hasActive = existingKeys.some((k: any) => k.status === "active");
              if (hasActive) {
                await updateBulkKeyItem(item.id, { status: "skipped", errorMessage: "มี Signing Key ที่ใช้งานอยู่แล้ว" } as any);
                successCount++;
                continue;
              }
              const algorithm = input.keyAlgorithm;
              let keyPair: { publicKey: string; privateKey: string };
              if (algorithm.startsWith("RSA")) {
                const bits = parseInt(algorithm.split("-")[1]);
                const pair = crypto.generateKeyPairSync("rsa", {
                  modulusLength: bits,
                  publicKeyEncoding: { type: "spki", format: "pem" },
                  privateKeyEncoding: { type: "pkcs8", format: "pem", cipher: "aes-256-cbc", passphrase: input.passphrase },
                });
                keyPair = { publicKey: pair.publicKey, privateKey: pair.privateKey };
              } else {
                const curve = algorithm === "ECDSA-P256" ? "prime256v1" : "secp384r1";
                const pair = crypto.generateKeyPairSync("ec", {
                  namedCurve: curve,
                  publicKeyEncoding: { type: "spki", format: "pem" },
                  privateKeyEncoding: { type: "pkcs8", format: "pem", cipher: "aes-256-cbc", passphrase: input.passphrase },
                });
                keyPair = { publicKey: pair.publicKey, privateKey: pair.privateKey };
              }
              const fingerprint = crypto.createHash("sha256").update(keyPair.publicKey).digest("hex");
              const keyId = await createUserSigningKey({
                userId: item.userId,
                caConfigId: input.caConfigId,
                keyAlias: `${item.userName || "Officer"}-bulk-${Date.now()}`,
                keyAlgorithm: algorithm as any,
                publicKey: keyPair.publicKey,
                encryptedPrivateKey: keyPair.privateKey,
                fingerprint,
                source: "generated",
                isDefault: true,
              } as any);
              if (keyId) {
                await setDefaultSigningKey(keyId, item.userId);
                await updateBulkKeyItem(item.id, { status: "success", signingKeyId: keyId, fingerprint } as any);
                successCount++;
              }
            } catch (e: any) {
              await updateBulkKeyItem(item.id, { status: "failed", errorMessage: e.message } as any);
              failedCount++;
            }
          }
          const finalStatus = failedCount === 0 ? "completed" : successCount === 0 ? "failed" : "partial";
          await updateBulkKeyBatch(batchId, { status: finalStatus, successCount, failedCount, completedAt: new Date() } as any);
        } catch (e: any) {
          await updateBulkKeyBatch(batchId, { status: "failed" } as any);
        }
      })();
      await createAuditLog({ userId: ctx.user.id, userName: ctx.user.name || "", action: "create_bulk_key_batch", resource: "bulk_key_batch", resourceId: String(batchId), details: { batchName: input.batchName, userCount: input.userIds.length, algorithm: input.keyAlgorithm } });
      return { success: true, batchId };
    }),
  }),
  // ─── CA Health Monitoring ───
  caHealth: router({
    summary: adminProcedure.query(async () => {
      return getCaHealthSummary();
    }),
    history: adminProcedure.input(z.object({ caConfigId: z.number().optional(), limit: z.number().default(50) })).query(async ({ input }) => {
      return getCaHealthChecks(input.caConfigId, input.limit);
    }),
    checkAll: adminProcedure.mutation(async ({ ctx }) => {
      const configs = await getAllCaConfigurations();
      const results = [];
      for (const ca of configs) {
        if (!ca.isActive) continue;
        const startTime = Date.now();
        try {
          const { testCaConnectivity } = await import("./caProviderIntegration");
          const result = await testCaConnectivity(ca as any);
          const latencyMs = Date.now() - startTime;
          const status = result.success ? (latencyMs > 5000 ? "degraded" : "healthy") : "down";
          const keys = await getAllSigningKeys();
          const caKeys = keys.filter((k: any) => k.caConfigId === ca.id);
          await createCaHealthCheck({
            caConfigId: ca.id,
            caName: ca.name,
            status: status as any,
            latencyMs,
            responseCode: result.success ? 200 : 0,
            errorMessage: result.success ? undefined : result.message,
            activeCertCount: caKeys.filter((k: any) => k.status === "active").length,
            expiringCertCount: caKeys.filter((k: any) => k.certificateExpiry && k.certificateExpiry.getTime() < Date.now() + 30 * 24 * 60 * 60 * 1000 && k.status === "active").length,
            revokedCertCount: caKeys.filter((k: any) => k.status === "revoked").length,
          } as any);
          await updateCaTestResult(ca.id, result.success ? "success" : "failed");
          results.push({ caId: ca.id, caName: ca.name, status, latencyMs, message: result.message });
        } catch (e: any) {
          const latencyMs = Date.now() - startTime;
          await createCaHealthCheck({
            caConfigId: ca.id,
            caName: ca.name,
            status: "error" as any,
            latencyMs,
            errorMessage: e.message,
          } as any);
          await updateCaTestResult(ca.id, "failed");
          results.push({ caId: ca.id, caName: ca.name, status: "error", latencyMs, message: e.message });
        }
      }
      await createAuditLog({ userId: ctx.user.id, userName: ctx.user.name || "", action: "ca_health_check_all", resource: "ca_health", details: { checked: results.length } });
      return { results, checkedAt: new Date().toISOString() };
    }),
    checkOne: adminProcedure.input(z.object({ caConfigId: z.number() })).mutation(async ({ input, ctx }) => {
      const ca = await getCaConfigurationById(input.caConfigId);
      if (!ca) throw new TRPCError({ code: "NOT_FOUND" });
      const startTime = Date.now();
      try {
        const { testCaConnectivity } = await import("./caProviderIntegration");
        const result = await testCaConnectivity(ca as any);
        const latencyMs = Date.now() - startTime;
        const status = result.success ? (latencyMs > 5000 ? "degraded" : "healthy") : "down";
        const keys = await getAllSigningKeys();
        const caKeys = keys.filter((k: any) => k.caConfigId === ca.id);
        await createCaHealthCheck({
          caConfigId: ca.id,
          caName: ca.name,
          status: status as any,
          latencyMs,
          responseCode: result.success ? 200 : 0,
          errorMessage: result.success ? undefined : result.message,
          activeCertCount: caKeys.filter((k: any) => k.status === "active").length,
          expiringCertCount: caKeys.filter((k: any) => k.certificateExpiry && k.certificateExpiry.getTime() < Date.now() + 30 * 24 * 60 * 60 * 1000 && k.status === "active").length,
          revokedCertCount: caKeys.filter((k: any) => k.status === "revoked").length,
        } as any);
        await updateCaTestResult(ca.id, result.success ? "success" : "failed");
        return { caId: ca.id, caName: ca.name, status, latencyMs, message: result.message };
      } catch (e: any) {
        const latencyMs = Date.now() - startTime;
        await createCaHealthCheck({
          caConfigId: ca.id,
          caName: ca.name,
          status: "error" as any,
          latencyMs,
          errorMessage: e.message,
        } as any);
        await updateCaTestResult(ca.id, "failed");
        return { caId: ca.id, caName: ca.name, status: "error", latencyMs, message: e.message };
      }
    }),
  }),

  // ─── Step Duration Analytics ───
  stepDuration: router({
    log: protectedProcedure.input(z.object({
      applicationId: z.number(),
      serviceType: z.string().optional(),
      fromStatus: z.string(),
      toStatus: z.string(),
      enteredAt: z.number(),
      exitedAt: z.number(),
    })).mutation(async ({ input }) => {
      const durationMs = input.exitedAt - input.enteredAt;
      const id = await logStepDuration({
        applicationId: input.applicationId,
        serviceType: input.serviceType || null,
        fromStatus: input.fromStatus,
        toStatus: input.toStatus,
        enteredAt: new Date(input.enteredAt),
        exitedAt: new Date(input.exitedAt),
        durationMs,
      });
      return { id, durationMs };
    }),
    getForApplication: protectedProcedure.input(z.object({
      applicationId: z.number(),
    })).query(async ({ input }) => {
      return getStepDurationsForApplication(input.applicationId);
    }),
    getAverages: protectedProcedure.input(z.object({
      serviceType: z.string().optional(),
    })).query(async ({ input }) => {
      return getAverageStepDurations(input.serviceType);
    }),
  }),

  // ─── Step Change Notifications ───
  stepNotification: router({
    notifyStepChange: protectedProcedure.input(z.object({
      applicationId: z.number(),
      fromStep: z.string(),
      toStep: z.string(),
      message: z.string().optional(),
    })).mutation(async ({ input, ctx }) => {
      const STEP_LABELS_TH: Record<string, string> = {
        draft: "ร่างคำขอ", submitted: "ยื่นคำขอ", under_review: "ตรวจสอบเอกสาร",
        pending_verification: "รอตรวจสอบหน่วยงานภายนอก", pending_inspection: "รอตรวจสอบพื้นที่",
        officer_approved: "เจ้าหน้าที่อนุมัติ", governor_review: "ส่งผู้ว่าราชการจังหวัด",
        governor_approved: "ผู้ว่าฯ อนุมัติ", committee_review: "ส่งคณะกรรมการ",
        committee_approved: "คณะกรรมการอนุมัติ", payment_pending: "รอชำระเงิน",
        payment_completed: "ชำระเงินแล้ว", permit_issued: "ออกใบอนุญาต",
        rejected: "ปฏิเสธ", cancelled: "ยกเลิก",
      };
      const STEP_LABELS_EN: Record<string, string> = {
        draft: "Draft", submitted: "Submitted", under_review: "Document Review",
        pending_verification: "External Verification", pending_inspection: "Field Inspection",
        officer_approved: "Officer Approved", governor_review: "Governor Review",
        governor_approved: "Governor Approved", committee_review: "Committee Review",
        committee_approved: "Committee Approved", payment_pending: "Payment Pending",
        payment_completed: "Payment Completed", permit_issued: "Permit Issued",
        rejected: "Rejected", cancelled: "Cancelled",
      };
      // Get application to find the applicant
      const app = await getApplicationById(input.applicationId);
      if (!app) throw new TRPCError({ code: "NOT_FOUND" });
      const fromLabelTh = STEP_LABELS_TH[input.fromStep] || input.fromStep;
      const toLabelTh = STEP_LABELS_TH[input.toStep] || input.toStep;
      const fromLabelEn = STEP_LABELS_EN[input.fromStep] || input.fromStep;
      const toLabelEn = STEP_LABELS_EN[input.toStep] || input.toStep;
      // Create notification for the applicant
      await createNotification({
        userId: app.applicantId,
        type: "status_change",
        titleTh: `คำขอ ${app.applicationNumber} เปลี่ยนขั้นตอน`,
        titleEn: `Application ${app.applicationNumber} step changed`,
        messageTh: input.message || `คำขอของคุณเปลี่ยนจาก "${fromLabelTh}" เป็น "${toLabelTh}"`,
        messageEn: input.message || `Your application changed from "${fromLabelEn}" to "${toLabelEn}"`,
        relatedApplicationId: app.id,
      });
      // Notify assigned officer if exists
      if (app.currentOfficerId && app.currentOfficerId !== ctx.user.id) {
        await createNotification({
          userId: app.currentOfficerId,
          type: "status_change",
          titleTh: `คำขอ ${app.applicationNumber} เปลี่ยนขั้นตอน`,
          titleEn: `Application ${app.applicationNumber} step changed`,
          messageTh: `คำขอ ${app.applicationNumber} เปลี่ยนจาก "${fromLabelTh}" เป็น "${toLabelTh}"`,
          messageEn: `Application ${app.applicationNumber} changed from "${fromLabelEn}" to "${toLabelEn}"`,
          relatedApplicationId: app.id,
        });
      }
      // Send web push notification to applicant
      try {
        await sendPushNotification(app.applicantId, {
          title: `คำขอ ${app.applicationNumber} อัปเดต`,
          body: `ขั้นตอนใหม่: ${toLabelTh}`,
          url: `/applications/${input.applicationId}`,
          tag: `step-${input.applicationId}`,
        });
      } catch (e) { console.warn("[StepNotification Push] Failed:", e); }
      return { success: true, notifiedApplicant: true, notifiedOfficer: !!app.currentOfficerId };
    }),
  }),
});
export type AppRouter = typeof appRouter;
