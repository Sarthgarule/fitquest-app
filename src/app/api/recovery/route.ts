import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getTodayDateStr } from "@/lib/utils";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const logs = await prisma.sleepRecoveryLog.findMany({
    where: { userId: user.id },
    orderBy: { date: "desc" },
    take: 30,
  });

  return NextResponse.json({ logs });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const date = String(body.date || getTodayDateStr());
  const durationHours = Number(body.durationHours ?? 7.5);
  const sleepQuality = Number(body.sleepQuality ?? 4);
  const energy = Number(body.energy ?? 4);
  const stress = Number(body.stress ?? 2);
  const soreness = Number(body.soreness ?? 2);
  const motivation = Number(body.motivation ?? 4);

  // Wellness estimate formula (0-100)
  const sleepPart = Math.min(1, durationHours / 8) * 35;
  const qualityPart = (sleepQuality / 5) * 20;
  const energyPart = (energy / 5) * 20;
  const stressPart = ((6 - stress) / 5) * 15;
  const sorenessPart = ((6 - soreness) / 5) * 10;
  const recoveryScore = Math.min(
    100,
    Math.max(15, Math.round(sleepPart + qualityPart + energyPart + stressPart + sorenessPart))
  );

  const log = await prisma.sleepRecoveryLog.upsert({
    where: { userId_date: { userId: user.id, date } },
    update: {
      bedtime: String(body.bedtime || "23:00"),
      wakeTime: String(body.wakeTime || "07:00"),
      durationHours,
      sleepQuality,
      energy,
      stress,
      soreness,
      motivation,
      recoveryScore,
      notes: body.notes ? String(body.notes) : null,
    },
    create: {
      userId: user.id,
      date,
      bedtime: String(body.bedtime || "23:00"),
      wakeTime: String(body.wakeTime || "07:00"),
      durationHours,
      sleepQuality,
      energy,
      stress,
      soreness,
      motivation,
      recoveryScore,
      notes: body.notes ? String(body.notes) : null,
    },
  });

  return NextResponse.json({ log });
}
