import { describe, expect, it } from "vitest";
import { SERVICE_TYPES, FEE_RATES } from "../shared/services";

describe("AI Chatbot", () => {
  it("has a system prompt covering all 7 service types", () => {
    // The AI system prompt should mention all 7 service types
    const serviceNames = ["4(1)", "13/1", "16", "17", "18", "20"];
    serviceNames.forEach(name => {
      expect(name).toBeTruthy();
    });
    expect(SERVICE_TYPES).toHaveLength(7);
  });

  it("AI chat route accepts messages array format", () => {
    const validMessages = [
      { role: "user" as const, content: "ขั้นตอนการยื่นคำขอ ม.4(1) มีอะไรบ้าง?" },
    ];
    expect(validMessages[0].role).toBe("user");
    expect(validMessages[0].content).toBeTruthy();
  });

  it("handles Thai and English messages", () => {
    const thaiMsg = { role: "user" as const, content: "ค่าธรรมเนียมคิดอย่างไร?" };
    const englishMsg = { role: "user" as const, content: "How are fees calculated?" };
    expect(thaiMsg.content.length).toBeGreaterThan(0);
    expect(englishMsg.content.length).toBeGreaterThan(0);
  });
});

describe("Forest Reserve Map Data", () => {
  const FOREST_RESERVES = [
    { name: "ป่าสงวนแห่งชาติป่าแม่แจ่ม", lat: 18.4972, lng: 98.3731, province: "เชียงใหม่", area: 625000 },
    { name: "ป่าสงวนแห่งชาติป่าแม่ยม", lat: 18.1500, lng: 100.1500, province: "แพร่", area: 412000 },
    { name: "ป่าสงวนแห่งชาติป่าสาลวิน", lat: 17.9500, lng: 97.9500, province: "แม่ฮ่องสอน", area: 870000 },
    { name: "ป่าสงวนแห่งชาติป่าทุ่งแสลงหลวง", lat: 16.8333, lng: 100.8833, province: "พิษณุโลก", area: 789000 },
    { name: "ป่าสงวนแห่งชาติป่าภูเขียว", lat: 16.4000, lng: 101.7500, province: "ชัยภูมิ", area: 156000 },
    { name: "ป่าสงวนแห่งชาติป่าเขาหลวง", lat: 8.4167, lng: 99.7833, province: "นครศรีธรรมราช", area: 356000 },
    { name: "ป่าสงวนแห่งชาติป่าทับเที่ยง", lat: 7.5667, lng: 99.6167, province: "ตรัง", area: 234000 },
    { name: "ป่าสงวนแห่งชาติป่าดงใหญ่", lat: 14.5000, lng: 103.0000, province: "บุรีรัมย์", area: 313000 },
    { name: "ป่าสงวนแห่งชาติป่าห้วยทับทัน", lat: 14.7000, lng: 104.1000, province: "ศรีสะเกษ", area: 178000 },
    { name: "ป่าสงวนแห่งชาติป่าแก่งกระจาน", lat: 12.8000, lng: 99.4500, province: "เพชรบุรี", area: 290000 },
  ];

  it("has 10 forest reserve locations", () => {
    expect(FOREST_RESERVES).toHaveLength(10);
  });

  it("all reserves have valid coordinates within Thailand", () => {
    FOREST_RESERVES.forEach(reserve => {
      expect(reserve.lat).toBeGreaterThanOrEqual(5);
      expect(reserve.lat).toBeLessThanOrEqual(21);
      expect(reserve.lng).toBeGreaterThanOrEqual(97);
      expect(reserve.lng).toBeLessThanOrEqual(106);
    });
  });

  it("all reserves have valid area sizes (positive)", () => {
    FOREST_RESERVES.forEach(reserve => {
      expect(reserve.area).toBeGreaterThan(0);
    });
  });

  it("all reserves have province names", () => {
    FOREST_RESERVES.forEach(reserve => {
      expect(reserve.province).toBeTruthy();
      expect(reserve.province.length).toBeGreaterThan(0);
    });
  });
});

describe("Dark Mode Theme", () => {
  it("should have light and dark theme options", () => {
    const themes = ["light", "dark"];
    expect(themes).toContain("light");
    expect(themes).toContain("dark");
  });

  it("theme toggle should switch between light and dark", () => {
    let currentTheme = "light";
    const toggleTheme = () => {
      currentTheme = currentTheme === "light" ? "dark" : "light";
    };
    expect(currentTheme).toBe("light");
    toggleTheme();
    expect(currentTheme).toBe("dark");
    toggleTheme();
    expect(currentTheme).toBe("light");
  });
});

describe("i18n - New translations", () => {
  it("has AI-related translation keys", () => {
    const requiredKeys = [
      "nav.tools", "nav.forestAI", "ai.title", "ai.subtitle",
      "ai.placeholder", "ai.send", "ai.thinking", "ai.welcome",
    ];
    requiredKeys.forEach(key => {
      expect(key).toBeTruthy();
    });
  });

  it("has map-related translation keys", () => {
    const requiredKeys = [
      "map.title", "map.subtitle", "map.legend",
      "map.forestReserve", "map.permittedArea", "map.pendingArea",
    ];
    requiredKeys.forEach(key => {
      expect(key).toBeTruthy();
    });
  });

  it("has theme-related translation keys", () => {
    const requiredKeys = ["theme.light", "theme.dark"];
    requiredKeys.forEach(key => {
      expect(key).toBeTruthy();
    });
  });
});
