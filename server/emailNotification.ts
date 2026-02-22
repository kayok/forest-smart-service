/**
 * Email Notification Service
 * Uses the built-in Manus notification API to send owner notifications
 * and creates in-app notifications for users.
 */
import { notifyOwner } from "./_core/notification";
import { createNotification, getNotificationPreferences } from "./db";

// ─── Status Labels ───
const STATUS_LABELS_TH: Record<string, string> = {
  draft: "ร่าง",
  pending_documents: "รอเอกสารครบ",
  submitted: "ยื่นแล้ว",
  under_review: "อยู่ระหว่างพิจารณา",
  additional_docs_required: "ต้องส่งเอกสารเพิ่ม",
  officer_approved: "เจ้าหน้าที่อนุมัติ",
  governor_review: "ผู้ว่าฯ พิจารณา",
  governor_approved: "ผู้ว่าฯ อนุมัติ",
  committee_review: "คณะกรรมการพิจารณา",
  committee_approved: "คณะกรรมการอนุมัติ",
  payment_pending: "รอชำระเงิน",
  payment_completed: "ชำระเงินแล้ว",
  permit_issued: "ออกใบอนุญาตแล้ว",
  rejected: "ปฏิเสธ",
  cancelled: "ยกเลิก",
  expired: "หมดอายุ",
};

const STATUS_LABELS_EN: Record<string, string> = {
  draft: "Draft",
  pending_documents: "Pending Documents",
  submitted: "Submitted",
  under_review: "Under Review",
  additional_docs_required: "Additional Documents Required",
  officer_approved: "Officer Approved",
  governor_review: "Governor Review",
  governor_approved: "Governor Approved",
  committee_review: "Committee Review",
  committee_approved: "Committee Approved",
  payment_pending: "Payment Pending",
  payment_completed: "Payment Completed",
  permit_issued: "Permit Issued",
  rejected: "Rejected",
  cancelled: "Cancelled",
  expired: "Expired",
};

// ─── Email Templates ───

export interface StatusChangeEmailParams {
  userId: number;
  applicationNumber: string;
  applicantName: string;
  oldStatus: string;
  newStatus: string;
  comments?: string;
  applicationId: number;
}

export interface PaymentConfirmEmailParams {
  userId: number;
  applicationNumber: string;
  applicantName: string;
  paymentNumber: string;
  amount: number;
  applicationId: number;
}

export interface PermitIssuedEmailParams {
  userId: number;
  applicationNumber: string;
  applicantName: string;
  permitNumber: string;
  serviceType: string;
  applicationId: number;
}

/**
 * Send notification when application status changes
 */
export async function sendStatusChangeNotification(params: StatusChangeEmailParams): Promise<boolean> {
  const { userId, applicationNumber, applicantName, oldStatus, newStatus, comments, applicationId } = params;

  const statusTh = STATUS_LABELS_TH[newStatus] || newStatus;
  const statusEn = STATUS_LABELS_EN[newStatus] || newStatus;

  // Create in-app notification
  await createNotification({
    userId,
    type: "status_change",
    titleTh: `สถานะคำขอ ${applicationNumber} เปลี่ยนแปลง`,
    titleEn: `Application ${applicationNumber} Status Changed`,
    messageTh: `คำขอ ${applicationNumber} ของคุณ${applicantName ? ` (${applicantName})` : ""} ได้เปลี่ยนสถานะเป็น "${statusTh}"${comments ? ` หมายเหตุ: ${comments}` : ""}`,
    messageEn: `Your application ${applicationNumber}${applicantName ? ` (${applicantName})` : ""} status has been changed to "${statusEn}"${comments ? `. Note: ${comments}` : ""}`,
    relatedApplicationId: applicationId,
  });

  // Send push notification to applicant for status change
  try {
    const { sendPushNotification } = await import("./webPush");
    await sendPushNotification(userId, {
      title: `คำขอ ${applicationNumber} - ${statusTh}`,
      body: `สถานะคำขอของคุณเปลี่ยนเป็น "${statusTh}"${comments ? ` หมายเหตุ: ${comments}` : ""}`,
      icon: "/favicon.ico",
      url: `/my-applications/${applicationId}`,
      tag: `status-${applicationId}-${newStatus}`,
    });
  } catch (e) {
    console.warn("[StatusChange] Push notification failed:", e);
  }

  // Send owner notification for important status changes
  const importantStatuses = ["submitted", "officer_approved", "governor_approved", "committee_approved", "rejected", "permit_issued"];
  if (importantStatuses.includes(newStatus)) {
    try {
      await notifyOwner({
        title: `[Forest Smart] คำขอ ${applicationNumber} - ${statusTh}`,
        content: `คำขอ: ${applicationNumber}\nผู้ยื่น: ${applicantName || "-"}\nสถานะใหม่: ${statusTh} (${statusEn})\n${comments ? `หมายเหตุ: ${comments}` : ""}`,
      });
    } catch (e) {
      console.warn("[EmailNotification] Failed to notify owner for status change:", e);
    }
  }

  return true;
}

/**
 * Send notification when payment is confirmed
 */
export async function sendPaymentConfirmNotification(params: PaymentConfirmEmailParams): Promise<boolean> {
  const { userId, applicationNumber, applicantName, paymentNumber, amount, applicationId } = params;

  const formattedAmount = new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB" }).format(amount);

  // Create in-app notification
  await createNotification({
    userId,
    type: "payment_due",
    titleTh: `ยืนยันการชำระเงิน ${paymentNumber}`,
    titleEn: `Payment Confirmed ${paymentNumber}`,
    messageTh: `การชำระเงินสำหรับคำขอ ${applicationNumber} จำนวน ${formattedAmount} ได้รับการยืนยันแล้ว`,
    messageEn: `Payment for application ${applicationNumber} of ${formattedAmount} has been confirmed`,
    relatedApplicationId: applicationId,
  });

  // Notify owner
  try {
    await notifyOwner({
      title: `[Forest Smart] ชำระเงินสำเร็จ - ${paymentNumber}`,
      content: `คำขอ: ${applicationNumber}\nผู้ชำระ: ${applicantName || "-"}\nเลขที่ใบเสร็จ: ${paymentNumber}\nจำนวนเงิน: ${formattedAmount}`,
    });
  } catch (e) {
    console.warn("[EmailNotification] Failed to notify owner for payment:", e);
  }

  return true;
}

/**
 * Send notification when permit is issued
 */
export async function sendPermitIssuedNotification(params: PermitIssuedEmailParams): Promise<boolean> {
  const { userId, applicationNumber, applicantName, permitNumber, serviceType, applicationId } = params;

  // Create in-app notification
  await createNotification({
    userId,
    type: "status_change",
    titleTh: `ใบอนุญาต ${permitNumber} ออกแล้ว`,
    titleEn: `Permit ${permitNumber} Issued`,
    messageTh: `ใบอนุญาตเลขที่ ${permitNumber} สำหรับคำขอ ${applicationNumber} ได้ออกเรียบร้อยแล้ว กรุณาดาวน์โหลดใบอนุญาตในระบบ`,
    messageEn: `Permit ${permitNumber} for application ${applicationNumber} has been issued. Please download your permit from the system.`,
    relatedApplicationId: applicationId,
  });

  // Notify owner
  try {
    await notifyOwner({
      title: `[Forest Smart] ออกใบอนุญาต - ${permitNumber}`,
      content: `คำขอ: ${applicationNumber}\nผู้ถือใบอนุญาต: ${applicantName || "-"}\nเลขที่ใบอนุญาต: ${permitNumber}\nประเภทบริการ: ${serviceType}`,
    });
  } catch (e) {
    console.warn("[EmailNotification] Failed to notify owner for permit:", e);
  }

  return true;
}

/**
 * Send SLA warning notification
 */
export async function sendSLAWarningNotification(params: {
  userId: number;
  applicationNumber: string;
  daysRemaining: number;
  applicationId: number;
}): Promise<boolean> {
  const { userId, applicationNumber, daysRemaining, applicationId } = params;

  await createNotification({
    userId,
    type: "sla_warning",
    titleTh: `แจ้งเตือน SLA - คำขอ ${applicationNumber}`,
    titleEn: `SLA Warning - Application ${applicationNumber}`,
    messageTh: `คำขอ ${applicationNumber} เหลือเวลาดำเนินการอีก ${daysRemaining} วัน กรุณาเร่งดำเนินการ`,
    messageEn: `Application ${applicationNumber} has ${daysRemaining} days remaining. Please expedite processing.`,
    relatedApplicationId: applicationId,
  });

  return true;
}

/**
 * Send permit expiry reminder
 */
export async function sendPermitExpiryReminder(params: {
  userId: number;
  permitNumber: string;
  daysUntilExpiry: number;
  applicationId: number;
}): Promise<boolean> {
  const { userId, permitNumber, daysUntilExpiry, applicationId } = params;

  await createNotification({
    userId,
    type: "permit_expiry",
    titleTh: `ใบอนุญาต ${permitNumber} ใกล้หมดอายุ`,
    titleEn: `Permit ${permitNumber} Expiring Soon`,
    messageTh: `ใบอนุญาตเลขที่ ${permitNumber} จะหมดอายุในอีก ${daysUntilExpiry} วัน กรุณาดำเนินการต่ออายุ`,
    messageEn: `Permit ${permitNumber} will expire in ${daysUntilExpiry} days. Please renew your permit.`,
    relatedApplicationId: applicationId,
  });

  return true;
}

/**
 * Send email notification when an officer receives a new assignment
 * Respects user notification preferences before sending
 */
export async function sendAssignmentNotification(params: {
  officerId: number;
  officerName: string;
  applicationNumber: string;
  serviceType: string;
  locationProvince?: string;
  assignedBy: string;
  applicationId: number;
}): Promise<boolean> {
  const { officerId, officerName, applicationNumber, serviceType, locationProvince, assignedBy, applicationId } = params;

  // Check notification preferences
  const prefs = await getNotificationPreferences(officerId);
  const assignmentEnabled = prefs?.assignmentNotify !== false; // default true
  const inAppEnabled = prefs?.inAppEnabled !== false; // default true

  // Create in-app notification (if enabled)
  if (inAppEnabled && assignmentEnabled) {
    await createNotification({
      userId: officerId,
      type: "system",
      titleTh: `คำขอใหม่มอบหมายให้คุณ - ${applicationNumber}`,
      titleEn: `New Assignment - ${applicationNumber}`,
      messageTh: `คำขอ ${applicationNumber} (ประเภท: ${serviceType}${locationProvince ? `, จังหวัด${locationProvince}` : ""}) ถูกมอบหมายให้คุณโดย${assignedBy === "system" ? "ระบบอัตโนมัติ" : "หัวหน้างาน"} กรุณาดำเนินการ`,
      messageEn: `Application ${applicationNumber} (Type: ${serviceType}${locationProvince ? `, ${locationProvince}` : ""}) has been assigned to you by ${assignedBy === "system" ? "the system" : "a supervisor"}. Please proceed.`,
      relatedApplicationId: applicationId,
    });
  }

  // Send push notification (if assignment notifications enabled)
  if (assignmentEnabled) {
    try {
      const { sendPushNotification } = await import("./webPush");
      await sendPushNotification(officerId, {
        title: `คำขอใหม่ - ${applicationNumber}`,
        body: `คุณได้รับมอบหมายคำขอ ${applicationNumber} (${serviceType})`,
        icon: "/favicon.ico",
        url: `/officer/applications/${applicationId}`,
        tag: `assignment-${applicationId}`,
      });
    } catch (e) {
      console.warn("[Assignment] Push notification failed:", e);
    }
  }

  // Notify owner for tracking (always send - owner notifications are not preference-gated)
  try {
    await notifyOwner({
      title: `[Forest Smart] มอบหมายงาน - ${applicationNumber}`,
      content: `คำขอ: ${applicationNumber}\nประเภท: ${serviceType}\nจังหวัด: ${locationProvince || "-"}\nเจ้าหน้าที่: ${officerName}\nมอบหมายโดย: ${assignedBy}${!assignmentEnabled ? "\n⚠️ เจ้าหน้าที่ปิดการแจ้งเตือนมอบหมายงาน" : ""}`,
    });
  } catch (e) {
    console.warn("[Assignment] Owner notification failed:", e);
  }

  return true;
}

/**
 * Send email notification when an application is reassigned
 */
export async function sendReassignmentNotification(params: {
  newOfficerId: number;
  newOfficerName: string;
  previousOfficerId?: number;
  previousOfficerName?: string;
  applicationNumber: string;
  reason: string;
  reassignedByName: string;
  applicationId: number;
}): Promise<boolean> {
  const { newOfficerId, newOfficerName, previousOfficerId, previousOfficerName, applicationNumber, reason, reassignedByName, applicationId } = params;

  // Check notification preferences for new officer
  const newOfficerPrefs = await getNotificationPreferences(newOfficerId);
  const newReassignEnabled = newOfficerPrefs?.reassignmentNotify !== false; // default true
  const newInAppEnabled = newOfficerPrefs?.inAppEnabled !== false; // default true

  // Notify new officer (if enabled)
  if (newInAppEnabled && newReassignEnabled) {
    await createNotification({
      userId: newOfficerId,
      type: "system",
      titleTh: `โอนงานใหม่ - ${applicationNumber}`,
      titleEn: `Reassigned to You - ${applicationNumber}`,
      messageTh: `คำขอ ${applicationNumber} ถูกโอนมาให้คุณโดย ${reassignedByName} เหตุผล: ${reason}`,
      messageEn: `Application ${applicationNumber} has been reassigned to you by ${reassignedByName}. Reason: ${reason}`,
      relatedApplicationId: applicationId,
    });
  }

  // Push notification to new officer (if enabled)
  if (newReassignEnabled) {
    try {
      const { sendPushNotification } = await import("./webPush");
      await sendPushNotification(newOfficerId, {
        title: `โอนงานใหม่ - ${applicationNumber}`,
        body: `โอนมาจาก ${previousOfficerName || "เจ้าหน้าที่เดิม"} เหตุผล: ${reason}`,
        icon: "/favicon.ico",
        url: `/officer/applications/${applicationId}`,
        tag: `reassign-${applicationId}`,
      });
    } catch (e) {
      console.warn("[Reassignment] Push notification to new officer failed:", e);
    }
  }

  // Notify previous officer (check their preferences too)
  if (previousOfficerId) {
    const prevPrefs = await getNotificationPreferences(previousOfficerId);
    const prevReassignEnabled = prevPrefs?.reassignmentNotify !== false;
    const prevInAppEnabled = prevPrefs?.inAppEnabled !== false;

    if (prevInAppEnabled && prevReassignEnabled) {
      await createNotification({
        userId: previousOfficerId,
        type: "system",
        titleTh: `งานถูกโอน - ${applicationNumber}`,
        titleEn: `Application Reassigned - ${applicationNumber}`,
        messageTh: `คำขอ ${applicationNumber} ของคุณถูกโอนให้ ${newOfficerName} โดย ${reassignedByName} เหตุผล: ${reason}`,
        messageEn: `Application ${applicationNumber} has been reassigned from you to ${newOfficerName} by ${reassignedByName}. Reason: ${reason}`,
        relatedApplicationId: applicationId,
      });
    }

    if (prevReassignEnabled) {
      try {
        const { sendPushNotification } = await import("./webPush");
        await sendPushNotification(previousOfficerId, {
          title: `งานถูกโอน - ${applicationNumber}`,
          body: `โอนให้ ${newOfficerName} เหตุผล: ${reason}`,
          icon: "/favicon.ico",
          url: `/officer/applications/${applicationId}`,
          tag: `reassign-out-${applicationId}`,
        });
      } catch (e) {
        console.warn("[Reassignment] Push notification to previous officer failed:", e);
      }
    }
  }

  // Notify owner (always send - owner notifications are not preference-gated)
  try {
    await notifyOwner({
      title: `[Forest Smart] โอนงาน - ${applicationNumber}`,
      content: `คำขอ: ${applicationNumber}\nโอนจาก: ${previousOfficerName || "-"}\nโอนให้: ${newOfficerName}\nโดย: ${reassignedByName}\nเหตุผล: ${reason}${!newReassignEnabled ? "\n⚠️ เจ้าหน้าที่ใหม่ปิดการแจ้งเตือนโอนงาน" : ""}`,
    });
  } catch (e) {
    console.warn("[Reassignment] Owner notification failed:", e);
  }

  return true;
}

/**
 * Send notification when a new chat message is received
 */
export async function sendNewMessageNotification(params: {
  receiverId: number;
  senderName: string;
  conversationKey: string;
  messagePreview: string;
  applicationId?: number;
}): Promise<boolean> {
  const { receiverId, senderName, conversationKey, messagePreview, applicationId } = params;
  const preview = messagePreview.length > 100 ? messagePreview.slice(0, 100) + "..." : messagePreview;
  // In-app notification
  await createNotification({
    userId: receiverId,
    type: "system",
    titleTh: `ข้อความใหม่จาก ${senderName}`,
    titleEn: `New message from ${senderName}`,
    messageTh: `${senderName} ส่งข้อความถึงคุณ: "${preview}"`,
    messageEn: `${senderName} sent you a message: "${preview}"`,
    relatedApplicationId: applicationId,
  });
  // Push notification (browser)
  try {
    const { sendPushNotification } = await import("./webPush");
    const chatUrl = applicationId
      ? `/chat/${encodeURIComponent(conversationKey)}`
      : `/chat/${encodeURIComponent(conversationKey)}`;
    await sendPushNotification(receiverId, {
      title: `ข้อความใหม่จาก ${senderName}`,
      body: preview,
      icon: "/favicon.ico",
      url: chatUrl,
      tag: `chat-${conversationKey}`,
    });
  } catch (e) {
    console.warn("[Chat] Push notification failed:", e);
  }
  return true;
}
