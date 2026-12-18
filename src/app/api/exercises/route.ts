import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureGlobalSeeded } from "@/lib/db-seed";

export async function GET(req: Request) {
  await ensureGlobalSeeded();
  const user = await getSessionUser();
  const { searchParams } = new URL(req.url);
  const muscle = searchParams.get("muscle");
  const q = searchParams.get("q")?.trim().toLowerCase();

  const exercises = await prisma.exercise.findMany({
    where: muscle && muscle !== "all" ? { muscleGroup: muscle } : undefined,
    orderBy: { name: "asc" },
  });

  const favIds = new Set<string>();
  if (user) {
    const favs = await prisma.exerciseFavorite.findMany({
      where: { userId: user.id },
      select: { exerciseId: true },
    });
    favs.forEach((f) => favIds.add(f.exerciseId));
  }

  const filtered = q
    ? exercises.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.muscleGroup.toLowerCase().includes(q) ||
          e.equipment.toLowerCase().includes(q)
      )
    : exercises;

  return NextResponse.json({
    exercises: filtered.map((e) => ({
      ...e,
      secondaryMuscles: JSON.parse(e.secondaryMuscles || "[]"),
      instructions: JSON.parse(e.instructions || "[]"),
      mistakes: JSON.parse(e.mistakes || "[]"),
      isFavorite: favIds.has(e.id),
    })),
  });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const exerciseId = String(body.exerciseId ?? "");
  if (!exerciseId) return NextResponse.json({ error: "exerciseId required" }, { status: 400 });

  const existing = await prisma.exerciseFavorite.findUnique({
    where: { userId_exerciseId: { userId: user.id, exerciseId } },
  });

  if (existing) {
    await prisma.exerciseFavorite.delete({ where: { id: existing.id } });
    return NextResponse.json({ isFavorite: false });
  }

  await prisma.exerciseFavorite.create({
    data: { userId: user.id, exerciseId },
  });
  return NextResponse.json({ isFavorite: true });
}
