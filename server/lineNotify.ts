/**
 * LINE Notify Integration
 * Sends notifications to users via LINE Notify API
 * Users must provide their own LINE Notify token from https://notify-bot.line.me/
 */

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

/**
 * Send LINE Notify for application status change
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
 * Send LINE Notify for payment confirmation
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
 * Send LINE Notify for permit issuance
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
