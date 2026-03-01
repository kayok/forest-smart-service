/**
 * Certificate Renewal Scheduler
 * 
 * Runs daily to check for expiring/expired digital signing certificates
 * and sends notifications to officers and admins.
 * 
 * Schedule: Every day at 08:00 AM (server time)
 * Checks: Certificates expiring within 30, 60, 90 days
 */

import { getExpiringCertificates, getExpiredCertificates, markCertificateExpired, createAuditLog } from "./db";
import { createNotification, getAdminAndSupervisorIds } from "./db";

const RENEWAL_CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000; // 24 hours
const EXPIRY_WARNING_DAYS = [90, 60, 30, 14, 7]; // Days before expiry to warn

interface RenewalCheckResult {
  checkedAt: Date;
  expiringCount: number;
  expiredCount: number;
  notificationsSent: number;
  errors: string[];
}

let schedulerInterval: ReturnType<typeof setInterval> | null = null;
let lastCheckResult: RenewalCheckResult | null = null;

/**
 * Run a certificate renewal check.
 * Scans all active signing keys for expiring/expired certificates
 * and sends appropriate notifications.
 */
export async function runCertificateRenewalCheck(): Promise<RenewalCheckResult> {
  const result: RenewalCheckResult = {
    checkedAt: new Date(),
    expiringCount: 0,
    expiredCount: 0,
    notificationsSent: 0,
    errors: [],
  };

  try {
    console.log("[CertRenewal] Starting certificate renewal check...");

    // 1. Check for expiring certificates (within 90 days)
    const expiringKeys = await getExpiringCertificates(90);
    result.expiringCount = expiringKeys.length;

    if (expiringKeys.length > 0) {
      console.log(`[CertRenewal] Found ${expiringKeys.length} certificates expiring within 90 days`);

      for (const key of expiringKeys) {
        try {
          const expiryDate = key.certificateExpiry ? new Date(key.certificateExpiry) : null;
          if (!expiryDate) continue;

          const daysUntilExpiry = Math.ceil((expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
          
          // Only notify on specific warning thresholds
          const shouldNotify = EXPIRY_WARNING_DAYS.some(d => daysUntilExpiry <= d && daysUntilExpiry > d - 1);
          if (!shouldNotify && daysUntilExpiry > 7) continue;

          // Notify the key owner
          await createNotification({
            userId: key.userId,
            titleTh: "ใบรับรองดิจิทัลใกล้หมดอายุ",
            titleEn: "Digital Certificate Expiring Soon",
            messageTh: `ใบรับรองดิจิทัล "${key.keyAlias}" จะหมดอายุในอีก ${daysUntilExpiry} วัน (${expiryDate.toLocaleDateString("th-TH")}) กรุณาดำเนินการต่ออายุ`,
            messageEn: `Digital certificate "${key.keyAlias}" will expire in ${daysUntilExpiry} days (${expiryDate.toLocaleDateString("en-US")}). Please renew.`,
            type: "warning",
          });
          result.notificationsSent++;

          // Also notify admins if <= 14 days
          if (daysUntilExpiry <= 14) {
            const adminIds = await getAdminAndSupervisorIds();
            for (const admin of adminIds) {
              const adminId = typeof admin === 'number' ? admin : admin.id;
              await createNotification({
                userId: adminId,
                titleTh: "ใบรับรองดิจิทัลของเจ้าหน้าที่ใกล้หมดอายุ",
                titleEn: "Officer Digital Certificate Expiring",
                messageTh: `ใบรับรอง "${key.keyAlias}" จะหมดอายุในอีก ${daysUntilExpiry} วัน`,
                messageEn: `Certificate "${key.keyAlias}" expires in ${daysUntilExpiry} days`,
                type: "warning",
              });
              result.notificationsSent++;
            }
          }
        } catch (e: any) {
          result.errors.push(`Failed to process key ${key.id}: ${e.message}`);
        }
      }
    }

    // 2. Check for already expired certificates
    const expiredKeys = await getExpiredCertificates();
    result.expiredCount = expiredKeys.length;

    if (expiredKeys.length > 0) {
      console.log(`[CertRenewal] Found ${expiredKeys.length} expired certificates`);

      for (const key of expiredKeys) {
        try {
          // Mark as expired if still active
          if (key.status === "active") {
            await markCertificateExpired(key.id);

            // Notify the key owner
            await createNotification({
              userId: key.userId,
              titleTh: "ใบรับรองดิจิทัลหมดอายุแล้ว",
              titleEn: "Digital Certificate Expired",
              messageTh: `ใบรับรองดิจิทัล "${key.keyAlias}" หมดอายุแล้ว ไม่สามารถใช้ลงนามเอกสารได้จนกว่าจะต่ออายุ`,
              messageEn: `Digital certificate "${key.keyAlias}" has expired. Document signing is disabled until renewal.`,
              type: "error",
            });
            result.notificationsSent++;

            // Notify all admins
            const adminIds = await getAdminAndSupervisorIds();
            for (const admin of adminIds) {
              const adminId = typeof admin === 'number' ? admin : admin.id;
              await createNotification({
                userId: adminId,
                titleTh: "ใบรับรองดิจิทัลของเจ้าหน้าที่หมดอายุ",
                titleEn: "Officer Digital Certificate Expired",
                messageTh: `ใบรับรอง "${key.keyAlias}" หมดอายุแล้ว`,
                messageEn: `Certificate "${key.keyAlias}" has expired`,
                type: "error",
              });
              result.notificationsSent++;
            }

            // Audit log
            await createAuditLog({
              userId: 0, // System
              userName: "System Scheduler",
              action: "certificate_auto_expired",
              resource: "signing_key",
              resourceId: String(key.id),
              details: {
                keyAlias: key.keyAlias,
                userId: key.userId,
                expiredAt: key.certificateExpiry,
              },
            });
          }
        } catch (e: any) {
          result.errors.push(`Failed to process expired key ${key.id}: ${e.message}`);
        }
      }
    }

    console.log(`[CertRenewal] Check complete: ${result.expiringCount} expiring, ${result.expiredCount} expired, ${result.notificationsSent} notifications sent`);
  } catch (e: any) {
    console.error("[CertRenewal] Check failed:", e.message);
    result.errors.push(`Global error: ${e.message}`);
  }

  lastCheckResult = result;
  return result;
}

/**
 * Get the last check result
 */
export function getLastCheckResult(): RenewalCheckResult | null {
  return lastCheckResult;
}

/**
 * Start the certificate renewal scheduler.
 * Runs an initial check, then schedules daily checks.
 */
export function startCertificateRenewalScheduler(): void {
  if (schedulerInterval) {
    console.log("[CertRenewal] Scheduler already running");
    return;
  }

  console.log("[CertRenewal] Starting certificate renewal scheduler (24h interval)");

  // Run initial check after 30 seconds (let server fully start)
  setTimeout(async () => {
    try {
      await runCertificateRenewalCheck();
    } catch (e) {
      console.error("[CertRenewal] Initial check failed:", e);
    }
  }, 30_000);

  // Schedule daily checks
  schedulerInterval = setInterval(async () => {
    try {
      await runCertificateRenewalCheck();
    } catch (e) {
      console.error("[CertRenewal] Scheduled check failed:", e);
    }
  }, RENEWAL_CHECK_INTERVAL_MS);
}

/**
 * Stop the certificate renewal scheduler.
 */
export function stopCertificateRenewalScheduler(): void {
  if (schedulerInterval) {
    clearInterval(schedulerInterval);
    schedulerInterval = null;
    console.log("[CertRenewal] Scheduler stopped");
  }
}
