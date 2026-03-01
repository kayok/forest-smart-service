import { useLocation, Link } from "wouter";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Home } from "lucide-react";
import { useI18n } from "@/lib/i18n";

// Route-to-label mapping for breadcrumbs
const routeLabels: Record<string, { th: string; en: string }> = {
  "/": { th: "หน้าหลัก", en: "Home" },
  "/apply": { th: "ยื่นคำขอ", en: "Apply" },
  "/applications": { th: "คำขอของฉัน", en: "My Applications" },
  "/payments": { th: "ชำระเงิน", en: "Payments" },
  "/digital-license": { th: "ใบอนุญาตดิจิทัล", en: "Digital License" },
  "/chat": { th: "แชท", en: "Chat" },
  "/complaints": { th: "ร้องเรียน", en: "Complaints" },
  "/feedback": { th: "ความคิดเห็น", en: "Feedback" },
  "/faq": { th: "คำถามที่พบบ่อย", en: "FAQ" },
  "/templates": { th: "แบบฟอร์ม", en: "Templates" },
  "/queue-booking": { th: "จองคิว", en: "Queue Booking" },
  "/saved-drafts": { th: "แบบร่าง", en: "Saved Drafts" },
  "/notifications": { th: "การแจ้งเตือน", en: "Notifications" },
  "/profile": { th: "โปรไฟล์", en: "Profile" },
  "/forest-ai": { th: "Forest AI", en: "Forest AI" },
  "/continue-documents": { th: "ส่งเอกสารเพิ่มเติม", en: "Continue Documents" },
  "/pdpa": { th: "PDPA", en: "PDPA" },
  "/privacy-policy": { th: "นโยบายความเป็นส่วนตัว", en: "Privacy Policy" },
  "/terms-of-service": { th: "ข้อกำหนดการใช้งาน", en: "Terms of Service" },
  // Officer routes
  "/officer": { th: "รอพิจารณา", en: "Pending Review" },
  "/officer/applications": { th: "คำขอ", en: "Applications" },
  "/dashboard": { th: "แดชบอร์ด", en: "Dashboard" },
  "/permits": { th: "ใบอนุญาต", en: "Permits" },
  "/permits/renewal": { th: "ต่ออายุ", en: "Renewal" },
  "/reports": { th: "รายงาน", en: "Reports" },
  "/executive": { th: "ผู้บริหาร", en: "Executive" },
  "/inspections": { th: "การตรวจสอบ", en: "Inspections" },
  "/inspections/calendar": { th: "ปฏิทิน", en: "Calendar" },
  "/inspections/recurring": { th: "ตรวจสอบประจำ", en: "Recurring" },
  "/inspections/availability": { th: "ตารางเจ้าหน้าที่", en: "Availability" },
  "/inspections/map": { th: "แผนที่", en: "Map" },
  "/inspections/analytics": { th: "สถิติ", en: "Analytics" },
  "/analytics": { th: "Analytics Dashboard", en: "Analytics Dashboard" },
  "/admin": { th: "จัดการผู้ใช้", en: "User Management" },
  "/admin/permissions": { th: "สิทธิ์การใช้งาน", en: "Permissions" },
  "/admin/permission-matrix": { th: "Permission Matrix", en: "Permission Matrix" },
  "/admin/audit-log": { th: "บันทึกกิจกรรม", en: "Audit Log" },
  "/admin/security-audit": { th: "Security Audit", en: "Security Audit" },
  "/admin/faq": { th: "จัดการ FAQ", en: "FAQ Management" },
  "/admin/api-integrations": { th: "การเชื่อมต่อภายนอก", en: "API Integrations" },
  "/admin/ca-config": { th: "จัดการ CA / คีย์ลายเซ็น", en: "CA & Key Management" },
  "/admin/email-templates": { th: "เทมเพลตอีเมล", en: "Email Templates" },
  "/admin/audit-trail": { th: "Audit Trail ลายเซ็นดิจิทัล", en: "Signature Audit Trail" },
  "/admin/verification-dashboard": { th: "ตรวจสอบเอกสาร", en: "Verification" },

  "/officer/auto-assign": { th: "Auto Assign", en: "Auto Assign" },
  "/officer/sla-monitor": { th: "SLA Monitor", en: "SLA Monitor" },
  "/officer/batch-verify": { th: "ตรวจสอบกลุ่ม", en: "Batch Verify" },
  "/officer/chat": { th: "แชท", en: "Chat" },
  "/officer/announcements": { th: "ประกาศ", en: "Announcements" },
  "/officer/e-signature": { th: "ลายเซ็นดิจิทัล", en: "E-Signature" },
  "/officer/bulk-signing": { th: "เซ็นเอกสารแบบกลุ่ม", en: "Bulk Signing" },
  "/officer/performance": { th: "ผลงาน", en: "Performance" },
  "/officer/canned-responses": { th: "ข้อความสำเร็จรูป", en: "Canned Responses" },
  "/officer/scheduled-reports": { th: "รายงานตั้งเวลา", en: "Scheduled Reports" },
  "/officer/verification-stats": { th: "สถิติตรวจสอบ", en: "Verification Stats" },
  "/officer/unresolved-comments": { th: "ความเห็นค้างตอบ", en: "Unresolved Comments" },
  "/officer/legal-check-stats": { th: "สถิติกฎหมาย", en: "Legal Check Stats" },
};

// Service type labels for /apply/:serviceType
const serviceTypeLabels: Record<string, { th: string; en: string }> = {
  "forest-use": { th: "ขออนุญาตใช้พื้นที่ป่า", en: "Forest Area Use" },
  "wood-processing": { th: "ขออนุญาตแปรรูปไม้", en: "Wood Processing" },
  "wood-transport": { th: "ขออนุญาตขนส่งไม้", en: "Wood Transport" },
  "tree-cutting": { th: "ขออนุญาตตัดไม้", en: "Tree Cutting" },
  "sawmill": { th: "ขออนุญาตตั้งโรงเลื่อย", en: "Sawmill License" },
  "wood-trade": { th: "ขออนุญาตค้าไม้", en: "Wood Trade" },
};

interface AppBreadcrumbProps {
  /** Override the auto-generated breadcrumb items */
  items?: Array<{ label: string; href?: string }>;
  /** Additional class names */
  className?: string;
}

export default function AppBreadcrumb({ items, className }: AppBreadcrumbProps) {
  const [location] = useLocation();
  const { language } = useI18n();

  // Auto-generate breadcrumb items from current route
  const breadcrumbItems = items || generateBreadcrumbs(location, language);

  if (breadcrumbItems.length <= 1) return null;

  return (
    <Breadcrumb className={className}>
      <BreadcrumbList>
        {breadcrumbItems.map((item, index) => {
          const isLast = index === breadcrumbItems.length - 1;
          return (
            <BreadcrumbItem key={index}>
              {index > 0 && <BreadcrumbSeparator />}
              {isLast ? (
                <BreadcrumbPage>{item.label}</BreadcrumbPage>
              ) : (
                <BreadcrumbLink asChild>
                  <Link href={item.href || "/"}>
                    {index === 0 ? (
                      <span className="flex items-center gap-1.5">
                        <Home className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">{item.label}</span>
                      </span>
                    ) : (
                      item.label
                    )}
                  </Link>
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function generateBreadcrumbs(
  path: string,
  lang: "th" | "en"
): Array<{ label: string; href?: string }> {
  const segments = path.split("/").filter(Boolean);
  const crumbs: Array<{ label: string; href?: string }> = [
    { label: lang === "th" ? "หน้าหลัก" : "Home", href: "/" },
  ];

  let currentPath = "";
  for (let i = 0; i < segments.length; i++) {
    currentPath += "/" + segments[i];
    const segment = segments[i];

    // Check if this is a dynamic segment (e.g., application ID)
    const isId = /^\d+$/.test(segment) || segment.length > 20;

    if (isId) {
      // For IDs, show a shortened label
      const parentPath = currentPath.replace(`/${segment}`, "");
      const parentLabel = routeLabels[parentPath];
      if (parentLabel) {
        const detailLabel = lang === "th" ? "รายละเอียด" : "Detail";
        crumbs.push({
          label: `${detailLabel} #${segment.substring(0, 8)}`,
          href: currentPath,
        });
      } else {
        crumbs.push({ label: `#${segment.substring(0, 8)}`, href: currentPath });
      }
      continue;
    }

    // Check service type labels for /apply/:serviceType
    if (segments[i - 1] === "apply" && serviceTypeLabels[segment]) {
      crumbs.push({
        label: serviceTypeLabels[segment][lang],
        href: currentPath,
      });
      continue;
    }

    // Check document-guide service type
    if (segments[i - 1] === "document-guide" && serviceTypeLabels[segment]) {
      crumbs.push({
        label: serviceTypeLabels[segment][lang],
        href: currentPath,
      });
      continue;
    }

    // Check route labels
    const routeLabel = routeLabels[currentPath];
    if (routeLabel) {
      crumbs.push({ label: routeLabel[lang], href: currentPath });
    } else {
      // Fallback: capitalize the segment
      crumbs.push({
        label: segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, " "),
        href: currentPath,
      });
    }
  }

  return crumbs;
}
