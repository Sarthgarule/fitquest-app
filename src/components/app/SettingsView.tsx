"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Shield, Trash2 } from "lucide-react";
import { useFitQuest } from "@/components/providers/FitQuestProvider";

export function SettingsView({
  isDemo = false,
  userName,
  nutritionTarget,
  profile,
  onRefreshDashboard,
}: {
  isDemo?: boolean;
  userName: string;
  nutritionTarget: { calories: number; protein: number; carbs: number; fat: number; fiber: number };
  profile: {
    unitSystem?: string;
    hydrationTargetMl?: number;
    sleepTargetHours?: number;
    publicProfile?: boolean;
    shareAchievements?: boolean;
  } | null;
  onRefreshDashboard?: () => void;
}) {
  const router = useRouter();
  const {
    theme,
    setTheme,
    reducedMotion,
    setReducedMotion,
    highContrast,
    setHighContrast,
    largeText,
    setLargeText,
    notify,
  } = useFitQuest();

  const [name, setName] = useState(userName);
  const [calories, setCalories] = useState(nutritionTarget.calories);
  const [protein, setProtein] = useState(nutritionTarget.protein);
  const [hydrationTargetMl, setHydrationTargetMl] = useState(profile?.hydrationTargetMl ?? 2500);
  const [unitSystem, setUnitSystem] = useState(profile?.unitSystem ?? "metric");
  const [publicProfile, setPublicProfile] = useState(Boolean(profile?.publicProfile));
  const [shareAchievements, setShareAchievements] = useState(Boolean(profile?.shareAchievements));

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDemo) {
      notify("Settings updated for demo session", "lime");
      return;
    }
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        nutritionTarget: {
          ...nutritionTarget,
          calories,
          protein,
        },
        profile: {
          unitSystem,
          hydrationTargetMl,
          theme,
          reducedMotion,
          highContrast,
          largeText,
          publicProfile,
          shareAchievements,
        },
      }),
    });
    if (res.ok) {
      notify("Settings saved!", "lime");
      onRefreshDashboard?.();
    }
  };

  const deleteAccount = async () => {
    if (isDemo) {
      notify("Demo accounts cannot be deleted.", "cyan");
      return;
    }
    if (!confirm("Are you sure? This permanently deletes your FitQuest account and all data.")) return;
    const res = await fetch("/api/settings", { method: "DELETE" });
    if (res.ok) router.push("/");
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold">Settings, Accessibility &amp; Privacy</h2>
        <p className="text-xs text-[var(--muted)]">
          Manage your profile, targets, accessibility preferences, and data exports.
        </p>
      </div>

      <form onSubmit={saveSettings} className="space-y-5">
        <div className="fq-card p-5 space-y-4">
          <h3 className="text-sm font-bold">Profile &amp; Daily Targets</h3>
          <div className="grid gap-4 sm:grid-cols-2 text-xs">
            <div>
              <label className="mb-1 block text-[var(--muted)]">Display Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block text-[var(--muted)]">Unit System</label>
              <select
                value={unitSystem}
                onChange={(e) => setUnitSystem(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
              >
                <option value="metric">Metric (kg, cm, ml)</option>
                <option value="imperial">Imperial (lbs, in, oz)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[var(--muted)]">Daily Calorie Target (kcal)</label>
              <input
                type="number"
                value={calories}
                onChange={(e) => setCalories(Number(e.target.value))}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block text-[var(--muted)]">Daily Protein Target (g)</label>
              <input
                type="number"
                value={protein}
                onChange={(e) => setProtein(Number(e.target.value))}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block text-[var(--muted)]">Hydration Target (ml)</label>
              <input
                type="number"
                step={250}
                value={hydrationTargetMl}
                onChange={(e) => setHydrationTargetMl(Number(e.target.value))}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block text-[var(--muted)]">Theme</label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as "dark" | "light")}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
              >
                <option value="dark">Dark Charcoal</option>
                <option value="light">Light Mode</option>
              </select>
            </div>
          </div>
        </div>

        <div className="fq-card p-5 space-y-3">
          <h3 className="text-sm font-bold">Accessibility Mode</h3>
          <div className="grid gap-3 sm:grid-cols-3 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={reducedMotion}
                onChange={(e) => setReducedMotion(e.target.checked)}
                className="accent-[#B6F536]"
              />
              Reduced Motion
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={highContrast}
                onChange={(e) => setHighContrast(e.target.checked)}
                className="accent-[#B6F536]"
              />
              High Contrast Borders
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={largeText}
                onChange={(e) => setLargeText(e.target.checked)}
                className="accent-[#B6F536]"
              />
              Larger Text
            </label>
          </div>
        </div>

        <div className="fq-card p-5 space-y-3">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <Shield className="h-4 w-4 text-[#36D9F5]" /> Privacy &amp; Optional Community
          </h3>
          <p className="text-xs text-[var(--muted)]">
            Nutrition, body measurements, and progress photos remain private by default.
          </p>
          <div className="flex flex-wrap gap-5 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={publicProfile}
                onChange={(e) => setPublicProfile(e.target.checked)}
                className="accent-[#36D9F5]"
              />
              Opt-in Public Profile
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={shareAchievements}
                onChange={(e) => setShareAchievements(e.target.checked)}
                className="accent-[#36D9F5]"
              />
              Share Achievements on Leaderboards
            </label>
          </div>
        </div>

        <button
          type="submit"
          className="rounded-xl bg-[#B6F536] px-6 py-2.5 text-xs font-bold text-[#0B0F14]"
        >
          Save Settings
        </button>
      </form>

      {/* Data Export & Account Deletion */}
      <div className="fq-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <a
            href={isDemo ? "#" : "/api/settings?export=json"}
            onClick={(e) => {
              if (isDemo) {
                e.preventDefault();
                notify("Sign up to export personal data.", "cyan");
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3.5 py-2 text-xs font-semibold hover:border-[#36D9F5]"
          >
            <Download className="h-3.5 w-3.5" /> Export JSON
          </a>
          <a
            href={isDemo ? "#" : "/api/settings?export=csv"}
            onClick={(e) => {
              if (isDemo) {
                e.preventDefault();
                notify("Sign up to export personal data.", "cyan");
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3.5 py-2 text-xs font-semibold hover:border-[#36D9F5]"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </a>
        </div>

        {!isDemo && (
          <button
            type="button"
            onClick={deleteAccount}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2 text-xs font-bold text-red-400 hover:bg-red-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete Account
          </button>
        )}
      </div>
    </div>
  );
}
