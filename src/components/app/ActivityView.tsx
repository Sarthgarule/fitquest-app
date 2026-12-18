"use client";

import React, { useEffect, useState } from "react";
import { Activity, Droplets, Flame, Plus, Watch } from "lucide-react";
import { useFitQuest } from "@/components/providers/FitQuestProvider";
import { estimateActivityCalories, getTodayDateStr } from "@/lib/utils";

const ACTIVITY_TYPES = [
  "gym",
  "walking",
  "running",
  "cycling",
  "swimming",
  "hiking",
  "yoga",
  "dancing",
  "sports",
  "custom",
];

interface ActivityEntry {
  id: string;
  date: string;
  type: string;
  durationMinutes: number;
  intensity: string;
  distanceKm?: number | null;
  steps?: number | null;
  caloriesBurned: number;
}

export function ActivityView({
  isDemo = false,
  initialActivities = [],
  hydrationMl = 0,
  hydrationTargetMl = 2500,
  onAddWater,
  onRefreshDashboard,
}: {
  isDemo?: boolean;
  initialActivities?: ActivityEntry[];
  hydrationMl?: number;
  hydrationTargetMl?: number;
  onAddWater: (ml: number) => void;
  onRefreshDashboard?: () => void;
}) {
  const { notify } = useFitQuest();
  const [activities, setActivities] = useState<ActivityEntry[]>(initialActivities);
  const [type, setType] = useState("walking");
  const [duration, setDuration] = useState(30);
  const [intensity, setIntensity] = useState("moderate");
  const [distanceKm, setDistanceKm] = useState("");
  const [steps, setSteps] = useState("");

  useEffect(() => {
    if (isDemo) {
      setActivities(initialActivities);
      return;
    }
    fetch("/api/activities")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.activities)) setActivities(d.activities);
      })
      .catch(() => {});
  }, [isDemo, initialActivities]);

  const previewBurn = estimateActivityCalories(type, duration, intensity, 72);

  const logActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDemo) {
      setActivities((prev) => [
        {
          id: `da-${Date.now()}`,
          date: getTodayDateStr(),
          type,
          durationMinutes: duration,
          intensity,
          distanceKm: distanceKm ? Number(distanceKm) : null,
          steps: steps ? Number(steps) : null,
          caloriesBurned: previewBurn,
        },
        ...prev,
      ]);
      notify(`Logged ${type} (~${previewBurn} kcal est.)`, "lime");
      return;
    }

    const res = await fetch("/api/activities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type,
        durationMinutes: duration,
        intensity,
        distanceKm: distanceKm ? Number(distanceKm) : undefined,
        steps: steps ? Number(steps) : undefined,
      }),
    });
    const data = await res.json();
    if (data.activity) {
      setActivities((prev) => [data.activity, ...prev]);
      notify(`Logged ${type} (~${data.activity.caloriesBurned} kcal est.)`, "lime");
      onRefreshDashboard?.();
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold">Calorie Burn, Activity &amp; Hydration</h2>
        <p className="text-xs text-[var(--muted)]">
          All calorie burn numbers are MET-based estimates. Gym workouts logged in Live Mode are tracked separately to prevent double-counting.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <form onSubmit={logActivity} className="fq-card p-5 space-y-4 lg:col-span-5">
          <h3 className="font-bold flex items-center gap-2 text-sm">
            <Activity className="h-4 w-4 text-[#B6F536]" /> Log Activity
          </h3>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="mb-1 block text-[var(--muted)]">Activity Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 capitalize"
              >
                {ACTIVITY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[var(--muted)]">Intensity</label>
              <select
                value={intensity}
                onChange={(e) => setIntensity(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 capitalize"
              >
                <option value="light">Light</option>
                <option value="moderate">Moderate</option>
                <option value="vigorous">Vigorous</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[var(--muted)]">Duration (min)</label>
              <input
                type="number"
                min={1}
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block text-[var(--muted)]">Distance (km, opt)</label>
              <input
                type="number"
                step="0.1"
                value={distanceKm}
                onChange={(e) => setDistanceKm(e.target.value)}
                placeholder="e.g. 3.5"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
              />
            </div>
          </div>
          <div className="text-xs">
            <label className="mb-1 block text-[var(--muted)]">Manual Steps (optional)</label>
            <input
              type="number"
              value={steps}
              onChange={(e) => setSteps(e.target.value)}
              placeholder="e.g. 8000"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
            />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[#B6F536]/30 bg-[#B6F536]/10 px-3 py-2 text-xs">
            <span>Estimated Burn:</span>
            <span className="font-bold text-[#B6F536]">~{previewBurn} kcal</span>
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#B6F536] py-2.5 text-xs font-bold text-[#0B0F14]"
          >
            <Plus className="h-4 w-4" /> Log Activity
          </button>
        </form>

        <div className="space-y-4 lg:col-span-7">
          {/* Hydration Card */}
          <div className="fq-card p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#36D9F5]">
                <Droplets className="h-4 w-4" /> Daily Hydration
              </div>
              <div className="mt-1 text-2xl font-extrabold">
                {hydrationMl} / {hydrationTargetMl} ml
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onAddWater(250)}
                className="rounded-xl bg-[#36D9F5]/15 px-4 py-2 text-xs font-bold text-[#36D9F5]"
              >
                +250 ml
              </button>
              <button
                type="button"
                onClick={() => onAddWater(500)}
                className="rounded-xl bg-[#36D9F5] px-4 py-2 text-xs font-bold text-[#0B0F14]"
              >
                +500 ml
              </button>
            </div>
          </div>

          {/* Wearable Integrations */}
          <div className="fq-card p-4 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <Watch className="h-5 w-5 text-[#A779FF]" />
              <div>
                <div className="font-bold">Wearable Sync (Apple Health / Google Fit / Garmin)</div>
                <div className="text-[var(--muted)]">
                  External wearable OAuth connectors are not configured in this local environment — manual &amp; session logging is active.
                </div>
              </div>
            </div>
          </div>

          {/* Activity History */}
          <div className="fq-card p-5 space-y-2.5">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Flame className="h-4 w-4 text-[#B6F536]" /> Activity History
            </h3>
            {activities.length === 0 ? (
              <p className="text-xs text-[var(--muted)]">No activities logged yet.</p>
            ) : (
              activities.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 px-3 py-2.5 text-xs"
                >
                  <div>
                    <div className="font-bold capitalize">
                      {a.type} ({a.intensity})
                    </div>
                    <div className="text-[var(--muted)]">
                      {a.date} • {a.durationMinutes} min
                      {a.distanceKm ? ` • ${a.distanceKm} km` : ""}
                      {a.steps ? ` • ${a.steps.toLocaleString()} steps` : ""}
                    </div>
                  </div>
                  <span className="font-bold text-[#B6F536]">~{a.caloriesBurned} kcal</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
