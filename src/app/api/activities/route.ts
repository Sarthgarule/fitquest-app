import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { awardXp, XP_REWARDS } from "@/lib/gamification";
import { estimateActivityCalories, getTodayDateStr } from "@/lib/utils";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const today = getTodayDateStr();
  const [activities, hydrationLogs] = await Promise.all([
    prisma.activityLog.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 40,
    }),
    prisma.hydrationLog.findMany({
      where: { userId: user.id, date: today },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const hydrationTodayMl = hydrationLogs.reduce((s, h) => s + h.amountMl, 0);

  return NextResponse.json({
    activities,
    hydrationTodayMl,
    hydrationTargetMl: user.profile?.hydrationTargetMl ?? 2500,
    hydrationLogs,
  });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const action = body.action as string;
  const today = getTodayDateStr();

  if (action === "hydration") {
    const amountMl = Math.max(50, Math.min(3000, Number(body.amountMl ?? 250)));
    const log = await prisma.hydrationLog.create({
      data: { userId: user.id, date: today, amountMl },
    });

    const totalToday = await prisma.hydrationLog.aggregate({
      where: { userId: user.id, date: today },
      _sum: { amountMl: true },
    });
    const totalMl = totalToday._sum.amountMl ?? 0;
    const targetMl = user.profile?.hydrationTargetMl ?? 2500;

    let xpRes = null;
    if (totalMl >= targetMl) {
      xpRes = await awardXp(
        user.id,
        "Hydration goal",
        XP_REWARDS.HYDRATION_GOAL,
        `hydration:${today}`
      );
    }

    return NextResponse.json({ log, hydrationTodayMl: totalMl, xp: xpRes });
  }

  // Log physical activity
  const type = String(body.type || "walking");
  const durationMinutes = Math.max(1, Number(body.durationMinutes ?? 30));
  const intensity = String(body.intensity || "moderate");
  const weightKg = body.weightKg ? Number(body.weightKg) : user.profile?.weightKg ?? 72;
  const caloriesBurned = estimateActivityCalories(type, durationMinutes, intensity, weightKg);

  const activity = await prisma.activityLog.create({
    data: {
      userId: user.id,
      date: String(body.date || today),
      type,
      durationMinutes,
      intensity,
      distanceKm: body.distanceKm ? Number(body.distanceKm) : null,
      steps: body.steps ? Number(body.steps) : null,
      caloriesBurned,
      notes: body.notes ? String(body.notes) : null,
    },
  });

  return NextResponse.json({ activity });
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (id) {
    await prisma.activityLog.deleteMany({ where: { id, userId: user.id } });
  }
  return NextResponse.json({ ok: true });
}
