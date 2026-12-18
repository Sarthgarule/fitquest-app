import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ user: null, googleEnabled: Boolean(process.env.GOOGLE_CLIENT_ID) });
  }

  return NextResponse.json({
    googleEnabled: Boolean(process.env.GOOGLE_CLIENT_ID),
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      avatarUrl: user.avatarUrl,
      xp: user.xp,
      level: user.level,
      rank: user.rank,
      onboardingDone: user.onboardingDone,
      profile: user.profile,
      nutritionTarget: user.nutritionTarget,
    },
  });
}
