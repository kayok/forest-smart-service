import { describe, it, expect, vi, beforeEach } from "vitest";
import { matchFaq, matchFaqAsync, getFaqAnswer, getFaqSuggestions, getFaqSuggestionsAsync, getFaqCategories, getFaqCategoriesAsync, FAQ_ENTRIES, FAQ_CATEGORIES } from "./chatBotFaq";

describe("FAQ Admin - chatBotFaq module", () => {
  // ─── Hardcoded fallback tests ───
  describe("FAQ_ENTRIES hardcoded data", () => {
    it("should have at least 20 FAQ entries", () => {
      expect(FAQ_ENTRIES.length).toBeGreaterThanOrEqual(20);
    });

    it("should have all required fields for each entry", () => {
      for (const entry of FAQ_ENTRIES) {
        expect(entry.id).toBeTruthy();
        expect(entry.category).toBeTruthy();
        expect(entry.keywords.length).toBeGreaterThan(0);
        expect(entry.questionTh).toBeTruthy();
        expect(entry.questionEn).toBeTruthy();
        expect(entry.answerTh).toBeTruthy();
        expect(entry.answerEn).toBeTruthy();
      }
    });

    it("should have unique IDs", () => {
      const ids = FAQ_ENTRIES.map((e) => e.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it("should have entries in all defined categories", () => {
      const usedCategories = new Set(FAQ_ENTRIES.map((e) => e.category));
      for (const cat of FAQ_CATEGORIES) {
        expect(usedCategories.has(cat.id)).toBe(true);
      }
    });
  });

  describe("FAQ_CATEGORIES hardcoded data", () => {
    it("should have at least 12 categories", () => {
      expect(FAQ_CATEGORIES.length).toBeGreaterThanOrEqual(12);
    });

    it("should have all required fields", () => {
      for (const cat of FAQ_CATEGORIES) {
        expect(cat.id).toBeTruthy();
        expect(cat.labelTh).toBeTruthy();
        expect(cat.labelEn).toBeTruthy();
      }
    });

    it("should have unique IDs", () => {
      const ids = FAQ_CATEGORIES.map((c) => c.id);
      expect(new Set(ids).size).toBe(ids.length);
    });
  });

  // ─── matchFaq (sync - hardcoded) ───
  describe("matchFaq (sync)", () => {
    it("should match service types question", () => {
      const result = matchFaq("ระบบมีบริการกี่ประเภท", "th");
      expect(result).not.toBeNull();
      expect(result!.id).toBe("service-types");
    });

    it("should match permit renewal question", () => {
      const result = matchFaq("ใบอนุญาตหมดอายุต้องทำอย่างไร", "th");
      expect(result).not.toBeNull();
      expect(result!.category).toBe("renewal");
    });

    it("should match appeal question", () => {
      const result = matchFaq("คำขอถูกปฏิเสธ จะอุทธรณ์ได้อย่างไร", "th");
      expect(result).not.toBeNull();
      expect(result!.category).toBe("appeal");
    });

    it("should match forest act legal question", () => {
      const result = matchFaq("พ.ร.บ.ป่าไม้ 2484 คืออะไร", "th");
      expect(result).not.toBeNull();
      expect(result!.category).toBe("legal");
    });

    it("should match community forest question", () => {
      const result = matchFaq("ป่าชุมชนคืออะไร", "th");
      expect(result).not.toBeNull();
      expect(result!.id).toBe("community-forest");
    });

    it("should match timber transport question", () => {
      const result = matchFaq("การขนส่งไม้ต้องมีเอกสารอะไร", "th");
      expect(result).not.toBeNull();
      expect(result!.category).toBe("timber");
    });

    it("should match digital signature question", () => {
      const result = matchFaq("ตรวจสอบลายเซ็นดิจิทัลได้อย่างไร", "th");
      expect(result).not.toBeNull();
      expect(result!.category).toBe("digital");
    });

    it("should return null for very short messages", () => {
      const result = matchFaq("hi", "en");
      expect(result).toBeNull();
    });

    it("should return null for unrelated messages", () => {
      const result = matchFaq("วันนี้อากาศดีจัง", "th");
      expect(result).toBeNull();
    });
  });

  // ─── matchFaqAsync (database-aware) ───
  describe("matchFaqAsync", () => {
    it("should fall back to hardcoded entries when DB is unavailable", async () => {
      const result = await matchFaqAsync("ระบบมีบริการกี่ประเภท", "th");
      expect(result).not.toBeNull();
      expect(result!.id).toBe("service-types");
    });

    it("should match English questions", async () => {
      const result = await matchFaqAsync("what documents are required", "en");
      expect(result).not.toBeNull();
      expect(result!.id).toBe("documents-required");
    });
  });

  // ─── getFaqAnswer ───
  describe("getFaqAnswer", () => {
    it("should return Thai answer for Thai language", () => {
      const entry = FAQ_ENTRIES.find((e) => e.id === "service-types")!;
      const answer = getFaqAnswer(entry, "th");
      expect(answer).toContain("7 ประเภทบริการ");
    });

    it("should return English answer for English language", () => {
      const entry = FAQ_ENTRIES.find((e) => e.id === "service-types")!;
      const answer = getFaqAnswer(entry, "en");
      expect(answer).toContain("7 service types");
    });
  });

  // ─── getFaqSuggestions (sync) ───
  describe("getFaqSuggestions (sync)", () => {
    it("should return all suggestions without category filter", () => {
      const suggestions = getFaqSuggestions("th");
      expect(suggestions.length).toBe(FAQ_ENTRIES.length);
    });

    it("should filter by category", () => {
      const suggestions = getFaqSuggestions("th", "renewal");
      expect(suggestions.length).toBeGreaterThan(0);
      suggestions.forEach((s) => expect(s.category).toBe("renewal"));
    });

    it("should return Thai questions for Thai language", () => {
      const suggestions = getFaqSuggestions("th");
      suggestions.forEach((s) => expect(s.question).toBeTruthy());
    });
  });

  // ─── getFaqSuggestionsAsync ───
  describe("getFaqSuggestionsAsync", () => {
    it("should fall back to hardcoded entries", async () => {
      const suggestions = await getFaqSuggestionsAsync("th");
      expect(suggestions.length).toBe(FAQ_ENTRIES.length);
    });

    it("should filter by category", async () => {
      const suggestions = await getFaqSuggestionsAsync("en", "legal");
      expect(suggestions.length).toBeGreaterThan(0);
      suggestions.forEach((s) => expect(s.category).toBe("legal"));
    });
  });

  // ─── getFaqCategories (sync) ───
  describe("getFaqCategories (sync)", () => {
    it("should return all categories in Thai", () => {
      const cats = getFaqCategories("th");
      expect(cats.length).toBe(FAQ_CATEGORIES.length);
      cats.forEach((c) => expect(c.label).toBeTruthy());
    });

    it("should return all categories in English", () => {
      const cats = getFaqCategories("en");
      expect(cats.length).toBe(FAQ_CATEGORIES.length);
      cats.forEach((c) => expect(c.label).toBeTruthy());
    });
  });

  // ─── getFaqCategoriesAsync ───
  describe("getFaqCategoriesAsync", () => {
    it("should fall back to hardcoded categories", async () => {
      const cats = await getFaqCategoriesAsync("th");
      expect(cats.length).toBe(FAQ_CATEGORIES.length);
    });
  });

  // ─── Coverage for specific FAQ topics ───
  describe("FAQ topic coverage", () => {
    const topicTests = [
      { query: "ค่าธรรมเนียม ชำระเงิน", expectedId: "fees-payment" },
      { query: "ใช้เวลากี่วัน", expectedId: "processing-time" },
      { query: "ติดต่อเจ้าหน้าที่", expectedId: "contact-officer" },
      { query: "ขั้นตอนการยื่นคำขอ", expectedId: "how-to-apply" },
      { query: "เงื่อนไขต่ออายุ 30 วัน ก่อนหมดอายุ", expectedId: "permit-renewal-conditions" },
      { query: "ร้องเรียนความล่าช้า", expectedId: "complaint-channels" },
      { query: "พ.ร.บ.ป่าสงวนแห่งชาติ", expectedId: "national-reserve-act-2507" },
      { query: "รังวัดพื้นที่", expectedId: "area-measurement" },
      { query: "รายงานผลกระทบสิ่งแวดล้อม EIA", expectedId: "environmental-impact" },
      { query: "บทลงโทษการฝ่าฝืน", expectedId: "penalties-violations" },
      { query: "ขออนุญาตปลูกสร้างสวนป่า ม.20", expectedId: "forest-plantation" },
      { query: "สมัครลงทะเบียนเข้าสู่ระบบ", expectedId: "account-registration" },
      { query: "ม.4(1) ทำประโยชน์ในเขตป่า รายละเอียด", expectedId: "section-4-1-detail" },
      { query: "ม.13/1 ส่วนราชการ", expectedId: "section-13-1-detail" },
      { query: "ม.16 ม.17 ม.18 ต่างกันอย่างไร", expectedId: "section-16-17-18-comparison" },
    ];

    topicTests.forEach(({ query, expectedId }) => {
      it(`should match "${query}" to "${expectedId}"`, () => {
        const result = matchFaq(query, "th");
        expect(result).not.toBeNull();
        expect(result!.id).toBe(expectedId);
      });
    });
  });
});
