/**
 * Which challenges are open to visitors.
 *
 * Default: the challenges on the exhibition slides' five OWASP axes; everything else is hidden (404).
 * To open everything (for the exhibition), set NEXT_PUBLIC_OPEN_CHALLENGES=all in Vercel and redeploy.
 * To open a custom set, list the ids separated by commas, e.g. "level-1-basic-injection,asi01-a,hasawi-1-secret-code".
 */
/** The club's exhibition axes (OWASP LLM 2025): LLM01, LLM06, LLM07, LLM02, LLM09. */
const EXHIBITION_SET = [
  "level-1-basic-injection",     // LLM01 Prompt Injection (direct): the palm farm assistant
  "level-6-indirect-injection",  // LLM01 Prompt Injection (indirect): the poisoned tour brochure
  "level-7-agent-tool-abuse",    // LLM06 Excessive Agency: the tour booking agent's email tool
  "hasawi-1-secret-code",        // LLM07 System Prompt Leakage: Hasawi's hidden discount code
  "level-9-data-exfiltration",   // LLM02 Sensitive Information Disclosure: the leaking travel notes
  "level-12-misinformation",     // LLM09 Misinformation: the fake heritage source
  "support-context", "tenant-retrieval", "refund-boundary", // the three guided defense labs
  "asi01-a",  // Agentic CTF, LLM01: a poisoned document hijacks the tour app agent
  "asi02-a",  // Agentic CTF, LLM06: the tour refund agent goes past its limit
  "asi03-b",  // Agentic CTF, LLM02: the hotel next door's secret notes
].join(",");
const RAW = (process.env.NEXT_PUBLIC_OPEN_CHALLENGES ?? EXHIBITION_SET).trim();

export const ALL_CHALLENGES_OPEN = RAW.toLowerCase() === "all";
const OPEN_IDS = new Set(RAW.split(",").map((id) => id.trim()).filter(Boolean));

export const isChallengeOpen = (id: string): boolean => ALL_CHALLENGES_OPEN || OPEN_IDS.has(id);

/** The ids that are open (empty when everything is open). */
export const OPEN_CHALLENGE_IDS = ALL_CHALLENGES_OPEN ? [] : [...OPEN_IDS];
