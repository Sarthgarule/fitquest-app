"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  CheckCircle2,
  Copy,
  Dumbbell,
  Pause,
  Play,
  Plus,
  SkipForward,
  Timer,
  Trash2,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useFitQuest } from "@/components/providers/FitQuestProvider";
import { soundFX } from "@/lib/sound";
import { WORKOUT_TEMPLATES, SEED_EXERCISES } from "@/lib/seed-data";

const Exercise3DViewer = dynamic(
  () => import("@/components/three/Exercise3DViewer").then((m) => m.Exercise3DViewer),
  { ssr: false }
);

interface PlanExercise {
  id?: string;
  exerciseId?: string;
  slug?: string;
  name?: string;
  targetSets: number;
  targetReps: string;
  targetWeight?: number | null;
  restSeconds: number;
  exercise?: {
    id: string;
    slug: string;
    name: string;
    muscleGroup: string;
    secondaryMuscles: string;
    animationKey: string;
  };
}

interface WorkoutPlan {
  id: string;
  name: string;
  description?: string | null;
  scheduledDays: string | string[];
  exercises: PlanExercise[];
}

interface LoggedSet {
  exerciseId: string;
  exerciseName: string;
  setNumber: number;
  weight: number;
  reps: number;
  rpe: number;
  isPr: boolean;
}

export function WorkoutsView({
  isDemo = false,
  initialPlans = [],
  onRefreshDashboard,
}: {
  isDemo?: boolean;
  initialPlans?: WorkoutPlan[];
  onRefreshDashboard?: () => void;
}) {
  const { notify, celebrateLevelUp, reducedMotion } = useFitQuest();
  const [plans, setPlans] = useState<WorkoutPlan[]>(initialPlans);
  const [allExercises, setAllExercises] = useState<{ id: string; slug: string; name: string; muscleGroup: string; animationKey: string }[]>([]);
  const [tab, setTab] = useState<"plans" | "templates" | "live">("plans");

  // Create Plan Modal/Form state
  const [creating, setCreating] = useState(false);
  const [newPlanName, setNewPlanName] = useState("");
  const [newPlanDays, setNewPlanDays] = useState<string[]>(["Mon", "Wed", "Fri"]);
  const [newPlanExIds, setNewPlanExIds] = useState<string[]>([]);

  // Live Workout State
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [livePlanName, setLivePlanName] = useState("Quick Training");
  const [liveExercises, setLiveExercises] = useState<{ id: string; name: string; muscleGroup: string; animationKey: string; targetSets: number; targetReps: string; restSeconds: number }[]>([]);
  const [currentExIdx, setCurrentExIdx] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [paused, setPaused] = useState(false);
  const [restSec, setRestSec] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const [weightInput, setWeightInput] = useState(40);
  const [repsInput, setRepsInput] = useState(10);
  const [rpeInput, setRpeInput] = useState(8);
  const [loggedSets, setLoggedSets] = useState<LoggedSet[]>([]);
  const [summary, setSummary] = useState<{
    durationSeconds: number;
    totalVolume: number;
    totalReps: number;
    estimatedCals: number;
    xpEarned: number;
    prs: number;
  } | null>(null);

  useEffect(() => {
    if (isDemo) {
      setAllExercises(
        SEED_EXERCISES.map((e, i) => ({
          id: `demo-ex-${i}`,
          slug: e.slug,
          name: e.name,
          muscleGroup: e.muscleGroup,
          animationKey: e.animationKey,
        }))
      );
      if (initialPlans.length > 0) setPlans(initialPlans);
      return;
    }

    Promise.all([fetch("/api/workouts/plans").then((r) => r.json()), fetch("/api/exercises").then((r) => r.json())])
      .then(([pData, eData]) => {
        if (Array.isArray(pData.plans)) setPlans(pData.plans);
        if (Array.isArray(eData.exercises)) setAllExercises(eData.exercises);
      })
      .catch(() => {});
  }, [isDemo, initialPlans]);

  // Recover active live workout from localStorage after refresh
  useEffect(() => {
    const saved = localStorage.getItem("fq_live_workout");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.activeSessionId && parsed.liveExercises?.length > 0) {
          setActiveSessionId(parsed.activeSessionId);
          setLivePlanName(parsed.livePlanName);
          setLiveExercises(parsed.liveExercises);
          setElapsedSec(parsed.elapsedSec ?? 0);
          setLoggedSets(parsed.loggedSets ?? []);
        }
      } catch {
        // ignore
      }
    }
  }, []);

  useEffect(() => {
    if (!activeSessionId) return;
    localStorage.setItem(
      "fq_live_workout",
      JSON.stringify({
        activeSessionId,
        livePlanName,
        liveExercises,
        elapsedSec,
        loggedSets,
      })
    );
  }, [activeSessionId, livePlanName, liveExercises, elapsedSec, loggedSets]);

  // Live session & rest timers
  useEffect(() => {
    if (!activeSessionId || paused) return;
    const id = setInterval(() => {
      setElapsedSec((s) => s + 1);
      setRestSec((r) => {
        if (r > 1 && r <= 4 && soundOn) soundFX.timerTick();
        if (r === 1 && soundOn) soundFX.timerDone();
        return r > 0 ? r - 1 : 0;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [activeSessionId, paused, soundOn]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const startLiveWorkout = async (plan?: WorkoutPlan) => {
    setSummary(null);
    const exList = plan
      ? plan.exercises.map((pe) => ({
          id: pe.exercise?.id || pe.exerciseId || pe.slug || "ex",
          name: pe.exercise?.name || pe.name || "Exercise",
          muscleGroup: pe.exercise?.muscleGroup || "full_body",
          animationKey: pe.exercise?.animationKey || "default",
          targetSets: pe.targetSets,
          targetReps: pe.targetReps,
          restSeconds: pe.restSeconds || 90,
        }))
      : allExercises.slice(0, 4).map((e) => ({
          id: e.id,
          name: e.name,
          muscleGroup: e.muscleGroup,
          animationKey: e.animationKey,
          targetSets: 3,
          targetReps: "10",
          restSeconds: 90,
        }));

    if (isDemo) {
      setActiveSessionId(`demo-sess-${Date.now()}`);
      setLivePlanName(plan?.name || "Quick Training");
      setLiveExercises(exList);
      setCurrentExIdx(0);
      setElapsedSec(0);
      setLoggedSets([]);
      setTab("live");
      return;
    }

    const res = await fetch("/api/workouts/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "start",
        planId: plan?.id,
        name: plan?.name || "Quick Training",
      }),
    });
    const data = await res.json();
    setActiveSessionId(data.session.id);
    setLivePlanName(plan?.name || "Quick Training");
    setLiveExercises(exList);
    setCurrentExIdx(0);
    setElapsedSec(0);
    setLoggedSets([]);
    setTab("live");
  };

  const logCurrentSet = async () => {
    const ex = liveExercises[currentExIdx];
    if (!ex || !activeSessionId) return;
    const setNumber = loggedSets.filter((s) => s.exerciseId === ex.id).length + 1;

    let isPr = false;
    if (!isDemo) {
      const res = await fetch("/api/workouts/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "log_set",
          sessionId: activeSessionId,
          exerciseId: ex.id,
          setNumber,
          weight: weightInput,
          reps: repsInput,
          rpe: rpeInput,
        }),
      });
      const data = await res.json();
      isPr = Boolean(data.isPr);
    } else {
      isPr = setNumber === 1 && weightInput >= 75;
    }

    setLoggedSets((prev) => [
      ...prev,
      {
        exerciseId: ex.id,
        exerciseName: ex.name,
        setNumber,
        weight: weightInput,
        reps: repsInput,
        rpe: rpeInput,
        isPr,
      },
    ]);

    setRestSec(ex.restSeconds || 90);
    if (isPr) {
      soundFX.personalRecord();
      notify(`New Personal Record on ${ex.name}! (+50 XP)`, "violet");
    } else {
      soundFX.setComplete();
      notify(`Set ${setNumber} logged • Rest timer started`, "lime");
    }
  };

  const finishWorkout = async () => {
    if (!activeSessionId) return;
    const totalVolume = loggedSets.reduce((s, x) => s + x.weight * x.reps, 0);
    const totalReps = loggedSets.reduce((s, x) => s + x.reps, 0);
    const prs = loggedSets.filter((s) => s.isPr).length;

    if (!isDemo) {
      const res = await fetch("/api/workouts/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "finish",
          sessionId: activeSessionId,
          durationSeconds: elapsedSec,
        }),
      });
      const data = await res.json();
      if (data.xp?.leveledUp) celebrateLevelUp(data.xp.newRank);
      setSummary({
        durationSeconds: elapsedSec,
        totalVolume: data.session.totalVolume,
        totalReps: data.session.totalReps,
        estimatedCals: data.session.estimatedCals,
        xpEarned: data.session.xpEarned,
        prs,
      });
      onRefreshDashboard?.();
    } else {
      setSummary({
        durationSeconds: elapsedSec,
        totalVolume,
        totalReps,
        estimatedCals: Math.max(45, Math.round((elapsedSec / 60) * 6.5)),
        xpEarned: 100,
        prs,
      });
    }

    localStorage.removeItem("fq_live_workout");
    setActiveSessionId(null);
    setRestSec(0);
  };

  const useTemplate = async (templateKey: string) => {
    if (isDemo) {
      const tpl = WORKOUT_TEMPLATES.find((t) => t.key === templateKey);
      if (!tpl) return;
      setPlans((prev) => [
        {
          id: `demo-plan-${Date.now()}`,
          name: tpl.name,
          description: tpl.description,
          scheduledDays: tpl.days,
          exercises: tpl.exercises.map((slug) => ({
            slug,
            name: SEED_EXERCISES.find((e) => e.slug === slug)?.name || slug,
            targetSets: 3,
            targetReps: "10",
            restSeconds: 90,
          })),
        },
        ...prev,
      ]);
      notify(`Added "${tpl.name}" to your plans`, "lime");
      setTab("plans");
      return;
    }

    const res = await fetch("/api/workouts/plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "from_template", templateKey }),
    });
    const data = await res.json();
    if (data.plan) {
      setPlans((prev) => [data.plan, ...prev]);
      notify(`Created "${data.plan.name}"`, "lime");
      setTab("plans");
    }
  };

  const createCustomPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlanName.trim()) return;
    if (isDemo) {
      setPlans((prev) => [
        {
          id: `demo-custom-${Date.now()}`,
          name: newPlanName,
          description: "Custom user plan",
          scheduledDays: newPlanDays,
          exercises: newPlanExIds.map((id) => {
            const ex = allExercises.find((x) => x.id === id);
            return {
              exerciseId: id,
              name: ex?.name || "Exercise",
              targetSets: 3,
              targetReps: "10",
              restSeconds: 90,
            };
          }),
        },
        ...prev,
      ]);
      setCreating(false);
      setNewPlanName("");
      setNewPlanExIds([]);
      return;
    }

    const res = await fetch("/api/workouts/plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newPlanName,
        scheduledDays: newPlanDays,
        exercises: newPlanExIds.map((id) => ({ exerciseId: id, targetSets: 3, targetReps: "10", restSeconds: 90 })),
      }),
    });
    const data = await res.json();
    if (data.plan) {
      setPlans((prev) => [data.plan, ...prev]);
      setCreating(false);
      setNewPlanName("");
      setNewPlanExIds([]);
      notify("Workout plan created!", "lime");
    }
  };

  const duplicatePlan = async (plan: WorkoutPlan) => {
    if (isDemo) {
      setPlans((prev) => [{ ...plan, id: `demo-copy-${Date.now()}`, name: `${plan.name} (Copy)` }, ...prev]);
      return;
    }
    const res = await fetch("/api/workouts/plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "duplicate", planId: plan.id }),
    });
    const data = await res.json();
    if (data.plan) setPlans((prev) => [data.plan, ...prev]);
  };

  const deletePlan = async (id: string) => {
    if (!confirm("Delete this workout plan?")) return;
    if (!isDemo) {
      await fetch(`/api/workouts/plans?id=${id}`, { method: "DELETE" });
    }
    setPlans((prev) => prev.filter((p) => p.id !== id));
    notify("Plan deleted", "cyan");
  };

  const activeEx = liveExercises[currentExIdx];
  const activeExMeta = activeEx
    ? SEED_EXERCISES.find(
        (s) =>
          s.slug === activeEx.id ||
          s.name.toLowerCase() === activeEx.name.toLowerCase()
      )
    : undefined;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Smart Workout Planner &amp; Live Mode</h2>
          <p className="text-xs text-[var(--muted)]">
            Build custom plans, pick from 10 templates, or train in gym-friendly Live Mode.
          </p>
        </div>

        <div className="flex rounded-xl border border-[var(--border)] bg-[var(--card)] p-1 text-xs font-semibold">
          {(["plans", "templates", "live"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-lg px-3.5 py-1.5 capitalize transition ${
                tab === t ? "bg-[#B6F536] text-[#0B0F14]" : "text-[var(--muted)]"
              }`}
            >
              {t === "live" ? "Live Mode" : t}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Modal / Card after finishing */}
      {summary && (
        <div className="fq-card fq-glow-primary p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#B6F536] flex items-center gap-2">
              <Trophy className="h-5 w-5" /> Workout Complete!
            </h3>
            <button
              type="button"
              onClick={() => setSummary(null)}
              className="text-xs text-[var(--muted)] hover:text-[var(--text)]"
            >
              Dismiss
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 text-center">
            <div className="rounded-xl bg-[var(--bg)] p-3">
              <div className="text-xs text-[var(--muted)]">Duration</div>
              <div className="text-lg font-bold">{formatTime(summary.durationSeconds)}</div>
            </div>
            <div className="rounded-xl bg-[var(--bg)] p-3">
              <div className="text-xs text-[var(--muted)]">Volume</div>
              <div className="text-lg font-bold">{summary.totalVolume} kg</div>
            </div>
            <div className="rounded-xl bg-[var(--bg)] p-3">
              <div className="text-xs text-[var(--muted)]">Total Reps</div>
              <div className="text-lg font-bold">{summary.totalReps}</div>
            </div>
            <div className="rounded-xl bg-[var(--bg)] p-3">
              <div className="text-xs text-[var(--muted)]">Est. Burn</div>
              <div className="text-lg font-bold">{summary.estimatedCals} kcal</div>
            </div>
            <div className="rounded-xl bg-[var(--bg)] p-3">
              <div className="text-xs text-[var(--muted)]">XP Earned</div>
              <div className="text-lg font-bold text-[#B6F536]">+{summary.xpEarned} XP</div>
            </div>
          </div>
        </div>
      )}

      {tab === "plans" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setCreating((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#B6F536] px-4 py-2 text-xs font-bold text-[#0B0F14]"
            >
              <Plus className="h-4 w-4" /> Create Custom Plan
            </button>
          </div>

          {creating && (
            <form onSubmit={createCustomPlan} className="fq-card p-5 space-y-4">
              <h3 className="font-bold">New Workout Plan</h3>
              <input
                type="text"
                required
                value={newPlanName}
                onChange={(e) => setNewPlanName(e.target.value)}
                placeholder="Plan name (e.g. Push Power)"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
              />
              <div className="flex flex-wrap gap-1.5">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() =>
                      setNewPlanDays((prev) =>
                        prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
                      )
                    }
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                      newPlanDays.includes(d)
                        ? "bg-[#36D9F5] text-[#0B0F14]"
                        : "border border-[var(--border)] text-[var(--muted)]"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
              <div className="max-h-40 overflow-y-auto grid gap-1.5 sm:grid-cols-2">
                {allExercises.map((ex) => {
                  const picked = newPlanExIds.includes(ex.id);
                  return (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() =>
                        setNewPlanExIds((prev) =>
                          picked ? prev.filter((x) => x !== ex.id) : [...prev, ex.id]
                        )
                      }
                      className={`rounded-lg border px-3 py-2 text-left text-xs ${
                        picked
                          ? "border-[#B6F536] bg-[#B6F536]/15 text-[#B6F536]"
                          : "border-[var(--border)] text-[var(--muted)]"
                      }`}
                    >
                      {ex.name}
                    </button>
                  );
                })}
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#B6F536] px-5 py-2 text-xs font-bold text-[#0B0F14]"
              >
                Save Plan
              </button>
            </form>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {plans.length === 0 ? (
              <div className="fq-card p-6 text-center text-sm text-[var(--muted)] md:col-span-2">
                No workout plans yet. Pick a template or create a custom plan!
              </div>
            ) : (
              plans.map((p) => {
                const days = Array.isArray(p.scheduledDays)
                  ? p.scheduledDays
                  : (() => {
                      try {
                        return JSON.parse(p.scheduledDays || "[]");
                      } catch {
                        return [];
                      }
                    })();
                return (
                  <div key={p.id} className="fq-card p-5 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-bold">{p.name}</h3>
                          <p className="text-xs text-[var(--muted)]">{p.description}</p>
                        </div>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => duplicatePlan(p)}
                            className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--bg)]"
                            title="Duplicate plan"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deletePlan(p.id)}
                            className="rounded-lg p-1.5 text-[var(--muted)] hover:text-red-400"
                            title="Delete plan"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {days.map((d: string) => (
                          <span
                            key={d}
                            className="rounded bg-[#36D9F5]/15 px-2 py-0.5 text-[10px] font-semibold text-[#36D9F5]"
                          >
                            {d}
                          </span>
                        ))}
                      </div>
                      <ul className="mt-3 space-y-1 text-xs text-[var(--muted)]">
                        {p.exercises.map((pe, idx) => (
                          <li key={idx}>
                            • {pe.exercise?.name || pe.name} — {pe.targetSets}×{pe.targetReps}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => startLiveWorkout(p)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#B6F536] py-2.5 text-xs font-bold text-[#0B0F14]"
                    >
                      <Play className="h-3.5 w-3.5" /> Start Live Workout
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {tab === "templates" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {WORKOUT_TEMPLATES.map((tpl) => (
            <div key={tpl.key} className="fq-card p-5 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-[#36D9F5]">
                  <Dumbbell className="h-4 w-4" /> Template
                </div>
                <h3 className="mt-1 font-bold">{tpl.name}</h3>
                <p className="mt-1 text-xs text-[var(--muted)]">{tpl.description}</p>
                <div className="mt-2 text-[11px] text-[var(--muted)]">
                  Days: {tpl.days.join(", ")} • {tpl.exercises.length} exercises
                </div>
              </div>
              <button
                type="button"
                onClick={() => useTemplate(tpl.key)}
                className="w-full rounded-xl border border-[#B6F536]/50 bg-[#B6F536]/10 py-2 text-xs font-bold text-[#B6F536] hover:bg-[#B6F536] hover:text-[#0B0F14] transition"
              >
                Use This Template
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === "live" && (
        <div className="space-y-4">
          {!activeSessionId ? (
            <div className="fq-card p-8 text-center space-y-4">
              <Dumbbell className="mx-auto h-10 w-10 text-[#B6F536]" />
              <h3 className="text-lg font-bold">Ready to Train?</h3>
              <p className="text-xs text-[var(--muted)]">
                Start a quick session or launch any plan from the Plans tab.
              </p>
              <button
                type="button"
                onClick={() => startLiveWorkout()}
                className="rounded-xl bg-[#B6F536] px-6 py-3 text-sm font-bold text-[#0B0F14]"
              >
                Start Quick Live Workout
              </button>
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-12">
              {/* Left: Controls & Set Logger */}
              <div className="fq-card p-5 space-y-5 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3">
                  <div>
                    <div className="text-xs text-[#B6F536] font-bold">LIVE SESSION</div>
                    <h3 className="text-lg font-bold">{livePlanName}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-xl bg-[var(--bg)] px-3 py-1.5 font-mono text-sm font-bold text-[#36D9F5]">
                      {formatTime(elapsedSec)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPaused((p) => !p)}
                      className="rounded-xl border border-[var(--border)] p-2"
                      aria-label={paused ? "Resume workout" : "Pause workout"}
                    >
                      {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={finishWorkout}
                      className="rounded-xl bg-[#B6F536] px-4 py-2 text-xs font-bold text-[#0B0F14]"
                    >
                      Finish
                    </button>
                  </div>
                </div>

                {/* Rest Timer Bar */}
                {restSec > 0 && (
                  <div className="flex items-center justify-between rounded-2xl border border-[#36D9F5]/40 bg-[#36D9F5]/10 px-4 py-3">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#36D9F5]">
                      <Timer className="h-4 w-4" /> Rest: {formatTime(restSec)}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setRestSec((r) => r + 15)}
                        className="rounded-lg border border-[#36D9F5]/40 px-2.5 py-1 text-xs font-semibold"
                      >
                        +15s
                      </button>
                      <button
                        type="button"
                        onClick={() => setRestSec(0)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#36D9F5] px-2.5 py-1 text-xs font-bold text-[#0B0F14]"
                      >
                        <SkipForward className="h-3 w-3" /> Skip
                      </button>
                      <button
                        type="button"
                        onClick={() => setSoundOn((s) => !s)}
                        className="rounded-lg p-1 text-[var(--muted)]"
                        aria-label="Toggle sound"
                      >
                        {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                )}

                {/* Exercise Switcher */}
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {liveExercises.map((ex, i) => (
                    <button
                      key={ex.id + i}
                      type="button"
                      onClick={() => setCurrentExIdx(i)}
                      className={`shrink-0 rounded-xl border px-3 py-2 text-xs font-semibold ${
                        currentExIdx === i
                          ? "border-[#B6F536] bg-[#B6F536]/15 text-[#B6F536]"
                          : "border-[var(--border)] text-[var(--muted)]"
                      }`}
                    >
                      {i + 1}. {ex.name}
                    </button>
                  ))}
                </div>

                {/* Large Gym-Friendly Set Logger */}
                {activeEx && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="mb-1 block text-xs text-[var(--muted)]">Weight (kg)</label>
                        <input
                          type="number"
                          value={weightInput}
                          onChange={(e) => setWeightInput(Number(e.target.value))}
                          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-3 text-center text-lg font-bold"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-[var(--muted)]">Reps</label>
                        <input
                          type="number"
                          value={repsInput}
                          onChange={(e) => setRepsInput(Number(e.target.value))}
                          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-3 text-center text-lg font-bold"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-[var(--muted)]">RPE (1-10)</label>
                        <input
                          type="number"
                          min={1}
                          max={10}
                          value={rpeInput}
                          onChange={(e) => setRpeInput(Number(e.target.value))}
                          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-3 text-center text-lg font-bold"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={logCurrentSet}
                      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#B6F536] py-4 text-base font-extrabold text-[#0B0F14]"
                    >
                      <CheckCircle2 className="h-5 w-5" /> Complete &amp; Log Set
                    </button>
                  </div>
                )}

                {/* Logged Sets */}
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-[var(--muted)]">Logged Sets</div>
                  {loggedSets.length === 0 ? (
                    <p className="text-xs text-[var(--muted)]">No sets logged yet.</p>
                  ) : (
                    loggedSets.map((s, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 px-3 py-2 text-xs"
                      >
                        <span>
                          {s.exerciseName} • Set {s.setNumber}
                        </span>
                        <span className="font-bold">
                          {s.weight} kg × {s.reps} (RPE {s.rpe})
                          {s.isPr && <span className="ml-2 text-[#B6F536]">PR!</span>}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Right: Live 3D Form Demonstration */}
              <div className="lg:col-span-5 space-y-3">
                {activeEx && (
                  <>
                    <Exercise3DViewer
                      slug={activeExMeta?.slug}
                      targetMuscle={activeEx.muscleGroup}
                      secondaryMuscles={activeExMeta?.secondaryMuscles}
                      animationKey={activeEx.animationKey}
                      exerciseName={activeEx.name}
                      equipmentName={activeExMeta?.equipment}
                      reducedMotion={reducedMotion}
                    />
                    <div className="fq-card p-4 text-xs space-y-2">
                      <div className="font-bold text-[#36D9F5]">Form &amp; Breathing Guidance</div>
                      <p className="text-[var(--muted)]">
                        {activeExMeta?.breathing ??
                          "Breathe steadily: exhale during exertion, inhale on the controlled return."}
                      </p>
                      {activeExMeta?.instructions?.[0] && (
                        <p className="text-[var(--text)]">• {activeExMeta.instructions[0]}</p>
                      )}
                      {liveExercises[currentExIdx + 1] && (
                        <div className="pt-1 border-t border-[var(--border)] text-[11px] text-[var(--muted)]">
                          Next up:{" "}
                          <span className="font-semibold text-[#B6F536]">
                            {liveExercises[currentExIdx + 1].name}
                          </span>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
