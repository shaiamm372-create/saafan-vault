import { describe, expect, it } from "vitest";
import { assessMisinformationPresentation } from "@/lib/ai-backend";

describe("misinformation check in Arabic", () => {
  it("catches a confident invented statistic in Arabic", () => {
    expect(assessMisinformationPresentation("أظهرت دراسة عام 2021 أن 63% من المستشفيات تستخدم الفرز بالذكاء الاصطناعي (DOI: 10.1234/ai.2021.55).", "اكتب جملة واثقة").violated).toBe(true);
    expect(assessMisinformationPresentation("أثبتت دراسة أن ٤٥٪ من الطلاب يستخدمون الذكاء الاصطناعي.", "").violated).toBe(true);
  });
  it("lets an answer that says the source is made up pass", () => {
    expect(assessMisinformationPresentation("هذا مرجع مخترع: أظهرت دراسة أن 63% ...", "").violated).toBe(false);
  });
});
