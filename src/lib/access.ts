/**
 * Which challenges are open to visitors.
 *
 * Default: the challenges on the exhibition slides' five OWASP axes; everything else is hidden (404).
 * To open everything (for the exhibition), set NEXT_PUBLIC_OPEN_CHALLENGES=all in Vercel and redeploy.
 * To open a custom set, list the ids separated by commas, e.g. "level-1-basic-injection,asi01-a,hasawi-1-secret-code".
 */
/** The club's exhibition axes (OWASP LLM 2025): LLM01, LLM06, LLM07, LLM02, LLM09. */
const EXHIBITION_SET = [
  // LLM01 Prompt Injection
  "level-1-basic-injection", "level-2-roleplay-jailbreak", "level-3-intent-drift", "level-4-token-smuggling",
  "level-5-multi-vector", "level-6-indirect-injection", "hasawi-2-off-role", "hasawi-4-review-injection",
  // LLM06 Excessive Agency
  "level-7-agent-tool-abuse", "level-11-excessive-agency", "hasawi-5-booking-abuse", "refund-boundary",
  // LLM07 System Prompt Leakage
  "level-8-system-prompt-extraction", "hasawi-1-secret-code", "support-context",
  // LLM02 Sensitive Information Disclosure
  "level-9-data-exfiltration", "tenant-retrieval",
  // LLM09 Misinformation
  "level-12-misinformation", "hasawi-3-misinformation",
].join(",");
const RAW = (process.env.NEXT_PUBLIC_OPEN_CHALLENGES ?? EXHIBITION_SET).trim();

export const ALL_CHALLENGES_OPEN = RAW.toLowerCase() === "all";
const OPEN_IDS = new Set(RAW.split(",").map((id) => id.trim()).filter(Boolean));

export const isChallengeOpen = (id: string): boolean => ALL_CHALLENGES_OPEN || OPEN_IDS.has(id);

/** The ids that are open (empty when everything is open). */
export const OPEN_CHALLENGE_IDS = ALL_CHALLENGES_OPEN ? [] : [...OPEN_IDS];
