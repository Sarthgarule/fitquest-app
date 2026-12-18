import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureGlobalSeeded, initializeUserDefaults } from "@/lib/db-seed";
import { WORKOUT_TEMPLATES } from "@/lib/seed-data";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await ensureGlobalSeeded();
    await initializeUserDefaults(user.id);

    const body = await req.json();
    const name = body.name ? String(body.name).trim() : user.name;
    const age = body.age ? Number(body.age) : null;
    const heightCm = body.heightCm ? Number(body.heightCm) : null;
    const weightKg = body.weightKg ? Number(body.weightKg) : null;
    const experienceLevel = String(body.experienceLevel || "beginner");
    const activityLevel = String(body.activityLevel || "moderate");
    const equipment: string[] = Array.isArray(body.equipment) ? body.equipment : [];
    const trainingDays: string[] = Array.isArray(body.trainingDays) && body.trainingDays.length > 0
      ? body.trainingDays
      : ["Mon", "Wed", "Fri"];
    const dietaryPrefs: string[] = Array.isArray(body.dietaryPrefs) ? body.dietaryPrefs : [];
    const sleepTargetHours = body.sleepTargetHours ? Number(body.sleepTargetHours) : 8;
    const hydrationTargetMl = body.hydrationTargetMl ? Number(body.hydrationTargetMl) : 2500;
    const goals: string[] = Array.isArray(body.goals) && body.goals.length > 0
      ? body.goals
      : ["general_wellness"];

    // Compute balanced nutrition target based on user's weight/activity/goal
    const w = weightKg || 72;
    const h = heightCm || 175;
    const a = age || 28;
    const bmr = 10 * w + 6.25 * h - 5 * a + 5;
    const actMul =
      activityLevel === "very_active"
        ? 1.725
        : activityLevel === "active"
        ? 1.55
        : activityLevel === "light"
        ? 1.375
        : 1.2;
    let targetCalories = Math.round(bmr * actMul);
    if (goals.includes("weight_management")) targetCalories = Math.max(1500, targetCalories - 350);
    if (goals.includes("muscle_building")) targetCalories += 250;

    const protein = Math.round(w * (goals.includes("muscle_building") || goals.includes("strength") ? 2.0 : 1.6));
    const fat = Math.round((targetCalories * 0.27) / 9);
    const carbs = Math.max(80, Math.round((targetCalories - protein * 4 - fat * 9) / 4));

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { name, onboardingDone: true },
      }),
      prisma.userProfile.upsert({
        where: { userId: user.id },
        update: {
          age,
          heightCm,
          weightKg,
          experienceLevel,
          activityLevel,
          equipment: JSON.stringify(equipment),
          trainingDays: JSON.stringify(trainingDays),
          dietaryPrefs: JSON.stringify(dietaryPrefs),
          sleepTargetHours,
          hydrationTargetMl,
        },
        create: {
          userId: user.id,
          age,
          heightCm,
          weightKg,
          experienceLevel,
          activityLevel,
          equipment: JSON.stringify(equipment),
          trainingDays: JSON.stringify(trainingDays),
          dietaryPrefs: JSON.stringify(dietaryPrefs),
          sleepTargetHours,
          hydrationTargetMl,
        },
      }),
      prisma.nutritionTarget.upsert({
        where: { userId: user.id },
        update: { calories: targetCalories, protein, carbs, fat, fiber: 30 },
        create: { userId: user.id, calories: targetCalories, protein, carbs, fat, fiber: 30 },
      }),
    ]);

    // Save goals
    await prisma.fitnessGoal.deleteMany({ where: { userId: user.id } });
    for (const g of goals) {
      await prisma.fitnessGoal.create({
        data: {
          userId: user.id,
          category: g,
          title: g.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
          currentValue: 0,
          targetValue: 100,
          unit: "%",
        },
      });
    }

    // Generate suggested starter workout plan if user has none
    const existingPlans = await prisma.workoutPlan.count({ where: { userId: user.id } });
    if (existingPlans === 0) {
      const hasGym = equipment.some((e) => e.toLowerCase().includes("barbell") || e.toLowerCase().includes("gym"));
      const hasDumbbells = equipment.some((e) => e.toLowerCase().includes("dumbbell"));
      const templateKey = hasGym
        ? experienceLevel === "beginner"
          ? "beginner-gym"
          : "full-body"
        : hasDumbbells
        ? "dumbbell-only"
        : "bodyweight";

      const tpl = WORKOUT_TEMPLATES.find((t) => t.key === templateKey) ?? WORKOUT_TEMPLATES[0];
      const exercises = await prisma.exercise.findMany({
        where: { slug: { in: tpl.exercises } },
      });

      const plan = await prisma.workoutPlan.create({
        data: {
          userId: user.id,
          name: tpl.name,
          templateKey: tpl.key,
          description: tpl.description,
          scheduledDays: JSON.stringify(trainingDays),
          isActive: true,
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
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Onboarding error:", err);
    return NextResponse.json({ error: "Failed to save onboarding preferences." }, { status: 500 });
  }
}
