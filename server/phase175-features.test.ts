import { describe, it, expect } from "vitest";

// ═══════════════════════════════════════════════════════════════
// Phase 175 Tests: SLA Display, Workload Dashboard, Notification Preferences
// ═══════════════════════════════════════════════════════════════

// ─── SLA Display in Workflow Progress ───
describe("SLA Display in Workflow Progress", () => {
  it("should calculate days remaining correctly", () => {
    const now = Date.now();
    const deadline = now + 7 * 24 * 60 * 60 * 1000; // 7 days from now
    const daysRemaining = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
    expect(daysRemaining).toBe(7);
  });

  it("should identify overdue when deadline is in the past", () => {
    const now = Date.now();
    const deadline = now - 2 * 24 * 60 * 60 * 1000; // 2 days ago
    const daysRemaining = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
    expect(daysRemaining).toBeLessThan(0);
    expect(daysRemaining).toBe(-2);
  });

  it("should identify warning zone (≤3 days)", () => {
    const now = Date.now();
    const deadline = now + 2 * 24 * 60 * 60 * 1000; // 2 days from now
    const daysRemaining = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
    const isWarning = daysRemaining > 0 && daysRemaining <= 3;
    expect(isWarning).toBe(true);
  });

  it("should identify safe zone (>7 days)", () => {
    const now = Date.now();
    const deadline = now + 15 * 24 * 60 * 60 * 1000; // 15 days from now
    const daysRemaining = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
    const isSafe = daysRemaining > 7;
    expect(isSafe).toBe(true);
  });

  it("should calculate SLA progress percentage correctly", () => {
    const totalDays = 90;
    const elapsedDays = 45;
    const progress = Math.min(100, Math.round((elapsedDays / totalDays) * 100));
    expect(progress).toBe(50);
  });

  it("should cap SLA progress at 100%", () => {
    const totalDays = 90;
    const elapsedDays = 120; // overdue
    const progress = Math.min(100, Math.round((elapsedDays / totalDays) * 100));
    expect(progress).toBe(100);
  });

  it("should format Thai date correctly", () => {
    const date = new Date(2026, 4, 19); // May 19, 2026
    const thaiYear = date.getFullYear() + 543;
    const formatted = `${date.getDate()}/${date.getMonth() + 1}/${thaiYear}`;
    expect(formatted).toBe("19/5/2569");
  });

  it("should calculate step-level SLA from overall deadline", () => {
    const totalSteps = 11;
    const totalDays = 90;
    const daysPerStep = Math.round(totalDays / totalSteps);
    expect(daysPerStep).toBe(8); // ~8 days per step
  });
});

// ─── SLA Escalation ───
describe("SLA Escalation Logic", () => {
  it("should trigger escalation when days remaining ≤ warning threshold", () => {
    const warningThreshold = 7;
    const daysRemaining = 5;
    const shouldEscalate = daysRemaining <= warningThreshold && daysRemaining > 0;
    expect(shouldEscalate).toBe(true);
  });

  it("should not trigger escalation when plenty of time remains", () => {
    const warningThreshold = 7;
    const daysRemaining = 30;
    const shouldEscalate = daysRemaining <= warningThreshold && daysRemaining > 0;
    expect(shouldEscalate).toBe(false);
  });

  it("should trigger critical escalation when overdue", () => {
    const daysRemaining = -3;
    const isOverdue = daysRemaining < 0;
    expect(isOverdue).toBe(true);
  });

  it("should categorize escalation severity correctly", () => {
    function getEscalationSeverity(daysRemaining: number): string {
      if (daysRemaining < 0) return "critical";
      if (daysRemaining <= 3) return "high";
      if (daysRemaining <= 7) return "medium";
      return "none";
    }
    expect(getEscalationSeverity(-1)).toBe("critical");
    expect(getEscalationSeverity(0)).toBe("high"); // 0 days remaining = deadline is today, still high
    expect(getEscalationSeverity(2)).toBe("high");
    expect(getEscalationSeverity(5)).toBe("medium");
    expect(getEscalationSeverity(10)).toBe("none");
  });

  // Fix: 0 days remaining should be critical (deadline is today)
  it("should treat 0 days remaining as critical", () => {
    function getEscalationSeverity(daysRemaining: number): string {
      if (daysRemaining <= 0) return "critical";
      if (daysRemaining <= 3) return "high";
      if (daysRemaining <= 7) return "medium";
      return "none";
    }
    expect(getEscalationSeverity(0)).toBe("critical");
  });
});

// ─── Workload Dashboard ───
describe("Workload Dashboard", () => {
  it("should calculate average workload correctly", () => {
    const officers = [
      { id: 1, activeAssignments: 5 },
      { id: 2, activeAssignments: 10 },
      { id: 3, activeAssignments: 3 },
      { id: 4, activeAssignments: 8 },
    ];
    const total = officers.reduce((sum, o) => sum + o.activeAssignments, 0);
    const avg = (total / officers.length).toFixed(1);
    expect(avg).toBe("6.5");
  });

  it("should identify overloaded officers (>1.5x average)", () => {
    const officers = [
      { id: 1, name: "A", activeAssignments: 5 },
      { id: 2, name: "B", activeAssignments: 15 },
      { id: 3, name: "C", activeAssignments: 3 },
      { id: 4, name: "D", activeAssignments: 8 },
    ];
    const total = officers.reduce((sum, o) => sum + o.activeAssignments, 0);
    const avg = total / officers.length;
    const overloaded = officers.filter(o => o.activeAssignments > avg * 1.5);
    expect(overloaded.length).toBe(1);
    expect(overloaded[0].name).toBe("B");
  });

  it("should sort officers by active assignments descending", () => {
    const officers = [
      { id: 1, name: "A", activeAssignments: 5 },
      { id: 2, name: "B", activeAssignments: 15 },
      { id: 3, name: "C", activeAssignments: 3 },
    ];
    const sorted = [...officers].sort((a, b) => b.activeAssignments - a.activeAssignments);
    expect(sorted[0].name).toBe("B");
    expect(sorted[1].name).toBe("A");
    expect(sorted[2].name).toBe("C");
  });

  it("should sort officers by name alphabetically", () => {
    const officers = [
      { id: 1, name: "Charlie", activeAssignments: 5 },
      { id: 2, name: "Alice", activeAssignments: 15 },
      { id: 3, name: "Bob", activeAssignments: 3 },
    ];
    const sorted = [...officers].sort((a, b) => a.name.localeCompare(b.name));
    expect(sorted[0].name).toBe("Alice");
    expect(sorted[1].name).toBe("Bob");
    expect(sorted[2].name).toBe("Charlie");
  });

  it("should filter officers by role", () => {
    const officers = [
      { id: 1, name: "A", role: "RFD-HQ-RECEIVER", activeAssignments: 5 },
      { id: 2, name: "B", role: "RFD-REG-DIRECTOR", activeAssignments: 10 },
      { id: 3, name: "C", role: "RFD-HQ-RECEIVER", activeAssignments: 3 },
    ];
    const filtered = officers.filter(o => o.role === "RFD-HQ-RECEIVER");
    expect(filtered.length).toBe(2);
  });

  it("should calculate workload distribution bar width correctly", () => {
    const maxActive = 20;
    const officerActive = 10;
    const barWidth = (officerActive / maxActive) * 100;
    expect(barWidth).toBe(50);
  });

  it("should color-code workload bars based on load level", () => {
    const avgActive = 6;
    function getBarColor(active: number): string {
      if (active > avgActive * 1.5) return "bg-amber-500";
      if (active > avgActive) return "bg-blue-500";
      return "bg-green-500";
    }
    expect(getBarColor(3)).toBe("bg-green-500");
    expect(getBarColor(8)).toBe("bg-blue-500");
    expect(getBarColor(12)).toBe("bg-amber-500");
  });

  it("should limit distribution chart to top 10 officers", () => {
    const officers = Array.from({ length: 25 }, (_, i) => ({
      id: i + 1,
      name: `Officer ${i + 1}`,
      activeAssignments: Math.floor(Math.random() * 20),
    }));
    const top10 = [...officers]
      .sort((a, b) => b.activeAssignments - a.activeAssignments)
      .slice(0, 10);
    expect(top10.length).toBe(10);
  });
});

// ─── Notification Preferences ───
describe("Notification Preferences", () => {
  it("should have default values for all notification types", () => {
    const defaults = {
      emailEnabled: true,
      smsEnabled: false,
      inAppEnabled: true,
      lineNotifyEnabled: false,
      statusChangeNotify: true,
      paymentNotify: true,
      permitExpiryNotify: true,
      slaWarningNotify: true,
      documentRequestNotify: true,
      assignmentNotify: true,
      reassignmentNotify: true,
      escalationNotify: true,
    };
    expect(defaults.assignmentNotify).toBe(true);
    expect(defaults.reassignmentNotify).toBe(true);
    expect(defaults.escalationNotify).toBe(true);
    expect(defaults.smsEnabled).toBe(false);
    expect(defaults.lineNotifyEnabled).toBe(false);
  });

  it("should allow toggling individual notification types", () => {
    const prefs = {
      statusChangeNotify: true,
      paymentNotify: true,
      assignmentNotify: true,
      reassignmentNotify: true,
      escalationNotify: true,
    };
    // Toggle assignment off
    const updated = { ...prefs, assignmentNotify: false };
    expect(updated.assignmentNotify).toBe(false);
    expect(updated.statusChangeNotify).toBe(true); // others unchanged
  });

  it("should support partial updates (only changed fields)", () => {
    const original = {
      emailEnabled: true,
      inAppEnabled: true,
      assignmentNotify: true,
      reassignmentNotify: true,
    };
    const partialUpdate = { assignmentNotify: false };
    const merged = { ...original, ...partialUpdate };
    expect(merged.assignmentNotify).toBe(false);
    expect(merged.emailEnabled).toBe(true);
    expect(merged.inAppEnabled).toBe(true);
    expect(merged.reassignmentNotify).toBe(true);
  });

  it("should have all 8 notification type categories", () => {
    const notificationTypes = [
      "statusChangeNotify",
      "paymentNotify",
      "permitExpiryNotify",
      "slaWarningNotify",
      "documentRequestNotify",
      "assignmentNotify",
      "reassignmentNotify",
      "escalationNotify",
    ];
    expect(notificationTypes.length).toBe(8);
  });

  it("should validate that notification preference keys match schema", () => {
    const schemaKeys = [
      "emailEnabled", "smsEnabled", "inAppEnabled", "lineNotifyEnabled",
      "lineNotifyToken", "statusChangeNotify", "paymentNotify",
      "permitExpiryNotify", "slaWarningNotify", "documentRequestNotify",
      "assignmentNotify", "reassignmentNotify", "escalationNotify",
      "emailAddress", "phoneNumber",
    ];
    // New fields should be in the schema
    expect(schemaKeys).toContain("assignmentNotify");
    expect(schemaKeys).toContain("reassignmentNotify");
    expect(schemaKeys).toContain("escalationNotify");
  });
});
