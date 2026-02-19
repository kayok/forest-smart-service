import { describe, it, expect } from "vitest";
import { matchFaq, getFaqAnswer, getFaqSuggestions, FAQ_ENTRIES } from "./chatBotFaq";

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

    it("should match English keywords", () => {
      const result = matchFaq("what documents are required", "en");
      expect(result).not.toBeNull();
      expect(result?.id).toBe("documents-required");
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
    it("should return suggestions in Thai", () => {
      const suggestions = getFaqSuggestions("th");
      expect(suggestions.length).toBe(FAQ_ENTRIES.length);
      expect(suggestions[0].id).toBeTruthy();
      expect(suggestions[0].question).toBeTruthy();
    });

    it("should return suggestions in English", () => {
      const suggestions = getFaqSuggestions("en");
      expect(suggestions.length).toBe(FAQ_ENTRIES.length);
      suggestions.forEach((s) => {
        expect(s.id).toBeTruthy();
        expect(s.question).toBeTruthy();
      });
    });
  });

  describe("FAQ_ENTRIES integrity", () => {
    it("should have unique IDs", () => {
      const ids = FAQ_ENTRIES.map((e) => e.id);
      expect(new Set(ids).size).toBe(ids.length);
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
  });
});
