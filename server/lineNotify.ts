/**
 * LINE Notify Integration
 * 
 * Two modes:
 * 1. User-level: Each user provides their own LINE Notify token (personal notifications)
 * 2. System-level: Admin configures a LINE Notify token in API Integrations page
 *    → sends to the organization's LINE group for all status changes
 * 
 * The system-level webhook reads the token from the api_integrations table (service_code = "line_notify")
 * and sends notifications automatically when application status changes.
 */

import { decrypt, isEncrypted } from "./encryption";

const LINE_NOTIFY_API = "https://notify-api.line.me/api/notify";

export interface LineNotifyParams {
  token: string;
  message: string;
}

/**
 * Send a notification via LINE Notify
 * @returns true if sent successfully, false otherwise
 */
export async function sendLineNotify(params: LineNotifyParams): Promise<boolean> {
  const { token, message } = params;
  if (!token || !message) return false;

  try {
    const response = await fetch(LINE_NOTIFY_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Bearer ${token}`,
      },
      body: new URLSearchParams({ message }).toString(),
    });

    if (response.ok) {
      return true;
    }

    const errorData = await response.text();
    console.warn(`[LINE Notify] Failed to send: ${response.status} - ${errorData}`);
    return false;
  } catch (error) {
    console.warn("[LINE Notify] Error sending notification:", error);
    return false;
  }
}

/**
 * Get the system-level LINE Notify token from api_integrations table
 * Returns null if not configured or not active
 */
export async function getSystemLineNotifyToken(): Promise<{ token: string; groupName: string } | null> {
  try {
    const { getApiIntegrationByCode } = await import("./db");
    const integration = await getApiIntegrationByCode("line_notify");
    
    if (!integration || !integration.isActive) return null;
    
    let token = integration.accessToken || integration.apiKey;
    if (!token) return null;
    
    // Decrypt if encrypted
    if (isEncrypted(token)) {
      token = decrypt(token);
    }
    
    // Don't use masked values
    if (token.includes("•")) return null;
    
    const groupName = integration.additionalConfig 
      ? (typeof integration.additionalConfig === "string" 
          ? JSON.parse(integration.additionalConfig) 
          : integration.additionalConfig
        )?.groupName || ""
      : "";
    
    return { token, groupName };
  } catch (error) {
    console.warn("[LINE Notify] Failed to get system token:", error);
    return null;
  }
}

// ─── Status Labels ───
const STATUS_LABELS_TH: Record<string, string> = {
  draft: "ร่าง",
  pending_documents: "รอเอกสารครบ",
  submitted: "ยื่นแล้ว",
  under_review: "อยู่ระหว่างพิจารณา",
  additional_docs_required: "ต้องส่งเอกสารเพิ่ม",
  pending_verification: "รอตรวจสอบหน่วยงานภายนอก",
  pending_inspection: "รอตรวจสอบพื้นที่",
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
  additional_docs_required: "Additional Docs Required",
  pending_verification: "Pending External Verification",
  pending_inspection: "Pending Site Inspection",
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

/**
 * Send LINE Notify for application status change (user-level token)
 */
export async function sendLineStatusChangeNotify(params: {
  token: string;
  applicationNumber: string;
  applicantName: string;
  newStatus: string;
  comments?: string;
}): Promise<boolean> {
  const { token, applicationNumber, applicantName, newStatus, comments } = params;
  const statusLabel = STATUS_LABELS_TH[newStatus] || newStatus;

  let message = `\n🌲 ระบบบริการกรมป่าไม้\n━━━━━━━━━━━━━━━\n📋 คำขอ: ${applicationNumber}\n👤 ผู้ยื่น: ${applicantName || "-"}\n📌 สถานะใหม่: ${statusLabel}`;

  if (comments) {
    message += `\n💬 หมายเหตุ: ${comments}`;
  }

  message += `\n━━━━━━━━━━━━━━━`;

  return sendLineNotify({ token, message });
}

/**
 * Send system-level LINE Notify webhook for status change
 * Uses the admin-configured token from api_integrations
 * Sends to the organization's LINE group
 */
export async function sendSystemLineNotifyWebhook(params: {
  applicationNumber: string;
  applicantName: string;
  oldStatus: string;
  newStatus: string;
  officerName?: string;
  comments?: string;
  serviceType?: string;
  province?: string;
}): Promise<boolean> {
  const systemConfig = await getSystemLineNotifyToken();
  if (!systemConfig) {
    console.log("[LINE Notify Webhook] System token not configured, skipping");
    return false;
  }

  const { applicationNumber, applicantName, oldStatus, newStatus, officerName, comments, serviceType, province } = params;
  const statusLabelTh = STATUS_LABELS_TH[newStatus] || newStatus;
  const oldStatusLabelTh = STATUS_LABELS_TH[oldStatus] || oldStatus;

  const now = new Date();
  const timestamp = now.toLocaleString("th-TH", { timeZone: "Asia/Bangkok" });

  let message = `\n🌲 แจ้งเตือนระบบกรมป่าไม้\n━━━━━━━━━━━━━━━\n📋 คำขอ: ${applicationNumber}`;
  
  if (applicantName) message += `\n👤 ผู้ยื่น: ${applicantName}`;
  if (serviceType) message += `\n📂 ประเภท: ${serviceType}`;
  if (province) message += `\n📍 จังหวัด: ${province}`;
  
  message += `\n\n🔄 เปลี่ยนสถานะ:`;
  message += `\n   ${oldStatusLabelTh} → ${statusLabelTh}`;
  
  if (officerName) message += `\n👨‍💼 โดย: ${officerName}`;
  if (comments) message += `\n💬 หมายเหตุ: ${comments}`;
  
  message += `\n\n🕐 ${timestamp}`;
  message += `\n━━━━━━━━━━━━━━━`;

  return sendLineNotify({ token: systemConfig.token, message });
}

/**
 * Send system-level LINE Notify for new application submission
 */
export async function sendSystemLineNewApplicationNotify(params: {
  applicationNumber: string;
  applicantName: string;
  serviceType?: string;
  province?: string;
}): Promise<boolean> {
  const systemConfig = await getSystemLineNotifyToken();
  if (!systemConfig) return false;

  const { applicationNumber, applicantName, serviceType, province } = params;
  const now = new Date();
  const timestamp = now.toLocaleString("th-TH", { timeZone: "Asia/Bangkok" });

  let message = `\n🌲 คำขอใหม่เข้าระบบ!\n━━━━━━━━━━━━━━━\n📋 เลขที่: ${applicationNumber}\n👤 ผู้ยื่น: ${applicantName || "-"}`;
  if (serviceType) message += `\n📂 ประเภท: ${serviceType}`;
  if (province) message += `\n📍 จังหวัด: ${province}`;
  message += `\n\n🕐 ${timestamp}`;
  message += `\n━━━━━━━━━━━━━━━`;

  return sendLineNotify({ token: systemConfig.token, message });
}

/**
 * Send LINE Notify for payment confirmation (user-level)
 */
export async function sendLinePaymentNotify(params: {
  token: string;
  applicationNumber: string;
  amount: number;
  paymentNumber: string;
}): Promise<boolean> {
  const { token, applicationNumber, amount, paymentNumber } = params;
  const formattedAmount = new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB" }).format(amount);

  const message = `\n🌲 ระบบบริการกรมป่าไม้\n━━━━━━━━━━━━━━━\n💰 ยืนยันการชำระเงิน\n📋 คำขอ: ${applicationNumber}\n🧾 เลขที่ชำระ: ${paymentNumber}\n💵 จำนวน: ${formattedAmount}\n━━━━━━━━━━━━━━━`;

  return sendLineNotify({ token, message });
}

/**
 * Send system-level LINE Notify for payment
 */
export async function sendSystemLinePaymentNotify(params: {
  applicationNumber: string;
  applicantName: string;
  amount: number;
  paymentNumber: string;
}): Promise<boolean> {
  const systemConfig = await getSystemLineNotifyToken();
  if (!systemConfig) return false;

  const { applicationNumber, applicantName, amount, paymentNumber } = params;
  const formattedAmount = new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB" }).format(amount);
  const now = new Date();
  const timestamp = now.toLocaleString("th-TH", { timeZone: "Asia/Bangkok" });

  const message = `\n🌲 แจ้งเตือนการชำระเงิน\n━━━━━━━━━━━━━━━\n💰 ชำระเงินสำเร็จ\n📋 คำขอ: ${applicationNumber}\n👤 ผู้ชำระ: ${applicantName || "-"}\n🧾 เลขที่: ${paymentNumber}\n💵 จำนวน: ${formattedAmount}\n\n🕐 ${timestamp}\n━━━━━━━━━━━━━━━`;

  return sendLineNotify({ token: systemConfig.token, message });
}

/**
 * Send LINE Notify for permit issuance (user-level)
 */
export async function sendLinePermitNotify(params: {
  token: string;
  applicationNumber: string;
  permitNumber: string;
}): Promise<boolean> {
  const { token, applicationNumber, permitNumber } = params;

  const message = `\n🌲 ระบบบริการกรมป่าไม้\n━━━━━━━━━━━━━━━\n🎉 ออกใบอนุญาตแล้ว!\n📋 คำขอ: ${applicationNumber}\n📜 เลขใบอนุญาต: ${permitNumber}\n━━━━━━━━━━━━━━━`;

  return sendLineNotify({ token, message });
}

/**
 * Send system-level LINE Notify for permit issuance
 */
export async function sendSystemLinePermitNotify(params: {
  applicationNumber: string;
  applicantName: string;
  permitNumber: string;
}): Promise<boolean> {
  const systemConfig = await getSystemLineNotifyToken();
  if (!systemConfig) return false;

  const { applicationNumber, applicantName, permitNumber } = params;
  const now = new Date();
  const timestamp = now.toLocaleString("th-TH", { timeZone: "Asia/Bangkok" });

  const message = `\n🌲 แจ้งเตือนออกใบอนุญาต\n━━━━━━━━━━━━━━━\n🎉 ออกใบอนุญาตแล้ว!\n📋 คำขอ: ${applicationNumber}\n👤 ผู้ยื่น: ${applicantName || "-"}\n📜 เลขใบอนุญาต: ${permitNumber}\n\n🕐 ${timestamp}\n━━━━━━━━━━━━━━━`;

  return sendLineNotify({ token: systemConfig.token, message });
}

/**
 * Test LINE Notify connection with a test message
 */
export async function testLineNotifyConnection(token: string): Promise<{ success: boolean; message: string }> {
  if (!token) return { success: false, message: "Token is required" };
  
  const testMessage = `\n🌲 ทดสอบการเชื่อมต่อ\n━━━━━━━━━━━━━━━\n✅ ระบบบริการกรมป่าไม้เชื่อมต่อ LINE Notify สำเร็จ\n🕐 ${new Date().toLocaleString("th-TH", { timeZone: "Asia/Bangkok" })}\n━━━━━━━━━━━━━━━`;
  
  const result = await sendLineNotify({ token, message: testMessage });
  return {
    success: result,
    message: result ? "เชื่อมต่อสำเร็จ ส่งข้อความทดสอบแล้ว" : "เชื่อมต่อไม่สำเร็จ กรุณาตรวจสอบ Token",
  };
}
