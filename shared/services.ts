export const SERVICE_TYPES = [
  "section_4_1_bangkok",
  "section_4_1_regional",
  "section_13_1",
  "section_16",
  "section_17",
  "section_18",
  "section_20",
] as const;

export type ServiceType = (typeof SERVICE_TYPES)[number];

export const SERVICE_LAWS: Record<ServiceType, { lawTh: string; lawEn: string }> = {
  section_4_1_bangkok: {
    lawTh: "ขออนุญาตทำประโยชน์ในเขตป่า - ม.4(1) กรุงเทพฯ - พ.ร.บ. ป่าไม้ พ.ศ. 2484",
    lawEn: "Forest Area Utilization Permit - Sec.4(1) Bangkok - Forest Act B.E. 2484",
  },
  section_4_1_regional: {
    lawTh: "ขออนุญาตทำประโยชน์ในเขตป่า - ม.4(1) ภูมิภาค - พ.ร.บ. ป่าไม้ พ.ศ. 2484",
    lawEn: "Forest Area Utilization Permit - Sec.4(1) Regional - Forest Act B.E. 2484",
  },
  section_13_1: {
    lawTh: "ขอใช้พื้นที่ป่าสงวนของส่วนราชการ - ม.13/1 - พ.ร.บ. ป่าสงวนแห่งชาติ พ.ศ. 2507",
    lawEn: "Government Agency Forest Reserve Use - Sec.13/1 - National Reserved Forest Act B.E. 2507",
  },
  section_16: {
    lawTh: "ขออนุญาตเข้าทำประโยชน์ในเขตป่าสงวน - ม.16 - พ.ร.บ. ป่าสงวนแห่งชาติ พ.ศ. 2507",
    lawEn: "Forest Reserve Utilization Permit - Sec.16 - National Reserved Forest Act B.E. 2507",
  },
  section_17: {
    lawTh: "ขออนุญาตศึกษาหรือวิจัยในเขตป่าสงวน - ม.17 - พ.ร.บ. ป่าสงวนแห่งชาติ พ.ศ. 2507",
    lawEn: "Forest Reserve Research Permit - Sec.17 - National Reserved Forest Act B.E. 2507",
  },
  section_18: {
    lawTh: "ขออนุญาตใช้ประโยชน์ในเขตป่าสงวน - ม.18 - พ.ร.บ. ป่าสงวนแห่งชาติ พ.ศ. 2507",
    lawEn: "Forest Reserve Use Permit - Sec.18 - National Reserved Forest Act B.E. 2507",
  },
  section_20: {
    lawTh: "ขออนุญาตปลูกสร้างสวนป่า - ม.20 - พ.ร.บ. ป่าสงวนแห่งชาติ พ.ศ. 2507",
    lawEn: "Forest Plantation Permit - Sec.20 - National Reserved Forest Act B.E. 2507",
  },
};

export const APPLICATION_STATUSES = [
  "draft", "pending_documents", "submitted", "under_review", "additional_docs_required",
  "officer_approved", "governor_review", "governor_approved",
  "committee_review", "committee_approved", "payment_pending",
  "payment_completed", "permit_issued", "rejected", "cancelled", "expired",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const USER_ROLES = ["citizen", "officer", "governor", "committee", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const FEE_RATES: Record<ServiceType, { feePerRai: number; royaltyPerRai: number; compensationPerRai: number; firstTimeRate?: number; renewalRate?: number }> = {
  section_4_1_bangkok: { feePerRai: 100, royaltyPerRai: 0, compensationPerRai: 0 },
  section_4_1_regional: { feePerRai: 100, royaltyPerRai: 0, compensationPerRai: 0 },
  section_13_1: { feePerRai: 0, royaltyPerRai: 0, compensationPerRai: 0 },
  section_16: { feePerRai: 50, royaltyPerRai: 20, compensationPerRai: 0 },
  section_17: { feePerRai: 0, royaltyPerRai: 0, compensationPerRai: 0 },
  section_18: { feePerRai: 50, royaltyPerRai: 0, compensationPerRai: 0 },
  section_20: { feePerRai: 0, royaltyPerRai: 0, compensationPerRai: 10, firstTimeRate: 10, renewalRate: 20 },
};
