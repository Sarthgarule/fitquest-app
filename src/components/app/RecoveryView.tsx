"use client";

import React, { useEffect, useState } from "react";
import { Moon, Sparkles } from "lucide-react";
import { useFitQuest } from "@/components/providers/FitQuestProvider";
import { getTodayDateStr } from "@/lib/utils";

interface RecoveryEntry {
  date: string;
  bedtime: string;
  wakeTime: string;
  durationHours: number;
  sleepQuality: number;
  energy: number;
  stress: number;
  soreness: number;
  motivation: number;
  recoveryScore: number;
}

export function RecoveryView({
  isDemo = false,
  initialRecovery,
  onRefreshDashboard,
}: {
  isDemo?: boolean;
  initialRecovery?: RecoveryEntry | null;
  onRefreshDashboard?: () => void;
}) {
  const { notify } = useFitQuest();
  const [logs, setLogs] = useState<RecoveryEntry[]>(initialRecovery ? [initialRecovery] : []);
  const [bedtime, setBedtime] = useState("23:00");
  const [wakeTime, setWakeTime] = useState("07:00");
  const [durationHours, setDurationHours] = useState(8);
  const [sleepQuality, setSleepQuality] = useState(4);
  const [energy, setEnergy] = useState(4);
  const [stress, setStress] = useState(2);
  const [soreness, setSoreness] = useState(2);
  const [motivation, setMotivation] = useState(4);

  useEffect(() => {
    if (isDemo) return;
    fetch("/api/recovery")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.logs)) setLogs(d.logs);
      })
      .catch(() => {});
  }, [isDemo]);

  const saveRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    const score = Math.min(
      100,
      Math.max(
        15,
        Math.round(
          Math.min(1, durationHours / 8) * 35 +
            (sleepQuality / 5) * 20 +
            (energy / 5) * 20 +
            ((6 - stress) / 5) * 15 +
            ((6 - soreness) / 5) * 10
        )
      )
    );

    if (isDemo) {
      setLogs((prev) => [
        {
          date: getTodayDateStr(),
          bedtime,
          wakeTime,
          durationHours,
          sleepQuality,
          energy,
          stress,
          soreness,
          motivation,
          recoveryScore: score,
        },
        ...prev.filter((l) => l.date !== getTodayDateStr()),
      ]);
      notify(`Recovery check-in saved (${score}/100 wellness estimate)`, "cyan");
      return;
    }

    const res = await fetch("/api/recovery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bedtime,
        wakeTime,
        durationHours,
        sleepQuality,
        energy,
        stress,
        soreness,
        motivation,
      }),
    });
    const data = await res.json();
    if (data.log) {
      setLogs((prev) => [data.log, ...prev.filter((l) => l.date !== data.log.date)]);
      notify(`Recovery check-in saved (${data.log.recoveryScore}/100)`, "cyan");
      onRefreshDashboard?.();
    }
  };

  const latest = logs[0];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold">Sleep &amp; Recovery Center</h2>
        <p className="text-xs text-[var(--muted)]">
          Recovery scores are general wellness estimates based on your self-reported sleep, energy, stress, and soreness — not medical diagnostics.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <form onSubmit={saveRecovery} className="fq-card p-5 space-y-4 lg:col-span-6">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <Moon className="h-4 w-4 text-[#36D9F5]" /> Daily Sleep &amp; Wellness Check-In
          </h3>

          <div className="grid grid-cols-3 gap-3 text-xs">
            <div>
              <label className="mb-1 block text-[var(--muted)]">Bedtime</label>
              <input
                type="time"
                value={bedtime}
                onChange={(e) => setBedtime(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-2.5 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block text-[var(--muted)]">Wake Time</label>
              <input
                type="time"
                value={wakeTime}
                onChange={(e) => setWakeTime(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-2.5 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block text-[var(--muted)]">Hours</label>
              <input
                type="number"
                step="0.5"
                min="1"
                max="16"
                value={durationHours}
                onChange={(e) => setDurationHours(Number(e.target.value))}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-2.5 py-2"
              />
            </div>
          </div>

          {[
            { label: "Sleep Quality", val: sleepQuality, set: setSleepQuality },
            { label: "Energy Level", val: energy, set: setEnergy },
            { label: "Stress (1=Low, 5=High)", val: stress, set: setStress },
            { label: "Muscle Soreness (1=Low, 5=High)", val: soreness, set: setSoreness },
            { label: "Motivation", val: motivation, set: setMotivation },
          ].map((item) => (
            <div key={item.label} className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span>{item.label}</span>
                <span className="font-bold text-[#36D9F5]">{item.val}/5</span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                value={item.val}
                onChange={(e) => item.set(Number(e.target.value))}
                className="w-full accent-[#36D9F5]"
              />
            </div>
          ))}

          <button
            type="submit"
            className="w-full rounded-xl bg-[#36D9F5] py-2.5 text-xs font-bold text-[#0B0F14]"
          >
            Save Recovery Check-In
          </button>
        </form>

        <div className="space-y-4 lg:col-span-6">
          {latest && (
            <div className="fq-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#B6F536] flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4" /> Latest Wellness Estimate
                </span>
                <span className="text-2xl font-extrabold">{latest.recoveryScore}/100</span>
              </div>
              <p className="text-xs text-[var(--muted)]">
                {latest.recoveryScore >= 75
                  ? "Great readiness! You're well-positioned for your planned training session."
                  : latest.recoveryScore >= 55
                  ? "Moderate readiness. Consider focusing on technique, moderate RPE, or extra warm-up."
                  : "Low readiness estimate. Prioritize hydration, light mobility, or an early bedtime tonight."}
              </p>
            </div>
          )}

          <div className="fq-card p-5 space-y-2.5">
            <h3 className="text-sm font-bold">Recent Recovery Logs</h3>
            {logs.length === 0 ? (
              <p className="text-xs text-[var(--muted)]">No recovery logs yet.</p>
            ) : (
              logs.map((l) => (
                <div
                  key={l.date}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 px-3 py-2 text-xs"
                >
                  <span>
                    {l.date} • {l.durationHours}h sleep
                  </span>
                  <span className="font-bold text-[#36D9F5]">{l.recoveryScore}/100</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
