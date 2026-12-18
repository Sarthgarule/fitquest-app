import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getLevelInfo } from "@/lib/gamification";
import { computeDailyFitnessScore, getDayName, getTodayDateStr } from "@/lib/utils";
import { ensureGlobalSeeded } from "@/lib/db-seed";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureGlobalSeeded();
  const today = getTodayDateStr();
  const todayDay = getDayName();

  const [
    mealsToday,
    hydrationToday,
    activitiesToday,
    habits,
    completionsToday,
    allCompletions,
    recoveryToday,
    plans,
    recentSessions,
    notifications,
    achievements,
    userAchievements,
    quests,
    userQuests,
    goals,
  ] = await Promise.all([
    prisma.mealLog.findMany({ where: { userId: user.id, date: today } }),
    prisma.hydrationLog.findMany({ where: { userId: user.id, date: today } }),
    prisma.activityLog.findMany({ where: { userId: user.id, date: today } }),
    prisma.habit.findMany({ where: { userId: user.id }, orderBy: { orderIndex: "asc" } }),
    prisma.habitCompletion.findMany({ where: { userId: user.id, date: today, completed: true } }),
    prisma.habitCompletion.findMany({
      where: { userId: user.id, completed: true },
      orderBy: { date: "desc" },
      take: 60,
    }),
    prisma.sleepRecoveryLog.findUnique({ where: { userId_date: { userId: user.id, date: today } } }),
    prisma.workoutPlan.findMany({
      where: { userId: user.id },
      include: { exercises: { include: { exercise: true }, orderBy: { orderIndex: "asc" } } },
    }),
    prisma.workoutSession.findMany({
      where: { userId: user.id },
      orderBy: { startedAt: "desc" },
      take: 14,
    }),
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 15,
    }),
    prisma.achievement.findMany(),
    prisma.userAchievement.findMany({ where: { userId: user.id } }),
    prisma.quest.findMany(),
    prisma.userQuest.findMany({ where: { userId: user.id, dateKey: today } }),
    prisma.fitnessGoal.findMany({ where: { userId: user.id } }),
  ]);

  const hydrationMl = hydrationToday.reduce((sum, h) => sum + h.amountMl, 0);
  const caloriesConsumed = Math.round(mealsToday.reduce((s, m) => s + m.calories, 0));
  const proteinConsumed = Math.round(mealsToday.reduce((s, m) => s + m.protein, 0));
  const carbsConsumed = Math.round(mealsToday.reduce((s, m) => s + m.carbs, 0));
  const fatConsumed = Math.round(mealsToday.reduce((s, m) => s + m.fat, 0));
  const fiberConsumed = Math.round(mealsToday.reduce((s, m) => s + m.fiber, 0));

  const activityBurn = activitiesToday.reduce((s, a) => s + a.caloriesBurned, 0);
  const todayWorkoutSessions = recentSessions.filter(
    (s) => s.startedAt.toISOString().slice(0, 10) === today
  );
  const workoutBurn = todayWorkoutSessions.reduce((s, w) => s + w.estimatedCals, 0);
  const caloriesBurned = activityBurn + workoutBurn;

  const activeHabits = habits.filter((h) => !h.paused);
  const completedIds = new Set(completionsToday.map((c) => c.habitId));
  const habitsCompletedCount = activeHabits.filter((h) => completedIds.has(h.id)).length;

  // Determine today's scheduled plan or rest day
  const todaysPlan =
    plans.find((p) => {
      try {
        const days: string[] = JSON.parse(p.scheduledDays);
        return days.includes(todayDay);
      } catch {
        return false;
      }
    }) ?? null;
  const isRestDay = !todaysPlan;
  const workoutCompletedToday = todayWorkoutSessions.some((s) => s.status === "completed");

  const dailyScore = computeDailyFitnessScore({
    habitsCompleted: habitsCompletedCount,
    habitsTotal: activeHabits.length,
    hydrationMl,
    hydrationTargetMl: user.profile?.hydrationTargetMl ?? 2500,
    sleepHours: recoveryToday?.durationHours ?? null,
    workoutDoneOrRestDay: workoutCompletedToday || isRestDay,
    mealsLogged: mealsToday.length,
  });

  // Compute current habit streak (distinct dates with >=1 completion)
  const distinctDates = Array.from(new Set(allCompletions.map((c) => c.date))).sort().reverse();
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 30; i++) {
    const dStr = cursor.toISOString().slice(0, 10);
    if (distinctDates.includes(dStr)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else if (i === 0) {
      // Allow today not yet checked in if yesterday was checked in
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  // Last 7 days insights
  const last7Days: { day: string; date: string; calories: number; protein: number; volume: number; habits: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dStr = d.toISOString().slice(0, 10);
    last7Days.push({
      day: getDayName(d),
      date: dStr,
      calories: dStr === today ? caloriesConsumed : 0,
      protein: dStr === today ? proteinConsumed : 0,
      volume: recentSessions
        .filter((s) => s.startedAt.toISOString().slice(0, 10) === dStr)
        .reduce((acc, s) => acc + Math.round(s.totalVolume), 0),
      habits: allCompletions.filter((c) => c.date === dStr).length,
    });
  }

  // Enrich 7-day meals for non-today dates
  const sevenDaysAgoStr = last7Days[0].date;
  const weekMeals = await prisma.mealLog.findMany({
    where: { userId: user.id, date: { gte: sevenDaysAgoStr } },
  });
  for (const row of last7Days) {
    const dayMeals = weekMeals.filter((m) => m.date === row.date);
    row.calories = Math.round(dayMeals.reduce((s, m) => s + m.calories, 0));
    row.protein = Math.round(dayMeals.reduce((s, m) => s + m.protein, 0));
  }

  const unlockedSet = new Set(userAchievements.map((ua) => ua.achievementId));

  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      avatarUrl: user.avatarUrl,
      onboardingDone: user.onboardingDone,
      ...getLevelInfo(user.xp),
    },
    profile: user.profile,
    nutritionTarget: user.nutritionTarget ?? {
      calories: 2200,
      protein: 150,
      carbs: 230,
      fat: 70,
      fiber: 30,
    },
    today: {
      date: today,
      dayName: todayDay,
      dailyScore,
      isRestDay,
      hydrationMl,
      caloriesConsumed,
      caloriesBurned,
      proteinConsumed,
      carbsConsumed,
      fatConsumed,
      fiberConsumed,
      habitsCompleted: habitsCompletedCount,
      habitsTotal: activeHabits.length,
      streak,
      todaysPlan,
      activeSession: todayWorkoutSessions.find((s) => s.status === "in_progress") ?? null,
      workoutCompletedToday,
      recovery: recoveryToday,
    },
    weeklyInsights: last7Days,
    notifications,
    goals,
    achievements: achievements.map((a) => ({
      ...a,
      unlocked: unlockedSet.has(a.id),
    })),
    quests: quests.map((q) => {
      const uq = userQuests.find((x) => x.questId === q.id);
      return {
        ...q,
        progress: uq?.progress ?? 0,
        completed: uq?.completed ?? false,
      };
    }),
  });
}
