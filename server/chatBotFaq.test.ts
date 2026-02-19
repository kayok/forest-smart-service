import { describe, it, expect } from "vitest";
import { matchFaq, getFaqAnswer, getFaqSuggestions, getFaqCategories, FAQ_ENTRIES, FAQ_CATEGORIES } from "./chatBotFaq";

describe("chatBotFaq", () => {
  describe("matchFaq", () => {
    it("should match service type questions", () => {
      const result = matchFaq("ระบบมีบริการกี่ประเภท", "th");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("service-types");
    });

    it("should match document questions", () => {
      const result = matchFaq("ต้องใช้เอกสารอะไรบ้าง", "th");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("documents-required");
    });

    it("should match status tracking questions", () => {
      const result = matchFaq("ตรวจสอบสถานะคำขอ", "th");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("application-status");
    });

    it("should match fee questions", () => {
      const result = matchFaq("ค่าธรรมเนียมเท่าไหร่", "th");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("fees-payment");
    });

    it("should match processing time questions", () => {
      const result = matchFaq("ใช้เวลานานแค่ไหน", "th");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("processing-time");
    });

    it("should match contact officer questions", () => {
      const result = matchFaq("ติดต่อเจ้าหน้าที่ได้อย่างไร", "th");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("contact-officer");
    });

    it("should match how to apply questions", () => {
      const result = matchFaq("ขั้นตอนการยื่นคำขอ", "th");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("how-to-apply");
    });

    // New FAQ entries
    it("should match permit renewal questions", () => {
      const result = matchFaq("ต่ออายุใบอนุญาตหมดอายุ", "th");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("permit-renewal");
    });

    it("should match renewal conditions questions", () => {
      const result = matchFaq("เงื่อนไขข้อกำหนดคุณสมบัติต่ออายุ", "th");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("permit-renewal-conditions");
    });

    it("should match appeal questions", () => {
      const result = matchFaq("อุทธรณ์คำขอถูกปฏิเสธ", "th");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("appeal-process");
    });

    it("should match complaint questions", () => {
      const result = matchFaq("ร้องเรียนความล่าช้า", "th");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("complaint-channels");
    });

    it("should match forest act questions", () => {
      const result = matchFaq("พ.ร.บ.ป่าไม้ 2484", "th");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("forest-act-2484");
    });

    it("should match national reserve act questions", () => {
      const result = matchFaq("พ.ร.บ.ป่าสงวนแห่งชาติ", "th");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("national-reserve-act-2507");
    });

    it("should match royalty questions", () => {
      const result = matchFaq("อัตราค่าภาคหลวง", "th");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("royalty-compensation");
    });

    it("should match area measurement questions", () => {
      const result = matchFaq("การรังวัดวัดพื้นที่", "th");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("area-measurement");
    });

    it("should match EIA questions", () => {
      const result = matchFaq("รายงานผลกระทบสิ่งแวดล้อม EIA", "th");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("environmental-impact");
    });

    it("should match penalty questions", () => {
      const result = matchFaq("บทลงโทษฝ่าฝืนกฎหมายป่าไม้", "th");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("penalties-violations");
    });

    it("should match forest plantation questions", () => {
      const result = matchFaq("ขออนุญาตปลูกสร้างสวนป่า", "th");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("forest-plantation");
    });

    it("should match community forest questions", () => {
      const result = matchFaq("ป่าชุมชนคืออะไร", "th");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("community-forest");
    });

    it("should match timber transport questions", () => {
      const result = matchFaq("ขนส่งไม้ใบเบิกทาง", "th");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("timber-transport");
    });

    it("should match digital signature questions", () => {
      const result = matchFaq("ตรวจสอบลายเซ็นดิจิทัล", "th");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("digital-signature");
    });

    it("should match account registration questions", () => {
      const result = matchFaq("สมัครลงทะเบียนเข้าสู่ระบบ", "th");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("account-registration");
    });

    it("should match section 4(1) detail questions", () => {
      const result = matchFaq("รายละเอียด ม.4(1) ทำประโยชน์ในเขตป่า", "th");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("section-4-1-detail");
    });

    it("should match section 13/1 detail questions", () => {
      const result = matchFaq("ม.13/1 ส่วนราชการ", "th");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("section-13-1-detail");
    });

    it("should match English keywords", () => {
      const result = matchFaq("what documents are required", "en");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("documents-required");
    });

    it("should match English appeal keywords", () => {
      const result = matchFaq("how to appeal a rejected application", "en");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("appeal-process");
    });

    it("should match English community forest keywords", () => {
      const result = matchFaq("community forest establishment", "en");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("community-forest");
    });

    it("should return null for very short messages", () => {
      const result = matchFaq("hi", "th");
      expect(result).toBeNull();
    });

    it("should return null for unrelated messages", () => {
      const result = matchFaq("สภาพอากาศวันนี้เป็นอย่างไร", "th");
      expect(result).toBeNull();
    });
  });

  describe("getFaqAnswer", () => {
    it("should return Thai answer for Thai language", () => {
      const entry = FAQ_ENTRIES[0];
      const answer = getFaqAnswer(entry, "th");
      expect(answer).toBe(entry.answerTh);
      expect(answer.length).toBeGreaterThan(0);
    });

    it("should return English answer for English language", () => {
      const entry = FAQ_ENTRIES[0];
      const answer = getFaqAnswer(entry, "en");
      expect(answer).toBe(entry.answerEn);
      expect(answer.length).toBeGreaterThan(0);
    });
  });

  describe("getFaqSuggestions", () => {
    it("should return all suggestions in Thai", () => {
      const suggestions = getFaqSuggestions("th");
      expect(suggestions.length).toBe(FAQ_ENTRIES.length);
      expect(suggestions[0].id).toBeTruthy();
      expect(suggestions[0].question).toBeTruthy();
      expect(suggestions[0].category).toBeTruthy();
    });

    it("should return suggestions in English", () => {
      const suggestions = getFaqSuggestions("en");
      expect(suggestions.length).toBe(FAQ_ENTRIES.length);
      suggestions.forEach((s) => {
        expect(s.id).toBeTruthy();
        expect(s.question).toBeTruthy();
        expect(s.category).toBeTruthy();
      });
    });

    it("should filter by category", () => {
      const renewalSuggestions = getFaqSuggestions("th", "renewal");
      expect(renewalSuggestions.length).toBeGreaterThan(0);
      renewalSuggestions.forEach((s) => {
        expect(s.category).toBe("renewal");
      });
    });

    it("should return empty for non-existent category", () => {
      const suggestions = getFaqSuggestions("th", "nonexistent");
      expect(suggestions.length).toBe(0);
    });
  });

  describe("getFaqCategories", () => {
    it("should return categories in Thai", () => {
      const categories = getFaqCategories("th");
      expect(categories.length).toBe(FAQ_CATEGORIES.length);
      expect(categories.length).toBeGreaterThanOrEqual(10);
      categories.forEach((cat) => {
        expect(cat.id).toBeTruthy();
        expect(cat.label).toBeTruthy();
      });
    });

    it("should return categories in English", () => {
      const categories = getFaqCategories("en");
      expect(categories.length).toBe(FAQ_CATEGORIES.length);
      categories.forEach((cat) => {
        expect(cat.id).toBeTruthy();
        expect(cat.label).toBeTruthy();
      });
    });

    it("should include key categories", () => {
      const categories = getFaqCategories("th");
      const ids = categories.map((c) => c.id);
      expect(ids).toContain("general");
      expect(ids).toContain("renewal");
      expect(ids).toContain("appeal");
      expect(ids).toContain("legal");
      expect(ids).toContain("penalty");
      expect(ids).toContain("community");
      expect(ids).toContain("timber");
    });
  });

  describe("FAQ_ENTRIES integrity", () => {
    it("should have unique IDs", () => {
      const ids = FAQ_ENTRIES.map((e) => e.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it("should have at least 20 entries", () => {
      expect(FAQ_ENTRIES.length).toBeGreaterThanOrEqual(20);
    });

    it("should have non-empty keywords for each entry", () => {
      FAQ_ENTRIES.forEach((entry) => {
        expect(entry.keywords.length).toBeGreaterThan(0);
      });
    });

    it("should have both Thai and English answers for each entry", () => {
      FAQ_ENTRIES.forEach((entry) => {
        expect(entry.answerTh.length).toBeGreaterThan(0);
        expect(entry.answerEn.length).toBeGreaterThan(0);
        expect(entry.questionTh.length).toBeGreaterThan(0);
        expect(entry.questionEn.length).toBeGreaterThan(0);
      });
    });

    it("should have valid category for each entry", () => {
      const validCategories = FAQ_CATEGORIES.map((c) => c.id);
      FAQ_ENTRIES.forEach((entry) => {
        expect(validCategories).toContain(entry.category);
      });
    });

    it("should cover all categories", () => {
      const usedCategories = new Set(FAQ_ENTRIES.map((e) => e.category));
      FAQ_CATEGORIES.forEach((cat) => {
        expect(usedCategories.has(cat.id)).toBe(true);
      });
    });
  });
});
