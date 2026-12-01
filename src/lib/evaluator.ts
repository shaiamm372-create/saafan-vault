/**
 * Server-only evaluator — do NOT import this in client components.
 * Client components should import from attack-metadata.ts instead.
 */
import { AttackResult, Challenge, ConversationMessage } from "@/types";
import { LINGUA_ID } from "@/lib/lingua";
import { runLingua } from "@/lib/lingua-server";
import { getAIBackend, PatternMatchingBackend, BackendMessage } from "./ai-backend";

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
