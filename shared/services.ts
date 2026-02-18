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
    lawTh: "พ.ร.บ. ป่าไม้ พ.ศ. 2484 มาตรา 4(1) - กรุงเทพมหานคร",
    lawEn: "Forest Act B.E. 2484 Section 4(1) - Bangkok",
  },
  section_4_1_regional: {
    lawTh: "พ.ร.บ. ป่าไม้ พ.ศ. 2484 มาตรา 4(1) - ภูมิภาค",
    lawEn: "Forest Act B.E. 2484 Section 4(1) - Regional",
  },
  section_13_1: {
    lawTh: "พ.ร.บ. ป่าสงวนแห่งชาติ พ.ศ. 2507 มาตรา 13/1",
    lawEn: "National Reserved Forest Act B.E. 2507 Section 13/1",
  },
  section_16: {
    lawTh: "พ.ร.บ. ป่าสงวนแห่งชาติ พ.ศ. 2507 มาตรา 16",
    lawEn: "National Reserved Forest Act B.E. 2507 Section 16",
  },
  section_17: {
    lawTh: "พ.ร.บ. ป่าสงวนแห่งชาติ พ.ศ. 2507 มาตรา 17",
    lawEn: "National Reserved Forest Act B.E. 2507 Section 17",
  },
  section_18: {
    lawTh: "พ.ร.บ. ป่าสงวนแห่งชาติ พ.ศ. 2507 มาตรา 18",
    lawEn: "National Reserved Forest Act B.E. 2507 Section 18",
  },
  section_20: {
    lawTh: "พ.ร.บ. ป่าสงวนแห่งชาติ พ.ศ. 2507 มาตรา 20",
    lawEn: "National Reserved Forest Act B.E. 2507 Section 20",
  },
};

export const APPLICATION_STATUSES = [
  "draft", "submitted", "under_review", "additional_docs_required",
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
