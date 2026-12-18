import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { awardXp, XP_REWARDS } from "@/lib/gamification";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sessions = await prisma.workoutSession.findMany({
    where: { userId: user.id },
    include: {
      sets: { include: { exercise: true } },
    },
    orderBy: { startedAt: "desc" },
    take: 30,
  });

  return NextResponse.json({ sessions });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const action = body.action as string;

  if (action === "start") {
    const session = await prisma.workoutSession.create({
      data: {
        userId: user.id,
        planId: body.planId || null,
        name: String(body.name || "Quick Workout"),
        status: "in_progress",
      },
    });
    return NextResponse.json({ session });
  }

  if (action === "log_set") {
    const sessionId = String(body.sessionId);
    const exerciseId = String(body.exerciseId);
    const weight = Number(body.weight ?? 0);
    const reps = Number(body.reps ?? 0);
    const rpe = body.rpe ? Number(body.rpe) : null;
    const setNumber = Number(body.setNumber ?? 1);

    const session = await prisma.workoutSession.findFirst({
      where: { id: sessionId, userId: user.id },
    });
    if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });

    // Check if this is a Personal Record (highest weight * reps or highest weight for exercise)
    const prevBest = await prisma.workoutSet.findFirst({
      where: {
        exerciseId,
        session: { userId: user.id, status: "completed" },
      },
      orderBy: { weight: "desc" },
    });
    const isPr = weight > 0 && (!prevBest || weight > prevBest.weight);

    const set = await prisma.workoutSet.create({
      data: {
        sessionId,
        exerciseId,
        setNumber,
        weight,
        reps,
        rpe,
        isPr,
        completed: true,
      },
    });

    if (isPr) {
      await awardXp(
        user.id,
        "Personal record",
        XP_REWARDS.PERSONAL_RECORD,
        `pr:${exerciseId}:${new Date().toISOString().slice(0, 10)}`
      );
    }

    return NextResponse.json({ set, isPr });
  }

  if (action === "finish") {
    const sessionId = String(body.sessionId);
    const durationSeconds = Number(body.durationSeconds ?? 0);
    const session = await prisma.workoutSession.findFirst({
      where: { id: sessionId, userId: user.id },
      include: { sets: { include: { exercise: true } } },
    });
    if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });

    const totalVolume = session.sets.reduce((sum, s) => sum + s.weight * s.reps, 0);
    const totalReps = session.sets.reduce((sum, s) => sum + s.reps, 0);
    const weightKg = user.profile?.weightKg ?? 72;
    const mins = Math.max(5, Math.round(durationSeconds / 60));
    const estimatedCals = Math.round((5.0 * 3.5 * weightKg * mins) / 200);

    const xpRes = await awardXp(
      user.id,
      "Complete workout",
      XP_REWARDS.COMPLETE_WORKOUT,
      `workout:${sessionId}`
    );

    const updated = await prisma.workoutSession.update({
      where: { id: sessionId },
      data: {
        status: "completed",
        endedAt: new Date(),
        durationSeconds,
        totalVolume,
        totalReps,
        estimatedCals,
        xpEarned: xpRes.awarded ? XP_REWARDS.COMPLETE_WORKOUT : 0,
      },
      include: { sets: { include: { exercise: true } } },
    });

    // Unlock "first-workout" achievement
    const firstAch = await prisma.achievement.findUnique({ where: { key: "first-workout" } });
    if (firstAch) {
      await prisma.userAchievement.upsert({
        where: { userId_achievementId: { userId: user.id, achievementId: firstAch.id } },
        update: {},
        create: { userId: user.id, achievementId: firstAch.id },
      });
    }

    return NextResponse.json({ session: updated, xp: xpRes });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
