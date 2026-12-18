"use client";

import React from "react";
import dynamic from "next/dynamic";
import { CheckCircle2, Flame, Trophy } from "lucide-react";
import { LEVELS, XP_REWARDS } from "@/lib/gamification";

const Badge3D = dynamic(
  () => import("@/components/three/Badge3D").then((m) => m.Badge3D),
  { ssr: false }
);

interface AchievementItem {
  key: string;
  title: string;
  description: string;
  rarity: string;
  xpReward: number;
  unlocked: boolean;
}

interface QuestItem {
  key: string;
  title: string;
  description: string;
  period: string;
  targetCount: number;
  progress: number;
  xpReward: number;
  completed: boolean;
}

export function AchievementsView({
  xp,
  level,
  rank,
  progressPct,
  achievements = [],
  quests = [],
}: {
  xp: number;
  level: number;
  rank: string;
  progressPct: number;
  achievements: AchievementItem[];
  quests: QuestItem[];
}) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Gamification, Levels &amp; 3D Achievements</h2>
        <p className="text-xs text-[var(--muted)]">
          Rewarding healthy consistency, including planned recovery days.
        </p>
      </div>

      {/* Rank Banner */}
      <div className="fq-card fq-glow-primary p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Badge3D rarity={level >= 7 ? "legendary" : level >= 4 ? "epic" : "rare"} unlocked />
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#B6F536]">
              Level {level} Rank
            </div>
            <h3 className="text-2xl font-extrabold">{rank}</h3>
            <p className="text-xs text-[var(--muted)]">{xp} Total XP • {progressPct}% to next level</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
          {Object.entries(XP_REWARDS).slice(0, 4).map(([k, v]) => (
            <div key={k} className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 px-3 py-2 text-center">
              <div className="font-bold text-[#B6F536]">+{v} XP</div>
              <div className="text-[10px] text-[var(--muted)] capitalize">{k.replace(/_/g, " ").toLowerCase()}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Daily Quests & Weekly Challenges */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold flex items-center gap-2">
          <Flame className="h-4 w-4 text-[#36D9F5]" /> Daily Quests &amp; Weekly Challenges
        </h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {quests.map((q) => (
            <div key={q.key} className="fq-card p-4 flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-[#36D9F5]/15 px-2 py-0.5 text-[10px] font-bold uppercase text-[#36D9F5]">
                    {q.period}
                  </span>
                  <span className="text-sm font-bold">{q.title}</span>
                </div>
                <p className="mt-1 text-xs text-[var(--muted)]">{q.description}</p>
              </div>
              <div className="text-right shrink-0">
                <div className="text-xs font-bold text-[#B6F536]">+{q.xpReward} XP</div>
                {q.completed && <CheckCircle2 className="ml-auto mt-1 h-4 w-4 text-[#B6F536]" />}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3D Collectible Achievement Gallery */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold flex items-center gap-2">
          <Trophy className="h-4 w-4 text-[#A779FF]" /> Collectible 3D Badges
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((a) => (
            <div
              key={a.key}
              className={`fq-card p-4 flex items-center gap-3 ${
                a.unlocked ? "border-[#B6F536]/50" : "opacity-65"
              }`}
            >
              <Badge3D rarity={a.rarity} unlocked={a.unlocked} />
              <div className="min-w-0">
                <div className="text-xs font-bold uppercase text-[#A779FF]">{a.rarity}</div>
                <div className="font-bold text-sm truncate">{a.title}</div>
                <p className="text-xs text-[var(--muted)]">{a.description}</p>
                <div className="mt-1 text-[11px] font-semibold text-[#B6F536]">
                  {a.unlocked ? "Unlocked" : `Reward: +${a.xpReward} XP`}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 10-Level Ladder */}
      <div className="fq-card p-5 space-y-3">
        <h3 className="text-sm font-bold">Progression Ladder</h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {LEVELS.map((l) => (
            <div
              key={l.level}
              className={`rounded-xl border p-3 text-xs ${
                level >= l.level
                  ? "border-[#B6F536] bg-[#B6F536]/10"
                  : "border-[var(--border)] bg-[var(--bg)]/50 text-[var(--muted)]"
              }`}
            >
              <div className="font-bold">Lvl {l.level}: {l.rank}</div>
              <div className="text-[11px]">{l.minXp.toLocaleString()} XP</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
