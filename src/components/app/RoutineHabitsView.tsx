"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Circle, Pause, Play, Plus, Timer, Trash2 } from "lucide-react";
import { useFitQuest } from "@/components/providers/FitQuestProvider";
import { DEFAULT_HABITS } from "@/lib/seed-data";

interface HabitItem {
  id: string;
  title: string;
  timeOfDay: string;
  targetValue?: string | null;
  paused: boolean;
  completedToday: boolean;
}

const PERIODS = ["morning", "afternoon", "evening", "night"] as const;

export function RoutineHabitsView({
  isDemo = false,
  initialHabits = [],
  onRefreshDashboard,
}: {
  isDemo?: boolean;
  initialHabits?: HabitItem[];
  onRefreshDashboard?: () => void;
}) {
  const { notify, celebrateLevelUp } = useFitQuest();
  const [habits, setHabits] = useState<HabitItem[]>(initialHabits);
  const [title, setTitle] = useState("");
  const [timeOfDay, setTimeOfDay] = useState<string>("morning");
  const [targetValue, setTargetValue] = useState("");

  // Focus & Recovery Timer
  const [focusSeconds, setFocusSeconds] = useState(300);
  const [focusRunning, setFocusRunning] = useState(false);

  useEffect(() => {
    if (isDemo) {
      setHabits(
        initialHabits.length > 0
          ? initialHabits
          : DEFAULT_HABITS.map((h, i) => ({
              id: `dh-${i}`,
              ...h,
              paused: false,
              completedToday: i < 4,
            }))
      );
      return;
    }
    fetch("/api/habits")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.habits)) setHabits(d.habits);
      })
      .catch(() => {});
  }, [isDemo, initialHabits]);

  useEffect(() => {
    if (!focusRunning || focusSeconds <= 0) {
      if (focusRunning && focusSeconds <= 0) {
        setFocusRunning(false);
        notify("Focus / recovery session complete!", "cyan");
      }
      return;
    }
    const id = setInterval(() => setFocusSeconds((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [focusRunning, focusSeconds, notify]);

  const toggleHabit = async (habit: HabitItem) => {
    const nextState = !habit.completedToday;
    setHabits((prev) =>
      prev.map((h) => (h.id === habit.id ? { ...h, completedToday: nextState } : h))
    );

    if (isDemo) {
      if (nextState) notify(`Checked off "${habit.title}" (+15 XP)`, "lime");
      return;
    }

    const res = await fetch("/api/habits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle", habitId: habit.id }),
    });
    const data = await res.json();
    if (data.xp?.awarded) {
      notify(`XP Earned!`, "lime");
      if (data.xp.leveledUp) celebrateLevelUp(data.xp.newRank);
    }
    onRefreshDashboard?.();
  };

  const createHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (isDemo) {
      setHabits((prev) => [
        ...prev,
        { id: `dh-${Date.now()}`, title, timeOfDay, targetValue, paused: false, completedToday: false },
      ]);
      setTitle("");
      setTargetValue("");
      return;
    }
    const res = await fetch("/api/habits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "create", title, timeOfDay, targetValue }),
    });
    const data = await res.json();
    if (data.habit) {
      setHabits((prev) => [...prev, { ...data.habit, completedToday: false }]);
      setTitle("");
      setTargetValue("");
    }
  };

  const deleteHabit = async (id: string) => {
    if (!isDemo) await fetch(`/api/habits?id=${id}`, { method: "DELETE" });
    setHabits((prev) => prev.filter((h) => h.id !== id));
  };

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold">Daily Routine, Habits &amp; Focus Timer</h2>
        <p className="text-xs text-[var(--muted)]">
          Organize your morning, afternoon, evening, and night routine with streak tracking.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Add Habit + Focus/Breathing Timer */}
        <div className="space-y-4 lg:col-span-4">
          <form onSubmit={createHabit} className="fq-card p-5 space-y-3">
            <h3 className="text-sm font-bold">Add Custom Habit</h3>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 10-min mobility"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-2 text-xs">
              <select
                value={timeOfDay}
                onChange={(e) => setTimeOfDay(e.target.value)}
                className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 capitalize"
              >
                {PERIODS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={targetValue}
                onChange={(e) => setTargetValue(e.target.value)}
                placeholder="Target (e.g. 10 min)"
                className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
              />
            </div>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#B6F536] py-2.5 text-xs font-bold text-[#0B0F14]"
            >
              <Plus className="h-4 w-4" /> Add Habit
            </button>
          </form>

          {/* Focus & Recovery Timer */}
          <div className="fq-card p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#36D9F5]">
              <Timer className="h-4 w-4" /> Focus &amp; Breathing Timer
            </div>
            <div className="text-center font-mono text-3xl font-extrabold">{fmt(focusSeconds)}</div>
            <div className="flex justify-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setFocusRunning(false);
                  setFocusSeconds(180);
                }}
                className="rounded-lg border border-[var(--border)] px-2.5 py-1"
              >
                3m Breath
              </button>
              <button
                type="button"
                onClick={() => {
                  setFocusRunning(false);
                  setFocusSeconds(600);
                }}
                className="rounded-lg border border-[var(--border)] px-2.5 py-1"
              >
                10m Stretch
              </button>
              <button
                type="button"
                onClick={() => {
                  setFocusRunning(false);
                  setFocusSeconds(1500);
                }}
                className="rounded-lg border border-[var(--border)] px-2.5 py-1"
              >
                25m Focus
              </button>
            </div>
            <button
              type="button"
              onClick={() => setFocusRunning((r) => !r)}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#36D9F5] py-2 text-xs font-bold text-[#0B0F14]"
            >
              {focusRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {focusRunning ? "Pause" : "Start Timer"}
            </button>
          </div>
        </div>

        {/* Right: Routine Timeline */}
        <div className="space-y-4 lg:col-span-8">
          {PERIODS.map((period) => {
            const list = habits.filter((h) => h.timeOfDay === period);
            return (
              <div key={period} className="fq-card p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold capitalize text-[#B6F536]">{period} Routine</h4>
                  <span className="text-xs text-[var(--muted)]">
                    {list.filter((x) => x.completedToday).length}/{list.length} done
                  </span>
                </div>
                {list.length === 0 ? (
                  <p className="text-xs text-[var(--muted)]">No habits scheduled for {period}.</p>
                ) : (
                  list.map((h) => (
                    <div
                      key={h.id}
                      className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 px-3 py-2.5 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => toggleHabit(h)}
                        className="flex items-center gap-3 text-left"
                      >
                        {h.completedToday ? (
                          <CheckCircle2 className="h-5 w-5 text-[#B6F536]" />
                        ) : (
                          <Circle className="h-5 w-5 text-[var(--muted)]" />
                        )}
                        <div>
                          <div className={h.completedToday ? "line-through text-[var(--muted)]" : "font-semibold"}>
                            {h.title}
                          </div>
                          {h.targetValue && (
                            <div className="text-[11px] text-[var(--muted)]">{h.targetValue}</div>
                          )}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteHabit(h.id)}
                        className="p-1 text-[var(--muted)] hover:text-red-400"
                        aria-label="Delete habit"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
