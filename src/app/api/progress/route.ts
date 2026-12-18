import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getTodayDateStr } from "@/lib/utils";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const range = searchParams.get("range") || "30d";
  const daysMap: Record<string, number> = {
    "7d": 7,
    "30d": 30,
    "90d": 90,
    "6m": 180,
    "1y": 365,
    all: 3650,
  };
  const days = daysMap[range] ?? 30;
  const sinceDate = new Date();
  sinceDate.setDate(sinceDate.getDate() - days);
  const sinceStr = sinceDate.toISOString().slice(0, 10);

  const [measurements, photos, notes, sessions, meals, prs] = await Promise.all([
    prisma.bodyMeasurement.findMany({
      where: { userId: user.id, date: { gte: sinceStr } },
      orderBy: { date: "asc" },
    }),
    prisma.progressPhoto.findMany({
      where: { userId: user.id },
      orderBy: { date: "desc" },
    }),
    prisma.personalNote.findMany({
      where: { userId: user.id },
      orderBy: { date: "desc" },
      take: 30,
    }),
    prisma.workoutSession.findMany({
      where: { userId: user.id, status: "completed", startedAt: { gte: sinceDate } },
      include: { sets: { include: { exercise: true } } },
      orderBy: { startedAt: "asc" },
    }),
    prisma.mealLog.findMany({
      where: { userId: user.id, date: { gte: sinceStr } },
    }),
    prisma.workoutSet.findMany({
      where: { isPr: true, session: { userId: user.id } },
      include: { exercise: true },
      orderBy: { createdAt: "desc" },
      take: 15,
    }),
  ]);

  // Muscle group distribution
  const muscleCounts: Record<string, number> = {};
  for (const s of sessions) {
    for (const set of s.sets) {
      const m = set.exercise.muscleGroup;
      muscleCounts[m] = (muscleCounts[m] ?? 0) + 1;
    }
  }

  return NextResponse.json({
    measurements,
    photos,
    notes,
    sessions,
    meals,
    prs,
    muscleDistribution: Object.entries(muscleCounts).map(([muscle, sets]) => ({
      muscle,
      sets,
    })),
  });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const action = body.action as string;
  const date = String(body.date || getTodayDateStr());

  if (action === "measurement") {
    const m = await prisma.bodyMeasurement.create({
      data: {
        userId: user.id,
        date,
        weightKg: body.weightKg ? Number(body.weightKg) : null,
        waistCm: body.waistCm ? Number(body.waistCm) : null,
        chestCm: body.chestCm ? Number(body.chestCm) : null,
        armsCm: body.armsCm ? Number(body.armsCm) : null,
        thighsCm: body.thighsCm ? Number(body.thighsCm) : null,
        bodyFatPct: body.bodyFatPct ? Number(body.bodyFatPct) : null,
        notes: body.notes ? String(body.notes) : null,
      },
    });
    if (body.weightKg) {
      await prisma.userProfile.updateMany({
        where: { userId: user.id },
        data: { weightKg: Number(body.weightKg) },
      });
    }
    return NextResponse.json({ measurement: m });
  }

  if (action === "photo") {
    const imageUrl = String(body.imageUrl || "");
    if (!imageUrl.startsWith("data:image/")) {
      return NextResponse.json({ error: "Valid image upload required" }, { status: 400 });
    }
    const photo = await prisma.progressPhoto.create({
      data: {
        userId: user.id,
        date,
        imageUrl,
        angle: String(body.angle || "front"),
        notes: body.notes ? String(body.notes) : null,
      },
    });
    return NextResponse.json({ photo });
  }

  if (action === "note") {
    const note = await prisma.personalNote.create({
      data: {
        userId: user.id,
        date,
        mood: String(body.mood || "focused"),
        title: String(body.title || "Daily Reflection"),
        content: String(body.content || ""),
      },
    });
    return NextResponse.json({ note });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const photoId = searchParams.get("photoId");
  const noteId = searchParams.get("noteId");

  if (photoId) {
    await prisma.progressPhoto.deleteMany({ where: { id: photoId, userId: user.id } });
  }
  if (noteId) {
    await prisma.personalNote.deleteMany({ where: { id: noteId, userId: user.id } });
  }
  return NextResponse.json({ ok: true });
}
