/**
 * IAM Role Catalog – Forest Smart Service
 * Based on กรมป่าไม้ organizational structure (PDF: คำถามกรมป่าไม้ 4 ก.พ.)
 * 
 * 3-Tier Structure:
 * 1. กรมป่าไม้ (HQ/ส่วนกลาง) — 5 ฝ่าย, 5 ประเภทเจ้าหน้าที่ + ผู้อนุมัติ + ผู้ดูแลระบบ
 * 2. สจป. (Regional/สำนักจัดการทรัพยากรป่าไม้) — สจป.1-13 + สาขา, 3 ประเภทเจ้าหน้าที่ + ผอ.
 * 3. ศูนย์ป่าไม้ (FieldCenter/พื้นที่) — เจ้าหน้าที่ภาคสนาม + หัวหน้า
 * 
 * Legal References:
 * - พ.ร.บ.ป่าไม้ พ.ศ.2484 (Forest Act B.E. 2484)
 * - พ.ร.บ.อำนวยความสะดวก พ.ศ.2558 (Facilitation Act B.E. 2558)
 * - พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล พ.ศ.2562 (PDPA B.E. 2562)
 * - พ.ร.บ.ธุรกรรมทางอิเล็กทรอนิกส์ พ.ศ.2544 (Electronic Transactions Act)
 */

export type RoleTier = "HQ" | "Regional" | "Province" | "FieldCenter" | "External";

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
  // ═══════════════════════════════════════════════════════════════
  // TIER 1: กรมป่าไม้ (HQ / ส่วนกลาง)
  // 5 ฝ่าย: บริหารทั่วไป, ภาคเหนือ, ภาคกลาง, ภาคตะวันออกเฉียงเหนือ, ภาคใต้
  // ═══════════════════════════════════════════════════════════════

  // --- Admin ---
  "RFD-SYS-ADMIN": {
    id: "RFD-SYS-ADMIN",
    tier: "HQ",
    labelTh: "ผู้ดูแลระบบ",
    labelEn: "System Administrator",
    descriptionTh: "ผู้ดูแลระบบทั้งหมด จัดการผู้ใช้ บทบาท สิทธิ์ ความปลอดภัย และ Audit",
    descriptionEn: "Full system administrator: users, roles, security, audit, and operations",
    legalBasis: "ISO 27001, NIST 800-63, PDPA มาตรา 37",
    color: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
    icon: "ShieldAlert",
    legacyRole: "admin",
    isOfficer: true,
    isAdmin: true,
  },

  // --- 5 ประเภทเจ้าหน้าที่กรมป่าไม้ (ตาม PDF หน้า 6) ---
  "RFD-HQ-RECEIVER": {
    id: "RFD-HQ-RECEIVER",
    tier: "HQ",
    labelTh: "เจ้าหน้าที่รับเรื่อง (ส่วนกลาง)",
    labelEn: "HQ Receiving Officer",
    descriptionTh: "รับคำขอ ตรวจสอบเอกสารเบื้องต้น มอบหมายงาน (ส่วนกลาง)",
    descriptionEn: "Receive applications, initial document review, task assignment (HQ)",
    legalBasis: "พ.ร.บ.อำนวยความสะดวก พ.ศ.2558 มาตรา 7-8",
    color: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
    icon: "ClipboardCheck",
    isOfficer: true,
    isAdmin: false,
  },
  "RFD-HQ-FOREST-INSPECTOR": {
    id: "RFD-HQ-FOREST-INSPECTOR",
    tier: "HQ",
    labelTh: "เจ้าหน้าที่ตรวจป่า (ส่วนกลาง)",
    labelEn: "HQ Forest Inspector",
    descriptionTh: "ตรวจสอบสภาพป่า พื้นที่ภาคสนาม ที่ดิน และ GIS (ส่วนกลาง)",
    descriptionEn: "Forest inspection, field survey, land review, and GIS (HQ)",
    legalBasis: "พ.ร.บ.ป่าไม้ พ.ศ.2484 มาตรา 64-67",
    color: "bg-lime-100 text-lime-700 dark:bg-lime-900 dark:text-lime-300",
    icon: "Search",
    isOfficer: true,
    isAdmin: false,
  },
  "RFD-HQ-AGENDA-OFFICER": {
    id: "RFD-HQ-AGENDA-OFFICER",
    tier: "HQ",
    labelTh: "เจ้าหน้าที่จัดวาระ (ส่วนกลาง)",
    labelEn: "HQ Agenda Officer",
    descriptionTh: "จัดวาระการประชุมคณะกรรมการพิจารณาอนุมัติ กำหนดนโยบาย SLA",
    descriptionEn: "Schedule committee meeting agendas, define permit policies and SLA",
    legalBasis: "พ.ร.บ.ป่าไม้ พ.ศ.2484 มาตรา 4(1), 16-20",
    color: "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
    icon: "CalendarClock",
    isOfficer: true,
    isAdmin: false,
  },
  "RFD-HQ-FINANCE": {
    id: "RFD-HQ-FINANCE",
    tier: "HQ",
    labelTh: "เจ้าหน้าที่การเงิน (ส่วนกลาง)",
    labelEn: "HQ Finance Officer",
    descriptionTh: "จัดการค่าธรรมเนียม ค่าภาคหลวง การชำระเงิน และรายงานการเงิน",
    descriptionEn: "Fee management, royalties, payment reconciliation, financial reports",
    legalBasis: "พ.ร.บ.ป่าไม้ พ.ศ.2484 (ค่าภาคหลวง), พ.ร.บ.ธุรกรรมทางอิเล็กทรอนิกส์",
    color: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
    icon: "Banknote",
    isOfficer: true,
    isAdmin: false,
  },
  "RFD-HQ-PERMIT-ISSUER": {
    id: "RFD-HQ-PERMIT-ISSUER",
    tier: "HQ",
    labelTh: "เจ้าหน้าที่ออกใบอนุญาต (ส่วนกลาง)",
    labelEn: "HQ Permit Issuing Officer",
    descriptionTh: "ออกใบอนุญาต เอกสารที่เกี่ยวข้อง และ Verifiable Credentials (ส่วนกลาง)",
    descriptionEn: "Issue permits, related documents, and Verifiable Credentials (HQ)",
    legalBasis: "พ.ร.บ.ป่าไม้ พ.ศ.2484 มาตรา 4(1), 13(1), 16-20",
    color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300",
    icon: "FileCheck",
    isOfficer: true,
    isAdmin: false,
  },

  // --- ผู้อนุมัติ/คณะกรรมการ (ส่วนกลาง) ---
  "RFD-HQ-PERMIT-APPROVER": {
    id: "RFD-HQ-PERMIT-APPROVER",
    tier: "HQ",
    labelTh: "ผู้อนุมัติ/คณะกรรมการ (ส่วนกลาง)",
    labelEn: "HQ Permit Approver / Committee",
    descriptionTh: "อนุมัติ/ปฏิเสธคำขอ พิจารณาวาระ ตรวจสอบ Audit Log",
    descriptionEn: "Approve/reject applications, review agendas, audit log review",
    legalBasis: "พ.ร.บ.ป่าไม้ พ.ศ.2484 มาตรา 4(1), 13(1), 16-20",
    color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300",
    icon: "CheckSquare",
    legacyRole: "committee",
    isOfficer: true,
    isAdmin: false,
  },

  // ═══════════════════════════════════════════════════════════════
  // TIER 2: สจป. (Regional / สำนักจัดการทรัพยากรป่าไม้)
  // สจป.1-13 + สาขา 1-10
  // ═══════════════════════════════════════════════════════════════

  // --- ผอ.สจป. ---
  "RFD-REG-DIRECTOR": {
    id: "RFD-REG-DIRECTOR",
    tier: "Regional",
    labelTh: "ผู้อำนวยการ สจป.",
    labelEn: "Regional Director (สจป.)",
    descriptionTh: "ผู้อำนวยการสำนักจัดการทรัพยากรป่าไม้ อนุมัติคำขอระดับภูมิภาค กำกับดูแลงานทั้งหมด",
    descriptionEn: "Regional Forest Resource Director, approve regional applications, supervise all operations",
    legalBasis: "พ.ร.บ.ป่าไม้ พ.ศ.2484 มาตรา 4(1), 16-20",
    color: "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
    icon: "Building2",
    legacyRole: "governor",
    isOfficer: true,
    isAdmin: false,
  },

  // --- 3 ประเภทเจ้าหน้าที่ สจป. (ตาม PDF หน้า 6) ---
  "RFD-REG-RECEIVER": {
    id: "RFD-REG-RECEIVER",
    tier: "Regional",
    labelTh: "เจ้าหน้าที่รับเรื่อง (สจป.)",
    labelEn: "Regional Receiving Officer",
    descriptionTh: "รับคำขอ ตรวจสอบเอกสารเบื้องต้น มอบหมายงาน (สจป.)",
    descriptionEn: "Receive applications, initial document review, task assignment (Regional)",
    legalBasis: "พ.ร.บ.อำนวยความสะดวก พ.ศ.2558 มาตรา 7-8",
    color: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
    icon: "ClipboardCheck",
    isOfficer: true,
    isAdmin: false,
  },
  "RFD-REG-FOREST-INSPECTOR": {
    id: "RFD-REG-FOREST-INSPECTOR",
    tier: "Regional",
    labelTh: "เจ้าหน้าที่ตรวจป่า (สจป.)",
    labelEn: "Regional Forest Inspector",
    descriptionTh: "ตรวจสอบสภาพป่า พื้นที่ภาคสนาม ที่ดิน และ GIS (สจป.)",
    descriptionEn: "Forest inspection, field survey, land review, and GIS (Regional)",
    legalBasis: "พ.ร.บ.ป่าไม้ พ.ศ.2484 มาตรา 64-67",
    color: "bg-lime-100 text-lime-700 dark:bg-lime-900 dark:text-lime-300",
    icon: "Search",
    isOfficer: true,
    isAdmin: false,
  },
  "RFD-REG-PERMIT-ISSUER": {
    id: "RFD-REG-PERMIT-ISSUER",
    tier: "Regional",
    labelTh: "เจ้าหน้าที่ออกใบอนุญาต (สจป.)",
    labelEn: "Regional Permit Issuing Officer",
    descriptionTh: "ออกใบอนุญาตและเอกสารที่เกี่ยวข้อง (สจป.)",
    descriptionEn: "Issue permits and related documents (Regional)",
    legalBasis: "พ.ร.บ.ป่าไม้ พ.ศ.2484 มาตรา 4(1), 13(1), 16-20",
    color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300",
    icon: "FileCheck",
    isOfficer: true,
    isAdmin: false,
  },

  // ═══════════════════════════════════════════════════════════════
  // TIER 2.5: จังหวัด (Province / ป่าไม้จังหวัด)
  // เจ้าหน้าที่ระดับจังหวัด ดูแลเฉพาะจังหวัดตนเอง
  // ═══════════════════════════════════════════════════════════════
  "RFD-PROV-PERMIT-RECEIVER": {
    id: "RFD-PROV-PERMIT-RECEIVER",
    tier: "Province",
    labelTh: "เจ้าหน้าที่รับเรื่อง (จังหวัด)",
    labelEn: "Provincial Permit Receiver",
    descriptionTh: "รับคำขอ ตรวจสอบเอกสารเบื้องต้น มอบหมายงาน (ระดับจังหวัด)",
    descriptionEn: "Receive applications, initial document review, task assignment (Provincial)",
    legalBasis: "พ.ร.บ.อำนวยความสะดวก พ.ศ.2558 มาตรา 7-8",
    color: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900 dark:text-cyan-300",
    icon: "ClipboardCheck",
    isOfficer: true,
    isAdmin: false,
  },
  "RFD-PROV-PERMIT-APPROVER": {
    id: "RFD-PROV-PERMIT-APPROVER",
    tier: "Province",
    labelTh: "ผู้อนุมัติ (จังหวัด)",
    labelEn: "Provincial Permit Approver",
    descriptionTh: "อนุมัติ/ปฏิเสธคำขอระดับจังหวัด",
    descriptionEn: "Approve/reject applications at provincial level",
    legalBasis: "พ.ร.บ.ป่าไม้ พ.ศ.2484 มาตรา 4(1), 13(1)",
    color: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900 dark:text-cyan-300",
    icon: "CheckSquare",
    isOfficer: true,
    isAdmin: false,
  },
  "RFD-PROV-INSPECTOR": {
    id: "RFD-PROV-INSPECTOR",
    tier: "Province",
    labelTh: "เจ้าหน้าที่ตรวจป่า (จังหวัด)",
    labelEn: "Provincial Forest Inspector",
    descriptionTh: "ตรวจสอบสภาพป่า พื้นที่ภาคสนาม ที่ดิน และ GIS (ระดับจังหวัด)",
    descriptionEn: "Forest inspection, field survey, land review, and GIS (Provincial)",
    legalBasis: "พ.ร.บ.ป่าไม้ พ.ศ.2484 มาตรา 64-67",
    color: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900 dark:text-cyan-300",
    icon: "Search",
    isOfficer: true,
    isAdmin: false,
  },

  // ═══════════════════════════════════════════════════════════════
  // TIER 3: ศูนย์ป่าไม้ (FieldCenter / พื้นที่)
  // ═══════════════════════════════════════════════════════════════
  "RFD-FC-HEAD": {
    id: "RFD-FC-HEAD",
    tier: "FieldCenter",
    labelTh: "หัวหน้าศูนย์ป่าไม้",
    labelEn: "Forest Center Head",
    descriptionTh: "หัวหน้าศูนย์ป่าไม้พื้นที่ที่รับผิดชอบ",
    descriptionEn: "Head of local Forest Center",
    legalBasis: "พ.ร.บ.ป่าไม้ พ.ศ.2484",
    color: "bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300",
    icon: "TreePine",
    isOfficer: true,
    isAdmin: false,
  },
  "RFD-FC-OFFICER": {
    id: "RFD-FC-OFFICER",
    tier: "FieldCenter",
    labelTh: "เจ้าหน้าที่ศูนย์ป่าไม้",
    labelEn: "Forest Center Officer",
    descriptionTh: "เจ้าหน้าที่ประจำศูนย์ป่าไม้พื้นที่ที่รับผิดชอบ",
    descriptionEn: "Officer at local Forest Center responsible for field operations",
    legalBasis: "พ.ร.บ.ป่าไม้ พ.ศ.2484",
    color: "bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300",
    icon: "TreePine",
    isOfficer: true,
    isAdmin: false,
  },

  // ═══════════════════════════════════════════════════════════════
  // TIER 4: External (ประชาชน / นิติบุคคล)
  // ═══════════════════════════════════════════════════════════════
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

  // ═══════════════════════════════════════════════════════════════
  // Legacy Roles (backward compatibility only)
  // ═══════════════════════════════════════════════════════════════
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

// ═══════════════════════════════════════════════════════════════
// Role ID Lists
// ═══════════════════════════════════════════════════════════════

/** Get all role IDs */
export const ALL_ROLE_IDS = Object.keys(ROLE_CATALOG);

/** Get new (non-legacy) role IDs */
export const NEW_ROLE_IDS = ALL_ROLE_IDS.filter(id => !["citizen", "officer", "governor", "committee", "admin"].includes(id));

/** Get legacy role IDs */
export const LEGACY_ROLE_IDS = ["citizen", "officer", "governor", "committee", "admin"];

// ═══════════════════════════════════════════════════════════════
// Helper Functions
// ═══════════════════════════════════════════════════════════════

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

/** Get roles by tier (excludes legacy roles) */
export function getRolesByTier(tier: RoleTier): RoleDefinition[] {
  return Object.values(ROLE_CATALOG).filter(r => r.tier === tier && !LEGACY_ROLE_IDS.includes(r.id));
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

/** Check if a role is FieldCenter-level */
export function isFieldCenterRole(role: string): boolean {
  const tier = ROLE_CATALOG[role]?.tier;
  return tier === "FieldCenter";
}

/** Check if a role can access all provinces (HQ or admin or isCentralOfficer flag) */
export function canAccessAllProvinces(role: string, isCentralOfficer?: boolean): boolean {
  return isHQRole(role) || isRegionalRole(role) || !!isCentralOfficer;
}

/** Check if a role has access to a specific feature group */
export function hasFeatureAccess(role: string, featureRoles: string[]): boolean {
  return featureRoles.includes(role);
}

// ═══════════════════════════════════════════════════════════════
// Permission Arrays — Role-to-Function Bindings
// Each array defines which roles can access a specific system function
// ═══════════════════════════════════════════════════════════════

/** Roles that can approve applications */
export const APPROVER_ROLES = [
  "admin", "committee", "governor", "officer",
  "RFD-SYS-ADMIN",
  "RFD-HQ-PERMIT-APPROVER", "RFD-HQ-PERMIT-ISSUER",
  "RFD-REG-DIRECTOR", "RFD-REG-PERMIT-ISSUER",
];

/** Roles that can view the officer dashboard */
export const OFFICER_DASHBOARD_ROLES = ALL_ROLE_IDS.filter(id => ROLE_CATALOG[id]?.isOfficer);

/** Roles that can manage users */
export const USER_MANAGEMENT_ROLES = [
  "admin", "RFD-SYS-ADMIN",
];

/** Roles that can view audit logs */
export const AUDIT_ROLES = [
  "admin", "RFD-SYS-ADMIN",
  "RFD-HQ-PERMIT-APPROVER",
];

/** Roles that can view reports */
export const REPORT_ROLES = [
  "admin", "officer", "governor", "committee",
  "RFD-SYS-ADMIN",
  "RFD-HQ-RECEIVER", "RFD-HQ-FOREST-INSPECTOR", "RFD-HQ-AGENDA-OFFICER",
  "RFD-HQ-FINANCE", "RFD-HQ-PERMIT-ISSUER", "RFD-HQ-PERMIT-APPROVER",
  "RFD-REG-DIRECTOR", "RFD-REG-RECEIVER", "RFD-REG-FOREST-INSPECTOR", "RFD-REG-PERMIT-ISSUER",
];

/** Roles that can manage payments / finance */
export const FINANCE_ROLES = [
  "admin", "RFD-SYS-ADMIN",
  "RFD-HQ-FINANCE", "RFD-HQ-PERMIT-ISSUER",
];

/** Roles that can manage inspections / field surveys */
export const INSPECTION_ROLES = [
  "admin", "RFD-SYS-ADMIN",
  "RFD-HQ-FOREST-INSPECTOR",
  "RFD-REG-FOREST-INSPECTOR",
  "RFD-FC-HEAD", "RFD-FC-OFFICER",
];

/** Roles that can manage land/area reviews */
export const LAND_REVIEW_ROLES = [
  "admin", "RFD-SYS-ADMIN",
  "RFD-HQ-FOREST-INSPECTOR",
  "RFD-REG-FOREST-INSPECTOR",
];

/** Roles that can manage fire control */
export const FIRE_CONTROL_ROLES = [
  "admin", "RFD-SYS-ADMIN",
  "RFD-HQ-FOREST-INSPECTOR",
  "RFD-REG-FOREST-INSPECTOR",
  "RFD-FC-HEAD", "RFD-FC-OFFICER",
];

/** Roles that can manage permits (full lifecycle) */
export const PERMIT_ROLES = [
  "admin", "officer", "governor", "committee",
  "RFD-SYS-ADMIN",
  "RFD-HQ-RECEIVER", "RFD-HQ-AGENDA-OFFICER", "RFD-HQ-PERMIT-APPROVER", "RFD-HQ-PERMIT-ISSUER",
  "RFD-REG-DIRECTOR", "RFD-REG-RECEIVER", "RFD-REG-PERMIT-ISSUER",
];

/** Roles that can manage communication (chat, announcements) */
export const COMMUNICATION_ROLES = [
  "admin", "officer", "governor", "committee",
  "RFD-SYS-ADMIN",
  "RFD-HQ-RECEIVER", "RFD-HQ-PERMIT-APPROVER",
  "RFD-REG-DIRECTOR", "RFD-REG-RECEIVER",
];

/** Roles that can use batch verify */
export const BATCH_VERIFY_ROLES = [
  "admin", "officer",
  "RFD-SYS-ADMIN",
  "RFD-HQ-RECEIVER", "RFD-HQ-PERMIT-APPROVER",
  "RFD-REG-DIRECTOR", "RFD-REG-RECEIVER",
];

/** Roles that can use SLA monitoring */
export const SLA_MONITOR_ROLES = [
  "admin", "officer", "governor",
  "RFD-SYS-ADMIN",
  "RFD-HQ-AGENDA-OFFICER", "RFD-HQ-PERMIT-APPROVER",
  "RFD-REG-DIRECTOR", "RFD-REG-RECEIVER",
];

/** Roles that can use auto-assign */
export const AUTO_ASSIGN_ROLES = [
  "admin", "officer",
  "RFD-SYS-ADMIN",
  "RFD-HQ-RECEIVER",
  "RFD-REG-DIRECTOR", "RFD-REG-RECEIVER",
];

/** Roles that can manage scheduled reports */
export const SCHEDULED_REPORT_ROLES = [
  "admin", "RFD-SYS-ADMIN",
  "RFD-HQ-AGENDA-OFFICER", "RFD-HQ-FINANCE", "RFD-HQ-PERMIT-APPROVER",
  "RFD-REG-DIRECTOR",
];

/** Roles that can re-verify documents on locked applications */
export const REVERIFY_ROLES = [
  "admin", "governor", "committee",
  "RFD-SYS-ADMIN", "RFD-OPS-ADMIN",
  "RFD-HQ-PERMIT-APPROVER", "RFD-HQ-AUDITOR",
  "RFD-REG-DIRECTOR", "RFD-REG-PERMIT-SUPERVISOR", "RFD-REG-SUPERVISOR",
  "RFD-PROV-PERMIT-APPROVER",
];

/** External roles that can submit applications */
export const APPLICANT_ROLES = [
  "citizen",
  "EXT-CITIZEN", "EXT-BUSINESS-REP",
];

// ═══════════════════════════════════════════════════════════════
// สจป. (Regional Office) Mapping — ตาม PDF หน้า 5
// ═══════════════════════════════════════════════════════════════

export interface RegionalOffice {
  id: string;
  nameTh: string;
  nameEn: string;
  provinces: string[];
}

export const REGIONAL_OFFICES: RegionalOffice[] = [
  { id: "สจป.1", nameTh: "สจป.ที่ 1 (เชียงใหม่)", nameEn: "Regional Office 1 (Chiang Mai)", provinces: ["เชียงใหม่", "ลำพูน", "แม่ฮ่องสอน"] },
  { id: "สจป.2", nameTh: "สจป.ที่ 2 (เชียงราย)", nameEn: "Regional Office 2 (Chiang Rai)", provinces: ["เชียงราย", "พะเยา"] },
  { id: "สจป.3", nameTh: "สจป.ที่ 3 (ลำปาง)", nameEn: "Regional Office 3 (Lampang)", provinces: ["ลำปาง", "สุโขทัย", "อุตรดิตถ์", "แพร่", "น่าน", "ลำพูน"] },
  { id: "สจป.4", nameTh: "สจป.ที่ 4 (ตาก)", nameEn: "Regional Office 4 (Tak)", provinces: ["ตาก", "อุทัยธานี", "กำแพงเพชร", "พิษณุโลก", "พิจิตร", "เพชรบูรณ์", "นครสวรรค์"] },
  { id: "สจป.5", nameTh: "สจป.ที่ 5 (สระบุรี)", nameEn: "Regional Office 5 (Saraburi)", provinces: ["สระบุรี", "ปราจีนบุรี", "พระนครศรีอยุธยา", "นนทบุรี", "สิงห์บุรี", "ลพบุรี", "นครนายก", "ปทุมธานี"] },
  { id: "สจป.6", nameTh: "สจป.ที่ 6 (อุดรธานี)", nameEn: "Regional Office 6 (Udon Thani)", provinces: ["อุดรธานี", "เลย", "หนองบัวลำภู", "หนองคาย", "บึงกาฬ", "สกลนคร", "นครพนม"] },
  { id: "สจป.7", nameTh: "สจป.ที่ 7 (ขอนแก่น)", nameEn: "Regional Office 7 (Khon Kaen)", provinces: ["ขอนแก่น", "มหาสารคาม", "กาฬสินธุ์", "ร้อยเอ็ด", "มุกดาหาร"] },
  { id: "สจป.8", nameTh: "สจป.ที่ 8 (นครราชสีมา)", nameEn: "Regional Office 8 (Nakhon Ratchasima)", provinces: ["นครราชสีมา", "สุรินทร์", "บุรีรัมย์", "ชัยภูมิ"] },
  { id: "สจป.9", nameTh: "สจป.ที่ 9 (ชลบุรี)", nameEn: "Regional Office 9 (Chonburi)", provinces: ["ชลบุรี", "ระยอง", "จันทบุรี", "ตราด", "สมุทรปราการ", "ฉะเชิงเทรา"] },
  { id: "สจป.10", nameTh: "สจป.ที่ 10 (ราชบุรี)", nameEn: "Regional Office 10 (Ratchaburi)", provinces: ["ราชบุรี", "กาญจนบุรี", "นครปฐม", "สุพรรณบุรี", "สมุทรสงคราม", "สมุทรสาคร", "ประจวบคีรีขันธ์", "เพชรบุรี"] },
  { id: "สจป.11", nameTh: "สจป.ที่ 11 (สุราษฎร์ธานี)", nameEn: "Regional Office 11 (Surat Thani)", provinces: ["สุราษฎร์ธานี", "ชุมพร", "ระนอง"] },
  { id: "สจป.12", nameTh: "สจป.ที่ 12 (นครศรีธรรมราช)", nameEn: "Regional Office 12 (Nakhon Si Thammarat)", provinces: ["นครศรีธรรมราช", "ตรัง", "พัทลุง", "กระบี่", "พังงา", "ภูเก็ต"] },
  { id: "สจป.13", nameTh: "สจป.ที่ 13 (สงขลา)", nameEn: "Regional Office 13 (Songkhla)", provinces: ["สงขลา", "ยะลา", "ปัตตานี", "นราธิวาส", "สตูล"] },
];

/** Get regional office by province */
export function getRegionalOfficeByProvince(province: string): RegionalOffice | undefined {
  return REGIONAL_OFFICES.find(ro => ro.provinces.includes(province));
}

// ═══════════════════════════════════════════════════════════════
// HQ Division Mapping — ตาม PDF หน้า 4-5
// ═══════════════════════════════════════════════════════════════

export interface HQDivision {
  id: string;
  nameTh: string;
  nameEn: string;
  responsibleRegionalOffices: string[];
}

export const HQ_DIVISIONS: HQDivision[] = [
  { id: "DIV-ADMIN", nameTh: "ฝ่ายบริหารทั่วไป", nameEn: "General Administration Division", responsibleRegionalOffices: [] },
  { id: "DIV-NORTH", nameTh: "ฝ่ายอนุญาตใช้ประโยชน์พื้นที่ป่าไม้ภาคเหนือ", nameEn: "Northern Region Permit Division", responsibleRegionalOffices: ["สจป.1", "สจป.2", "สจป.3", "สจป.4"] },
  { id: "DIV-CENTRAL", nameTh: "ฝ่ายอนุญาตใช้ประโยชน์พื้นที่ป่าไม้ภาคกลาง", nameEn: "Central Region Permit Division", responsibleRegionalOffices: ["สจป.5", "สจป.9", "สจป.10"] },
  { id: "DIV-NORTHEAST", nameTh: "ฝ่ายอนุญาตใช้ประโยชน์พื้นที่ป่าไม้ภาคตะวันออกเฉียงเหนือ", nameEn: "Northeastern Region Permit Division", responsibleRegionalOffices: ["สจป.6", "สจป.7", "สจป.8"] },
  { id: "DIV-SOUTH", nameTh: "ฝ่ายอนุญาตใช้ประโยชน์พื้นที่ป่าไม้ภาคใต้", nameEn: "Southern Region Permit Division", responsibleRegionalOffices: ["สจป.11", "สจป.12", "สจป.13"] },
];

/** Get HQ division by regional office ID */
export function getHQDivisionByRegionalOffice(regionalOfficeId: string): HQDivision | undefined {
  return HQ_DIVISIONS.find(d => d.responsibleRegionalOffices.includes(regionalOfficeId));
}
