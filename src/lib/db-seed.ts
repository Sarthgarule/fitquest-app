import { prisma } from "./prisma";
import {
  BUILTIN_FOODS,
  DEFAULT_HABITS,
  SEED_ACHIEVEMENTS,
  SEED_EXERCISES,
  SEED_QUESTS,
} from "./seed-data";

let seededGlobal = false;

export async function ensureGlobalSeeded() {
  if (seededGlobal) return;

  const exCount = await prisma.exercise.count();
  if (exCount === 0) {
    for (const ex of SEED_EXERCISES) {
      await prisma.exercise.upsert({
        where: { slug: ex.slug },
        update: {},
        create: {
          slug: ex.slug,
          name: ex.name,
          muscleGroup: ex.muscleGroup,
          secondaryMuscles: JSON.stringify(ex.secondaryMuscles),
          equipment: ex.equipment,
          difficulty: ex.difficulty,
          instructions: JSON.stringify(ex.instructions),
          breathing: ex.breathing,
          mistakes: JSON.stringify(ex.mistakes),
          suggestedSets: ex.suggestedSets,
          suggestedReps: ex.suggestedReps,
          animationKey: ex.animationKey,
        },
      });
    }
  }

  const achCount = await prisma.achievement.count();
  if (achCount === 0) {
    for (const a of SEED_ACHIEVEMENTS) {
      await prisma.achievement.upsert({
        where: { key: a.key },
        update: {},
        create: a,
      });
    }
  }

  const questCount = await prisma.quest.count();
  if (questCount === 0) {
    for (const q of SEED_QUESTS) {
      await prisma.quest.upsert({
        where: { key: q.key },
        update: {},
        create: q,
      });
    }
  }

  const foodCount = await prisma.foodItem.count({ where: { source: "builtin" } });
  if (foodCount === 0) {
    await prisma.foodItem.createMany({
      data: BUILTIN_FOODS.map((f) => ({
        ...f,
        source: "builtin",
      })),
    });
  }

  seededGlobal = true;
}

export async function initializeUserDefaults(userId: string) {
  await ensureGlobalSeeded();

  const habitCount = await prisma.habit.count({ where: { userId } });
  if (habitCount === 0) {
    await prisma.habit.createMany({
      data: DEFAULT_HABITS.map((h, idx) => ({
        userId,
        title: h.title,
        icon: h.icon,
        timeOfDay: h.timeOfDay,
        targetValue: h.targetValue,
        orderIndex: idx,
      })),
    });
  }
}
