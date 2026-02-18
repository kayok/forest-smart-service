import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, adminProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  createApplication, getApplicationsByUser, getApplicationById, getAllApplications,
  updateApplicationStatus, getWorkflowHistory, createPayment, getPaymentsByUser,
  getPaymentByApplication, getNotificationsByUser, markNotificationRead,
  getUnreadNotificationCount, createNotification, getPermitsByUser, getAllPermits,
  getDashboardStats, getApplicationsByServiceType, getMonthlyApplicationTrend,
  getAllUsers, updateUserRole, updateUserStatus, getAuditLogs, createAuditLog,
  getSystemConfigs, upsertSystemConfig,
} from "./db";
import { SERVICE_TYPES, FEE_RATES } from "../shared/services";
import type { ServiceType } from "../shared/services";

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
      applicantType: z.string().optional(),
      applicantName: z.string().optional(),
      companyName: z.string().optional(),
      purpose: z.string().optional(),
      locationProvince: z.string().optional(),
      locationDistrict: z.string().optional(),
      locationSubdistrict: z.string().optional(),
      forestAreaName: z.string().optional(),
      areaSize: z.number().optional(),
      permitDuration: z.number().optional(),
      formData: z.any().optional(),
    })).mutation(async ({ ctx, input }) => {
      const result = await createApplication({ ...input, applicantId: ctx.user.id });
      await createNotification({
        userId: ctx.user.id, type: "status_change",
        titleTh: "ยื่นคำขอสำเร็จ", titleEn: "Application Submitted",
        messageTh: `คำขอหมายเลข ${result.applicationNumber} ได้รับการยื่นเรียบร้อยแล้ว`,
        messageEn: `Application ${result.applicationNumber} has been submitted successfully`,
      });
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "create", resource: "application", resourceId: result.applicationNumber,
        details: { serviceType: input.serviceType },
      });
      return result;
    }),

    myApplications: protectedProcedure.query(async ({ ctx }) => {
      return getApplicationsByUser(ctx.user.id);
    }),

    getById: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return getApplicationById(input.id);
    }),

    list: protectedProcedure.input(z.object({
      status: z.string().optional(),
      serviceType: z.string().optional(),
      search: z.string().optional(),
    }).optional()).query(async ({ input }) => {
      return getAllApplications(input);
    }),

    updateStatus: protectedProcedure.input(z.object({
      id: z.number(),
      status: z.string(),
      comments: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const role = (ctx.user as any).role || "officer";
      const result = await updateApplicationStatus(
        input.id, input.status as any, ctx.user.id, role, input.status, input.comments
      );
      const app = await getApplicationById(input.id);
      if (app) {
        await createNotification({
          userId: app.applicantId, type: "status_change",
          titleTh: "สถานะคำขอเปลี่ยนแปลง", titleEn: "Application Status Changed",
          messageTh: `คำขอ ${app.applicationNumber} มีการเปลี่ยนสถานะ`,
          messageEn: `Application ${app.applicationNumber} status has been updated`,
          relatedApplicationId: app.id,
        });
      }
      await createAuditLog({
        userId: ctx.user.id, userName: ctx.user.name || undefined,
        action: "update_status", resource: "application", resourceId: input.id.toString(),
        details: { newStatus: input.status, comments: input.comments },
      });
      return result;
    }),

    workflow: protectedProcedure.input(z.object({ applicationId: z.number() })).query(async ({ input }) => {
      return getWorkflowHistory(input.applicationId);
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
  }),

  notification: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return getNotificationsByUser(ctx.user.id);
    }),

    unreadCount: protectedProcedure.query(async ({ ctx }) => {
      return getUnreadNotificationCount(ctx.user.id);
    }),

    markRead: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      await markNotificationRead(input.id);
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
  }),

  dashboard: router({
    stats: protectedProcedure.query(async () => {
      return getDashboardStats();
    }),
    byServiceType: protectedProcedure.query(async () => {
      return getApplicationsByServiceType();
    }),
    monthlyTrend: protectedProcedure.query(async () => {
      return getMonthlyApplicationTrend();
    }),
  }),

  admin: router({
    users: adminProcedure.query(async () => {
      return getAllUsers();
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
    auditLogs: adminProcedure.query(async () => {
      return getAuditLogs();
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
  }),
});

export type AppRouter = typeof appRouter;
