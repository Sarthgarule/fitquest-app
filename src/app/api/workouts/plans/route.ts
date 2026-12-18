import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureGlobalSeeded } from "@/lib/db-seed";
import { WORKOUT_TEMPLATES } from "@/lib/seed-data";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await ensureGlobalSeeded();

  const plans = await prisma.workoutPlan.findMany({
    where: { userId: user.id },
    include: {
      exercises: {
        include: { exercise: true },
        orderBy: { orderIndex: "asc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ plans, templates: WORKOUT_TEMPLATES });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await ensureGlobalSeeded();
  const body = await req.json();
  const action = body.action as string | undefined;

  if (action === "from_template") {
    const tpl = WORKOUT_TEMPLATES.find((t) => t.key === body.templateKey);
    if (!tpl) return NextResponse.json({ error: "Template not found" }, { status: 404 });

    const exercises = await prisma.exercise.findMany({
      where: { slug: { in: tpl.exercises } },
    });

    const plan = await prisma.workoutPlan.create({
      data: {
        userId: user.id,
        name: tpl.name,
        templateKey: tpl.key,
        description: tpl.description,
        scheduledDays: JSON.stringify(tpl.days),
      },
    });

    for (let i = 0; i < tpl.exercises.length; i++) {
      const ex = exercises.find((e) => e.slug === tpl.exercises[i]);
      if (ex) {
        await prisma.workoutPlanExercise.create({
          data: {
            planId: plan.id,
            exerciseId: ex.id,
            orderIndex: i,
            targetSets: ex.suggestedSets,
            targetReps: ex.suggestedReps,
            restSeconds: 90,
          },
        });
      }
    }

    const full = await prisma.workoutPlan.findUnique({
      where: { id: plan.id },
      include: { exercises: { include: { exercise: true }, orderBy: { orderIndex: "asc" } } },
    });
    return NextResponse.json({ plan: full });
  }

  if (action === "duplicate" && body.planId) {
    const orig = await prisma.workoutPlan.findFirst({
      where: { id: String(body.planId), userId: user.id },
      include: { exercises: true },
    });
    if (!orig) return NextResponse.json({ error: "Plan not found" }, { status: 404 });

    const copy = await prisma.workoutPlan.create({
      data: {
        userId: user.id,
        name: `${orig.name} (Copy)`,
        templateKey: orig.templateKey,
        description: orig.description,
        scheduledDays: orig.scheduledDays,
        notes: orig.notes,
      },
    });

    for (const ex of orig.exercises) {
      await prisma.workoutPlanExercise.create({
        data: {
          planId: copy.id,
          exerciseId: ex.exerciseId,
          orderIndex: ex.orderIndex,
          targetSets: ex.targetSets,
          targetReps: ex.targetReps,
          targetWeight: ex.targetWeight,
          restSeconds: ex.restSeconds,
          notes: ex.notes,
        },
      });
    }

    const full = await prisma.workoutPlan.findUnique({
      where: { id: copy.id },
      include: { exercises: { include: { exercise: true }, orderBy: { orderIndex: "asc" } } },
    });
    return NextResponse.json({ plan: full });
  }

  const name = String(body.name ?? "").trim();
  if (!name) return NextResponse.json({ error: "Plan name is required" }, { status: 400 });

  const scheduledDays = Array.isArray(body.scheduledDays) ? body.scheduledDays : ["Mon", "Wed", "Fri"];
  const exercisesInput: { exerciseId: string; targetSets?: number; targetReps?: string; targetWeight?: number; restSeconds?: number }[] =
    Array.isArray(body.exercises) ? body.exercises : [];

  const plan = await prisma.workoutPlan.create({
    data: {
      userId: user.id,
      name,
      description: body.description ? String(body.description) : null,
      scheduledDays: JSON.stringify(scheduledDays),
      notes: body.notes ? String(body.notes) : null,
    },
  });

  for (let i = 0; i < exercisesInput.length; i++) {
    const item = exercisesInput[i];
    await prisma.workoutPlanExercise.create({
      data: {
        planId: plan.id,
        exerciseId: item.exerciseId,
        orderIndex: i,
        targetSets: item.targetSets ?? 3,
        targetReps: item.targetReps ?? "10",
        targetWeight: item.targetWeight ?? null,
        restSeconds: item.restSeconds ?? 90,
      },
    });
  }

  const full = await prisma.workoutPlan.findUnique({
    where: { id: plan.id },
    include: { exercises: { include: { exercise: true }, orderBy: { orderIndex: "asc" } } },
  });
  return NextResponse.json({ plan: full });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const planId = String(body.id ?? "");
  const existing = await prisma.workoutPlan.findFirst({
    where: { id: planId, userId: user.id },
  });
  if (!existing) return NextResponse.json({ error: "Plan not found" }, { status: 404 });

  await prisma.workoutPlan.update({
    where: { id: planId },
    data: {
      name: body.name ? String(body.name) : existing.name,
      description: body.description !== undefined ? body.description : existing.description,
      scheduledDays: Array.isArray(body.scheduledDays)
        ? JSON.stringify(body.scheduledDays)
        : existing.scheduledDays,
      notes: body.notes !== undefined ? body.notes : existing.notes,
    },
  });

  if (Array.isArray(body.exercises)) {
    await prisma.workoutPlanExercise.deleteMany({ where: { planId } });
    for (let i = 0; i < body.exercises.length; i++) {
      const item = body.exercises[i];
      await prisma.workoutPlanExercise.create({
        data: {
          planId,
          exerciseId: item.exerciseId,
          orderIndex: i,
          targetSets: Number(item.targetSets ?? 3),
          targetReps: String(item.targetReps ?? "10"),
          targetWeight: item.targetWeight ? Number(item.targetWeight) : null,
          restSeconds: Number(item.restSeconds ?? 90),
        },
      });
    }
  }

  const full = await prisma.workoutPlan.findUnique({
    where: { id: planId },
    include: { exercises: { include: { exercise: true }, orderBy: { orderIndex: "asc" } } },
  });
  return NextResponse.json({ plan: full });
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Plan id required" }, { status: 400 });

  await prisma.workoutPlan.deleteMany({ where: { id, userId: user.id } });
  return NextResponse.json({ ok: true });
}
