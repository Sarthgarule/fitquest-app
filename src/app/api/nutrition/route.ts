import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { awardXp, XP_REWARDS } from "@/lib/gamification";
import { getTodayDateStr } from "@/lib/utils";
import { ensureGlobalSeeded } from "@/lib/db-seed";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await ensureGlobalSeeded();
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date") || getTodayDateStr();
  const q = searchParams.get("q")?.trim();

  const [meals, target, foods, recipes, grocery] = await Promise.all([
    prisma.mealLog.findMany({ where: { userId: user.id, date }, orderBy: { createdAt: "asc" } }),
    prisma.nutritionTarget.findUnique({ where: { userId: user.id } }),
    prisma.foodItem.findMany({
      where: { OR: [{ userId: null }, { userId: user.id }] },
      orderBy: { name: "asc" },
    }),
    prisma.recipe.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } }),
    prisma.groceryItem.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } }),
  ]);

  let usdaResults: unknown[] = [];
  if (q && process.env.USDA_API_KEY) {
    try {
      const res = await fetch(
        `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${process.env.USDA_API_KEY}&query=${encodeURIComponent(q)}&pageSize=6`
      );
      if (res.ok) {
        const json = await res.json();
        usdaResults = (json.foods ?? []).map((f: Record<string, unknown>) => {
          const nutrients = (f.foodNutrients as { nutrientName: string; value: number }[]) ?? [];
          const getN = (name: string) =>
            nutrients.find((n) => n.nutrientName.toLowerCase().includes(name))?.value ?? 0;
          return {
            id: `usda-${f.fdcId}`,
            name: f.description,
            servingSize: 100,
            servingUnit: "g",
            calories: Math.round(getN("energy")),
            protein: Math.round(getN("protein")),
            carbs: Math.round(getN("carbohydrate")),
            fat: Math.round(getN("total lipid")),
            fiber: Math.round(getN("fiber")),
            source: "usda",
          };
        });
      }
    } catch {
      // ignore USDA network errors
    }
  }

  return NextResponse.json({
    date,
    meals,
    target: target ?? { calories: 2200, protein: 150, carbs: 230, fat: 70, fiber: 30 },
    foods: q
      ? foods.filter((f) => f.name.toLowerCase().includes(q.toLowerCase()))
      : foods,
    usdaResults,
    usdaConfigured: Boolean(process.env.USDA_API_KEY),
    recipes,
    grocery,
  });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const action = body.action as string;

  if (action === "log_meal") {
    const date = String(body.date || getTodayDateStr());
    const mealType = String(body.mealType || "breakfast");
    const foodName = String(body.foodName || "").trim();
    if (!foodName) return NextResponse.json({ error: "Food name is required" }, { status: 400 });

    const meal = await prisma.mealLog.create({
      data: {
        userId: user.id,
        date,
        mealType,
        foodName,
        servings: Number(body.servings ?? 1),
        servingLabel: String(body.servingLabel || "1 serving"),
        calories: Number(body.calories ?? 0),
        protein: Number(body.protein ?? 0),
        carbs: Number(body.carbs ?? 0),
        fat: Number(body.fat ?? 0),
        fiber: Number(body.fiber ?? 0),
        sugar: Number(body.sugar ?? 0),
        sodiumMg: Number(body.sodiumMg ?? 0),
      },
    });

    const xpRes = await awardXp(
      user.id,
      "Log meal",
      XP_REWARDS.LOG_MEAL,
      `meal:${date}:${mealType}`
    );

    return NextResponse.json({ meal, xp: xpRes });
  }

  if (action === "custom_food") {
    const name = String(body.name || "").trim();
    if (!name) return NextResponse.json({ error: "Food name required" }, { status: 400 });
    const food = await prisma.foodItem.create({
      data: {
        userId: user.id,
        name,
        servingSize: Number(body.servingSize ?? 100),
        servingUnit: String(body.servingUnit || "g"),
        calories: Number(body.calories ?? 0),
        protein: Number(body.protein ?? 0),
        carbs: Number(body.carbs ?? 0),
        fat: Number(body.fat ?? 0),
        fiber: Number(body.fiber ?? 0),
        source: "custom",
      },
    });
    return NextResponse.json({ food });
  }

  if (action === "update_targets") {
    const target = await prisma.nutritionTarget.upsert({
      where: { userId: user.id },
      update: {
        calories: Number(body.calories ?? 2200),
        protein: Number(body.protein ?? 150),
        carbs: Number(body.carbs ?? 230),
        fat: Number(body.fat ?? 70),
        fiber: Number(body.fiber ?? 30),
      },
      create: {
        userId: user.id,
        calories: Number(body.calories ?? 2200),
        protein: Number(body.protein ?? 150),
        carbs: Number(body.carbs ?? 230),
        fat: Number(body.fat ?? 70),
        fiber: Number(body.fiber ?? 30),
      },
    });
    return NextResponse.json({ target });
  }

  if (action === "add_grocery") {
    const item = await prisma.groceryItem.create({
      data: {
        userId: user.id,
        name: String(body.name || "").trim(),
        category: String(body.category || "Produce"),
        quantity: String(body.quantity || "1"),
      },
    });
    return NextResponse.json({ item });
  }

  if (action === "toggle_grocery") {
    const id = String(body.id);
    const existing = await prisma.groceryItem.findFirst({ where: { id, userId: user.id } });
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const item = await prisma.groceryItem.update({
      where: { id },
      data: { checked: !existing.checked },
    });
    return NextResponse.json({ item });
  }

  if (action === "add_recipe") {
    const recipe = await prisma.recipe.create({
      data: {
        userId: user.id,
        name: String(body.name || "").trim(),
        ingredients: JSON.stringify(body.ingredients ?? []),
        servings: Number(body.servings ?? 1),
        calories: Number(body.calories ?? 0),
        protein: Number(body.protein ?? 0),
        carbs: Number(body.carbs ?? 0),
        fat: Number(body.fat ?? 0),
        instructions: body.instructions ? String(body.instructions) : null,
      },
    });
    return NextResponse.json({ recipe });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const mealId = searchParams.get("mealId");
  const groceryId = searchParams.get("groceryId");

  if (mealId) {
    await prisma.mealLog.deleteMany({ where: { id: mealId, userId: user.id } });
  }
  if (groceryId) {
    await prisma.groceryItem.deleteMany({ where: { id: groceryId, userId: user.id } });
  }
  return NextResponse.json({ ok: true });
}
