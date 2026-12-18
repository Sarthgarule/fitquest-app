"use client";

import React, { useEffect, useState } from "react";
import { Plus, Search, ShoppingCart, Trash2, Utensils } from "lucide-react";
import { useFitQuest } from "@/components/providers/FitQuestProvider";
import { BUILTIN_FOODS } from "@/lib/seed-data";
import { getTodayDateStr } from "@/lib/utils";

interface MealEntry {
  id: string;
  mealType: string;
  foodName: string;
  servings: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

interface GroceryEntry {
  id: string;
  name: string;
  category: string;
  quantity: string;
  checked: boolean;
}

const MEAL_GROUPS = ["breakfast", "lunch", "dinner", "snacks", "supplements"] as const;

export function NutritionView({
  isDemo = false,
  initialMeals = [],
  target = { calories: 2200, protein: 150, carbs: 230, fat: 70, fiber: 30 },
  onRefreshDashboard,
}: {
  isDemo?: boolean;
  initialMeals?: MealEntry[];
  target?: { calories: number; protein: number; carbs: number; fat: number; fiber: number };
  onRefreshDashboard?: () => void;
}) {
  const { notify, queueOfflineAction, isOnline } = useFitQuest();
  const [tab, setTab] = useState<"diary" | "grocery" | "recipes">("diary");
  const [meals, setMeals] = useState<MealEntry[]>(initialMeals);
  const [grocery, setGrocery] = useState<GroceryEntry[]>([]);
  const [searchQ, setSearchQ] = useState("");
  const [foods, setFoods] = useState(BUILTIN_FOODS);
  const [usdaConfigured, setUsdaConfigured] = useState(false);

  // Quick meal add state
  const [mealType, setMealType] = useState<string>("breakfast");
  const [foodName, setFoodName] = useState("");
  const [servings, setServings] = useState(1);
  const [calories, setCalories] = useState(250);
  const [protein, setProtein] = useState(25);
  const [carbs, setCarbs] = useState(20);
  const [fat, setFat] = useState(6);

  // Grocery add
  const [gName, setGName] = useState("");
  const [gCat, setGCat] = useState("Protein");

  useEffect(() => {
    if (isDemo) {
      setMeals(initialMeals);
      setGrocery([
        { id: "dg1", name: "Chicken Breast", category: "Protein", quantity: "1 kg", checked: false },
        { id: "dg2", name: "Greek Yogurt 0%", category: "Dairy", quantity: "2 tubs", checked: true },
        { id: "dg3", name: "Rolled Oats", category: "Grains", quantity: "500 g", checked: false },
      ]);
      return;
    }

    fetch(`/api/nutrition?date=${getTodayDateStr()}`)
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.meals)) setMeals(d.meals);
        if (Array.isArray(d.foods) && d.foods.length > 0) setFoods(d.foods);
        if (Array.isArray(d.grocery)) setGrocery(d.grocery);
        setUsdaConfigured(Boolean(d.usdaConfigured));
      })
      .catch(() => {});
  }, [isDemo, initialMeals]);

  const totals = meals.reduce(
    (acc, m) => ({
      calories: acc.calories + m.calories,
      protein: acc.protein + m.protein,
      carbs: acc.carbs + m.carbs,
      fat: acc.fat + m.fat,
      fiber: acc.fiber + (m.fiber || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
  );

  const logFood = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!foodName.trim()) return;
    const payload = {
      action: "log_meal",
      date: getTodayDateStr(),
      mealType,
      foodName,
      servings,
      calories: Math.round(calories * servings),
      protein: Math.round(protein * servings),
      carbs: Math.round(carbs * servings),
      fat: Math.round(fat * servings),
      fiber: 2,
    };

    if (isDemo) {
      setMeals((prev) => [...prev, { id: `dm-${Date.now()}`, ...payload }]);
      setFoodName("");
      notify("Meal logged! (+10 XP)", "lime");
      return;
    }

    if (!isOnline) {
      queueOfflineAction("/api/nutrition", "POST", payload);
      setMeals((prev) => [...prev, { id: `offline-${Date.now()}`, ...payload }]);
      setFoodName("");
      notify("Saved offline — will sync when connected", "cyan");
      return;
    }

    const res = await fetch("/api/nutrition", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.meal) {
      setMeals((prev) => [...prev, data.meal]);
      setFoodName("");
      notify("Meal logged! (+10 XP)", "lime");
      onRefreshDashboard?.();
    }
  };

  const quickPickFood = (f: (typeof BUILTIN_FOODS)[number]) => {
    setFoodName(f.name);
    setCalories(f.calories);
    setProtein(f.protein);
    setCarbs(f.carbs);
    setFat(f.fat);
    setServings(1);
  };

  const deleteMeal = async (id: string) => {
    if (!isDemo) await fetch(`/api/nutrition?mealId=${id}`, { method: "DELETE" });
    setMeals((prev) => prev.filter((m) => m.id !== id));
    onRefreshDashboard?.();
  };

  const addGroceryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gName.trim()) return;
    if (isDemo) {
      setGrocery((prev) => [
        { id: `dg-${Date.now()}`, name: gName, category: gCat, quantity: "1", checked: false },
        ...prev,
      ]);
      setGName("");
      return;
    }
    const res = await fetch("/api/nutrition", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add_grocery", name: gName, category: gCat, quantity: "1" }),
    });
    const data = await res.json();
    if (data.item) setGrocery((prev) => [data.item, ...prev]);
    setGName("");
  };

  const toggleGrocery = async (id: string) => {
    setGrocery((prev) => prev.map((g) => (g.id === id ? { ...g, checked: !g.checked } : g)));
    if (!isDemo) {
      await fetch("/api/nutrition", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggle_grocery", id }),
      });
    }
  };

  const remainingProtein = Math.max(0, target.protein - Math.round(totals.protein));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Nutrition &amp; Protein Tracking</h2>
          <p className="text-xs text-[var(--muted)]">
            Flexible macro tracking, food suggestions, and grocery prep.
          </p>
        </div>
        <div className="flex rounded-xl border border-[var(--border)] bg-[var(--card)] p-1 text-xs font-semibold">
          {(["diary", "grocery", "recipes"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-lg px-3.5 py-1.5 capitalize ${
                tab === t ? "bg-[#B6F536] text-[#0B0F14]" : "text-[var(--muted)]"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Macro Progress Summary */}
      <div className="fq-card p-5 grid gap-4 sm:grid-cols-4">
        {[
          { label: "Calories", val: Math.round(totals.calories), tgt: target.calories, unit: "kcal", color: "#36D9F5" },
          { label: "Protein", val: Math.round(totals.protein), tgt: target.protein, unit: "g", color: "#B6F536" },
          { label: "Carbs", val: Math.round(totals.carbs), tgt: target.carbs, unit: "g", color: "#A779FF" },
          { label: "Fat", val: Math.round(totals.fat), tgt: target.fat, unit: "g", color: "#94A3B8" },
        ].map((m) => (
          <div key={m.label} className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold">{m.label}</span>
              <span className="text-[var(--muted)]">
                {m.val} / {m.tgt} {m.unit}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg)]">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${Math.min(100, (m.val / Math.max(1, m.tgt)) * 100)}%`,
                  backgroundColor: m.color,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {tab === "diary" && (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Left: Log Food Form + Smart Suggestions */}
          <div className="space-y-4 lg:col-span-5">
            <form onSubmit={logFood} className="fq-card p-5 space-y-3">
              <h3 className="font-bold flex items-center gap-2 text-sm">
                <Utensils className="h-4 w-4 text-[#B6F536]" /> Log Food Entry
              </h3>
              <select
                value={mealType}
                onChange={(e) => setMealType(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs capitalize"
              >
                {MEAL_GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={foodName}
                onChange={(e) => setFoodName(e.target.value)}
                placeholder="Food or meal name..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-5 gap-2 text-xs">
                <div>
                  <label className="text-[10px] text-[var(--muted)]">Servings</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.25"
                    value={servings}
                    onChange={(e) => setServings(Number(e.target.value))}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2 text-center"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[var(--muted)]">Kcal</label>
                  <input
                    type="number"
                    value={calories}
                    onChange={(e) => setCalories(Number(e.target.value))}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2 text-center"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[var(--muted)]">Prot (g)</label>
                  <input
                    type="number"
                    value={protein}
                    onChange={(e) => setProtein(Number(e.target.value))}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2 text-center"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[var(--muted)]">Carb (g)</label>
                  <input
                    type="number"
                    value={carbs}
                    onChange={(e) => setCarbs(Number(e.target.value))}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2 text-center"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[var(--muted)]">Fat (g)</label>
                  <input
                    type="number"
                    value={fat}
                    onChange={(e) => setFat(Number(e.target.value))}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2 text-center"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#B6F536] py-2.5 text-xs font-bold text-[#0B0F14]"
              >
                Add to Diary
              </button>
            </form>

            {/* Quick Pick & Remaining Protein Suggestion */}
            <div className="fq-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-[#36D9F5]">
                  Quick Food Library {usdaConfigured ? "(+USDA)" : ""}
                </h4>
                {remainingProtein > 0 && (
                  <span className="text-[11px] text-[#B6F536]">
                    {remainingProtein}g protein left
                  </span>
                )}
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[var(--muted)]" />
                <input
                  type="text"
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  placeholder="Search built-in foods..."
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-2 pl-8 pr-3 text-xs"
                />
              </div>
              <div className="max-h-52 space-y-1.5 overflow-y-auto">
                {foods
                  .filter((f) => f.name.toLowerCase().includes(searchQ.toLowerCase()))
                  .map((f, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => quickPickFood(f)}
                      className="flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 px-3 py-2 text-left text-xs hover:border-[#B6F536]"
                    >
                      <span className="truncate font-medium">{f.name}</span>
                      <span className="shrink-0 text-[var(--muted)]">
                        {f.calories} kcal • {f.protein}g P
                      </span>
                    </button>
                  ))}
              </div>
            </div>
          </div>

          {/* Right: Meal Groups */}
          <div className="space-y-3 lg:col-span-7">
            {MEAL_GROUPS.map((group) => {
              const items = meals.filter((m) => m.mealType === group);
              return (
                <div key={group} className="fq-card p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold capitalize">{group}</h4>
                    <span className="text-xs text-[var(--muted)]">
                      {Math.round(items.reduce((s, x) => s + x.calories, 0))} kcal
                    </span>
                  </div>
                  {items.length === 0 ? (
                    <p className="text-xs text-[var(--muted)]">No entries yet.</p>
                  ) : (
                    items.map((m) => (
                      <div
                        key={m.id}
                        className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 px-3 py-2 text-xs"
                      >
                        <div>
                          <div className="font-semibold">{m.foodName}</div>
                          <div className="text-[var(--muted)]">
                            {m.calories} kcal • P {m.protein}g • C {m.carbs}g • F {m.fat}g
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteMeal(m.id)}
                          className="p-1 text-[var(--muted)] hover:text-red-400"
                          aria-label="Delete meal"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "grocery" && (
        <div className="fq-card p-5 space-y-4">
          <h3 className="font-bold flex items-center gap-2 text-sm">
            <ShoppingCart className="h-4 w-4 text-[#36D9F5]" /> Categorized Grocery List
          </h3>
          <form onSubmit={addGroceryItem} className="flex flex-wrap gap-2">
            <input
              type="text"
              value={gName}
              onChange={(e) => setGName(e.target.value)}
              placeholder="Add ingredient..."
              className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
            />
            <select
              value={gCat}
              onChange={(e) => setGCat(e.target.value)}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
            >
              <option>Protein</option>
              <option>Produce</option>
              <option>Dairy</option>
              <option>Grains</option>
              <option>Pantry</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-[#B6F536] px-4 py-2 text-xs font-bold text-[#0B0F14]"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </form>
          <div className="space-y-2">
            {grocery.map((g) => (
              <label
                key={g.id}
                className="flex cursor-pointer items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 px-3 py-2.5 text-xs"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={g.checked}
                    onChange={() => toggleGrocery(g.id)}
                    className="accent-[#B6F536]"
                  />
                  <span className={g.checked ? "line-through text-[var(--muted)]" : "font-medium"}>
                    {g.name}
                  </span>
                </span>
                <span className="rounded bg-[var(--card)] px-2 py-0.5 text-[10px] text-[var(--muted)]">
                  {g.category}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {tab === "recipes" && (
        <div className="fq-card p-6 space-y-3">
          <h3 className="font-bold">High-Protein Meal Prep Ideas</h3>
          <p className="text-xs text-[var(--muted)]">
            One-click add balanced prep bowls directly into today&apos;s diary.
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { name: "Overnight Protein Oats", calories: 410, protein: 35, carbs: 48, fat: 8 },
              { name: "Salmon, Rice & Greens Bowl", calories: 560, protein: 40, carbs: 48, fat: 22 },
              { name: "Tofu Stir-Fry & Quinoa", calories: 440, protein: 28, carbs: 50, fat: 14 },
            ].map((r) => (
              <div key={r.name} className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-4 space-y-2">
                <div className="font-bold text-sm">{r.name}</div>
                <div className="text-xs text-[var(--muted)]">
                  {r.calories} kcal • {r.protein}g P • {r.carbs}g C • {r.fat}g F
                </div>
                <button
                  type="button"
                  onClick={() => {
                    quickPickFood({ ...r, servingSize: 1, servingUnit: "bowl", fiber: 5, sugar: 4, sodiumMg: 120 });
                    setTab("diary");
                  }}
                  className="w-full rounded-lg bg-[#36D9F5]/15 py-1.5 text-xs font-bold text-[#36D9F5]"
                >
                  Load into Diary
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
