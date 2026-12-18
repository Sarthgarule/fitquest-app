import { NextResponse } from "next/server";
import { clearSessionCookie, getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  if (body.name) {
    await prisma.user.update({
      where: { id: user.id },
      data: { name: String(body.name).trim() },
    });
  }

  if (body.profile) {
    const p = body.profile;
    await prisma.userProfile.upsert({
      where: { userId: user.id },
      update: {
        age: p.age !== undefined ? (p.age ? Number(p.age) : null) : undefined,
        heightCm: p.heightCm !== undefined ? (p.heightCm ? Number(p.heightCm) : null) : undefined,
        weightKg: p.weightKg !== undefined ? (p.weightKg ? Number(p.weightKg) : null) : undefined,
        unitSystem: p.unitSystem,
        theme: p.theme,
        reducedMotion: p.reducedMotion,
        highContrast: p.highContrast,
        largeText: p.largeText,
        publicProfile: p.publicProfile,
        shareAchievements: p.shareAchievements,
        hydrationTargetMl: p.hydrationTargetMl ? Number(p.hydrationTargetMl) : undefined,
        sleepTargetHours: p.sleepTargetHours ? Number(p.sleepTargetHours) : undefined,
        quietHoursStart: p.quietHoursStart,
        quietHoursEnd: p.quietHoursEnd,
        dashboardConfig: p.dashboardConfig ? JSON.stringify(p.dashboardConfig) : undefined,
      },
      create: {
        userId: user.id,
      },
    });
  }

  if (body.nutritionTarget) {
    const nt = body.nutritionTarget;
    await prisma.nutritionTarget.upsert({
      where: { userId: user.id },
      update: {
        calories: Number(nt.calories ?? 2200),
        protein: Number(nt.protein ?? 150),
        carbs: Number(nt.carbs ?? 230),
        fat: Number(nt.fat ?? 70),
        fiber: Number(nt.fiber ?? 30),
      },
      create: {
        userId: user.id,
        calories: Number(nt.calories ?? 2200),
        protein: Number(nt.protein ?? 150),
        carbs: Number(nt.carbs ?? 230),
        fat: Number(nt.fat ?? 70),
        fiber: Number(nt.fiber ?? 30),
      },
    });
  }

  return NextResponse.json({ ok: true });
}

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const format = searchParams.get("export");
  if (!format) return NextResponse.json({ error: "Specify export=json or export=csv" }, { status: 400 });

  const [meals, workouts, activities, measurements, recovery] = await Promise.all([
    prisma.mealLog.findMany({ where: { userId: user.id } }),
    prisma.workoutSession.findMany({ where: { userId: user.id }, include: { sets: true } }),
    prisma.activityLog.findMany({ where: { userId: user.id } }),
    prisma.bodyMeasurement.findMany({ where: { userId: user.id } }),
    prisma.sleepRecoveryLog.findMany({ where: { userId: user.id } }),
  ]);

  if (format === "csv") {
    const rows = [
      "Category,Date,Detail,Value",
      ...meals.map((m) => `Meal,${m.date},"${m.foodName.replace(/"/g, '""')}",${m.calories} kcal`),
      ...workouts.map((w) => `Workout,${w.startedAt.toISOString().slice(0, 10)},"${w.name.replace(/"/g, '""')}",${w.totalVolume} kg`),
      ...activities.map((a) => `Activity,${a.date},${a.type},${a.caloriesBurned} kcal`),
      ...measurements.map((m) => `Measurement,${m.date},Weight,${m.weightKg ?? ""}`),
    ].join("\n");

    return new NextResponse(rows, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": 'attachment; filename="fitquest-export.csv"',
      },
    });
  }

  return new NextResponse(
    JSON.stringify({ user: { name: user.name, email: user.email, xp: user.xp, level: user.level }, meals, workouts, activities, measurements, recovery }, null, 2),
    {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": 'attachment; filename="fitquest-export.json"',
      },
    }
  );
}

export async function DELETE() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await prisma.user.delete({ where: { id: user.id } });
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
