"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, KeyRound, Loader2, Mail, ShieldCheck, User } from "lucide-react";

function AuthFormInner() {
  const router = useRouter();
  const params = useSearchParams();
  const initialMode = params.get("mode") === "register" ? "register" : "login";

  const [mode, setMode] = useState<"login" | "register" | "reset">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [devTokenNotice, setDevTokenNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleEnabled, setGoogleEnabled] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        setGoogleEnabled(Boolean(d.googleEnabled));
        if (d.user) {
          router.replace(d.user.onboardingDone ? "/app" : "/onboarding");
        }
      })
      .catch(() => {});
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    try {
      if (mode === "login") {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Sign in failed");
        router.push(data.user.onboardingDone ? "/app" : "/onboarding");
      } else if (mode === "register") {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, name }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Registration failed");
        router.push("/onboarding");
      } else if (mode === "reset") {
        if (!resetToken) {
          const res = await fetch("/api/auth/reset-password", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "request", email }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Request failed");
          setInfo(data.message);
          if (data.devToken) setDevTokenNotice(data.devToken);
        } else {
          const res = await fetch("/api/auth/reset-password", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "confirm", token: resetToken, newPassword }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Reset failed");
          setInfo(data.message);
          setMode("login");
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-[var(--muted)] hover:text-[var(--text)]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to FitQuest
        </Link>

        <div className="fq-card p-7 space-y-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B6F536] font-black text-[#0B0F14]">
              FQ
            </div>
            <div>
              <h1 className="text-xl font-bold">
                {mode === "login"
                  ? "Welcome Back"
                  : mode === "register"
                  ? "Create Your Account"
                  : "Reset Password"}
              </h1>
              <p className="text-xs text-[var(--muted)]">
                FitQuest — Track. Train. Level Up.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`rounded-lg py-2 transition ${
                mode === "login" ? "bg-[#B6F536] text-[#0B0F14]" : "text-[var(--muted)]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className={`rounded-lg py-2 transition ${
                mode === "register" ? "bg-[#B6F536] text-[#0B0F14]" : "text-[var(--muted)]"
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
              {error}
            </div>
          )}
          {info && (
            <div className="rounded-xl border border-[#36D9F5]/40 bg-[#36D9F5]/10 px-4 py-2.5 text-xs text-[#36D9F5]">
              {info}
              {devTokenNotice && (
                <div className="mt-1 font-mono text-[11px] text-[#B6F536]">
                  Dev Reset Token: {devTokenNotice}
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--muted)]">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-[var(--muted)]" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#B6F536]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--muted)]">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-[var(--muted)]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#B6F536]"
                />
              </div>
            </div>

            {mode !== "reset" && (
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--muted)]">
                  Password
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-3 h-4 w-4 text-[var(--muted)]" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#B6F536]"
                  />
                </div>
              </div>
            )}

            {mode === "reset" && devTokenNotice !== null && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--muted)]">
                    Reset Token
                  </label>
                  <input
                    type="text"
                    required
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    placeholder="Paste reset token"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm outline-none focus:border-[#B6F536]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--muted)]">
                    New Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm outline-none focus:border-[#B6F536]"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#B6F536] py-3 text-sm font-bold text-[#0B0F14] transition hover:brightness-105 disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === "login"
                ? "Sign In"
                : mode === "register"
                ? "Create Account & Continue"
                : resetToken
                ? "Confirm New Password"
                : "Request Reset Token"}
            </button>
          </form>

          {mode === "login" && (
            <button
              type="button"
              onClick={() => {
                setMode("reset");
                setError(null);
              }}
              className="block w-full text-center text-xs text-[var(--muted)] hover:text-[#36D9F5]"
            >
              Forgot your password?
            </button>
          )}

          <div className="relative border-t border-[var(--border)] pt-4 space-y-2.5">
            {googleEnabled ? (
              <a
                href="/api/auth/google"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] py-2.5 text-xs font-semibold hover:border-[#36D9F5]"
              >
                Continue with Google
              </a>
            ) : (
              <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 px-3 py-2 text-[11px] text-[var(--muted)]">
                <span>Google Sign-In</span>
                <span>Not configured in .env</span>
              </div>
            )}

            <Link
              href="/demo"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#36D9F5]/40 bg-[#36D9F5]/10 py-2.5 text-xs font-semibold text-[#36D9F5] hover:bg-[#36D9F5]/20"
            >
              Explore Demo Without Signing Up
            </Link>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-[var(--muted)]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#B6F536]" />
            Protected account • Private by default
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <AuthFormInner />
    </Suspense>
  );
}
