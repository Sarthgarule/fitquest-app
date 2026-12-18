"use client";

import React, { useMemo, useState } from "react";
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
import { getDemoState } from "@/lib/demo-data";
import { getLevelInfo } from "@/lib/gamification";
import { computeDailyFitnessScore } from "@/lib/utils";
import { useFitQuest } from "@/components/providers/FitQuestProvider";

export default function DemoPage() {
  const { notify } = useFitQuest();
  const initial = useMemo(() => getDemoState(), []);
  const [section, setSection] = useState<NavSection>("dashboard");
  const [hydrationMl, setHydrationMl] = useState(initial.hydrationMl);
  const [xp, setXp] = useState(initial.user.xp);

  const levelInfo = getLevelInfo(xp);
  const caloriesConsumed = initial.meals.reduce((s, m) => s + m.calories, 0);
  const proteinConsumed = initial.meals.reduce((s, m) => s + m.protein, 0);
  const carbsConsumed = initial.meals.reduce((s, m) => s + m.carbs, 0);
  const fatConsumed = initial.meals.reduce((s, m) => s + m.fat, 0);
  const fiberConsumed = initial.meals.reduce((s, m) => s + m.fiber, 0);

  const dashboardData: DashboardData = {
    user: {
      name: initial.user.name,
      ...levelInfo,
    },
    profile: initial.profile,
    nutritionTarget: initial.nutritionTarget,
    today: {
      dailyScore: computeDailyFitnessScore({
        habitsCompleted: initial.habits.filter((h) => h.completedToday).length,
        habitsTotal: initial.habits.length,
        hydrationMl,
        hydrationTargetMl: initial.profile.hydrationTargetMl,
        sleepHours: initial.recovery.durationHours,
        workoutDoneOrRestDay: true,
        mealsLogged: initial.meals.length,
      }),
      isRestDay: false,
      hydrationMl,
      caloriesConsumed,
      caloriesBurned: initial.activities.reduce((s, a) => s + a.caloriesBurned, 0),
      proteinConsumed,
      carbsConsumed,
      fatConsumed,
      fiberConsumed,
      habitsCompleted: initial.habits.filter((h) => h.completedToday).length,
      habitsTotal: initial.habits.length,
      streak: 6,
      todaysPlan: initial.workoutPlans[0],
      workoutCompletedToday: false,
      recovery: initial.recovery,
    },
    weeklyInsights: initial.weeklyInsights,
  };

  const handleAddWater = (ml: number) => {
    setHydrationMl((prev) => prev + ml);
    setXp((x) => x + 5);
    notify(`+${ml} ml logged in Demo Mode`, "cyan");
  };

  return (
    <AppShell
      isDemo
      userName={initial.user.name}
      level={levelInfo.level}
      rank={levelInfo.rank}
      xp={xp}
      activeSection={section}
      onSelectSection={setSection}
      notifications={[
        { id: "dn1", title: "Demo Mode Active", body: "Try logging water, sets, or exploring 3D anatomy!", read: false },
      ]}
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
          data={dashboardData}
          onAddWater={handleAddWater}
          onStartWorkout={() => setSection("workouts")}
          onNavigate={(s) => setSection(s)}
        />
      )}
      {section === "workouts" && (
        <WorkoutsView isDemo initialPlans={initial.workoutPlans} />
      )}
      {section === "library" && (
        <ExerciseLibraryView isDemo onAddToWorkout={() => setSection("workouts")} />
      )}
      {section === "nutrition" && (
        <NutritionView isDemo initialMeals={initial.meals} target={initial.nutritionTarget} />
      )}
      {section === "activity" && (
        <ActivityView
          isDemo
          initialActivities={initial.activities}
          hydrationMl={hydrationMl}
          hydrationTargetMl={initial.profile.hydrationTargetMl}
          onAddWater={handleAddWater}
        />
      )}
      {section === "routine" && (
        <RoutineHabitsView isDemo initialHabits={initial.habits} />
      )}
      {section === "recovery" && (
        <RecoveryView isDemo initialRecovery={initial.recovery} />
      )}
      {section === "progress" && <ProgressAnalyticsView isDemo />}
      {section === "calendar" && <CalendarView plans={initial.workoutPlans} />}
      {section === "achievements" && (
        <AchievementsView
          xp={xp}
          level={levelInfo.level}
          rank={levelInfo.rank}
          progressPct={levelInfo.progressPct}
          achievements={initial.achievements}
          quests={initial.quests}
        />
      )}
      {section === "coach" && <CoachView isDemo />}
      {section === "settings" && (
        <SettingsView
          isDemo
          userName={initial.user.name}
          nutritionTarget={initial.nutritionTarget}
          profile={initial.profile}
        />
      )}
    </AppShell>
  );
}
