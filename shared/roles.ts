/**
 * IAM Role Catalog – Forest Smart Service
 * Based on IAM SRS v2.1 (Government Enterprise Architecture)
 * 
 * Legal References:
 * - พ.ร.บ.ป่าไม้ พ.ศ.2484 (Forest Act B.E. 2484)
 * - พ.ร.บ.อำนวยความสะดวก พ.ศ.2558 (Facilitation Act B.E. 2558)
 * - พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล พ.ศ.2562 (PDPA B.E. 2562)
 * - พ.ร.บ.ธุรกรรมทางอิเล็กทรอนิกส์ พ.ศ.2544 (Electronic Transactions Act)
 * - NIST 800-63 (Authentication Assurance Level)
 * - ISO 27001 (Information Security Management)
 */

export type RoleTier = "HQ" | "Regional" | "Province" | "External";

export interface RoleDefinition {
  id: string;
  tier: RoleTier;
  labelTh: string;
  labelEn: string;
  descriptionTh: string;
  descriptionEn: string;
  legalBasis: string;
  color: string;
  icon: string; // lucide icon name
  /** Old role this maps to for backward compatibility */
  legacyRole?: string;
  /** Whether this role can access the officer portal */
  isOfficer: boolean;
  /** Whether this is an admin-level role */
  isAdmin: boolean;
}

export const ROLE_CATALOG: Record<string, RoleDefinition> = {
  // ─── HQ Roles ───
  "RFD-SYS-ADMIN": {
    id: "RFD-SYS-ADMIN",
    tier: "HQ",
    labelTh: "ผู้ดูแลระบบ (System Admin)",
    labelEn: "System Administrator",
    descriptionTh: "ผู้ดูแลระบบทั้งหมด มีสิทธิ์เข้าถึงทุกฟังก์ชัน",
    descriptionEn: "Full system administrator with all privileges",
    legalBasis: "ISO 27001 A.9, NIST 800-63",
    color: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
    icon: "ShieldAlert",
    legacyRole: "admin",
    isOfficer: true,
    isAdmin: true,
  },
  "RFD-IAM-ADMIN": {
    id: "RFD-IAM-ADMIN",
    tier: "HQ",
    labelTh: "ผู้ดูแลระบบ IAM",
    labelEn: "IAM Administrator",
    descriptionTh: "จัดการผู้ใช้ บทบาท และสิทธิ์การเข้าถึง",
    descriptionEn: "Manage users, roles, and access permissions",
    legalBasis: "ISO 27001 A.9.2, PDPA มาตรา 37",
    color: "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300",
    icon: "UserCog",
    isOfficer: true,
    isAdmin: true,
  },
  "RFD-SEC-ADMIN": {
    id: "RFD-SEC-ADMIN",
    tier: "HQ",
    labelTh: "ผู้ดูแลความปลอดภัย",
    labelEn: "Security Administrator",
    descriptionTh: "จัดการ MFA, Key Rotation, IP Allowlist, Audit",
    descriptionEn: "Manage MFA, key rotation, IP allowlist, and audit",
    legalBasis: "ISO 27001 A.12, NIST 800-63 AAL2",
    color: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
    icon: "Lock",
    isOfficer: true,
    isAdmin: true,
  },
  "RFD-OPS-ADMIN": {
    id: "RFD-OPS-ADMIN",
    tier: "HQ",
    labelTh: "ผู้ดูแลระบบปฏิบัติการ",
    labelEn: "Operations Administrator",
    descriptionTh: "ดูแล Monitoring, Backup, Config ระบบ",
    descriptionEn: "System monitoring, backup, and configuration",
    legalBasis: "ISO 27001 A.12.1, A.17",
    color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
    icon: "Server",
    isOfficer: true,
    isAdmin: true,
  },
  "RFD-HQ-PERMIT-POLICY": {
    id: "RFD-HQ-PERMIT-POLICY",
    tier: "HQ",
    labelTh: "เจ้าหน้าที่นโยบายใบอนุญาต (ส่วนกลาง)",
    labelEn: "HQ Permit Policy Officer",
    descriptionTh: "กำหนดนโยบายและ SLA สำหรับใบอนุญาต",
    descriptionEn: "Define permit policies and SLA settings",
    legalBasis: "พ.ร.บ.อำนวยความสะดวก พ.ศ.2558 มาตรา 7",
    color: "bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300",
    icon: "FileText",
    isOfficer: true,
    isAdmin: false,
  },
  "RFD-HQ-PERMIT-APPROVER": {
    id: "RFD-HQ-PERMIT-APPROVER",
    tier: "HQ",
    labelTh: "ผู้อนุมัติใบอนุญาต (ส่วนกลาง)",
    labelEn: "HQ Permit Approver",
    descriptionTh: "อนุมัติ/ปฏิเสธคำขอ ออกใบอนุญาต และ Verifiable Credentials",
    descriptionEn: "Approve/reject applications, issue permits and VCs",
    legalBasis: "พ.ร.บ.ป่าไม้ พ.ศ.2484 มาตรา 4(1), 13(1), 16-20",
    color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300",
    icon: "CheckSquare",
    legacyRole: "committee",
    isOfficer: true,
    isAdmin: false,
  },
  "RFD-HQ-LAND-POLICY": {
    id: "RFD-HQ-LAND-POLICY",
    tier: "HQ",
    labelTh: "เจ้าหน้าที่นโยบายที่ดิน/ป่าสงวน",
    labelEn: "HQ Land/Reserved Forest Policy",
    descriptionTh: "กำหนดนโยบายที่ดินและป่าสงวน ตรวจสอบ GIS",
    descriptionEn: "Land and reserved forest policy, GIS review",
    legalBasis: "พ.ร.บ.ป่าสงวนแห่งชาติ พ.ศ.2507",
    color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
    icon: "Map",
    isOfficer: true,
    isAdmin: false,
  },
  "RFD-HQ-LEGAL": {
    id: "RFD-HQ-LEGAL",
    tier: "HQ",
    labelTh: "นิติกร (ส่วนกลาง)",
    labelEn: "HQ Legal Officer",
    descriptionTh: "ตรวจสอบเอกสารทางกฎหมาย ให้ความเห็น",
    descriptionEn: "Legal document review and advisory",
    legalBasis: "พ.ร.บ.ป่าไม้ พ.ศ.2484, พ.ร.บ.วิธีปฏิบัติราชการทางปกครอง พ.ศ.2539",
    color: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    icon: "Scale",
    isOfficer: true,
    isAdmin: false,
  },
  "RFD-HQ-FINANCE": {
    id: "RFD-HQ-FINANCE",
    tier: "HQ",
    labelTh: "เจ้าหน้าที่การเงิน (ส่วนกลาง)",
    labelEn: "HQ Finance Officer",
    descriptionTh: "จัดการค่าธรรมเนียม การชำระเงิน และรายงานการเงิน",
    descriptionEn: "Fee management, payment reconciliation, financial reports",
    legalBasis: "พ.ร.บ.ป่าไม้ พ.ศ.2484 (ค่าภาคหลวง), พ.ร.บ.ธุรกรรมทางอิเล็กทรอนิกส์",
    color: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
    icon: "Banknote",
    isOfficer: true,
    isAdmin: false,
  },
  "RFD-HQ-AUDITOR": {
    id: "RFD-HQ-AUDITOR",
    tier: "HQ",
    labelTh: "ผู้ตรวจสอบภายใน",
    labelEn: "Internal Auditor",
    descriptionTh: "ตรวจสอบ Audit Log, รายงาน, PII (masked)",
    descriptionEn: "Audit log review, reports, masked PII export",
    legalBasis: "ISO 27001 A.12.4, PDPA มาตรา 37(2)",
    color: "bg-violet-100 text-violet-700 dark:bg-violet-900 dark:text-violet-300",
    icon: "Eye",
    isOfficer: true,
    isAdmin: false,
  },

  // ─── Regional Roles ───
  "RFD-REG-PERMIT-SUPERVISOR": {
    id: "RFD-REG-PERMIT-SUPERVISOR",
    tier: "Regional",
    labelTh: "หัวหน้างานใบอนุญาต (ภูมิภาค)",
    labelEn: "Regional Permit Supervisor",
    descriptionTh: "กำกับดูแลงานใบอนุญาตในเขตภูมิภาค",
    descriptionEn: "Supervise permit operations in regional area",
    legalBasis: "พ.ร.บ.อำนวยความสะดวก พ.ศ.2558 มาตรา 7",
    color: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900 dark:text-cyan-300",
    icon: "ClipboardList",
    isOfficer: true,
    isAdmin: false,
  },
  "RFD-REG-INSPECTION-LEAD": {
    id: "RFD-REG-INSPECTION-LEAD",
    tier: "Regional",
    labelTh: "หัวหน้าตรวจสอบภาคสนาม (ภูมิภาค)",
    labelEn: "Regional Inspection Lead",
    descriptionTh: "กำกับดูแลการตรวจสอบภาคสนามในเขตภูมิภาค",
    descriptionEn: "Lead field inspections in regional area",
    legalBasis: "พ.ร.บ.ป่าไม้ พ.ศ.2484 มาตรา 64-67",
    color: "bg-lime-100 text-lime-700 dark:bg-lime-900 dark:text-lime-300",
    icon: "Search",
    isOfficer: true,
    isAdmin: false,
  },
  "RFD-REG-FIRE-CONTROL": {
    id: "RFD-REG-FIRE-CONTROL",
    tier: "Regional",
    labelTh: "หัวหน้าควบคุมไฟป่า (ภูมิภาค)",
    labelEn: "Regional Fire Control Lead",
    descriptionTh: "กำกับดูแลการควบคุมไฟป่าในเขตภูมิภาค",
    descriptionEn: "Lead fire control operations in regional area",
    legalBasis: "พ.ร.บ.ป่าไม้ พ.ศ.2484, พ.ร.บ.ป่าสงวนแห่งชาติ พ.ศ.2507",
    color: "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300",
    icon: "Flame",
    isOfficer: true,
    isAdmin: false,
  },
  "RFD-REG-LAND-REVIEWER": {
    id: "RFD-REG-LAND-REVIEWER",
    tier: "Regional",
    labelTh: "ผู้ตรวจสอบที่ดิน (ภูมิภาค)",
    labelEn: "Regional Land Reviewer",
    descriptionTh: "ตรวจสอบเอกสารที่ดินและ GIS ในเขตภูมิภาค",
    descriptionEn: "Land document and GIS review in regional area",
    legalBasis: "พ.ร.บ.ป่าสงวนแห่งชาติ พ.ศ.2507",
    color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
    icon: "MapPin",
    isOfficer: true,
    isAdmin: false,
  },
  "RFD-REG-DIRECTOR": {
    id: "RFD-REG-DIRECTOR",
    tier: "Regional",
    labelTh: "ผู้อำนวยการสำนักจัดการทรัพยากรป่าไม้",
    labelEn: "Regional Director",
    descriptionTh: "ผู้อำนวยการสำนักจัดการทรัพยากรป่าไม้ อนุมัติคำขอระดับภูมิภาค",
    descriptionEn: "Regional Forest Resource Director, approve regional applications",
    legalBasis: "พ.ร.บ.ป่าไม้ พ.ศ.2484 มาตรา 4(1), 16-20",
    color: "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
    icon: "Building2",
    legacyRole: "governor",
    isOfficer: true,
    isAdmin: false,
  },
  "RFD-REG-SUPERVISOR": {
    id: "RFD-REG-SUPERVISOR",
    tier: "Regional",
    labelTh: "หัวหน้างาน (ภูมิภาค)",
    labelEn: "Regional Supervisor",
    descriptionTh: "กำกับดูแลงานทั่วไปในเขตภูมิภาค",
    descriptionEn: "General supervision in regional area",
    legalBasis: "พ.ร.บ.อำนวยความสะดวก พ.ศ.2558",
    color: "bg-sky-100 text-sky-700 dark:bg-sky-900 dark:text-sky-300",
    icon: "Users",
    isOfficer: true,
    isAdmin: false,
  },

  // ─── Province Roles ───
  "RFD-PROV-PERMIT-RECEIVER": {
    id: "RFD-PROV-PERMIT-RECEIVER",
    tier: "Province",
    labelTh: "เจ้าหน้าที่รับคำขอ (จังหวัด)",
    labelEn: "Provincial Permit Receiver",
    descriptionTh: "รับคำขอ ตรวจสอบเอกสาร มอบหมายงาน",
    descriptionEn: "Receive applications, verify documents, assign tasks",
    legalBasis: "พ.ร.บ.อำนวยความสะดวก พ.ศ.2558 มาตรา 7-8",
    color: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
    icon: "ClipboardCheck",
    legacyRole: "officer",
    isOfficer: true,
    isAdmin: false,
  },
  "RFD-PROV-PERMIT-APPROVER": {
    id: "RFD-PROV-PERMIT-APPROVER",
    tier: "Province",
    labelTh: "ผู้อนุมัติใบอนุญาต (จังหวัด)",
    labelEn: "Provincial Permit Approver",
    descriptionTh: "อนุมัติ/ปฏิเสธคำขอ ออกใบอนุญาตระดับจังหวัด",
    descriptionEn: "Approve/reject applications, issue provincial permits",
    legalBasis: "พ.ร.บ.ป่าไม้ พ.ศ.2484 มาตรา 4(1), 16-20",
    color: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
    icon: "CheckCircle",
    isOfficer: true,
    isAdmin: false,
  },
  "RFD-PROV-INSPECTOR": {
    id: "RFD-PROV-INSPECTOR",
    tier: "Province",
    labelTh: "เจ้าหน้าที่ตรวจสอบภาคสนาม (จังหวัด)",
    labelEn: "Provincial Inspector",
    descriptionTh: "ตรวจสอบภาคสนาม บันทึกผล GIS",
    descriptionEn: "Field inspection, record results, GIS operations",
    legalBasis: "พ.ร.บ.ป่าไม้ พ.ศ.2484 มาตรา 64-67",
    color: "bg-lime-100 text-lime-700 dark:bg-lime-900 dark:text-lime-300",
    icon: "Search",
    isOfficer: true,
    isAdmin: false,
  },
  "RFD-PROV-FIRE-OFFICER": {
    id: "RFD-PROV-FIRE-OFFICER",
    tier: "Province",
    labelTh: "เจ้าหน้าที่ควบคุมไฟป่า (จังหวัด)",
    labelEn: "Provincial Fire Officer",
    descriptionTh: "ควบคุมไฟป่าในพื้นที่จังหวัด",
    descriptionEn: "Fire control operations in provincial area",
    legalBasis: "พ.ร.บ.ป่าไม้ พ.ศ.2484, พ.ร.บ.ป่าสงวนแห่งชาติ พ.ศ.2507",
    color: "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300",
    icon: "Flame",
    isOfficer: true,
    isAdmin: false,
  },
  "RFD-PROV-LAND-REVIEWER": {
    id: "RFD-PROV-LAND-REVIEWER",
    tier: "Province",
    labelTh: "ผู้ตรวจสอบที่ดิน (จังหวัด)",
    labelEn: "Provincial Land Reviewer",
    descriptionTh: "ตรวจสอบเอกสารที่ดินและ GIS ในจังหวัด",
    descriptionEn: "Land document and GIS review in provincial area",
    legalBasis: "พ.ร.บ.ป่าสงวนแห่งชาติ พ.ศ.2507",
    color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
    icon: "MapPin",
    isOfficer: true,
    isAdmin: false,
  },
  "RFD-PROV-LEGAL": {
    id: "RFD-PROV-LEGAL",
    tier: "Province",
    labelTh: "นิติกร (จังหวัด)",
    labelEn: "Provincial Legal Liaison",
    descriptionTh: "ตรวจสอบเอกสารทางกฎหมายในจังหวัด",
    descriptionEn: "Legal document review in provincial area",
    legalBasis: "พ.ร.บ.ป่าไม้ พ.ศ.2484, พ.ร.บ.วิธีปฏิบัติราชการทางปกครอง พ.ศ.2539",
    color: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    icon: "Scale",
    isOfficer: true,
    isAdmin: false,
  },
  "RFD-PROV-FINANCE": {
    id: "RFD-PROV-FINANCE",
    tier: "Province",
    labelTh: "เจ้าหน้าที่การเงิน (จังหวัด)",
    labelEn: "Provincial Finance Officer",
    descriptionTh: "จัดการค่าธรรมเนียมและการชำระเงินในจังหวัด",
    descriptionEn: "Fee management and payment processing in provincial area",
    legalBasis: "พ.ร.บ.ป่าไม้ พ.ศ.2484 (ค่าภาคหลวง)",
    color: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
    icon: "Banknote",
    isOfficer: true,
    isAdmin: false,
  },

  // ─── External Roles ───
  "EXT-CITIZEN": {
    id: "EXT-CITIZEN",
    tier: "External",
    labelTh: "ประชาชน",
    labelEn: "Citizen Applicant",
    descriptionTh: "ประชาชนผู้ยื่นคำขอใบอนุญาต",
    descriptionEn: "Citizen who submits permit applications",
    legalBasis: "พ.ร.บ.อำนวยความสะดวก พ.ศ.2558 มาตรา 7",
    color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
    icon: "User",
    legacyRole: "citizen",
    isOfficer: false,
    isAdmin: false,
  },
  "EXT-BUSINESS-REP": {
    id: "EXT-BUSINESS-REP",
    tier: "External",
    labelTh: "ตัวแทนนิติบุคคล",
    labelEn: "Business Representative",
    descriptionTh: "ตัวแทนนิติบุคคลที่ยื่นคำขอใบอนุญาต",
    descriptionEn: "Business entity representative for permit applications",
    legalBasis: "พ.ร.บ.อำนวยความสะดวก พ.ศ.2558, พ.ร.บ.ธุรกรรมทางอิเล็กทรอนิกส์",
    color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
    icon: "Building",
    isOfficer: false,
    isAdmin: false,
  },
  "EXT-AGENCY-REVIEWER": {
    id: "EXT-AGENCY-REVIEWER",
    tier: "External",
    labelTh: "ผู้ตรวจสอบหน่วยงานภายนอก",
    labelEn: "External Agency Reviewer",
    descriptionTh: "ผู้ตรวจสอบจากหน่วยงานภายนอก (เช่น กรมที่ดิน)",
    descriptionEn: "External agency reviewer (e.g., Department of Lands)",
    legalBasis: "พ.ร.บ.อำนวยความสะดวก พ.ศ.2558 มาตรา 10",
    color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
    icon: "ExternalLink",
    isOfficer: false,
    isAdmin: false,
  },

  // ─── Legacy Roles (backward compatibility) ───
  "citizen": {
    id: "citizen",
    tier: "External",
    labelTh: "ประชาชน",
    labelEn: "Citizen",
    descriptionTh: "ประชาชนผู้ยื่นคำขอ (Legacy)",
    descriptionEn: "Citizen applicant (Legacy)",
    legalBasis: "พ.ร.บ.อำนวยความสะดวก พ.ศ.2558",
    color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
    icon: "User",
    isOfficer: false,
    isAdmin: false,
  },
  "officer": {
    id: "officer",
    tier: "Province",
    labelTh: "เจ้าหน้าที่",
    labelEn: "Officer",
    descriptionTh: "เจ้าหน้าที่กรมป่าไม้ (Legacy)",
    descriptionEn: "Forest department officer (Legacy)",
    legalBasis: "พ.ร.บ.ป่าไม้ พ.ศ.2484",
    color: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
    icon: "Shield",
    isOfficer: true,
    isAdmin: false,
  },
  "governor": {
    id: "governor",
    tier: "Regional",
    labelTh: "ผู้อำนวยการภูมิภาค",
    labelEn: "Regional Director",
    descriptionTh: "ผู้อำนวยการสำนักจัดการทรัพยากรป่าไม้ (Legacy)",
    descriptionEn: "Regional Forest Resource Director (Legacy)",
    legalBasis: "พ.ร.บ.ป่าไม้ พ.ศ.2484",
    color: "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
    icon: "Building2",
    isOfficer: true,
    isAdmin: false,
  },
  "committee": {
    id: "committee",
    tier: "HQ",
    labelTh: "คณะกรรมการ",
    labelEn: "Committee",
    descriptionTh: "คณะกรรมการพิจารณาอนุมัติ (Legacy)",
    descriptionEn: "Approval committee (Legacy)",
    legalBasis: "พ.ร.บ.ป่าไม้ พ.ศ.2484",
    color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300",
    icon: "Users",
    isOfficer: true,
    isAdmin: false,
  },
  "admin": {
    id: "admin",
    tier: "HQ",
    labelTh: "ผู้ดูแลระบบ",
    labelEn: "Admin",
    descriptionTh: "ผู้ดูแลระบบ (Legacy)",
    descriptionEn: "System administrator (Legacy)",
    legalBasis: "ISO 27001",
    color: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
    icon: "ShieldAlert",
    isOfficer: true,
    isAdmin: true,
  },
};

/** Get all role IDs */
export const ALL_ROLE_IDS = Object.keys(ROLE_CATALOG);

/** Get new (non-legacy) role IDs */
export const NEW_ROLE_IDS = ALL_ROLE_IDS.filter(id => !["citizen", "officer", "governor", "committee", "admin"].includes(id));

/** Get legacy role IDs */
export const LEGACY_ROLE_IDS = ["citizen", "officer", "governor", "committee", "admin"];

/** Check if a role is an officer/internal role */
export function isOfficerRole(role: string): boolean {
  return ROLE_CATALOG[role]?.isOfficer ?? false;
}

/** Check if a role is an admin role */
export function isAdminRole(role: string): boolean {
  return ROLE_CATALOG[role]?.isAdmin ?? false;
}

/** Check if a role is an external/citizen role */
export function isExternalRole(role: string): boolean {
  return !isOfficerRole(role);
}

/** Get role label in specified language */
export function getRoleLabel(role: string, lang: "th" | "en" = "th"): string {
  const def = ROLE_CATALOG[role];
  if (!def) return role;
  return lang === "th" ? def.labelTh : def.labelEn;
}

/** Get role color class */
export function getRoleColor(role: string): string {
  return ROLE_CATALOG[role]?.color ?? "bg-gray-100 text-gray-700";
}

/** Get role tier */
export function getRoleTier(role: string): RoleTier | undefined {
  return ROLE_CATALOG[role]?.tier;
}

/** Get roles by tier */
export function getRolesByTier(tier: RoleTier): RoleDefinition[] {
  return Object.values(ROLE_CATALOG).filter(r => r.tier === tier && !LEGACY_ROLE_IDS.includes(r.id));
}

/** Roles that can approve applications */
export const APPROVER_ROLES = [
  "admin", "committee", "governor", "officer",
  "RFD-SYS-ADMIN", "RFD-HQ-PERMIT-APPROVER", "RFD-REG-DIRECTOR",
  "RFD-PROV-PERMIT-APPROVER",
];

/** Roles that can view the officer dashboard */
export const OFFICER_DASHBOARD_ROLES = ALL_ROLE_IDS.filter(id => ROLE_CATALOG[id]?.isOfficer);

/** Roles that can manage users */
export const USER_MANAGEMENT_ROLES = [
  "admin", "RFD-SYS-ADMIN", "RFD-IAM-ADMIN",
];

/** Roles that can view audit logs */
export const AUDIT_ROLES = [
  "admin", "RFD-SYS-ADMIN", "RFD-IAM-ADMIN", "RFD-SEC-ADMIN", "RFD-HQ-AUDITOR",
  "RFD-HQ-LEGAL", "RFD-PROV-LEGAL",
];

/** Roles that can view reports */
export const REPORT_ROLES = [
  "admin", "RFD-SYS-ADMIN", "RFD-OPS-ADMIN",
  "RFD-HQ-PERMIT-POLICY", "RFD-HQ-FINANCE", "RFD-HQ-AUDITOR", "RFD-HQ-LEGAL",
  "RFD-REG-PERMIT-SUPERVISOR", "RFD-REG-INSPECTION-LEAD", "RFD-REG-FIRE-CONTROL",
  "RFD-REG-LAND-REVIEWER", "RFD-REG-DIRECTOR", "RFD-REG-SUPERVISOR",
  "RFD-PROV-FINANCE", "RFD-PROV-LEGAL",
  "officer", "governor", "committee",
];

/** Roles that can manage payments */
export const FINANCE_ROLES = [
  "admin", "RFD-SYS-ADMIN", "RFD-HQ-FINANCE", "RFD-PROV-FINANCE",
];

/** Roles that can manage inspections */
export const INSPECTION_ROLES = [
  "admin", "RFD-SYS-ADMIN",
  "RFD-REG-INSPECTION-LEAD", "RFD-PROV-INSPECTOR",
  "RFD-REG-FIRE-CONTROL", "RFD-PROV-FIRE-OFFICER",
];

/** Roles that can manage land/area reviews */
export const LAND_REVIEW_ROLES = [
  "admin", "RFD-SYS-ADMIN",
  "RFD-HQ-LAND-POLICY", "RFD-REG-LAND-REVIEWER", "RFD-PROV-LAND-REVIEWER",
];

/** Roles that can manage fire control */
export const FIRE_CONTROL_ROLES = [
  "admin", "RFD-SYS-ADMIN",
  "RFD-REG-FIRE-CONTROL", "RFD-PROV-FIRE-OFFICER",
];

/** Roles that can manage permits */
export const PERMIT_ROLES = [
  "admin", "officer", "governor", "committee",
  "RFD-SYS-ADMIN", "RFD-HQ-PERMIT-POLICY", "RFD-HQ-PERMIT-APPROVER",
  "RFD-REG-PERMIT-SUPERVISOR", "RFD-REG-DIRECTOR",
  "RFD-PROV-PERMIT-RECEIVER", "RFD-PROV-PERMIT-APPROVER",
];

/** Roles that can manage communication (chat, announcements) */
export const COMMUNICATION_ROLES = [
  "admin", "officer", "governor", "committee",
  "RFD-SYS-ADMIN", "RFD-OPS-ADMIN",
  "RFD-HQ-PERMIT-POLICY", "RFD-HQ-PERMIT-APPROVER",
  "RFD-REG-PERMIT-SUPERVISOR", "RFD-REG-DIRECTOR", "RFD-REG-SUPERVISOR",
  "RFD-PROV-PERMIT-RECEIVER", "RFD-PROV-PERMIT-APPROVER",
];

/** Roles that can use batch verify */
export const BATCH_VERIFY_ROLES = [
  "admin", "officer",
  "RFD-SYS-ADMIN", "RFD-HQ-PERMIT-APPROVER",
  "RFD-REG-PERMIT-SUPERVISOR", "RFD-REG-DIRECTOR",
  "RFD-PROV-PERMIT-RECEIVER", "RFD-PROV-PERMIT-APPROVER",
];

/** Roles that can use SLA monitoring */
export const SLA_MONITOR_ROLES = [
  "admin", "officer", "governor",
  "RFD-SYS-ADMIN", "RFD-OPS-ADMIN",
  "RFD-HQ-PERMIT-POLICY", "RFD-HQ-AUDITOR",
  "RFD-REG-PERMIT-SUPERVISOR", "RFD-REG-DIRECTOR", "RFD-REG-SUPERVISOR",
  "RFD-PROV-PERMIT-RECEIVER", "RFD-PROV-PERMIT-APPROVER",
];

/** Roles that can use auto-assign */
export const AUTO_ASSIGN_ROLES = [
  "admin", "officer",
  "RFD-SYS-ADMIN", "RFD-OPS-ADMIN",
  "RFD-REG-PERMIT-SUPERVISOR", "RFD-REG-DIRECTOR",
  "RFD-PROV-PERMIT-RECEIVER",
];

/** Roles that can manage scheduled reports */
export const SCHEDULED_REPORT_ROLES = [
  "admin", "RFD-SYS-ADMIN", "RFD-OPS-ADMIN",
  "RFD-HQ-PERMIT-POLICY", "RFD-HQ-FINANCE", "RFD-HQ-AUDITOR",
  "RFD-REG-DIRECTOR", "RFD-REG-SUPERVISOR",
];

/** Roles that can re-verify documents on locked (permit_issued/rejected/cancelled/expired) applications */
export const REVERIFY_ROLES = [
  "admin", "governor", "committee",
  "RFD-SYS-ADMIN", "RFD-OPS-ADMIN",
  "RFD-HQ-PERMIT-APPROVER", "RFD-HQ-AUDITOR",
  "RFD-REG-PERMIT-SUPERVISOR", "RFD-REG-DIRECTOR", "RFD-REG-SUPERVISOR",
  "RFD-PROV-PERMIT-APPROVER",
];

/** External roles that can submit applications */
export const APPLICANT_ROLES = [
  "citizen",
  "RFD-EXT-CITIZEN", "RFD-EXT-BUSINESS-REP", "RFD-EXT-AGENCY-REVIEWER",
];

/** Check if a role has access to a specific feature group */
export function hasFeatureAccess(role: string, featureRoles: string[]): boolean {
  return featureRoles.includes(role);
}

/** Check if a role is HQ-level (can access all provinces) */
export function isHQRole(role: string): boolean {
  const tier = ROLE_CATALOG[role]?.tier;
  return tier === "HQ";
}

/** Check if a role is Regional-level (can access their region's provinces) */
export function isRegionalRole(role: string): boolean {
  const tier = ROLE_CATALOG[role]?.tier;
  return tier === "Regional";
}

/** Check if a role is Province-level (can only access their own province) */
export function isProvincialRole(role: string): boolean {
  const tier = ROLE_CATALOG[role]?.tier;
  return tier === "Province";
}

/** Check if a role can access all provinces (HQ or admin or isCentralOfficer flag) */
export function canAccessAllProvinces(role: string, isCentralOfficer?: boolean): boolean {
  return isHQRole(role) || isRegionalRole(role) || !!isCentralOfficer;
}
