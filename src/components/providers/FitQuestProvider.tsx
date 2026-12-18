"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { soundFX } from "@/lib/sound";

interface ToastMsg {
  id: string;
  title: string;
  tone?: "lime" | "cyan" | "violet" | "error";
}

interface FitQuestContextValue {
  theme: "dark" | "light";
  setTheme: (t: "dark" | "light") => void;
  reducedMotion: boolean;
  setReducedMotion: (v: boolean) => void;
  highContrast: boolean;
  setHighContrast: (v: boolean) => void;
  largeText: boolean;
  setLargeText: (v: boolean) => void;
  soundEnabled: boolean;
  setSoundEnabled: (v: boolean) => void;
  isOnline: boolean;
  pendingSyncCount: number;
  queueOfflineAction: (url: string, method: string, body: unknown) => void;
  notify: (title: string, tone?: "lime" | "cyan" | "violet" | "error") => void;
  celebrateLevelUp: (rank: string) => void;
}

const FitQuestContext = createContext<FitQuestContextValue | null>(null);

export function FitQuestProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<"dark" | "light">("dark");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isOnline, setIsOnline] = useState(true);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
  const [toasts, setToasts] = useState<ToastMsg[]>([]);

  useEffect(() => {
    const savedTheme = localStorage.getItem("fq_theme") as "dark" | "light" | null;
    if (savedTheme) setThemeState(savedTheme);
    setReducedMotion(localStorage.getItem("fq_reduced_motion") === "true");
    setHighContrast(localStorage.getItem("fq_high_contrast") === "true");
    setLargeText(localStorage.getItem("fq_large_text") === "true");
    const savedSound = localStorage.getItem("fq_sound_enabled");
    if (savedSound !== null) {
      const enabled = savedSound === "true";
      setSoundEnabled(enabled);
      soundFX.enabled = enabled;
    }

    const handleGlobalClick = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest("button, a, [role='button'], select, input[type='checkbox'], label")) {
        soundFX.click();
      }
    };
    window.addEventListener("pointerdown", handleGlobalClick, { passive: true });

    const syncQueue = JSON.parse(localStorage.getItem("fq_offline_queue") || "[]");
    setPendingSyncCount(syncQueue.length);
    setIsOnline(navigator.onLine);

    const handleOnline = async () => {
      setIsOnline(true);
      const q: { url: string; method: string; body: unknown }[] = JSON.parse(
        localStorage.getItem("fq_offline_queue") || "[]"
      );
      if (q.length > 0) {
        const remaining = [];
        for (const item of q) {
          try {
            await fetch(item.url, {
              method: item.method,
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(item.body),
            });
          } catch {
            remaining.push(item);
          }
        }
        localStorage.setItem("fq_offline_queue", JSON.stringify(remaining));
        setPendingSyncCount(remaining.length);
      }
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("pointerdown", handleGlobalClick);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    soundFX.enabled = soundEnabled;
    localStorage.setItem("fq_sound_enabled", String(soundEnabled));
  }, [soundEnabled]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("light", theme === "light");
    root.classList.toggle("high-contrast", highContrast);
    root.classList.toggle("large-text", largeText);
    localStorage.setItem("fq_theme", theme);
    localStorage.setItem("fq_reduced_motion", String(reducedMotion));
    localStorage.setItem("fq_high_contrast", String(highContrast));
    localStorage.setItem("fq_large_text", String(largeText));
  }, [theme, reducedMotion, highContrast, largeText]);

  const notify = useCallback((title: string, tone: "lime" | "cyan" | "violet" | "error" = "lime") => {
    if (tone === "error") soundFX.error();
    else if (tone === "cyan") soundFX.softPop();
    else soundFX.success();

    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, title, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const celebrateLevelUp = useCallback(
    (rank: string) => {
      soundFX.levelUp();
      if (!reducedMotion) {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#B6F536", "#36D9F5", "#A779FF"],
        });
      }
      notify(`Level Up! You reached ${rank}`, "violet");
    },
    [reducedMotion, notify]
  );

  const queueOfflineAction = useCallback((url: string, method: string, body: unknown) => {
    const q = JSON.parse(localStorage.getItem("fq_offline_queue") || "[]");
    q.push({ url, method, body });
    localStorage.setItem("fq_offline_queue", JSON.stringify(q));
    setPendingSyncCount(q.length);
  }, []);

  return (
    <FitQuestContext.Provider
      value={{
        theme,
        setTheme: setThemeState,
        reducedMotion,
        setReducedMotion,
        highContrast,
        setHighContrast,
        largeText,
        setLargeText,
        soundEnabled,
        setSoundEnabled,
        isOnline,
        pendingSyncCount,
        queueOfflineAction,
        notify,
        celebrateLevelUp,
      }}
    >
      {children}
      {/* Floating Toasts */}
      <div className="fixed bottom-20 right-4 z-50 flex flex-col gap-2 md:bottom-6">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`rounded-xl border px-4 py-2.5 text-sm font-medium shadow-xl backdrop-blur-md transition-all ${
              t.tone === "error"
                ? "border-red-500/50 bg-red-950/90 text-red-100"
                : t.tone === "violet"
                ? "border-[#A779FF]/60 bg-[#151B23]/95 text-[#A779FF]"
                : t.tone === "cyan"
                ? "border-[#36D9F5]/60 bg-[#151B23]/95 text-[#36D9F5]"
                : "border-[#B6F536]/60 bg-[#151B23]/95 text-[#B6F536]"
            }`}
          >
            {t.title}
          </div>
        ))}
      </div>
    </FitQuestContext.Provider>
  );
}

export function useFitQuest() {
  const ctx = useContext(FitQuestContext);
  if (!ctx) throw new Error("useFitQuest must be used within FitQuestProvider");
  return ctx;
}
