/**
 * Inspection Reminder Scheduler
 * Sends push notifications and in-app notifications 1 day before scheduled inspections.
 * Runs every 6 hours to catch inspections that are within the next 24-30 hours.
 */
import { getUpcomingInspections, createNotification } from "./db";
import { sendPushNotification } from "./webPush";

const CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000; // 6 hours
let schedulerInterval: ReturnType<typeof setInterval> | null = null;

/**
 * Find inspections scheduled within the next 2 days.
 * getUpcomingInspections returns inspections within N days that are scheduled/confirmed.
 * We filter to only those within 24-30 hours to avoid duplicate reminders.
 */
async function getInspectionsNeedingReminder(): Promise<any[]> {
  // Get all inspections in next 2 days
  const upcoming = await getUpcomingInspections(2);
  
  const now = new Date();
  const in24h = now.getTime() + 24 * 60 * 60 * 1000;
  const in30h = now.getTime() + 30 * 60 * 60 * 1000;
  
  // Filter to only those in the 24-30 hour window
  return upcoming.filter((insp: any) => {
    const scheduled = new Date(insp.scheduledDate).getTime();
    return scheduled >= in24h && scheduled <= in30h;
  });
}

/**
 * Send reminder notifications for upcoming inspections.
 */
async function sendInspectionReminders(): Promise<{ checked: number; notified: number }> {
  try {
    const inspections = await getInspectionsNeedingReminder();
    console.log(`[InspectionReminder] Found ${inspections.length} inspections needing reminders`);

    let notified = 0;

    for (const insp of inspections) {
      const dateStr = new Date(insp.scheduledDate).toLocaleDateString("th-TH", {
        year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit",
      });
      const dateStrEn = new Date(insp.scheduledDate).toLocaleDateString("en-US", {
        year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit",
      });

      const locationStr = insp.location ? ` ณ ${insp.location}` : "";
      const locationStrEn = insp.location ? ` at ${insp.location}` : "";

      // Notify the inspector
      if (insp.inspectorId) {
        try {
          await createNotification({
            userId: insp.inspectorId,
            type: "inspection_reminder",
            titleTh: "แจ้งเตือน: นัดตรวจสอบพื้นที่พรุ่งนี้",
            titleEn: "Reminder: Field Inspection Tomorrow",
            messageTh: `คุณมีนัดตรวจสอบพื้นที่สำหรับคำขอ ${insp.applicationNumber} วันที่ ${dateStr}${locationStr}`,
            messageEn: `You have a field inspection for application ${insp.applicationNumber} on ${dateStrEn}${locationStrEn}`,
            relatedApplicationId: insp.applicationId,
          });

          // Send push notification to inspector
          await sendPushNotification(insp.inspectorId, {
            title: "🌲 นัดตรวจสอบพื้นที่พรุ่งนี้",
            body: `คำขอ ${insp.applicationNumber} - ${dateStr}${locationStr}`,
            url: `/applications/${insp.applicationId}`,
            tag: `inspection-reminder-${insp.id}`,
          });

          notified++;
        } catch (e: any) {
          console.error(`[InspectionReminder] Failed to notify inspector ${insp.inspectorId}:`, e.message);
        }
      }

      // Notify the applicant
      if (insp.applicantId && insp.applicantId > 0) {
        try {
          await createNotification({
            userId: insp.applicantId,
            type: "inspection_reminder",
            titleTh: "แจ้งเตือน: เจ้าหน้าที่จะตรวจสอบพื้นที่พรุ่งนี้",
            titleEn: "Reminder: Field Inspection Tomorrow",
            messageTh: `เจ้าหน้าที่จะเข้าตรวจสอบพื้นที่สำหรับคำขอ ${insp.applicationNumber} ของคุณ วันที่ ${dateStr}${locationStr}`,
            messageEn: `An officer will conduct a field inspection for your application ${insp.applicationNumber} on ${dateStrEn}${locationStrEn}`,
            relatedApplicationId: insp.applicationId,
          });

          await sendPushNotification(insp.applicantId, {
            title: "🌲 แจ้งเตือนตรวจสอบพื้นที่พรุ่งนี้",
            body: `คำขอ ${insp.applicationNumber} - ${dateStr}`,
            url: `/my-applications`,
            tag: `inspection-reminder-applicant-${insp.id}`,
          });
        } catch (e: any) {
          console.error(`[InspectionReminder] Failed to notify applicant ${insp.applicantId}:`, e.message);
        }
      }
    }

    return { checked: inspections.length, notified };
  } catch (e: any) {
    console.error("[InspectionReminder] Check failed:", e.message);
    return { checked: 0, notified: 0 };
  }
}

/**
 * Start the inspection reminder scheduler.
 * Runs immediately on startup, then every 6 hours.
 */
export function startInspectionReminderScheduler() {
  if (schedulerInterval) {
    console.log("[InspectionReminder] Scheduler already running");
    return;
  }

  console.log("[InspectionReminder] Starting inspection reminder scheduler (6h interval)");

  // Run initial check after 30 seconds (let server fully start)
  setTimeout(async () => {
    try {
      const result = await sendInspectionReminders();
      console.log(`[InspectionReminder] Initial check: ${result.checked} inspections, ${result.notified} notified`);
    } catch (e: any) {
      console.error("[InspectionReminder] Initial check failed:", e);
    }
  }, 30_000);

  // Schedule recurring checks every 6 hours
  schedulerInterval = setInterval(async () => {
    try {
      const result = await sendInspectionReminders();
      console.log(`[InspectionReminder] Scheduled check: ${result.checked} inspections, ${result.notified} notified`);
    } catch (e: any) {
      console.error("[InspectionReminder] Scheduled check failed:", e);
    }
  }, CHECK_INTERVAL_MS);
}

/**
 * Stop the inspection reminder scheduler.
 */
export function stopInspectionReminderScheduler() {
  if (schedulerInterval) {
    clearInterval(schedulerInterval);
    schedulerInterval = null;
    console.log("[InspectionReminder] Scheduler stopped");
  }
}
