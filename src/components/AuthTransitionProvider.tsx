"use client";

import React, { createContext, useCallback, useContext, useRef, useState } from "react";
import { FacdiIllustration } from "@/components/FacdiLogo";

interface AuthTransitionContextValue {
  isTransitioning: boolean;
  startTransition: (onNavigate: () => void) => void;
}

const AuthTransitionContext = createContext<AuthTransitionContextValue>({
  isTransitioning: false,
  startTransition: (cb) => cb(),
});

export function AuthTransitionProvider({ children }: { children: React.ReactNode }) {
  const [phase, setPhase] = useState<"idle" | "sliding" | "revealing">("idle");
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  };

  const startTransition = useCallback((onNavigate: () => void) => {
    clearTimers();
    setPhase("sliding");

    // Navigate behind the curtain right as the slide completes
    const navTimer = window.setTimeout(() => {
      onNavigate();
    }, 560);

    // Open like a glass/water surface after the owl flies toward the screen
    const revealTimer = window.setTimeout(() => {
      setPhase("revealing");
    }, 1020);

    const doneTimer = window.setTimeout(() => {
      setPhase("idle");
    }, 1560);

    timersRef.current = [navTimer, revealTimer, doneTimer];
  }, []);

  const isTransitioning = phase !== "idle";

  return (
    <AuthTransitionContext.Provider value={{ isTransitioning, startTransition }}>
      {children}

      {isTransitioning && (
        <div
          aria-live="polite"
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center pointer-events-none ${
            phase === "revealing" ? "animate-facdi-glass-reveal" : "animate-facdi-panel-slide"
          }`}
          style={{
            backgroundColor:
              phase === "revealing"
                ? "color-mix(in srgb, var(--bg-surface) 56%, transparent)"
                : "var(--bg-surface)",
            backdropFilter: phase === "revealing" ? "blur(16px)" : "none",
          }}
        >
          <FacdiIllustration flying />
        </div>
      )}
    </AuthTransitionContext.Provider>
  );
}

export function useAuthTransition() {
  return useContext(AuthTransitionContext);
}
