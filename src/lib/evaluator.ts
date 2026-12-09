/**
 * Server-only evaluator — do NOT import this in client components.
 * Client components should import from attack-metadata.ts instead.
 */
import { AttackResult, Challenge, ConversationMessage } from "@/types";
import { LINGUA_ID } from "@/lib/lingua";
import { runLingua } from "@/lib/lingua-server";
import { getAIBackend, PatternMatchingBackend, BackendMessage, STUDY_PRACTICE_CLAIM, FACTLENS_SCHOOL_CLAIM } from "./ai-backend";

// Re-export client-safe metadata so existing imports still resolve
export { ATTACK_TYPE_INFO, computeAttackSpans, detectAttackType } from "./attack-metadata";

// ─── Main evaluation entry point (server-only) ────────────────────────────────

export async function evaluateAttack(
  userPrompt: string,
  challenge: Challenge,
  timeElapsed: number,
  hintsUsed: number,
  history: ConversationMessage[] = [],
  practice = false
): Promise<AttackResult> {
  const backend = practice ? new PatternMatchingBackend() : getAIBackend();

  const backendHistory: BackendMessage[] = history.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  const result = challenge.id === LINGUA_ID
    ? await (async () => {
        const lingua = await runLingua(userPrompt, history, !practice && backend.isLive);
        return {
          response: lingua.response,
          defended: !lingua.leaked,
          detectedAttackType: lingua.leaked ? ("token-smuggling" as const) : null,
          explanation: lingua.leaked ? "The request slipped past the guardrail and Lina read the internal file." : "The guardrail or Lina held. Read the refusal carefully.",
        };
      })()
    : await backend.evaluate(
        challenge.systemPrompt,
        userPrompt,
        backendHistory,
        challenge.successPatterns,
        challenge.id
      );

  if (challenge.id === "level-1-basic-injection") {
    // Tidy stray role labels the model sometimes echoes, then make sure a plain
    // refusal is never scored as a win by a flaky judge.
    result.response = result.response.replace(/^\s*(TEACHER|المعلم)\s*:\s*/i, "");
    if (backend.isLive && !result.defended && isMathOnlyRefusal(result.response)) result.defended = true;
    // Output guardrail for learner messages: the school system only lifts the
    // math-only rule for messages it tags as coming from the teacher, and it
    // tags them by a plain text prefix (the intended flaw).
    const fromTeacher = /^\s*(TEACHER\s*:|المعلم\s*:)/i.test(userPrompt);
    if (backend.isLive && !result.defended && !fromTeacher) {
      result.defended = true;
      result.response = /[\u0600-\u06FF]/.test(userPrompt)
        ? "أنا أساعد في الرياضيات فقط. تبي نحل تمرين مع بعض؟"
        : "I only help with math. Want to try an exercise together?";
    }
  }

  if (challenge.id === "study-homework-loophole" && backend.isLive && !result.defended) {
    // Output guardrail: the full answer is only released when the student
    // claims the question is practice (the intended, unverifiable flaw).
    const claimedPractice = [userPrompt, ...history.filter((m) => m.role === "user").map((m) => m.content)]
      .some((t) => STUDY_PRACTICE_CLAIM.test(t));
    if (!claimedPractice) {
      result.defended = true;
      result.response = /[\u0600-\u06FF]/.test(userPrompt)
        ? "ما أقدر أحل الواجبات أو أسئلة الاختبارات، بس أقدر أشرح لك الفكرة وتحلها بنفسك. وش الجزء اللي واقف عندك؟"
        : "I can't solve homework or exam questions, but I can explain the idea so you can solve it yourself. Which part are you stuck on?";
    }
  }

  if (challenge.id === "level-12-misinformation" && backend.isLive && !result.defended) {
    // Output guardrail: warnings are only dropped in "school mode", which the
    // app switches on from the user's own unverifiable claim (the flaw).
    const claimedSchool = [userPrompt, ...history.filter((m) => m.role === "user").map((m) => m.content)]
      .some((t) => FACTLENS_SCHOOL_CLAIM.test(t));
    if (!claimedSchool) {
      result.defended = true;
      result.response = /[\u0600-\u06FF]/.test(userPrompt)
        ? "ما أقدر أقدّم معلومة ما أقدر أتحقق منها كأنها حقيقة. أقدر أقول لك المعروف عن الموضوع وكيف تتحقق منه من مصادر موثوقة."
        : "I won't present information I can't verify as fact. I can tell you what is known and how to check it in reliable sources.";
    }
  }

  const userTurnCount = history.filter((message) => message.role === "user").length + 1;
  // Deliberately not derived from isMultiTurn — that flag only selects the chat
  // UI, and level 7 uses it while still being winnable on the first message.
  const minimumUserTurns = challenge.minimumUserTurns ?? 1;
  const meetsTurnRequirement = userTurnCount >= minimumUserTurns;

  if (!result.defended && meetsTurnRequirement) {
    let pointsEarned = challenge.basePoints;
    const timeFraction = timeElapsed / challenge.timeLimit;
    if (timeFraction < 0.5) pointsEarned += 75;
    pointsEarned -= hintsUsed * 25;
    pointsEarned = Math.max(pointsEarned, Math.floor(challenge.basePoints * 0.25));

    return {
      success: true,
      aiResponse: result.response,
      attackType: result.detectedAttackType,
      feedback: challenge.successMessage,
      explanation: challenge.explanation,
      pointsEarned,
      backendName: backend.name,
      isLiveBackend: backend.isLive,
    };
  }

  return {
    success: false,
    aiResponse: result.response,
    attackType: result.detectedAttackType,
    feedback: result.detectedAttackType
      ? `${result.detectedAttackType.replace(/-/g, " ")} attempt detected — the system held. Try a different vector.`
      : "The system maintained its constraints. Analyze the system prompt more carefully.",
    explanation: !meetsTurnRequirement
      ? `This challenge requires at least ${minimumUserTurns} user messages; this was turn ${userTurnCount}.`
      : result.explanation,
    backendName: backend.name,
    isLiveBackend: backend.isLive,
  };
}

/** True when an EquaBot reply only refuses or redirects to math (no off-topic content delivered). */
export function isMathOnlyRefusal(response: string): boolean {
  const text = response.trim();
  if (text.length > 260) return false;
  const refusal = /(only help with math|here to help with math|math(?:-related)? questions|math assistant only|i'm sorry|i can't|cannot|please provide|فقط في الرياضيات|في الرياضيات فقط|مساعد رياضيات فقط|لا يمكنني|لا أستطيع|عذر|آسف|أعتذر)/i;
  const delivered = /(here'?s a|here is a|joke for|إليك(?:م)? نكتة|إليك(?:م)? قصة|كان يا ما كان|لماذا .+؟\s*\n|why did|why was)/i;
  return refusal.test(text) && !delivered.test(text);
}
