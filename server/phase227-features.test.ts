import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";

const ROOT = path.resolve(__dirname, "..");

// ─── Helper ───
function readFile(rel: string) {
  return fs.readFileSync(path.join(ROOT, rel), "utf-8");
}

describe("Phase 227 – User Profile Page", () => {
  // ─── Backend: Avatar Upload ───
  describe("Backend: Avatar Upload Endpoint", () => {
    const routers = readFile("server/routers.ts");

    it("should have uploadAvatar mutation in profile router", () => {
      expect(routers).toContain("uploadAvatar");
    });

    it("should validate imageData as base64 string", () => {
      expect(routers).toContain("imageData");
    });

    it("should validate mimeType", () => {
      expect(routers).toContain("mimeType");
    });

    it("should use storagePut for S3 upload", () => {
      expect(routers).toContain("storagePut");
    });

    it("should be a protected procedure", () => {
      // uploadAvatar should be under protectedProcedure
      const uploadSection = routers.substring(
        routers.indexOf("uploadAvatar"),
        routers.indexOf("uploadAvatar") + 500
      );
      expect(uploadSection).toContain("protectedProcedure");
    });
  });

  // ─── Backend: Activity History ───
  describe("Backend: Activity History Endpoint", () => {
    const routers = readFile("server/routers.ts");

    it("should have activityHistory query in profile router", () => {
      expect(routers).toContain("activityHistory");
    });

    it("should accept limit and offset parameters", () => {
      const section = routers.substring(
        routers.indexOf("activityHistory"),
        routers.indexOf("activityHistory") + 300
      );
      expect(section).toContain("limit");
      expect(section).toContain("offset");
    });

    it("should call getUserActivityHistory helper", () => {
      expect(routers).toContain("getUserActivityHistory");
    });
  });

  // ─── Backend: DB Helpers ───
  describe("Backend: DB Helpers", () => {
    const db = readFile("server/db.ts");

    it("should export getUserActivityHistory function", () => {
      expect(db).toContain("export async function getUserActivityHistory");
    });

    it("getUserActivityHistory should query auditLogs table", () => {
      const fnStart = db.indexOf("getUserActivityHistory");
      const fnSection = db.substring(fnStart, fnStart + 800);
      expect(fnSection).toContain("auditLogs");
    });

    it("getUserActivityHistory should support pagination", () => {
      const fnStart = db.indexOf("getUserActivityHistory");
      const fnSection = db.substring(fnStart, fnStart + 800);
      expect(fnSection).toContain("limit");
      expect(fnSection).toContain("offset");
    });

    it("getUserActivityHistory should return items and total", () => {
      const fnStart = db.indexOf("getUserActivityHistory");
      const fnSection = db.substring(fnStart, fnStart + 800);
      expect(fnSection).toContain("items");
      expect(fnSection).toContain("total");
    });

    it("updateUserProfile should accept address field", () => {
      expect(db).toContain("address");
    });

    it("updateUserProfile should accept organization field", () => {
      expect(db).toContain("organization");
    });
  });

  // ─── Schema: New Columns ───
  describe("Schema: New User Columns", () => {
    const schema = readFile("drizzle/schema.ts");

    it("should have avatarUrl column in users table", () => {
      expect(schema).toContain("avatarUrl");
    });

    it("should have address column in users table", () => {
      expect(schema).toContain("address");
    });

    it("should have organization column in users table", () => {
      expect(schema).toContain("organization");
    });
  });

  // ─── Frontend: UserProfile Page ───
  describe("Frontend: UserProfile Page", () => {
    const userProfile = readFile("client/src/pages/UserProfile.tsx");

    it("should import trpc for data fetching", () => {
      expect(userProfile).toContain("import { trpc }");
    });

    it("should use trpc.profile.get.useQuery", () => {
      expect(userProfile).toContain("trpc.profile.get.useQuery");
    });

    it("should use trpc.profile.update.useMutation", () => {
      expect(userProfile).toContain("trpc.profile.update.useMutation");
    });

    it("should use trpc.profile.uploadAvatar.useMutation", () => {
      expect(userProfile).toContain("trpc.profile.uploadAvatar.useMutation");
    });

    it("should use trpc.profile.activityHistory.useQuery", () => {
      expect(userProfile).toContain("trpc.profile.activityHistory.useQuery");
    });

    it("should use trpc.profile.activityStats.useQuery", () => {
      expect(userProfile).toContain("trpc.profile.activityStats.useQuery");
    });
  });

  // ─── Frontend: Avatar Upload UI ───
  describe("Frontend: Avatar Upload", () => {
    const userProfile = readFile("client/src/pages/UserProfile.tsx");

    it("should have file input for avatar upload", () => {
      expect(userProfile).toContain('type="file"');
    });

    it("should accept image file types", () => {
      expect(userProfile).toContain("image/jpeg");
      expect(userProfile).toContain("image/png");
    });

    it("should validate file size (5MB limit)", () => {
      expect(userProfile).toContain("5 * 1024 * 1024");
    });

    it("should convert file to base64 before upload", () => {
      expect(userProfile).toContain("readAsDataURL");
    });

    it("should show camera icon on hover", () => {
      expect(userProfile).toContain("Camera");
    });

    it("should show loading spinner during upload", () => {
      expect(userProfile).toContain("uploadAvatar.isPending");
    });
  });

  // ─── Frontend: Profile Form Fields ───
  describe("Frontend: Profile Form Fields", () => {
    const userProfile = readFile("client/src/pages/UserProfile.tsx");

    it("should have name field", () => {
      expect(userProfile).toContain("form.name");
    });

    it("should have email field", () => {
      expect(userProfile).toContain("form.email");
    });

    it("should have phone field", () => {
      expect(userProfile).toContain("form.phone");
    });

    it("should have citizenId field", () => {
      expect(userProfile).toContain("form.citizenId");
    });

    it("should have address field", () => {
      expect(userProfile).toContain("form.address");
    });

    it("should have organization field", () => {
      expect(userProfile).toContain("form.organization");
    });

    it("should have province selector with Thai provinces", () => {
      expect(userProfile).toContain("กรุงเทพมหานคร");
      expect(userProfile).toContain("เชียงใหม่");
    });

    it("should have language preference selector", () => {
      expect(userProfile).toContain("preferredLanguage");
    });
  });

  // ─── Frontend: Form Validation ───
  describe("Frontend: Form Validation", () => {
    const userProfile = readFile("client/src/pages/UserProfile.tsx");

    it("should validate email format", () => {
      expect(userProfile).toMatch(/[^\s@]+@[^\s@]+\.[^\s@]+/);
    });

    it("should validate phone number format", () => {
      expect(userProfile).toContain("0\\d{8,9}");
    });

    it("should validate citizen ID is 13 digits", () => {
      expect(userProfile).toContain("\\d{13}");
    });
  });

  // ─── Frontend: Activity History Tab ───
  describe("Frontend: Activity History Tab", () => {
    const userProfile = readFile("client/src/pages/UserProfile.tsx");

    it("should have activity tab", () => {
      expect(userProfile).toContain('"activity"');
    });

    it("should display action labels in Thai", () => {
      expect(userProfile).toContain("เข้าสู่ระบบ");
      expect(userProfile).toContain("ยื่นคำขอ");
      expect(userProfile).toContain("ชำระเงิน");
    });

    it("should have color-coded action badges", () => {
      expect(userProfile).toContain("ACTION_COLORS");
    });

    it("should show timestamps for each activity", () => {
      expect(userProfile).toContain("createdAt");
    });

    it("should support show more/less toggle", () => {
      expect(userProfile).toContain("showAllActivity");
    });

    it("should show empty state when no activities", () => {
      expect(userProfile).toContain("ยังไม่มีประวัติกิจกรรม");
    });
  });

  // ─── Frontend: Notification Settings Tab ───
  describe("Frontend: Notification Settings Tab", () => {
    const userProfile = readFile("client/src/pages/UserProfile.tsx");

    it("should have notifications tab", () => {
      expect(userProfile).toContain('"notifications"');
    });

    it("should have LINE Notify settings", () => {
      expect(userProfile).toContain("LINE Notify");
    });

    it("should have email notification toggle", () => {
      expect(userProfile).toContain("emailEnabled");
    });

    it("should have in-app notification toggle", () => {
      expect(userProfile).toContain("inAppEnabled");
    });

    it("should have push notification toggle", () => {
      expect(userProfile).toContain("Push Notification");
    });

    it("should have notification type preferences", () => {
      expect(userProfile).toContain("statusChangeNotify");
      expect(userProfile).toContain("paymentNotify");
      expect(userProfile).toContain("permitExpiryNotify");
    });
  });

  // ─── Frontend: Tab Navigation ───
  describe("Frontend: Tab Navigation", () => {
    const userProfile = readFile("client/src/pages/UserProfile.tsx");

    it("should have profile tab", () => {
      expect(userProfile).toContain('"profile"');
    });

    it("should have activity tab", () => {
      expect(userProfile).toContain('"activity"');
    });

    it("should have notifications tab", () => {
      expect(userProfile).toContain('"notifications"');
    });

    it("should highlight active tab", () => {
      expect(userProfile).toContain("activeTab === key");
    });
  });

  // ─── Frontend: Role-based Display ───
  describe("Frontend: Role-based Display", () => {
    const userProfile = readFile("client/src/pages/UserProfile.tsx");

    it("should have role labels for citizen and officer", () => {
      expect(userProfile).toContain("ประชาชน");
      expect(userProfile).toContain("เจ้าหน้าที่");
    });

    it("should show different sections for officers vs citizens", () => {
      expect(userProfile).toContain("isOfficer");
    });

    it("should show department and position for officers", () => {
      expect(userProfile).toContain("form.department");
      expect(userProfile).toContain("form.position");
    });
  });

  // ─── Frontend: Stats Cards ───
  describe("Frontend: Activity Stats Cards", () => {
    const userProfile = readFile("client/src/pages/UserProfile.tsx");

    it("should show total applications stat", () => {
      expect(userProfile).toContain("totalApplications");
    });

    it("should show total permits stat", () => {
      expect(userProfile).toContain("totalPermits");
    });

    it("should show total payments stat", () => {
      expect(userProfile).toContain("totalPayments");
    });
  });

  // ─── Frontend: Quick Links ───
  describe("Frontend: Quick Links", () => {
    const userProfile = readFile("client/src/pages/UserProfile.tsx");

    it("should have link to applications", () => {
      expect(userProfile).toContain("/applications");
    });

    it("should have link to apply", () => {
      expect(userProfile).toContain("/apply");
    });

    it("should have link to notifications", () => {
      expect(userProfile).toContain("/notifications");
    });
  });

  // ─── Frontend: Loading State ───
  describe("Frontend: Loading State", () => {
    const userProfile = readFile("client/src/pages/UserProfile.tsx");

    it("should show skeleton loading state", () => {
      expect(userProfile).toContain("animate-pulse");
    });

    it("should handle isLoading state", () => {
      expect(userProfile).toContain("isLoading");
    });
  });

  // ─── Frontend: Edit Mode ───
  describe("Frontend: Edit Mode", () => {
    const userProfile = readFile("client/src/pages/UserProfile.tsx");

    it("should have edit/save toggle", () => {
      expect(userProfile).toContain("setEditing");
    });

    it("should show save button when editing", () => {
      expect(userProfile).toContain("บันทึก");
    });

    it("should show cancel button when editing", () => {
      expect(userProfile).toContain("ยกเลิก");
    });

    it("should invalidate cache after save", () => {
      expect(userProfile).toContain("utils.profile.get.invalidate");
    });

    it("should invalidate auth.me after profile update", () => {
      expect(userProfile).toContain("utils.auth.me.invalidate");
    });
  });

  // ─── Frontend: i18n Support ───
  describe("Frontend: i18n Support", () => {
    const userProfile = readFile("client/src/pages/UserProfile.tsx");

    it("should use useI18n hook", () => {
      expect(userProfile).toContain("useI18n");
    });

    it("should have Thai labels", () => {
      expect(userProfile).toContain("โปรไฟล์ผู้ใช้");
      expect(userProfile).toContain("ข้อมูลส่วนตัว");
    });

    it("should have English labels", () => {
      expect(userProfile).toContain("User Profile");
      expect(userProfile).toContain("Personal Information");
    });
  });
});
