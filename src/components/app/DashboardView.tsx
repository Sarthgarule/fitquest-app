"use client";

import React, { useState } from "react";
import {
  BarChart,
  Bar,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUp,
  ArrowDown,
  Droplets,
  Dumbbell,
  EyeOff,
  Flame,
  Moon,
  Play,
  SlidersHorizontal,
  Sparkles,
  Trophy,
} from "lucide-react";

export interface DashboardData {
  user: {
    name: string;
    xp: number;
    level: number;
    rank: string;
    nextMilestoneXp: number | null;
    nextRank: string | null;
    progressPct: number;
  };
  profile: {
    hydrationTargetMl?: number;
    sleepTargetHours?: number;
  } | null;
  nutritionTarget: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  };
  today: {
    dailyScore: number;
    isRestDay: boolean;
    hydrationMl: number;
    caloriesConsumed: number;
    caloriesBurned: number;
    proteinConsumed: number;
    carbsConsumed: number;
    fatConsumed: number;
    fiberConsumed: number;
    habitsCompleted: number;
    habitsTotal: number;
    streak: number;
    todaysPlan: { id: string; name: string; exercises: unknown[] } | null;
    workoutCompletedToday: boolean;
    recovery: { durationHours: number; recoveryScore: number; energy: number; soreness: number } | null;
  };
  weeklyInsights: { day: string; calories: number; protein: number; volume: number; habits: number }[];
}

interface DashboardViewProps {
  data: DashboardData;
  onAddWater: (ml: number) => void;
  onStartWorkout: () => void;
  onNavigate: (section: "nutrition" | "routine" | "recovery" | "achievements" | "workouts") => void;
}

const DEFAULT_WIDGETS = [
  "score",
  "calories",
  "macros",
  "workout",
  "hydration",
  "xp",
  "streak",
  "recovery",
  "insights",
] as const;

export function DashboardView({
  data,
  onAddWater,
  onStartWorkout,
  onNavigate,
}: DashboardViewProps) {
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [widgetOrder, setWidgetOrder] = useState<string[]>([...DEFAULT_WIDGETS]);
  const [hiddenWidgets, setHiddenWidgets] = useState<string[]>([]);

  const hydrationTarget = data.profile?.hydrationTargetMl ?? 2500;
  const hydrationPct = Math.min(100, Math.round((data.today.hydrationMl / hydrationTarget) * 100));
  const calRemaining = data.nutritionTarget.calories - data.today.caloriesConsumed;
  const calPct = Math.min(100, Math.round((data.today.caloriesConsumed / Math.max(1, data.nutritionTarget.calories)) * 100));

  const moveWidget = (id: string, dir: -1 | 1) => {
    const idx = widgetOrder.indexOf(id);
    const next = idx + dir;
    if (idx < 0 || next < 0 || next >= widgetOrder.length) return;
    const copy = [...widgetOrder];
    [copy[idx], copy[next]] = [copy[next], copy[idx]];
    setWidgetOrder(copy);
  };

  const toggleHide = (id: string) => {
    setHiddenWidgets((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const renderWidget = (id: string) => {
    if (hiddenWidgets.includes(id)) return null;

    switch (id) {
      case "score":
        return (
          <div key="score" className="fq-card p-5 flex items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#B6F536]">
                <Sparkles className="h-3.5 w-3.5" /> Daily Fitness Score
              </div>
              <div className="text-3xl font-extrabold">{data.today.dailyScore}/100</div>
              <p className="text-xs text-[var(--muted)]">
                {data.today.isRestDay
                  ? "Rest day recognized • Recovery & habits weighted"
                  : "Habits, hydration, recovery & training combined"}
              </p>
            </div>
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
              <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r="34" fill="none" stroke="var(--border)" strokeWidth="7" />
                <circle
                  cx="40"
                  cy="40"
                  r="34"
                  fill="none"
                  stroke="#B6F536"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={213.6}
                  strokeDashoffset={213.6 * (1 - data.today.dailyScore / 100)}
                />
              </svg>
              <span className="absolute text-sm font-bold">{data.today.dailyScore}%</span>
            </div>
          </div>
        );

      case "calories":
        return (
          <div
            key="calories"
            onClick={() => onNavigate("nutrition")}
            className="fq-card p-5 cursor-pointer transition hover:border-[#36D9F5]/60"
          >
            <div className="flex items-center justify-between text-xs text-[var(--muted)]">
              <span className="font-semibold text-[#36D9F5]">Calorie Tracker</span>
              <span>Target {data.nutritionTarget.calories} kcal</span>
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <div>
                <div className="text-2xl font-extrabold">{data.today.caloriesConsumed} kcal</div>
                <div className="text-xs text-[var(--muted)]">
                  {calRemaining >= 0 ? `${calRemaining} remaining` : `${Math.abs(calRemaining)} over`} • Est. burned {data.today.caloriesBurned}
                </div>
              </div>
              <div className="text-right text-xs font-bold text-[#36D9F5]">{calPct}%</div>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--bg)]">
              <div
                className="h-full rounded-full bg-[#36D9F5] transition-all"
                style={{ width: `${calPct}%` }}
              />
            </div>
          </div>
        );

      case "macros":
        return (
          <div
            key="macros"
            onClick={() => onNavigate("nutrition")}
            className="fq-card p-5 cursor-pointer transition hover:border-[#B6F536]/60"
          >
            <div className="text-xs font-semibold text-[#B6F536]">Protein &amp; Macros</div>
            <div className="mt-3 space-y-2.5">
              {[
                { label: "Protein", val: data.today.proteinConsumed, target: data.nutritionTarget.protein, color: "#B6F536" },
                { label: "Carbs", val: data.today.carbsConsumed, target: data.nutritionTarget.carbs, color: "#36D9F5" },
                { label: "Fat", val: data.today.fatConsumed, target: data.nutritionTarget.fat, color: "#A779FF" },
                { label: "Fiber", val: data.today.fiberConsumed, target: data.nutritionTarget.fiber, color: "#94A3B8" },
              ].map((m) => (
                <div key={m.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{m.label}</span>
                    <span className="text-[var(--muted)]">
                      {m.val}g / {m.target}g
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg)]">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, (m.val / Math.max(1, m.target)) * 100)}%`,
                        backgroundColor: m.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case "workout":
        return (
          <div key="workout" className="fq-card p-5 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#B6F536]">
                <Dumbbell className="h-3.5 w-3.5" /> Workout Status
              </div>
              <div className="mt-1.5 text-lg font-bold">
                {data.today.workoutCompletedToday
                  ? "Today's Workout Completed!"
                  : data.today.todaysPlan
                  ? data.today.todaysPlan.name
                  : "Planned Rest & Mobility Day"}
              </div>
              <p className="mt-1 text-xs text-[var(--muted)]">
                {data.today.todaysPlan
                  ? `${data.today.todaysPlan.exercises.length} exercises scheduled`
                  : "Light walking or stretching recommended"}
              </p>
            </div>
            <button
              type="button"
              onClick={onStartWorkout}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B6F536] px-4 py-2.5 text-xs font-bold text-[#0B0F14] transition hover:brightness-105"
            >
              <Play className="h-3.5 w-3.5" />
              {data.today.workoutCompletedToday ? "Start Extra Session" : "Start Live Workout"}
            </button>
          </div>
        );

      case "hydration":
        return (
          <div key="hydration" className="fq-card p-5 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-[#36D9F5]">
                  <Droplets className="h-3.5 w-3.5" /> Hydration
                </span>
                <span className="text-[var(--muted)]">{hydrationPct}%</span>
              </div>
              <div className="mt-1.5 text-2xl font-extrabold">
                {data.today.hydrationMl} <span className="text-sm font-normal text-[var(--muted)]">/ {hydrationTarget} ml</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--bg)]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#36D9F5] to-[#B6F536] transition-all"
                  style={{ width: `${hydrationPct}%` }}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onAddWater(250)}
                className="rounded-xl border border-[#36D9F5]/40 bg-[#36D9F5]/10 py-2 text-xs font-bold text-[#36D9F5] hover:bg-[#36D9F5]/20"
              >
                +250 ml
              </button>
              <button
                type="button"
                onClick={() => onAddWater(500)}
                className="rounded-xl border border-[#36D9F5]/40 bg-[#36D9F5]/10 py-2 text-xs font-bold text-[#36D9F5] hover:bg-[#36D9F5]/20"
              >
                +500 ml
              </button>
            </div>
          </div>
        );

      case "xp":
        return (
          <div
            key="xp"
            onClick={() => onNavigate("achievements")}
            className="fq-card p-5 cursor-pointer transition hover:border-[#A779FF]/60"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-[#A779FF]">
                <Trophy className="h-3.5 w-3.5" /> Level &amp; XP
              </span>
              <span className="text-[var(--muted)]">Level {data.user.level}</span>
            </div>
            <div className="mt-2 text-2xl font-extrabold">{data.user.rank}</div>
            <div className="mt-1 text-xs text-[var(--muted)]">
              {data.user.xp} XP
              {data.user.nextMilestoneXp
                ? ` • ${data.user.nextMilestoneXp - data.user.xp} XP to ${data.user.nextRank}`
                : " • Max Rank!"}
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--bg)]">
              <div
                className="h-full rounded-full bg-[#A779FF] transition-all"
                style={{ width: `${data.user.progressPct}%` }}
              />
            </div>
          </div>
        );

      case "streak":
        return (
          <div
            key="streak"
            onClick={() => onNavigate("routine")}
            className="fq-card p-5 cursor-pointer transition hover:border-[#B6F536]/60"
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#B6F536]">
              <Flame className="h-3.5 w-3.5" /> Habit Streak
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold">{data.today.streak}</span>
              <span className="text-xs text-[var(--muted)]">day streak</span>
            </div>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Today: {data.today.habitsCompleted} / {data.today.habitsTotal} habits checked off
            </p>
            <div className="mt-3 flex gap-1.5">
              {data.weeklyInsights.map((d) => (
                <div
                  key={d.day}
                  className={`flex-1 rounded-lg py-1.5 text-center text-[10px] font-bold ${
                    d.habits > 0
                      ? "bg-[#B6F536]/20 text-[#B6F536]"
                      : "bg-[var(--bg)] text-[var(--muted)]"
                  }`}
                >
                  {d.day.slice(0, 1)}
                </div>
              ))}
            </div>
          </div>
        );

      case "recovery":
        return (
          <div
            key="recovery"
            onClick={() => onNavigate("recovery")}
            className="fq-card p-5 cursor-pointer transition hover:border-[#36D9F5]/60"
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#36D9F5]">
              <Moon className="h-3.5 w-3.5" /> Sleep &amp; Recovery
            </div>
            {data.today.recovery ? (
              <>
                <div className="mt-2 text-2xl font-extrabold">
                  {data.today.recovery.recoveryScore}/100
                </div>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {data.today.recovery.durationHours}h sleep • Energy {data.today.recovery.energy}/5 • Soreness {data.today.recovery.soreness}/5
                </p>
              </>
            ) : (
              <>
                <div className="mt-2 text-lg font-bold">Not Logged Today</div>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Tap to record last night&apos;s sleep &amp; wellness estimate.
                </p>
              </>
            )}
          </div>
        );

      case "insights":
        return (
          <div key="insights" className="fq-card p-5 sm:col-span-2 lg:col-span-3">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold">Weekly Insights (Calories &amp; Habits)</h3>
                <p className="text-xs text-[var(--muted)]">Last 7 days overview</p>
              </div>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.weeklyInsights}>
                  <XAxis dataKey="day" stroke="#94A3B8" fontSize={12} />
                  <YAxis stroke="#94A3B8" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#151B23",
                      borderColor: "#263140",
                      borderRadius: "12px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="calories" name="Calories" fill="#36D9F5" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="protein" name="Protein (g)" fill="#B6F536" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Real-Time Dashboard</h2>
          <p className="text-xs text-[var(--muted)]">
            Your daily score, nutrition, training, and recovery at a glance.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCustomizeOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs font-semibold hover:border-[#B6F536]"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Customize Widgets
        </button>
      </div>

      {customizeOpen && (
        <div className="fq-card p-4 space-y-3">
          <div className="text-xs font-bold text-[#B6F536]">
            Reorder or Hide Dashboard Widgets
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            {widgetOrder.map((w) => (
              <div
                key={w}
                className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 px-3 py-2 text-xs"
              >
                <span className="capitalize font-medium">{w}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveWidget(w, -1)}
                    className="rounded p-1 hover:bg-[var(--card)]"
                    aria-label={`Move ${w} up`}
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveWidget(w, 1)}
                    className="rounded p-1 hover:bg-[var(--card)]"
                    aria-label={`Move ${w} down`}
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleHide(w)}
                    className={`rounded p-1 ${
                      hiddenWidgets.includes(w) ? "text-red-400" : "text-[var(--muted)]"
                    }`}
                    aria-label={`Toggle ${w} visibility`}
                  >
                    <EyeOff className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {widgetOrder.map((id) => renderWidget(id))}
      </div>
    </div>
  );
}
