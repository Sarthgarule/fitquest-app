import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getTodayDateStr } from "@/lib/utils";

export async function POST(req: Request) {
  const user = await getSessionUser();
  const body = await req.json();
  const prompt = String(body.prompt ?? "").trim();
  const isDemo = Boolean(body.isDemo);

  if (!prompt) {
    return NextResponse.json({ error: "Please enter a question." }, { status: 400 });
  }

  let contextSummary = "";
  if (user && !isDemo) {
    const today = getTodayDateStr();
    const [meals, sessions, plans, target, recovery] = await Promise.all([
      prisma.mealLog.findMany({ where: { userId: user.id, date: today } }),
      prisma.workoutSession.findMany({
        where: { userId: user.id, status: "completed" },
        orderBy: { startedAt: "desc" },
        take: 5,
      }),
      prisma.workoutPlan.findMany({
        where: { userId: user.id },
        include: { exercises: { include: { exercise: true } } },
      }),
      prisma.nutritionTarget.findUnique({ where: { userId: user.id } }),
      prisma.sleepRecoveryLog.findUnique({ where: { userId_date: { userId: user.id, date: today } } }),
    ]);

    const cals = Math.round(meals.reduce((s, m) => s + m.calories, 0));
    const protein = Math.round(meals.reduce((s, m) => s + m.protein, 0));
    const pTarget = target?.protein ?? 150;
    const cTarget = target?.calories ?? 2200;

    contextSummary = `User: ${user.name}, Level ${user.level} (${user.rank}), Today Calories: ${cals}/${cTarget} kcal, Protein: ${protein}/${pTarget}g, Completed recent workouts: ${sessions.length}, Active plans: ${plans.map((p) => p.name).join(", ") || "None"}, Today recovery score: ${recovery?.recoveryScore ?? "Not logged"}.`;
  } else {
    contextSummary = "Demo Mode User: Alex Rivera, Level 5 Athlete, Target 2450 kcal / 175g protein, Currently at 1265 kcal / 115g protein, Recovery score 86/100.";
  }

  // If GEMINI_API_KEY is configured, call Gemini API
  if (process.env.GEMINI_API_KEY) {
    try {
      const apiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: {
              parts: [
                {
                  text: `You are FitQuest Coach, an encouraging, practical, evidence-based personal fitness and nutrition assistant. Use only the authorized user context provided below. Never give medical diagnoses. Keep responses concise, structured, and actionable. If suggesting a workout change, note it as a draft requiring user confirmation.\n\nAuthorized User Context:\n${contextSummary}`,
                },
              ],
            },
            contents: [{ role: "user", parts: [{ text: prompt }] }],
          }),
        }
      );
      if (apiRes.ok) {
        const json = await apiRes.json();
        const reply = json.candidates?.[0]?.content?.parts?.[0]?.text;
        if (reply) {
          return NextResponse.json({ reply, source: "gemini" });
        }
      }
    } catch {
      // fall through to built-in coach
    }
  }

  // Built-in data-grounded FitQuest Coach fallback
  const q = prompt.toLowerCase();
  let reply = "";

  if (q.includes("protein") || q.includes("macro") || q.includes("meal") || q.includes("eat")) {
    reply = `Based on your profile (${contextSummary}), here are easy ways to close your protein gap without overshooting calories:\n\n1. **Greek Yogurt Bowl (17g protein, 100 kcal)** + 1 scoop whey (26g protein, 120 kcal) = **43g protein**.\n2. **Grilled Chicken Breast 150g** gives **46g protein** for just 248 kcal.\n3. **Cottage Cheese or Firm Tofu** makes a great evening snack.\n\nTip: Aim for 25–40g protein per meal across 3–4 feedings.`;
  } else if (q.includes("train today") || q.includes("workout") || q.includes("beginner")) {
    reply = `Looking at your current status (${contextSummary}):\n\n**Draft Workout Suggestion (confirm before saving):**\n- **Barbell Back Squat or Goblet Squat**: 3 sets × 8–10 reps\n- **Barbell Bench Press or Push-Up**: 3 sets × 8–12 reps\n- **Lat Pulldown or Pull-Up**: 3 sets × 8–10 reps\n- **Overhead Shoulder Press**: 3 sets × 10 reps\n- **Forearm Plank**: 3 sets × 45s\n\nWould you like to open the **Workout Planner** to save this as a custom plan?`;
  } else if (q.includes("progress") || q.includes("strength") || q.includes("pr")) {
    reply = `Here is your snapshot (${contextSummary}):\n\n- Keep tracking your sets with RPE/RIR in **Live Workout Mode** so FitQuest automatically detects Personal Records (+50 XP).\n- Aim to add 1–2 reps or 2.5 kg when you complete all target sets cleanly.\n- Check the **Progress** page for 7-day, 30-day, and 90-day strength and volume charts.`;
  } else if (q.includes("routine") || q.includes("sleep") || q.includes("recovery")) {
    reply = `To optimize tomorrow's routine (${contextSummary}):\n\n- **Morning**: Hydrate 500 ml within 30 minutes of waking + 5–10 min mobility flow.\n- **Afternoon**: Schedule your main training session or an 8,000-step walk.\n- **Night**: Set a consistent wind-down 45 minutes before your target bedtime for 7.5–8.5 hours of sleep.`;
  } else {
    reply = `I'm FitQuest Coach! Here is your current snapshot:\n${contextSummary}\n\nYou can ask me:\n- *"What should I train today?"*\n- *"How can I reach my protein target?"*\n- *"Show my strength progress"*\n- *"Help me plan tomorrow's routine"*\n\nNote: I provide general fitness & wellness guidance only (not medical advice) and never modify your saved records without your confirmation.`;
  }

  return NextResponse.json({ reply, source: "builtin" });
}
