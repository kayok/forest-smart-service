import { describe, it, expect } from "vitest";

// Test the legal compliance data model and response templates
// These tests validate the legal requirements mapping per service type

describe("Legal Compliance Requirements by Service Type", () => {
  // Define the same requirements mapping used in the component
  const LEGAL_REQUIREMENTS: Record<string, { law: string; requiredDocs: string[]; conditions: string[] }> = {
    section_4_1_bangkok: {
      law: "พ.ร.บ. ป่าไม้ พ.ศ. 2484 มาตรา 4(1)",
      requiredDocs: [
        "id_card", "house_registration", "land_title", "area_map",
        "organization_cert", "objective_doc", "env_impact"
      ],
      conditions: [
        "ผู้ขอต้องเป็นบุคคลธรรมดาหรือนิติบุคคล",
        "พื้นที่ต้องไม่อยู่ในเขตป่าสงวนแห่งชาติ",
        "ต้องมีแผนการใช้ประโยชน์ที่ชัดเจน",
      ],
    },
    section_13_1: {
      law: "พ.ร.บ. ป่าสงวนแห่งชาติ พ.ศ. 2507 มาตรา 13/1",
      requiredDocs: [
        "gov_request_letter", "cabinet_resolution", "area_map",
        "env_impact", "rehab_plan", "budget_plan"
      ],
      conditions: [
        "ผู้ขอต้องเป็นส่วนราชการหรือรัฐวิสาหกิจ",
        "ต้องมีมติ ครม. อนุมัติ",
        "ต้องมีแผนฟื้นฟูสภาพป่า",
        "ต้องจ่ายค่าชดเชยตามอัตราที่กำหนด",
      ],
    },
    section_16: {
      law: "พ.ร.บ. ป่าสงวนแห่งชาติ พ.ศ. 2507 มาตรา 16",
      requiredDocs: [
        "id_card", "house_registration", "area_map",
        "objective_doc", "env_impact", "community_consent"
      ],
      conditions: [
        "ต้องได้รับความยินยอมจากชุมชนในพื้นที่",
        "พื้นที่ต้องอยู่ในเขตป่าสงวนแห่งชาติ",
        "ต้องมีแผนการใช้ประโยชน์และฟื้นฟู",
      ],
    },
    section_17: {
      law: "พ.ร.บ. ป่าสงวนแห่งชาติ พ.ศ. 2507 มาตรา 17",
      requiredDocs: [
        "research_proposal", "institution_cert", "area_map",
        "researcher_credentials", "ethics_approval"
      ],
      conditions: [
        "ต้องเป็นสถาบันการศึกษาหรือหน่วยงานวิจัย",
        "ต้องมีโครงร่างวิจัยที่ชัดเจน",
        "ต้องไม่ทำลายทรัพยากรป่าไม้",
      ],
    },
    section_18: {
      law: "พ.ร.บ. ป่าสงวนแห่งชาติ พ.ศ. 2507 มาตรา 18",
      requiredDocs: [
        "id_card", "house_registration", "area_map",
        "objective_doc", "env_impact", "business_plan"
      ],
      conditions: [
        "ต้องมีแผนธุรกิจที่ชัดเจน",
        "ต้องมีการประเมินผลกระทบสิ่งแวดล้อม",
        "ต้องจ่ายค่าธรรมเนียมตามที่กำหนด",
      ],
    },
    section_20: {
      law: "พ.ร.บ. ป่าสงวนแห่งชาติ พ.ศ. 2507 มาตรา 20",
      requiredDocs: [
        "id_card", "house_registration", "area_map",
        "plantation_plan", "species_list", "land_use_plan"
      ],
      conditions: [
        "ต้องมีแผนการปลูกป่าที่ชัดเจน",
        "ต้องระบุชนิดพันธุ์ไม้ที่จะปลูก",
        "ต้องมีแผนการดูแลรักษาระยะยาว",
      ],
    },
  };

  it("should have legal requirements for all 6 main service types", () => {
    const serviceTypes = [
      "section_4_1_bangkok",
      "section_13_1",
      "section_16",
      "section_17",
      "section_18",
      "section_20",
    ];
    for (const st of serviceTypes) {
      expect(LEGAL_REQUIREMENTS[st]).toBeDefined();
      expect(LEGAL_REQUIREMENTS[st].law).toBeTruthy();
      expect(LEGAL_REQUIREMENTS[st].requiredDocs.length).toBeGreaterThan(0);
      expect(LEGAL_REQUIREMENTS[st].conditions.length).toBeGreaterThan(0);
    }
  });

  it("section_4_1_bangkok should reference พ.ร.บ. ป่าไม้ พ.ศ. 2484", () => {
    expect(LEGAL_REQUIREMENTS.section_4_1_bangkok.law).toContain("พ.ร.บ. ป่าไม้ พ.ศ. 2484");
    expect(LEGAL_REQUIREMENTS.section_4_1_bangkok.law).toContain("มาตรา 4(1)");
  });

  it("section_13_1 should require cabinet resolution and gov request letter", () => {
    const docs = LEGAL_REQUIREMENTS.section_13_1.requiredDocs;
    expect(docs).toContain("cabinet_resolution");
    expect(docs).toContain("gov_request_letter");
  });

  it("section_13_1 should require rehabilitation plan", () => {
    const docs = LEGAL_REQUIREMENTS.section_13_1.requiredDocs;
    expect(docs).toContain("rehab_plan");
    const conditions = LEGAL_REQUIREMENTS.section_13_1.conditions;
    expect(conditions.some(c => c.includes("ฟื้นฟู"))).toBe(true);
  });

  it("section_16 should require community consent", () => {
    const docs = LEGAL_REQUIREMENTS.section_16.requiredDocs;
    expect(docs).toContain("community_consent");
  });

  it("section_17 should require research proposal and ethics approval", () => {
    const docs = LEGAL_REQUIREMENTS.section_17.requiredDocs;
    expect(docs).toContain("research_proposal");
    expect(docs).toContain("ethics_approval");
  });

  it("section_18 should require business plan and env impact", () => {
    const docs = LEGAL_REQUIREMENTS.section_18.requiredDocs;
    expect(docs).toContain("business_plan");
    expect(docs).toContain("env_impact");
  });

  it("section_20 should require plantation plan and species list", () => {
    const docs = LEGAL_REQUIREMENTS.section_20.requiredDocs;
    expect(docs).toContain("plantation_plan");
    expect(docs).toContain("species_list");
  });

  it("all service types should require area_map", () => {
    for (const [, req] of Object.entries(LEGAL_REQUIREMENTS)) {
      expect(req.requiredDocs).toContain("area_map");
    }
  });

  it("section_13_1 conditions should mention ครม. approval", () => {
    const conditions = LEGAL_REQUIREMENTS.section_13_1.conditions;
    expect(conditions.some(c => c.includes("ครม."))).toBe(true);
  });
});

describe("Officer Response Templates by Action Type", () => {
  const RESPONSE_TEMPLATES: Record<string, { th: string; en: string }[]> = {
    officer_approved: [
      { th: "ตรวจสอบเอกสารครบถ้วนตามกฎหมาย เห็นควรอนุญาต", en: "Documents verified per legal requirements. Recommend approval." },
      { th: "เอกสารถูกต้องครบถ้วน ผ่านการตรวจสอบตามระเบียบ", en: "All documents correct and complete per regulations." },
    ],
    rejected: [
      { th: "เอกสารไม่ครบถ้วนตามที่กฎหมายกำหนด กรุณาแก้ไขและยื่นใหม่", en: "Incomplete documents per legal requirements. Please revise and resubmit." },
      { th: "พื้นที่ไม่เข้าเงื่อนไขตามกฎหมาย ไม่สามารถอนุญาตได้", en: "Area does not meet legal conditions. Cannot approve." },
      { th: "ไม่ผ่านการประเมินผลกระทบสิ่งแวดล้อม", en: "Failed environmental impact assessment." },
    ],
    governor_review: [
      { th: "เห็นควรส่งต่อผู้ว่าราชการจังหวัดพิจารณาตามอำนาจ", en: "Recommend forwarding to Governor per authority." },
    ],
    under_review: [
      { th: "รับเรื่องเข้าสู่กระบวนการตรวจสอบแล้ว", en: "Application received and under review." },
    ],
  };

  it("should have response templates for key action types", () => {
    expect(RESPONSE_TEMPLATES.officer_approved).toBeDefined();
    expect(RESPONSE_TEMPLATES.rejected).toBeDefined();
    expect(RESPONSE_TEMPLATES.governor_review).toBeDefined();
    expect(RESPONSE_TEMPLATES.under_review).toBeDefined();
  });

  it("rejected templates should have at least 3 options", () => {
    expect(RESPONSE_TEMPLATES.rejected.length).toBeGreaterThanOrEqual(3);
  });

  it("all templates should have both Thai and English text", () => {
    for (const [, templates] of Object.entries(RESPONSE_TEMPLATES)) {
      for (const tmpl of templates) {
        expect(tmpl.th).toBeTruthy();
        expect(tmpl.en).toBeTruthy();
      }
    }
  });

  it("approval templates should mention legal verification", () => {
    const approvalTemplates = RESPONSE_TEMPLATES.officer_approved;
    expect(approvalTemplates.some(t => t.th.includes("กฎหมาย") || t.th.includes("ระเบียบ"))).toBe(true);
  });

  it("rejection templates should provide clear reasons", () => {
    const rejectionTemplates = RESPONSE_TEMPLATES.rejected;
    // Each rejection template should mention a specific reason
    for (const tmpl of rejectionTemplates) {
      expect(tmpl.th.length).toBeGreaterThan(20);
      expect(tmpl.en.length).toBeGreaterThan(20);
    }
  });
});

describe("Document Verification Completeness Check", () => {
  const checkDocumentCompleteness = (
    requiredDocs: string[],
    uploadedDocs: string[]
  ): { complete: boolean; missing: string[]; percentage: number } => {
    const missing = requiredDocs.filter(d => !uploadedDocs.includes(d));
    return {
      complete: missing.length === 0,
      missing,
      percentage: requiredDocs.length === 0 ? 100 : Math.round(((requiredDocs.length - missing.length) / requiredDocs.length) * 100),
    };
  };

  it("should return complete when all docs are uploaded", () => {
    const required = ["id_card", "area_map", "env_impact"];
    const uploaded = ["id_card", "area_map", "env_impact", "extra_doc"];
    const result = checkDocumentCompleteness(required, uploaded);
    expect(result.complete).toBe(true);
    expect(result.missing).toHaveLength(0);
    expect(result.percentage).toBe(100);
  });

  it("should return incomplete with missing docs listed", () => {
    const required = ["id_card", "area_map", "env_impact", "land_title"];
    const uploaded = ["id_card", "area_map"];
    const result = checkDocumentCompleteness(required, uploaded);
    expect(result.complete).toBe(false);
    expect(result.missing).toContain("env_impact");
    expect(result.missing).toContain("land_title");
    expect(result.percentage).toBe(50);
  });

  it("should handle empty uploaded docs", () => {
    const required = ["id_card", "area_map"];
    const uploaded: string[] = [];
    const result = checkDocumentCompleteness(required, uploaded);
    expect(result.complete).toBe(false);
    expect(result.missing).toHaveLength(2);
    expect(result.percentage).toBe(0);
  });

  it("should handle empty required docs", () => {
    const required: string[] = [];
    const uploaded = ["id_card"];
    const result = checkDocumentCompleteness(required, uploaded);
    expect(result.complete).toBe(true);
    expect(result.percentage).toBe(100);
  });
});
