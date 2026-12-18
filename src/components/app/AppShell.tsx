"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  Award,
  Bell,
  Bot,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Dumbbell,
  Flame,
  Home,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  Moon,
  MoreHorizontal,
  Plus,
  Settings,
  Sun,
  TrendingUp,
  Utensils,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from "lucide-react";
import { useFitQuest } from "@/components/providers/FitQuestProvider";

export type NavSection =
  | "dashboard"
  | "workouts"
  | "library"
  | "nutrition"
  | "activity"
  | "routine"
  | "recovery"
  | "progress"
  | "calendar"
  | "achievements"
  | "coach"
  | "settings";

interface AppShellProps {
  isDemo?: boolean;
  userName: string;
  level: number;
  rank: string;
  xp: number;
  activeSection: NavSection;
  onSelectSection: (s: NavSection) => void;
  notifications?: { id: string; title: string; body: string; read: boolean }[];
  onQuickWater?: (ml: number) => void;
  onQuickAction?: (action: "meal" | "weight" | "workout" | "sleep" | "steps") => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "workouts", label: "Workouts", icon: Dumbbell },
  { id: "library", label: "Exercise Library", icon: Library },
  { id: "nutrition", label: "Nutrition", icon: Utensils },
  { id: "activity", label: "Activity", icon: Activity },
  { id: "routine", label: "Daily Routine", icon: Flame },
  { id: "recovery", label: "Recovery", icon: Moon },
  { id: "progress", label: "Progress", icon: TrendingUp },
  { id: "calendar", label: "Calendar", icon: Calendar },
  { id: "achievements", label: "Achievements", icon: Award },
  { id: "coach", label: "AI Coach", icon: Bot },
  { id: "settings", label: "Settings", icon: Settings },
];

export function AppShell({
  isDemo = false,
  userName,
  level,
  rank,
  xp,
  activeSection,
  onSelectSection,
  notifications = [],
  onQuickWater,
  onQuickAction,
  children,
}: AppShellProps) {
  const router = useRouter();
  const { theme, setTheme, soundEnabled, setSoundEnabled, isOnline, pendingSyncCount } = useFitQuest();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [nowStr, setNowStr] = useState("");

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setNowStr(
        now.toLocaleString(undefined, {
          weekday: "short",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    };
    updateClock();
    const id = setInterval(updateClock, 30_000);
    return () => clearInterval(id);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  };

  return (
    <div className="flex min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col border-r border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl transition-all duration-200 ${
          collapsed ? "w-20" : "w-64"
        }`}
      >
        <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-4">
          <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#B6F536] font-black text-[#0B0F14]">
              FQ
            </div>
            {!collapsed && <span className="text-lg font-bold tracking-tight">FitQuest</span>}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--bg)] hover:text-[var(--text)]"
            aria-label="Toggle sidebar"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                title={collapsed ? item.label : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-[#B6F536] text-[#0B0F14] font-bold shadow-sm"
                    : "text-[var(--muted)] hover:bg-[var(--bg)]/80 hover:text-[var(--text)]"
                }`}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[var(--border)] p-3">
          {isDemo ? (
            <Link
              href="/auth?mode=register"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#36D9F5] px-3 py-2.5 text-xs font-bold text-[#0B0F14]"
            >
              {collapsed ? "+" : "Create Real Account"}
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--muted)] hover:bg-[var(--bg)] hover:text-red-400"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              {!collapsed && <span>Sign Out</span>}
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex flex-1 flex-col min-w-0 pb-20 md:pb-0">
        {/* Demo Banner */}
        {isDemo && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#36D9F5]/30 bg-[#36D9F5]/10 px-4 py-2 text-xs">
            <span className="font-medium text-[#36D9F5]">
              Demo Mode — Exploring FitQuest with sample data (separate from real accounts).
            </span>
            <Link
              href="/auth?mode=register"
              className="rounded-lg bg-[#36D9F5] px-3 py-1 font-bold text-[#0B0F14]"
            >
              Sign Up to Save
            </Link>
          </div>
        )}

        {/* Offline / Pending Sync Banner */}
        {(!isOnline || pendingSyncCount > 0) && (
          <div className="flex items-center justify-between bg-amber-500/15 px-4 py-1.5 text-xs text-amber-300 border-b border-amber-500/30">
            <span className="flex items-center gap-1.5">
              <WifiOff className="h-3.5 w-3.5" />
              {!isOnline
                ? "You are offline. Basic logs will sync when reconnected."
                : `${pendingSyncCount} pending change(s) syncing...`}
            </span>
          </div>
        )}

        {/* Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg)]/85 px-4 py-3 backdrop-blur-xl sm:px-6">
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold sm:text-lg">
              {greeting()}, {userName.split(" ")[0]}
            </h1>
            <p className="text-xs text-[var(--muted)]">{nowStr}</p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Level & Rank Pill */}
            <button
              type="button"
              onClick={() => onSelectSection("achievements")}
              className="hidden sm:flex items-center gap-2 rounded-xl border border-[#A779FF]/40 bg-[#A779FF]/10 px-3 py-1.5 text-xs font-semibold text-[#A779FF]"
            >
              <span>Lvl {level} {rank}</span>
              <span className="text-[10px] opacity-80">({xp} XP)</span>
            </button>

            {/* Quick Add Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setQuickAddOpen((v) => !v)}
                className="flex items-center gap-1.5 rounded-xl bg-[#B6F536] px-3 py-2 text-xs font-bold text-[#0B0F14]"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Quick Add</span>
              </button>

              {quickAddOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-2 shadow-2xl z-50">
                  <button
                    type="button"
                    onClick={() => {
                      onQuickWater?.(250);
                      setQuickAddOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs hover:bg-[var(--bg)]"
                  >
                    <Droplets className="h-4 w-4 text-[#36D9F5]" /> +250 ml Water
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onQuickAction?.("meal");
                      setQuickAddOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs hover:bg-[var(--bg)]"
                  >
                    <Utensils className="h-4 w-4 text-[#B6F536]" /> Log Meal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onQuickAction?.("workout");
                      setQuickAddOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs hover:bg-[var(--bg)]"
                  >
                    <Dumbbell className="h-4 w-4 text-[#B6F536]" /> Start Workout
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onQuickAction?.("weight");
                      setQuickAddOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs hover:bg-[var(--bg)]"
                  >
                    <TrendingUp className="h-4 w-4 text-[#A779FF]" /> Log Weight
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onQuickAction?.("sleep");
                      setQuickAddOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs hover:bg-[var(--bg)]"
                  >
                    <Moon className="h-4 w-4 text-[#36D9F5]" /> Log Sleep &amp; Recovery
                  </button>
                </div>
              )}
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative rounded-xl border border-[var(--border)] bg-[var(--card)] p-2 text-[var(--muted)] hover:text-[var(--text)]"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#B6F536] text-[10px] font-bold text-[#0B0F14]">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3 shadow-2xl z-50">
                  <div className="mb-2 flex items-center justify-between text-xs font-bold">
                    <span>Notifications</span>
                    {!isDemo && unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch("/api/notifications", { method: "POST" });
                          setNotifOpen(false);
                        }}
                        className="text-[#36D9F5] hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-60 space-y-2 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-4 text-center text-xs text-[var(--muted)]">
                        No notifications yet.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-2.5 text-xs"
                        >
                          <div className="font-semibold">{n.title}</div>
                          <div className="mt-0.5 text-[var(--muted)]">{n.body}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Sound Toggle */}
            <button
              type="button"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-2 text-[var(--muted)] hover:text-[var(--text)]"
              aria-label={soundEnabled ? "Mute sound effects" : "Enable sound effects"}
              title={soundEnabled ? "Sound Effects: On" : "Sound Effects: Off"}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4 text-[#B6F536]" /> : <VolumeX className="h-4 w-4" />}
            </button>

            {/* Theme Selector */}
            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-2 text-[var(--muted)] hover:text-[var(--text)]"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Avatar */}
            <button
              type="button"
              onClick={() => onSelectSection("settings")}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#B6F536]/50 bg-[#B6F536]/15 text-xs font-bold text-[#B6F536]"
              title={userName}
            >
              {userName.slice(0, 2).toUpperCase()}
            </button>
          </div>
        </header>

        {/* Main View */}
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-[var(--border)] bg-[var(--card)]/95 py-2 backdrop-blur-xl md:hidden"
        aria-label="Mobile navigation"
      >
        {[
          { id: "dashboard" as NavSection, label: "Home", icon: Home },
          { id: "workouts" as NavSection, label: "Workout", icon: Dumbbell },
          { id: "nutrition" as NavSection, label: "Nutrition", icon: Utensils },
          { id: "progress" as NavSection, label: "Progress", icon: TrendingUp },
        ].map((item) => {
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                setMobileMoreOpen(false);
              }}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-medium ${
                active ? "text-[#B6F536]" : "text-[var(--muted)]"
              }`}
            >
              <item.icon className="h-5 w-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMoreOpen((v) => !v)}
          className="flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-medium text-[var(--muted)]"
        >
          <MoreHorizontal className="h-5 w-5" />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile More Drawer */}
      {mobileMoreOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm md:hidden">
          <div className="absolute bottom-0 left-0 right-0 rounded-t-3xl border-t border-[var(--border)] bg-[var(--card)] p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-bold flex items-center gap-2">
                <Menu className="h-4 w-4 text-[#B6F536]" /> All Sections
              </span>
              <button
                type="button"
                onClick={() => setMobileMoreOpen(false)}
                className="rounded-lg p-1 text-[var(--muted)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectSection(item.id);
                    setMobileMoreOpen(false);
                  }}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-medium ${
                    activeSection === item.id
                      ? "border-[#B6F536] bg-[#B6F536]/10 text-[#B6F536]"
                      : "border-[var(--border)] bg-[var(--bg)]/60"
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                  <span className="text-center leading-tight">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
