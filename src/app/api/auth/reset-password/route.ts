import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const action = body.action as string;

    if (action === "request") {
      const email = String(body.email ?? "").trim().toLowerCase();
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        return NextResponse.json({
          message: "If an account exists for that email, a reset token has been generated.",
        });
      }
      const token = crypto.randomBytes(16).toString("hex");
      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          token,
          expiresAt: new Date(Date.now() + 1000 * 60 * 30),
        },
      });
      return NextResponse.json({
        message: "Password reset token generated.",
        // Shown in local/dev mode when no email provider is configured
        devToken: process.env.NODE_ENV !== "production" ? token : undefined,
      });
    }

    if (action === "confirm") {
      const token = String(body.token ?? "").trim();
      const newPassword = String(body.newPassword ?? "");
      if (newPassword.length < 6) {
        return NextResponse.json({ error: "New password must be at least 6 characters." }, { status: 400 });
      }
      const record = await prisma.passwordResetToken.findUnique({ where: { token } });
      if (!record || record.used || record.expiresAt < new Date()) {
        return NextResponse.json({ error: "Invalid or expired reset token." }, { status: 400 });
      }
      await prisma.$transaction([
        prisma.user.update({
          where: { id: record.userId },
          data: { passwordHash: hashPassword(newPassword) },
        }),
        prisma.passwordResetToken.update({
          where: { id: record.id },
          data: { used: true },
        }),
      ]);
      return NextResponse.json({ message: "Password updated successfully. You can now sign in." });
    }

    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Password reset failed." }, { status: 500 });
  }
}
