"use client";

import React from "react";
import { useAuthTransition } from "@/components/AuthTransitionProvider";
import { FacdiIllustration, FacdiLogo, FacdiOwlIcon } from "@/components/FacdiLogo";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  const { isTransitioning } = useAuthTransition();

  return (
    <div className="relative min-h-screen overflow-hidden flex flex-col lg:grid lg:grid-cols-2 bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Mobile top mascot banner */}
      <div
        className={`lg:hidden px-5 pt-5 ${
          isTransitioning ? "animate-facdi-form-push" : ""
        }`}
      >
        <div
          className="rounded-2xl border-[1.5px] border-[var(--border-strong)] p-4 flex items-center justify-between"
          style={{ backgroundColor: "var(--bg-surface)" }}
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
              A little more focus
            </p>
            <p className="font-display font-bold text-lg text-[var(--text-primary)]">
              Your tasks, in focus.
            </p>
          </div>
          <FacdiOwlIcon className="w-12 h-12 shrink-0" />
        </div>
      </div>

      {/* Left Column: Form */}
      <main
        className={`flex-1 flex flex-col justify-center px-5 py-8 sm:px-10 lg:px-16 ${
          isTransitioning ? "animate-facdi-form-push" : ""
        }`}
      >
        <div className="w-full max-w-[420px] mx-auto">
          <div className="mb-7">
            <FacdiLogo />
          </div>

          <div className="mb-6">
            <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">{subtitle}</p>
          </div>

          {children}
        </div>
      </main>

      {/* Right Column: Desktop Brand Panel */}
      <aside
        className={`hidden lg:flex flex-col justify-between p-12 border-l-[1.5px] border-[var(--border-subtle)] ${
          isTransitioning ? "opacity-0" : ""
        }`}
        style={{ backgroundColor: "var(--bg-surface)" }}
      >
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[var(--text-primary)]">
          <span
            className="inline-block w-2 h-2 rounded-full"
            style={{ backgroundColor: "var(--color-accent)" }}
            aria-hidden="true"
          />
          A little more focus
        </div>

        <div className="my-auto">
          <FacdiIllustration />
        </div>

        <div className="max-w-md">
          <h2 className="font-display text-4xl font-bold tracking-tight leading-tight text-[var(--text-primary)]">
            Your tasks,
            <br />
            in focus.
          </h2>
          <p className="mt-3 text-base text-[var(--text-muted)]">
            Make a list. Start small. See what you can get done across every device.
          </p>
        </div>
      </aside>
    </div>
  );
}
