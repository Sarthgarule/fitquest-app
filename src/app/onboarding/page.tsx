"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Loader2, Sparkles } from "lucide-react";

const GOAL_OPTIONS = [
  { id: "muscle_building", label: "Muscle Building" },
  { id: "strength", label: "Strength" },
  { id: "endurance", label: "Endurance" },
  { id: "flexibility", label: "Flexibility & Mobility" },
  { id: "weight_management", label: "Weight Management" },
  { id: "general_wellness", label: "General Wellness" },
];

const EQUIPMENT_OPTIONS = [
  "Full Gym / Barbell",
  "Dumbbells",
  "Pull-Up Bar",
  "Resistance Bands",
  "Bodyweight Only",
];

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DIETS = ["Balanced", "High Protein", "Vegetarian", "Vegan", "Mediterranean", "Dairy-Free"];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [heightCm, setHeightCm] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("beginner");
  const [activityLevel, setActivityLevel] = useState("moderate");
  const [equipment, setEquipment] = useState<string[]>(["Dumbbells"]);
  const [trainingDays, setTrainingDays] = useState<string[]>(["Mon", "Wed", "Fri"]);
  const [dietaryPrefs, setDietaryPrefs] = useState<string[]>(["Balanced"]);
  const [sleepTargetHours, setSleepTargetHours] = useState(8);
  const [hydrationTargetMl, setHydrationTargetMl] = useState(2500);
  const [goals, setGoals] = useState<string[]>(["general_wellness"]);

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const finishOnboarding = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name || undefined,
          age: age ? Number(age) : undefined,
          heightCm: heightCm ? Number(heightCm) : undefined,
          weightKg: weightKg ? Number(weightKg) : undefined,
          experienceLevel,
          activityLevel,
          equipment,
          trainingDays,
          dietaryPrefs,
          sleepTargetHours,
          hydrationTargetMl,
          goals,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || "Could not save onboarding");
      }
      router.push("/app");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-2xl space-y-6">
        {/* Progress bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-[var(--muted)]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#B6F536]">
              <Sparkles className="h-3.5 w-3.5" /> Personalize FitQuest
            </span>
            <span>Step {step + 1} of 4</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--card)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#B6F536] to-[#36D9F5] transition-all duration-300"
              style={{ width: `${((step + 1) / 4) * 100}%` }}
            />
          </div>
        </div>

        <motion.div
          key={step}
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          className="fq-card p-6 sm:p-8 space-y-6"
        >
          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
              {error}
            </div>
          )}

          {step === 0 && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold">Tell us about yourself (Optional)</h2>
              <p className="text-sm text-[var(--muted)]">
                Used to estimate calorie targets and personalize your dashboard. You can
                skip any field or edit later in Settings.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-[var(--muted)]">Display Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Optional"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[var(--muted)]">Age</label>
                  <input
                    type="number"
                    min={13}
                    max={110}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="e.g. 27"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[var(--muted)]">Height (cm)</label>
                  <input
                    type="number"
                    min={100}
                    max={250}
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    placeholder="e.g. 175"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[var(--muted)]">Weight (kg)</label>
                  <input
                    type="number"
                    min={30}
                    max={300}
                    step="0.1"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    placeholder="e.g. 72"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <h2 className="text-2xl font-bold">Goals &amp; Experience</h2>
              <div>
                <label className="mb-2 block text-xs font-semibold text-[var(--muted)]">
                  Primary Fitness Goals
                </label>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {GOAL_OPTIONS.map((g) => {
                    const active = goals.includes(g.id);
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => toggleItem(goals, setGoals, g.id)}
                        className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                          active
                            ? "border-[#B6F536] bg-[#B6F536]/15 text-[#B6F536]"
                            : "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]"
                        }`}
                      >
                        {g.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--muted)]">
                    Experience Level
                  </label>
                  <select
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--muted)]">
                    Daily Activity Level
                  </label>
                  <select
                    value={activityLevel}
                    onChange={(e) => setActivityLevel(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm"
                  >
                    <option value="sedentary">Sedentary (Desk job)</option>
                    <option value="light">Lightly Active</option>
                    <option value="moderate">Moderately Active</option>
                    <option value="active">Active</option>
                    <option value="very_active">Very Active</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h2 className="text-2xl font-bold">Equipment &amp; Schedule</h2>
              <div>
                <label className="mb-2 block text-xs font-semibold text-[var(--muted)]">
                  Available Equipment
                </label>
                <div className="flex flex-wrap gap-2">
                  {EQUIPMENT_OPTIONS.map((eq) => {
                    const active = equipment.includes(eq);
                    return (
                      <button
                        key={eq}
                        type="button"
                        onClick={() => toggleItem(equipment, setEquipment, eq)}
                        className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                          active
                            ? "border-[#36D9F5] bg-[#36D9F5]/15 text-[#36D9F5]"
                            : "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]"
                        }`}
                      >
                        {eq}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[var(--muted)]">
                  Preferred Training Days
                </label>
                <div className="flex flex-wrap gap-2">
                  {DAYS.map((d) => {
                    const active = trainingDays.includes(d);
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => toggleItem(trainingDays, setTrainingDays, d)}
                        className={`h-10 w-12 rounded-xl border text-xs font-bold transition ${
                          active
                            ? "border-[#B6F536] bg-[#B6F536] text-[#0B0F14]"
                            : "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]"
                        }`}
                      >
                        {d}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <h2 className="text-2xl font-bold">Nutrition, Sleep &amp; Hydration</h2>
              <div>
                <label className="mb-2 block text-xs font-semibold text-[var(--muted)]">
                  Dietary Preferences
                </label>
                <div className="flex flex-wrap gap-2">
                  {DIETS.map((diet) => {
                    const active = dietaryPrefs.includes(diet);
                    return (
                      <button
                        key={diet}
                        type="button"
                        onClick={() => toggleItem(dietaryPrefs, setDietaryPrefs, diet)}
                        className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                          active
                            ? "border-[#A779FF] bg-[#A779FF]/15 text-[#A779FF]"
                            : "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]"
                        }`}
                      >
                        {diet}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--muted)]">
                    Sleep Target: {sleepTargetHours} hours
                  </label>
                  <input
                    type="range"
                    min={5}
                    max={10}
                    step={0.5}
                    value={sleepTargetHours}
                    onChange={(e) => setSleepTargetHours(Number(e.target.value))}
                    className="w-full accent-[#36D9F5]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--muted)]">
                    Hydration Target: {hydrationTargetMl} ml
                  </label>
                  <input
                    type="range"
                    min={1500}
                    max={4500}
                    step={250}
                    value={hydrationTargetMl}
                    onChange={(e) => setHydrationTargetMl(Number(e.target.value))}
                    className="w-full accent-[#B6F536]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
            <div className="flex items-center gap-2">
              {step > 0 && (
                <button
                  type="button"
                  onClick={() => setStep((s) => s - 1)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-4 py-2 text-xs font-semibold"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>
              )}
              <button
                type="button"
                onClick={finishOnboarding}
                disabled={saving}
                className="text-xs text-[var(--muted)] hover:text-[#36D9F5]"
              >
                Skip Optional Questions
              </button>
            </div>

            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#B6F536] px-5 py-2.5 text-xs font-bold text-[#0B0F14]"
              >
                Next <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={finishOnboarding}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#B6F536] px-6 py-2.5 text-xs font-bold text-[#0B0F14]"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                Generate My Dashboard
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
