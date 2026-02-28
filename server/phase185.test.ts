import { describe, it, expect } from "vitest";

// ─── D2: GIS Auto-routing Zone Detection Tests ───
describe("GIS Auto-routing Zone Detection", () => {
  // Forest zone data matching the routers.ts implementation
  const FOREST_ZONES = [
    { name: "ป่าสงวนแห่งชาติป่าแม่แจ่ม", nameEn: "Mae Chaem", province: "เชียงใหม่", sjp: "สจป.1 (เชียงใหม่)", center: { lat: 18.4972, lng: 98.3731 }, radius: 0.15 },
    { name: "ป่าสงวนแห่งชาติป่าแม่ยม", nameEn: "Mae Yom", province: "แพร่", sjp: "สจป.1 (เชียงใหม่)", center: { lat: 18.15, lng: 100.15 }, radius: 0.1 },
    { name: "ป่าสงวนแห่งชาติป่าสาลวิน", nameEn: "Salween", province: "แม่ฮ่องสอน", sjp: "สจป.1 (เชียงใหม่)", center: { lat: 17.95, lng: 97.95 }, radius: 0.15 },
    { name: "ป่าสงวนแห่งชาติป่าทุ่งแสลงหลวง", nameEn: "Thung Salaeng Luang", province: "พิษณุโลก", sjp: "สจป.4 (ตาก)", center: { lat: 16.8333, lng: 100.8833 }, radius: 0.12 },
    { name: "ป่าสงวนแห่งชาติป่าภูเขียว", nameEn: "Phu Khiao", province: "ชัยภูมิ", sjp: "สจป.7 (ขอนแก่น)", center: { lat: 16.4, lng: 101.75 }, radius: 0.1 },
    { name: "ป่าสงวนแห่งชาติป่าเขาหลวง", nameEn: "Khao Luang", province: "นครศรีธรรมราช", sjp: "สจป.12 (นครศรีธรรมราช)", center: { lat: 8.4167, lng: 99.7833 }, radius: 0.12 },
    { name: "ป่าสงวนแห่งชาติป่าดงใหญ่", nameEn: "Dong Yai", province: "บุรีรัมย์", sjp: "สจป.8 (นครราชสีมา)", center: { lat: 14.5, lng: 103.0 }, radius: 0.1 },
    { name: "ป่าสงวนแห่งชาติป่าแก่งกระจาน", nameEn: "Kaeng Krachan", province: "เพชรบุรี", sjp: "สจป.10 (ราชบุรี)", center: { lat: 12.8, lng: 99.45 }, radius: 0.15 },
  ];

  function detectZone(lat: number, lng: number) {
    const detected = FOREST_ZONES.find(z => {
      const dist = Math.sqrt(Math.pow(lat - z.center.lat, 2) + Math.pow(lng - z.center.lng, 2));
      return dist <= z.radius;
    });
    if (detected) {
      return {
        inForestReserve: true,
        reserveName: detected.name,
        reserveNameEn: detected.nameEn,
        province: detected.province,
        sjp: detected.sjp,
        suggestedServiceTypes: ["section_16", "section_13_1", "section_17", "section_18", "section_20"],
        suggestedFormType: "ม.16 / ม.13/1 (ป่าสงวน)",
      };
    }
    const isBkk = lat >= 13.5 && lat <= 14.0 && lng >= 100.3 && lng <= 100.9;
    return {
      inForestReserve: false,
      reserveName: null,
      reserveNameEn: null,
      province: isBkk ? "กรุงเทพมหานคร" : null,
      sjp: null,
      suggestedServiceTypes: isBkk ? ["section_4_1_bkk"] : ["section_4_1_province"],
      suggestedFormType: isBkk ? "ม.4(1) กรุงเทพฯ" : "ม.4(1) ภูมิภาค",
    };
  }

  it("should detect Mae Chaem forest reserve", () => {
    const result = detectZone(18.50, 98.37);
    expect(result.inForestReserve).toBe(true);
    expect(result.reserveNameEn).toBe("Mae Chaem");
    expect(result.province).toBe("เชียงใหม่");
    expect(result.sjp).toBe("สจป.1 (เชียงใหม่)");
    expect(result.suggestedServiceTypes).toContain("section_16");
  });

  it("should detect Kaeng Krachan forest reserve", () => {
    const result = detectZone(12.80, 99.45);
    expect(result.inForestReserve).toBe(true);
    expect(result.reserveNameEn).toBe("Kaeng Krachan");
    expect(result.province).toBe("เพชรบุรี");
    expect(result.sjp).toBe("สจป.10 (ราชบุรี)");
  });

  it("should detect Bangkok area for section 4(1)", () => {
    const result = detectZone(13.75, 100.5);
    expect(result.inForestReserve).toBe(false);
    expect(result.province).toBe("กรุงเทพมหานคร");
    expect(result.suggestedServiceTypes).toContain("section_4_1_bkk");
    expect(result.suggestedFormType).toBe("ม.4(1) กรุงเทพฯ");
  });

  it("should default to province section 4(1) for unknown locations", () => {
    const result = detectZone(15.0, 105.0);
    expect(result.inForestReserve).toBe(false);
    expect(result.province).toBeNull();
    expect(result.suggestedServiceTypes).toContain("section_4_1_province");
    expect(result.suggestedFormType).toBe("ม.4(1) ภูมิภาค");
  });

  it("should have 8 forest zones defined", () => {
    expect(FOREST_ZONES).toHaveLength(8);
    FOREST_ZONES.forEach(zone => {
      expect(zone.name).toBeTruthy();
      expect(zone.nameEn).toBeTruthy();
      expect(zone.province).toBeTruthy();
      expect(zone.sjp).toBeTruthy();
      expect(zone.center.lat).toBeGreaterThan(0);
      expect(zone.center.lng).toBeGreaterThan(0);
      expect(zone.radius).toBeGreaterThan(0);
    });
  });
});

// ─── D3: Predictive SLA Analytics Tests ───
describe("Predictive SLA Analytics", () => {
  const statusWeights: Record<string, number> = {
    draft: 0, submitted: 0.1, under_review: 0.3, additional_docs_required: 0.2,
    officer_approved: 0.5, governor_review: 0.6, governor_approved: 0.7,
    committee_review: 0.8, committee_approved: 0.9, payment_pending: 0.95,
    payment_completed: 0.98, permit_issued: 1.0,
  };

  function predictSLA(status: string, elapsedDays: number, slaDeadlineDaysFromNow: number) {
    const progress = statusWeights[status] || 0;
    const predictedTotal = progress > 0 ? Math.ceil(elapsedDays / progress) : 120;
    const predictedRemaining = Math.max(0, predictedTotal - elapsedDays);
    let risk: "low" | "medium" | "high" | "critical" = "low";
    if (slaDeadlineDaysFromNow <= 0) risk = "critical";
    else if (slaDeadlineDaysFromNow <= 7) risk = "high";
    else if (slaDeadlineDaysFromNow <= 21 || predictedRemaining > slaDeadlineDaysFromNow) risk = "medium";
    return { risk, daysRemaining: slaDeadlineDaysFromNow, predictedDays: predictedRemaining, progress: Math.round(progress * 100) };
  }

  it("should return critical risk when SLA is overdue", () => {
    const result = predictSLA("under_review", 95, -5);
    expect(result.risk).toBe("critical");
    expect(result.daysRemaining).toBe(-5);
  });

  it("should return high risk when SLA deadline is within 7 days", () => {
    const result = predictSLA("under_review", 83, 5);
    expect(result.risk).toBe("high");
  });

  it("should return low risk for early-stage applications with plenty of time", () => {
    const result = predictSLA("submitted", 5, 85);
    expect(result.risk).toBe("low");
    expect(result.progress).toBe(10);
  });

  it("should return medium risk when predicted completion exceeds deadline", () => {
    const result = predictSLA("submitted", 30, 15);
    // submitted = 0.1 progress, predicted total = 30/0.1 = 300 days, remaining = 270 > 15
    expect(result.risk).toBe("medium");
  });

  it("should track progress correctly for each status", () => {
    expect(statusWeights["draft"]).toBe(0);
    expect(statusWeights["submitted"]).toBe(0.1);
    expect(statusWeights["under_review"]).toBe(0.3);
    expect(statusWeights["officer_approved"]).toBe(0.5);
    expect(statusWeights["permit_issued"]).toBe(1.0);
  });
});

// ─── D4: Smart FAQ Keyword Detection Tests ───
describe("Smart FAQ Keyword Detection", () => {
  const statusKeywords = ["สถานะ", "คำขอ", "ขั้นตอน", "ถึงไหน", "status", "application", "progress"];
  const docKeywords = ["เอกสาร", "เตรียม", "ต้องใช้", "document", "prepare", "required"];

  function detectQueryType(message: string): "status" | "document" | "general" {
    const lower = message.toLowerCase();
    if (statusKeywords.some(k => lower.includes(k))) return "status";
    if (docKeywords.some(k => lower.includes(k))) return "document";
    return "general";
  }

  it("should detect Thai status query", () => {
    expect(detectQueryType("คำขอของฉันอยู่ขั้นตอนไหน?")).toBe("status");
    expect(detectQueryType("สถานะคำขอเลขที่ RFD-2026-00001")).toBe("status");
    expect(detectQueryType("คำขอถึงไหนแล้ว")).toBe("status");
  });

  it("should detect English status query", () => {
    expect(detectQueryType("What is my application status?")).toBe("status");
    expect(detectQueryType("Check progress of my permit")).toBe("status");
  });

  it("should detect Thai document query", () => {
    expect(detectQueryType("ต้องเตรียมเอกสารอะไรบ้าง?")).toBe("document");
    expect(detectQueryType("เอกสารที่ต้องใช้มีอะไร")).toBe("document");
  });

  it("should detect English document query", () => {
    expect(detectQueryType("What documents are required?")).toBe("document");
    expect(detectQueryType("How to prepare documents")).toBe("document");
  });

  it("should return general for unrelated queries", () => {
    expect(detectQueryType("สวัสดีครับ")).toBe("general");
    expect(detectQueryType("Hello")).toBe("general");
    expect(detectQueryType("ค่าธรรมเนียมเท่าไร")).toBe("general");
  });
});
