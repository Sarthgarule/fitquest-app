import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { awardXp, XP_REWARDS } from "@/lib/gamification";
import { getTodayDateStr } from "@/lib/utils";
import { initializeUserDefaults } from "@/lib/db-seed";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await initializeUserDefaults(user.id);
  const today = getTodayDateStr();

  const [habits, completions] = await Promise.all([
    prisma.habit.findMany({ where: { userId: user.id }, orderBy: { orderIndex: "asc" } }),
    prisma.habitCompletion.findMany({ where: { userId: user.id, date: today, completed: true } }),
  ]);

  const doneSet = new Set(completions.map((c) => c.habitId));

  return NextResponse.json({
    habits: habits.map((h) => ({
      ...h,
      completedToday: doneSet.has(h.id),
    })),
  });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const action = body.action as string;
  const today = getTodayDateStr();

  if (action === "toggle") {
    const habitId = String(body.habitId);
    const existing = await prisma.habitCompletion.findUnique({
      where: { habitId_date: { habitId, date: today } },
    });

    if (existing) {
      await prisma.habitCompletion.delete({ where: { id: existing.id } });
      return NextResponse.json({ completedToday: false });
    }

    await prisma.habitCompletion.create({
      data: { userId: user.id, habitId, date: today, completed: true },
    });

    // Daily check-in XP on first habit of the day
    const xpCheckin = await awardXp(
      user.id,
      "Daily check-in",
      XP_REWARDS.DAILY_CHECKIN,
      `checkin:${today}`
    );

    // Check if all active habits are done
    const activeHabits = await prisma.habit.count({ where: { userId: user.id, paused: false } });
    const doneToday = await prisma.habitCompletion.count({
      where: { userId: user.id, date: today, completed: true },
    });

    let xpAll = null;
    if (activeHabits > 0 && doneToday >= activeHabits) {
      xpAll = await awardXp(
        user.id,
        "Planned habits completed",
        XP_REWARDS.PLANNED_HABITS,
        `habits-all:${today}`
      );
    }

    return NextResponse.json({ completedToday: true, xp: xpAll?.awarded ? xpAll : xpCheckin });
  }

  if (action === "create") {
    const title = String(body.title || "").trim();
    if (!title) return NextResponse.json({ error: "Title required" }, { status: 400 });
    const count = await prisma.habit.count({ where: { userId: user.id } });
    const habit = await prisma.habit.create({
      data: {
        userId: user.id,
        title,
        icon: String(body.icon || "check"),
        timeOfDay: String(body.timeOfDay || "morning"),
        targetValue: body.targetValue ? String(body.targetValue) : null,
        reminderTime: body.reminderTime ? String(body.reminderTime) : null,
        orderIndex: count,
      },
    });
    return NextResponse.json({ habit });
  }

  if (action === "pause") {
    const habitId = String(body.habitId);
    const h = await prisma.habit.findFirst({ where: { id: habitId, userId: user.id } });
    if (!h) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const updated = await prisma.habit.update({
      where: { id: habitId },
      data: { paused: !h.paused },
    });
    return NextResponse.json({ habit: updated });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (id) {
    await prisma.habit.deleteMany({ where: { id, userId: user.id } });
  }
  return NextResponse.json({ ok: true });
}
