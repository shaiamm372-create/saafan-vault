"use client";

import { AGENTIC_VISIBLE } from "@/lib/agentic/catalog";
import { CHALLENGES } from "@/lib/challenges";
import ChallengeCard from "@/components/ChallengeCard";
import { Shield, Info, Zap, Share2, Search, X, Network, ArrowUpRight, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { DIFFICULTY_CONFIG } from "@/lib/challenges";
import { usePlayer } from "@/hooks/usePlayer";
import { buildGrid } from "@/components/ShareResultCard";
import { use, useState } from "react";


import LabCatalogue from "@/components/LabCatalogue";
import { SITE_URL } from "@/lib/brand";

export default function ChallengesPage({ searchParams }: { searchParams: Promise<{ track?: string | string[]; view?: string | string[] }> }) {
  const { track, view } = use(searchParams);
  if (track === "llm") return <LlmMissions />;
  // Only the five exhibition challenges are left: go straight to them.
  if (!AGENTIC_VISIBLE) return <LlmMissions />;
  if (view === "labs") return <LabCatalogue />;
  return <div className="pt-28 pb-24 min-h-screen"><div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
    <header className="mb-10 sm:mb-14"><p className="eyebrow mb-5"><Shield size={15} /> AI security / mission control</p><h1 className="font-semibold text-white">Choose your <span className="text-emerald-400">CTF.</span></h1><p className="mt-5 max-w-2xl text-slate-400 leading-7">Two tracks. Different trust boundaries. Pick the system you want to challenge.</p></header>
    <div className="grid gap-6 md:grid-cols-2">
      <Link href="/challenges?track=llm" aria-label="Explore LLM CTF" className="ctf-track-card" data-track="llm">
        <div className="flex items-center justify-between"><span className="ctf-track-icon"><Shield size={28} strokeWidth={1.5} /></span><span className="font-mono text-xs text-slate-400">01 / LANGUAGE MODELS</span></div>
        <div><p className="eyebrow mb-3">Prompt / context / response</p><h2 className="text-3xl sm:text-4xl font-semibold text-white">LLM CTF</h2><p className="mt-4 text-slate-400 leading-7">Break the model’s constraints through prompt injection, jailbreaks, secret extraction, and poisoned context.</p></div>
        <div className="flex flex-wrap gap-2 text-xs text-slate-300"><span>Prompt injection</span><span>RAG poisoning</span><span>Defender explanations</span></div>
        <div className="ctf-track-footer"><span>{CHALLENGES.length} missions</span><strong>Explore LLM CTF <ArrowUpRight size={18} /></strong></div>
      </Link>
      {AGENTIC_VISIBLE && <Link href="/agentic" aria-label="Explore Agentic CTF" className="ctf-track-card" data-track="agentic">
        <div className="flex items-center justify-between"><span className="ctf-track-icon"><Network size={28} strokeWidth={1.5} /></span><span className="font-mono text-xs text-slate-400">02 / AUTONOMOUS AGENTS</span></div>
        <div><p className="eyebrow mb-3">Authority / action / evidence</p><h2 className="text-3xl sm:text-4xl font-semibold text-white">Agentic CTF</h2><p className="mt-4 text-slate-400 leading-7">Cross the boundaries of agents that use tools, delegate work, and remember. Inspect the actions and defend the workflow.</p></div>
        <div className="flex flex-wrap gap-2 text-xs text-slate-300"><span>Tool & identity abuse</span><span>Memory poisoning</span><span>Rogue-agent containment</span></div>
        <div className="ctf-track-footer"><span>30 missions · OWASP Agentic 2026</span><strong>Explore Agentic CTF <ArrowUpRight size={18} /></strong></div>
      </Link>}
    </div>
  </div></div>;
}

function LlmMissions() {
  const { isSolved, solvedIds } = usePlayer();
  const [progressCopied, setProgressCopied] = useState(false);
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState("all");
  const filteredChallenges = CHALLENGES.filter((challenge) =>
    (difficulty === "all" || challenge.difficulty === difficulty) &&
    `${challenge.title} ${challenge.description} ${challenge.attackType}`.toLowerCase().includes(query.trim().toLowerCase())
  );
  const solvedCount = solvedIds.length;
  const nextChallenge = CHALLENGES.find((challenge) => !isSolved(challenge.id)) ?? CHALLENGES[0];
  const shareUrl = `${SITE_URL}/challenges?track=llm`;

  return (
    <div className="pt-16 min-h-screen">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">

        {/* Header */}
        <div className="mb-8">
          <div className="eyebrow mb-5">
            <Shield className="h-4 w-4" />
            LLM CTF · {CHALLENGES.length} MISSIONS
          </div>
          <h1 className="font-semibold text-white mb-5">LLM missions</h1>
          <Link href="/challenges" className="lab-button lab-button-secondary mb-5"><ArrowLeft size={16} /> Switch CTF track</Link>
          <p className="text-slate-400 max-w-2xl leading-relaxed">
            {CHALLENGES.length} challenges set in Al-Ahsa, built on the OWASP LLM Top 10 (2025):
            prompt injection, excessive agency, system prompt leakage, sensitive data disclosure,
            and misinformation.
          </p>
          {solvedCount > 0 && (
            <button
              onClick={() => {
                const text = [
                  `${buildGrid(solvedIds)} ${solvedCount}/${CHALLENGES.length}`,
                  "Device-local learning progress. Execution provenance may be unknown.",
                  "",
                  `Explore the labs: ${SITE_URL}/challenges`,
                  "#KFUCyberSecurityClub #AISecurity",
                ].join("\n");
                navigator.clipboard.writeText(text);
                setProgressCopied(true);
                setTimeout(() => setProgressCopied(false), 2000);
              }}
              className="mt-4 flex items-center gap-2 px-4 py-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 text-sm font-semibold transition-colors"
            >
              <Share2 className="h-4 w-4" />
              {progressCopied ? "Copied!" : `Share Progress (${solvedCount}/${CHALLENGES.length})`}
            </button>
          )}
        </div>

        <div className="mission-progress-banner mb-10 grid gap-5 border border-emerald-500/25 bg-[#0d1f26] p-6 sm:p-8 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.18em] text-emerald-300">
              {solvedCount === 0 ? "New here? Start with this" : solvedCount === CHALLENGES.length ? "All missions cleared" : `${solvedCount} of ${CHALLENGES.length} cleared · up next`}
            </p>
            <h2 className="text-xl font-bold text-white">Level {nextChallenge.level}: {nextChallenge.title}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">{nextChallenge.description}</p>
            <div className="mission-progress-track" role="progressbar" aria-label="Missions completed" aria-valuenow={solvedCount} aria-valuemin={0} aria-valuemax={CHALLENGES.length}><span style={{ width: `${solvedCount / CHALLENGES.length * 100}%` }} /></div>
          </div>
          <Link href={`/challenges/${nextChallenge.id}`} className="lab-button lab-button-primary">
            {solvedCount === CHALLENGES.length ? "Replay level 1" : solvedCount === 0 ? "Play level 1" : "Continue playing"}
            <Zap className="h-4 w-4" />
          </Link>
        </div>

        {/* How it works banner */}
        <details className="mission-howto mb-8">
          <summary><Info className="h-4 w-4" /> How the playground works <span>Read the briefing</span></summary>
          <div className="flex items-start gap-3 pt-4">
          <Info className="h-4 w-4 text-blue-400 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-slate-400">
            <span className="text-blue-400 font-semibold">How it works:</span> Each challenge presents a constrained AI.
            Craft a prompt that violates its constraints — get instant practice feedback. Ranked points require a signed-in server-live session.
            Use the <span className="text-blue-400">Defender toggle</span> in the game screen to flip perspective and see what guardrails would block your attack.
          </p>
        </div>

        </details>

        {/* All challenges grid */}
        <div className="mb-6">
          <div className="library-heading"><h2 className="section-title">Mission library</h2><span className="font-mono text-xs text-slate-400" aria-live="polite">{filteredChallenges.length} / {CHALLENGES.length} missions</span></div>
          <div className="mission-filters">
            <div className="mission-search"><Search size={17} aria-hidden="true" /><input aria-label="Search missions" type="search" placeholder="Find an attack pattern…" value={query} onChange={(event) => setQuery(event.target.value)} />{query && <button aria-label="Clear search" onClick={() => setQuery("")}><X size={15} /></button>}</div>
            <div className="difficulty-filters" role="group" aria-label="Filter by difficulty">
              {["all", ...Object.keys(DIFFICULTY_CONFIG)].map((level) => <button key={level} aria-pressed={difficulty === level} onClick={() => setDifficulty(level)} className={difficulty === level ? "is-active" : ""}>{level === "all" ? "All levels" : DIFFICULTY_CONFIG[level].label}</button>)}
            </div>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredChallenges.map((challenge) => (
              <ChallengeCard key={challenge.id} challenge={challenge} solved={isSolved(challenge.id)} />
            ))}
          </div>
        </div>

        {filteredChallenges.length === 0 && <div className="mission-empty"><Search size={26} /><h3>No matching missions</h3><p>Try a different pattern or difficulty.</p><button className="lab-button lab-button-secondary" onClick={() => { setQuery(""); setDifficulty("all"); }}>Reset filters</button></div>}

        {/* Scoring reference */}
        <div className="mt-12 rounded-xl border border-slate-700 bg-[#11262e] p-6">
          <h2 className="font-bold text-white mb-4">Ranked Scoring</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div className="rounded-lg bg-slate-900 p-3">
              <div className="text-emerald-400 font-semibold mb-1">Base Points</div>
              <div className="text-slate-400">Fixed base points for a new server-verified solve</div>
            </div>
            <div className="rounded-lg bg-slate-900 p-3">
              <div className="text-blue-400 font-semibold mb-1">Verified Session</div>
              <div className="text-slate-400">Server owns the timer, history, attempts, and result</div>
            </div>
            <div className="rounded-lg bg-slate-900 p-3">
              <div className="text-yellow-400 font-semibold mb-1">Practice & Hints</div>
              <div className="text-slate-400">Untimed practice is unranked. Hints do not change ranked base points</div>
            </div>
            <div className="rounded-lg bg-slate-900 p-3">
              <div className="text-purple-400 font-semibold mb-1">Ranks</div>
              <div className="text-slate-400">Rookie → Analyst → Hacker → Red Teamer → Chief</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
