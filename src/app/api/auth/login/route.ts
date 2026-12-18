import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, setSessionCookie, verifyPassword } from "@/lib/auth";
import { ensureGlobalSeeded } from "@/lib/db-seed";

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "local";
    if (!checkRateLimit(`login:${ip}`, 15, 60_000)) {
      return NextResponse.json({ error: "Too many login attempts. Please wait a minute." }, { status: 429 });
    }

    await ensureGlobalSeeded();

    const body = await req.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    await setSessionCookie(user.id);

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        onboardingDone: user.onboardingDone,
        xp: user.xp,
        level: user.level,
        rank: user.rank,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Sign in failed." }, { status: 500 });
  }
}
