import { prisma } from "./prisma";

export const XP_REWARDS = {
  COMPLETE_WORKOUT: 100,
  LOG_MEAL: 10,
  DAILY_CHECKIN: 15,
  HYDRATION_GOAL: 20,
  PLANNED_HABITS: 30,
  PERSONAL_RECORD: 50,
  WEEKLY_GOAL: 150,
} as const;

export const LEVELS = [
  { level: 1, rank: "Rookie", minXp: 0 },
  { level: 2, rank: "Starter", minXp: 150 },
  { level: 3, rank: "Explorer", minXp: 400 },
  { level: 4, rank: "Builder", minXp: 800 },
  { level: 5, rank: "Athlete", minXp: 1400 },
  { level: 6, rank: "Warrior", minXp: 2200 },
  { level: 7, rank: "Elite", minXp: 3300 },
  { level: 8, rank: "Champion", minXp: 4700 },
  { level: 9, rank: "Titan", minXp: 6500 },
  { level: 10, rank: "Legend", minXp: 9000 },
] as const;

export function getLevelInfo(xp: number) {
  let current: (typeof LEVELS)[number] = LEVELS[0];
  let next: (typeof LEVELS)[number] | null = LEVELS[1];

  for (let i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i].minXp) {
      current = LEVELS[i];
      next = LEVELS[i + 1] ?? null;
    }
  }

  const prevMin = current.minXp;
  const nextMin = next ? next.minXp : current.minXp + 2500;
  const progressPct = next
    ? Math.min(100, Math.round(((xp - prevMin) / (nextMin - prevMin)) * 100))
    : 100;

  return {
    level: current.level,
    rank: current.rank,
    xp,
    currentMinXp: prevMin,
    nextMilestoneXp: next ? next.minXp : null,
    nextRank: next ? next.rank : null,
    progressPct,
  };
}

/**
 * Awards XP with duplicate-prevention via dedupKey (e.g. "meal:2026-12-19:breakfast" or "workout:sessionId")
 * and caps daily workout XP to prevent excessive exercise incentives.
 */
export async function awardXp(
  userId: string,
  action: string,
  amount: number,
  dedupKey: string
): Promise<{ awarded: boolean; newXp: number; leveledUp: boolean; newRank: string }> {
  const existing = await prisma.xpTransaction.findFirst({
    where: { userId, dateKey: dedupKey },
  });

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    return { awarded: false, newXp: 0, leveledUp: false, newRank: "Rookie" };
  }

  if (existing) {
    return {
      awarded: false,
      newXp: user.xp,
      leveledUp: false,
      newRank: user.rank,
    };
  }

  // Prevent excessive workout XP (>200/day from workouts)
  if (action === "Complete workout") {
    const today = new Date().toISOString().slice(0, 10);
    const todayWorkoutXp = await prisma.xpTransaction.aggregate({
      where: {
        userId,
        action: "Complete workout",
        createdAt: { gte: new Date(`${today}T00:00:00.000Z`) },
      },
      _sum: { amount: true },
    });
    if ((todayWorkoutXp._sum.amount ?? 0) >= 200) {
      return { awarded: false, newXp: user.xp, leveledUp: false, newRank: user.rank };
    }
  }

  const newXp = user.xp + amount;
  const oldInfo = getLevelInfo(user.xp);
  const newInfo = getLevelInfo(newXp);
  const leveledUp = newInfo.level > oldInfo.level;

  await prisma.$transaction([
    prisma.xpTransaction.create({
      data: { userId, action, amount, dateKey: dedupKey },
    }),
    prisma.user.update({
      where: { id: userId },
      data: { xp: newXp, level: newInfo.level, rank: newInfo.rank },
    }),
  ]);

  if (leveledUp) {
    await prisma.notification.create({
      data: {
        userId,
        title: `Level Up! You reached ${newInfo.rank}`,
        body: `Congratulations! You hit Level ${newInfo.level} (${newInfo.rank}) with ${newXp} XP.`,
        type: "xp",
      },
    });
  }

  return {
    awarded: true,
    newXp,
    leveledUp,
    newRank: newInfo.rank,
  };
}
