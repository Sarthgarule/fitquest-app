"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion } from "motion/react";
import {
  Activity,
  ArrowRight,
  Brain,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Dumbbell,
  Flame,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Trophy,
  Utensils,
  Zap,
} from "lucide-react";
import { useFitQuest } from "@/components/providers/FitQuestProvider";
import { SEED_EXERCISES } from "@/lib/seed-data";

const HeroAthleteScene = dynamic(
  () => import("@/components/three/HeroAthleteScene").then((m) => m.HeroAthleteScene),
  {
    ssr: false,
    loading: () => (
      <div className="h-[420px] w-full animate-pulse rounded-3xl border border-[#263140] bg-[#151B23] md:h-[500px]" />
    ),
  }
);

const MuscleAnatomyViewer = dynamic(
  () => import("@/components/three/MuscleAnatomyViewer").then((m) => m.MuscleAnatomyViewer),
  {
    ssr: false,
    loading: () => (
      <div className="h-[380px] w-full animate-pulse rounded-2xl border border-[#263140] bg-[#151B23]" />
    ),
  }
);

const FAQS = [
  {
    q: "Do I need gym equipment to use FitQuest?",
    a: "No! During onboarding you can choose bodyweight, dumbbells, home workout, or full gym equipment, and FitQuest adapts your workout plans and exercise substitutions automatically.",
  },
  {
    q: "Can I explore FitQuest before creating an account?",
    a: "Yes. Click Explore Demo anywhere to test the full 3D anatomy viewer, live dashboard, workout planner, nutrition diary, and gamification with isolated sample data.",
  },
  {
    q: "How does the Daily Fitness Score work?",
    a: "Your 0–100 score transparently combines planned habits (30%), hydration (20%), sleep & recovery (20%), training or planned rest day (20%), and meal logging (10%).",
  },
  {
    q: "Is my nutrition and body measurement data private?",
    a: "Yes. Nutrition logs, body measurements, progress photos, and personal notes are private by default and never shared unless you explicitly opt in.",
  },
];

export default function LandingPage() {
  const { theme, setTheme, reducedMotion } = useFitQuest();
  const [selectedSlug, setSelectedSlug] = useState("bench-press");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const previewExercises = SEED_EXERCISES.slice(0, 4);
  const activeEx =
    previewExercises.find((e) => e.slug === selectedSlug) ?? previewExercises[0];

  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#B6F536] text-[#0B0F14] font-black shadow-lg">
              FQ
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight">FitQuest</span>
              <span className="hidden text-xs text-[var(--muted)] sm:block">
                Track. Train. Level Up.
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm text-[var(--muted)] md:flex">
            <a href="#features" className="hover:text-[var(--text)] transition">Features</a>
            <a href="#anatomy" className="hover:text-[var(--text)] transition">3D Anatomy</a>
            <a href="#how-it-works" className="hover:text-[var(--text)] transition">How It Works</a>
            <a href="#gamification" className="hover:text-[var(--text)] transition">Gamification</a>
            <a href="#faq" className="hover:text-[var(--text)] transition">FAQ</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-2 text-[var(--muted)] hover:text-[var(--text)]"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link
              href="/auth"
              className="hidden rounded-xl border border-[var(--border)] px-3.5 py-2 text-sm font-medium hover:border-[#36D9F5] sm:inline-flex"
            >
              Sign In
            </Link>
            <Link
              href="/demo"
              className="rounded-xl bg-[#B6F536] px-4 py-2 text-sm font-bold text-[#0B0F14] shadow-lg transition hover:brightness-105"
            >
              Explore Demo
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 md:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6 lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#B6F536]/30 bg-[#B6F536]/10 px-3.5 py-1.5 text-xs font-semibold text-[#B6F536]">
              <Sparkles className="h-3.5 w-3.5" />
              FitQuest — Track. Train. Level Up.
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl leading-[1.08]">
              Your Fitness Journey,{" "}
              <span className="bg-gradient-to-r from-[#B6F536] via-[#36D9F5] to-[#A779FF] bg-clip-text text-transparent">
                Fully Tracked.
              </span>
            </h1>

            <p className="max-w-xl text-base text-[var(--muted)] sm:text-lg">
              One futuristic 3D platform combining personalized strength training,
              interactive muscle anatomy, macro &amp; protein tracking, daily
              habits, sleep recovery, and XP progression.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/auth?mode=register"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#B6F536] px-6 py-3.5 text-sm font-bold text-[#0B0F14] fq-glow-primary transition hover:scale-[1.02]"
              >
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 rounded-2xl border border-[#36D9F5]/50 bg-[#36D9F5]/10 px-6 py-3.5 text-sm font-bold text-[#36D9F5] transition hover:bg-[#36D9F5]/20"
              >
                Explore Demo
              </Link>
            </div>

            {/* Floating Metrics Strip */}
            <div className="grid grid-cols-3 gap-3 pt-4">
              <div className="fq-card p-3.5">
                <div className="text-xs text-[var(--muted)]">Daily Score</div>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-2xl font-extrabold text-[#B6F536]">92</span>
                  <span className="text-xs text-[var(--muted)]">/100</span>
                </div>
              </div>
              <div className="fq-card p-3.5">
                <div className="text-xs text-[var(--muted)]">Protein Target</div>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-2xl font-extrabold text-[#36D9F5]">175g</span>
                  <span className="text-xs text-[var(--muted)]">tracked</span>
                </div>
              </div>
              <div className="fq-card p-3.5">
                <div className="text-xs text-[var(--muted)]">Current Rank</div>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-2xl font-extrabold text-[#A779FF]">Lvl 5</span>
                  <span className="text-xs text-[var(--muted)]">Athlete</span>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6"
          >
            <HeroAthleteScene reducedMotion={reducedMotion} />
          </motion.div>
        </div>
      </section>

      {/* Feature Previews */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Everything You Need in One Immersive Hub
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-[var(--muted)]">
            Built for beginners and seasoned athletes alike — with real-time
            updates, offline logging, and zero clutter.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: Dumbbell,
              color: "text-[#B6F536]",
              title: "Smart Workout Planner & Live Mode",
              desc: "10 curated templates, set-by-set RPE logging, automatic rest timers, PR detection, and instant session recovery.",
            },
            {
              icon: Utensils,
              color: "text-[#36D9F5]",
              title: "Nutrition, Macros & Meal Prep",
              desc: "Log breakfast to supplements, build recipes, generate categorized grocery lists, and hit protein targets without extremes.",
            },
            {
              icon: Activity,
              color: "text-[#A779FF]",
              title: "3D Muscle Anatomy & Library",
              desc: "Rotate, zoom, and click muscle groups to inspect target/secondary activation and animated movement phases.",
            },
            {
              icon: Flame,
              color: "text-[#B6F536]",
              title: "Daily Habits & Routine Timeline",
              desc: "Morning, afternoon, evening, and night timelines with streaks, reminders, and balanced XP rewards.",
            },
            {
              icon: Moon,
              color: "text-[#36D9F5]",
              title: "Sleep & Recovery Center",
              desc: "Track sleep duration, energy, stress, and soreness with transparent wellness estimates and rest-day recognition.",
            },
            {
              icon: Brain,
              color: "text-[#A779FF]",
              title: "FitQuest AI Coach & Analytics",
              desc: "Ask data-grounded training or nutrition questions, review 7-day to 1-year charts, and export your data anytime.",
            },
          ].map((f, idx) => (
            <div key={idx} className="fq-card p-6 transition hover:border-[#36D9F5]/60">
              <f.icon className={`h-8 w-8 ${f.color}`} />
              <h3 className="mt-4 text-lg font-bold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive 3D Anatomy & Exercise Preview */}
      <section id="anatomy" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="fq-card p-6 sm:p-8">
          <div className="grid gap-8 lg:grid-cols-12 items-center">
            <div className="space-y-5 lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#36D9F5]/15 px-3 py-1 text-xs font-semibold text-[#36D9F5]">
                Signature Feature
              </span>
              <h2 className="text-3xl font-bold">Interactive 3D Muscle Anatomy</h2>
              <p className="text-sm text-[var(--muted)]">
                Select any exercise below to preview its primary (electric lime) and
                secondary (cyan) muscle activation and animated movement phase in 3D.
              </p>

              <div className="space-y-2">
                {previewExercises.map((ex) => (
                  <button
                    key={ex.slug}
                    type="button"
                    onClick={() => setSelectedSlug(ex.slug)}
                    className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition ${
                      activeEx.slug === ex.slug
                        ? "border-[#B6F536] bg-[#B6F536]/10 font-semibold"
                        : "border-[var(--border)] bg-[var(--bg)]/50 hover:border-[#36D9F5]/50"
                    }`}
                  >
                    <span>{ex.name}</span>
                    <span className="text-xs capitalize text-[var(--muted)]">
                      {ex.muscleGroup}
                    </span>
                  </button>
                ))}
              </div>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-4 text-xs space-y-1.5">
                <div className="font-semibold text-[#B6F536]">
                  Target: {activeEx.muscleGroup.toUpperCase()} • {activeEx.equipment}
                </div>
                <p className="text-[var(--muted)]">{activeEx.breathing}</p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <MuscleAnatomyViewer
                slug={activeEx.slug}
                targetMuscle={activeEx.muscleGroup}
                secondaryMuscles={activeEx.secondaryMuscles}
                animationKey={activeEx.animationKey}
                exerciseName={activeEx.name}
                equipmentName={activeEx.equipment}
                reducedMotion={reducedMotion}
              />
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">How FitQuest Works</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Personalize Your Baseline",
              desc: "Complete our quick onboarding wizard (or skip optional steps) to generate tailored calorie targets, hydration goals, and a starter workout plan.",
            },
            {
              step: "02",
              title: "Train & Track in Real Time",
              desc: "Use Live Workout Mode with rest timers, log meals in seconds, check off daily habits, and record sleep & recovery.",
            },
            {
              step: "03",
              title: "Earn XP & Level Up",
              desc: "Build sustainable streaks, unlock 3D rank emblems from Rookie to Legend, and review weekly insights.",
            },
          ].map((item) => (
            <div key={item.step} className="fq-card p-6">
              <div className="text-3xl font-black text-[#B6F536]">{item.step}</div>
              <h3 className="mt-3 text-lg font-bold">{item.title}</h3>
              <p className="mt-2 text-sm text-[var(--muted)]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Gamification Preview */}
      <section id="gamification" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="fq-card p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#A779FF]">
                <Trophy className="h-4 w-4" /> Healthy Consistency Gamified
              </div>
              <h2 className="text-3xl font-bold">10 Ranks from Rookie to Legend</h2>
              <p className="text-sm text-[var(--muted)]">
                Earn XP for workouts (+100 XP), meal logging (+10 XP), hydration
                goals (+20 XP), habits (+30 XP), and Personal Records (+50 XP) — with
                built-in safeguards that reward rest days and prevent overtraining.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {["Rookie", "Starter", "Explorer", "Builder", "Athlete", "Warrior", "Elite", "Champion", "Titan", "Legend"].map(
                (rank, i) => (
                  <div
                    key={rank}
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/70 px-3 py-2 text-center"
                  >
                    <div className="text-[10px] text-[var(--muted)]">Lvl {i + 1}</div>
                    <div className="text-xs font-bold text-[#B6F536]">{rank}</div>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section id="faq" className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <h2 className="mb-8 text-center text-3xl font-bold">Frequently Asked Questions</h2>
        <div className="space-y-3">
          {FAQS.map((f, i) => (
            <div key={i} className="fq-card overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="flex w-full items-center justify-between px-5 py-4 text-left font-semibold"
              >
                <span>{f.q}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${openFaq === i ? "rotate-180" : ""}`}
                />
              </button>
              {openFaq === i && (
                <div className="border-t border-[var(--border)] px-5 py-3.5 text-sm text-[var(--muted)]">
                  {f.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-5xl px-4 pb-20 pt-8 sm:px-6">
        <div className="fq-card fq-glow-cyan p-8 text-center sm:p-12">
          <h2 className="text-3xl font-extrabold sm:text-4xl">
            Ready to Level Up Your Daily Routine?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[var(--muted)]">
            Start with a personalized plan in under 60 seconds, or jump straight into
            the interactive demo.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <Link
              href="/auth?mode=register"
              className="inline-flex items-center gap-2 rounded-2xl bg-[#B6F536] px-7 py-3.5 text-sm font-bold text-[#0B0F14]"
            >
              Get Started <Zap className="h-4 w-4" />
            </Link>
            <Link
              href="/demo"
              className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-7 py-3.5 text-sm font-bold hover:border-[#36D9F5]"
            >
              Explore Demo
            </Link>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-6 text-xs text-[var(--muted)]">
            <span className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-[#B6F536]" /> Private by default</span>
            <span className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-[#36D9F5]" /> CSV/JSON export anytime</span>
            <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5 text-[#A779FF]" /> Offline-ready logging</span>
          </div>
        </div>
      </section>
    </div>
  );
}
