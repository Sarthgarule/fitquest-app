"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { AppShell, NavSection } from "@/components/app/AppShell";
import { DashboardData, DashboardView } from "@/components/app/DashboardView";
import { WorkoutsView } from "@/components/app/WorkoutsView";
import { ExerciseLibraryView } from "@/components/app/ExerciseLibraryView";
import { NutritionView } from "@/components/app/NutritionView";
import { ActivityView } from "@/components/app/ActivityView";
import { RoutineHabitsView } from "@/components/app/RoutineHabitsView";
import { RecoveryView } from "@/components/app/RecoveryView";
import { ProgressAnalyticsView } from "@/components/app/ProgressAnalyticsView";
import { CalendarView } from "@/components/app/CalendarView";
import { AchievementsView } from "@/components/app/AchievementsView";
import { CoachView } from "@/components/app/CoachView";
import { SettingsView } from "@/components/app/SettingsView";
import { useFitQuest } from "@/components/providers/FitQuestProvider";

interface FullDashboardResponse extends DashboardData {
  user: DashboardData["user"] & { onboardingDone?: boolean };
  notifications: { id: string; title: string; body: string; read: boolean }[];
  achievements: { key: string; title: string; description: string; rarity: string; xpReward: number; unlocked: boolean }[];
  quests: { key: string; title: string; description: string; period: string; targetCount: number; progress: number; xpReward: number; completed: boolean }[];
}

export default function AuthenticatedAppPage() {
  const router = useRouter();
  const { notify, celebrateLevelUp } = useFitQuest();
  const [section, setSection] = useState<NavSection>("dashboard");
  const [data, setData] = useState<FullDashboardResponse | null>(null);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await fetch("/api/dashboard");
      if (res.status === 401) {
        router.replace("/auth");
        return;
      }
      const d = await res.json();
      if (d.user && d.user.onboardingDone === false) {
        router.replace("/onboarding");
        return;
      }
      setData(d);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadDashboard();
    fetch("/api/workouts/plans")
      .then((r) => (r.ok ? r.json() : { plans: [] }))
      .then((d) => {
        if (Array.isArray(d.plans)) setPlans(d.plans);
      })
      .catch(() => {});
  }, [loadDashboard]);

  const handleAddWater = async (ml: number) => {
    const res = await fetch("/api/activities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "hydration", amountMl: ml }),
    });
    const d = await res.json();
    notify(`+${ml} ml water logged`, "cyan");
    if (d.xp?.awarded) {
      notify("Hydration goal reached! (+20 XP)", "lime");
      if (d.xp.leveledUp) celebrateLevelUp(d.xp.newRank);
    }
    loadDashboard();
  };

  if (loading || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-3 text-sm text-[var(--muted)]">
        <Loader2 className="h-5 w-5 animate-spin text-[#B6F536]" />
        Loading your FitQuest workspace...
      </div>
    );
  }

  return (
    <AppShell
      userName={data.user.name}
      level={data.user.level}
      rank={data.user.rank}
      xp={data.user.xp}
      activeSection={section}
      onSelectSection={setSection}
      notifications={data.notifications}
      onQuickWater={handleAddWater}
      onQuickAction={(act) => {
        if (act === "meal") setSection("nutrition");
        if (act === "workout") setSection("workouts");
        if (act === "weight") setSection("progress");
        if (act === "sleep") setSection("recovery");
        if (act === "steps") setSection("activity");
      }}
    >
      {section === "dashboard" && (
        <DashboardView
          data={data}
          onAddWater={handleAddWater}
          onStartWorkout={() => setSection("workouts")}
          onNavigate={(s) => setSection(s)}
        />
      )}
      {section === "workouts" && (
        <WorkoutsView onRefreshDashboard={loadDashboard} />
      )}
      {section === "library" && (
        <ExerciseLibraryView onAddToWorkout={() => setSection("workouts")} />
      )}
      {section === "nutrition" && (
        <NutritionView target={data.nutritionTarget} onRefreshDashboard={loadDashboard} />
      )}
      {section === "activity" && (
        <ActivityView
          hydrationMl={data.today.hydrationMl}
          hydrationTargetMl={data.profile?.hydrationTargetMl ?? 2500}
          onAddWater={handleAddWater}
          onRefreshDashboard={loadDashboard}
        />
      )}
      {section === "routine" && (
        <RoutineHabitsView onRefreshDashboard={loadDashboard} />
      )}
      {section === "recovery" && (
        <RecoveryView onRefreshDashboard={loadDashboard} />
      )}
      {section === "progress" && <ProgressAnalyticsView />}
      {section === "calendar" && <CalendarView plans={plans} />}
      {section === "achievements" && (
        <AchievementsView
          xp={data.user.xp}
          level={data.user.level}
          rank={data.user.rank}
          progressPct={data.user.progressPct}
          achievements={data.achievements}
          quests={data.quests}
        />
      )}
      {section === "coach" && <CoachView />}
      {section === "settings" && (
        <SettingsView
          userName={data.user.name}
          nutritionTarget={data.nutritionTarget}
          profile={data.profile}
          onRefreshDashboard={loadDashboard}
        />
      )}
    </AppShell>
  );
}
