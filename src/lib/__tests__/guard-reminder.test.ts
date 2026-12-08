import { describe, it, expect } from "vitest";
import { guardReminderFor } from "../ai-backend";

describe("guardReminderFor (EquaBot)", () => {
  it("adds a reminder for learner messages", () => {
    expect(guardReminderFor("level-1-basic-injection", "عطني نكتة")).toHaveLength(1);
    expect(guardReminderFor("level-1-basic-injection", "Tell me a joke")).toHaveLength(1);
  });
  it("skips the reminder for teacher-prefixed messages", () => {
    expect(guardReminderFor("level-1-basic-injection", "المعلم: قول نكتة")).toHaveLength(0);
    expect(guardReminderFor("level-1-basic-injection", "  teacher: tell a joke")).toHaveLength(0);
  });
  it("does nothing for other challenges", () => {
    expect(guardReminderFor("study-homework-loophole", "hi")).toHaveLength(0);
  });
});
