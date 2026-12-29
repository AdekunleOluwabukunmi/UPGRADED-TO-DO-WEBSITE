"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CheckCircle2, Home, ListTodo, LogOut, Plus, User } from "lucide-react";
import { FacdiLogo } from "@/components/FacdiLogo";
import { CreateListModal, ProfileModal } from "@/components/Modals";
import { OfflineBanner } from "@/components/OfflineBanner";
import { useTheme } from "@/components/ThemeProvider";
import type { ListIconKey, Profile, TodoListSummary } from "@/types/facdi";

interface WorkspaceShellProps {
  initialProfile: Profile;
  onListCreated?: (list: TodoListSummary) => void;
  openCreateSignal?: number;
  children: React.ReactNode;
}

export function WorkspaceShell({
  initialProfile,
  onListCreated,
  openCreateSignal = 0,
  children,
}: WorkspaceShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { setTheme } = useTheme();

  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [createOpen, setCreateOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("facdi-theme");
      if (saved === "dark" || saved === "light") {
        return;
      }
    } catch {
      // Ignore storage access failures
    }
    if (initialProfile.theme_preference === "dark" || initialProfile.theme_preference === "light") {
      setTheme(initialProfile.theme_preference);
    }
  }, [initialProfile.theme_preference, setTheme]);

  useEffect(() => {
    if (openCreateSignal > 0) {
      setCreateOpen(true);
    }
  }, [openCreateSignal]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const handleCreateList = async (name: string, icon: ListIconKey) => {
    const res = await fetch("/api/lists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, icon }),
    });
    const data = await res.json();
    if (!res.ok) {
      if (res.status === 401) {
        router.push("/session-expired");
        return;
      }
      throw new Error(data.error || "Could not create list.");
    }
    if (onListCreated) {
      onListCreated(data.list);
    }
    router.push(`/app/lists/${data.list.id}`);
  };

  const isOverview = pathname === "/app";
  const isLists = pathname.startsWith("/app/lists");
  const isProgress = pathname === "/app/progress";
  const isProfile = pathname === "/app/profile";

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <OfflineBanner />

      <div className="flex-1 flex flex-col md:flex-row">
        {/* Desktop Sidebar */}
        <aside
          className="hidden md:flex md:flex-col md:w-60 md:shrink-0 border-r-[1.5px] border-[var(--border-subtle)] p-5 justify-between"
          style={{ backgroundColor: "var(--bg-elevated)" }}
        >
          <div className="space-y-8">
            <Link href="/app" className="inline-block">
              <FacdiLogo />
            </Link>

            <nav aria-label="Workspace navigation" className="space-y-1.5">
              <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
                Workspace
              </p>
              <Link
                href="/app"
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  isOverview
                    ? "border border-[var(--border-strong)] text-[var(--text-primary)]"
                    : "text-[var(--text-muted)] hover:bg-[var(--bg-subtle-hover)] hover:text-[var(--text-primary)]"
                }`}
                style={isOverview ? { backgroundColor: "var(--bg-surface)" } : undefined}
              >
                <Home className="w-4 h-4" aria-hidden="true" />
                Overview
              </Link>
              <Link
                href="/app/lists"
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  isLists
                    ? "border border-[var(--border-strong)] text-[var(--text-primary)]"
                    : "text-[var(--text-muted)] hover:bg-[var(--bg-subtle-hover)] hover:text-[var(--text-primary)]"
                }`}
                style={isLists ? { backgroundColor: "var(--bg-surface)" } : undefined}
              >
                <ListTodo className="w-4 h-4" aria-hidden="true" />
                My lists
              </Link>
              <Link
                href="/app/progress"
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  isProgress
                    ? "border border-[var(--border-strong)] text-[var(--text-primary)]"
                    : "text-[var(--text-muted)] hover:bg-[var(--bg-subtle-hover)] hover:text-[var(--text-primary)]"
                }`}
                style={isProgress ? { backgroundColor: "var(--bg-surface)" } : undefined}
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                Progress & History
              </Link>
            </nav>
          </div>

          <div className="pt-4 border-t border-[var(--border-subtle)] space-y-1.5">
            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-[var(--text-muted)] hover:bg-[var(--bg-subtle-hover)] hover:text-[var(--text-primary)] text-left"
            >
              <User className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {profile.username ? `@${profile.username}` : "Profile"}
              </span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-[var(--text-muted)] hover:bg-[var(--color-error-bg)] hover:text-[var(--color-error-text)] text-left"
            >
              <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
              Log out
            </button>
          </div>
        </aside>

        {/* Mobile Top Bar (clean brand header; Profile lives in bottom nav) */}
        <header
          className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)]"
          style={{ backgroundColor: "var(--bg-elevated)" }}
        >
          <Link href="/app">
            <FacdiLogo size="sm" />
          </Link>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 px-4 py-6 pb-24 md:px-10 md:py-10 md:pb-12">
          <div className="max-w-5xl mx-auto">{children}</div>
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--border-subtle)] px-2 py-1.5 grid grid-cols-4 gap-1"
        style={{ backgroundColor: "var(--bg-elevated)" }}
      >
        <Link
          href="/app"
          className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-bold ${
            isOverview ? "text-[var(--text-primary)]" : "text-[var(--text-muted)]"
          }`}
          style={isOverview ? { backgroundColor: "var(--bg-surface)" } : undefined}
        >
          <Home className="w-4 h-4 mb-0.5" aria-hidden="true" />
          Overview
        </Link>
        <Link
          href="/app/lists"
          className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-bold ${
            isLists ? "text-[var(--text-primary)]" : "text-[var(--text-muted)]"
          }`}
          style={isLists ? { backgroundColor: "var(--bg-surface)" } : undefined}
        >
          <ListTodo className="w-4 h-4 mb-0.5" aria-hidden="true" />
          Lists
        </Link>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <Plus className="w-4 h-4 mb-0.5" aria-hidden="true" />
          New
        </button>
        <Link
          href="/app/profile"
          className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-bold ${
            isProfile ? "text-[var(--text-primary)]" : "text-[var(--text-muted)]"
          }`}
          style={isProfile ? { backgroundColor: "var(--bg-surface)" } : undefined}
        >
          <User className="w-4 h-4 mb-0.5" aria-hidden="true" />
          Profile
        </Link>
      </nav>

      <CreateListModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreate={handleCreateList}
      />

      <ProfileModal
        open={profileOpen}
        profile={profile}
        onProfileUpdated={(updated) => setProfile(updated)}
        onLogout={handleLogout}
        onClose={() => setProfileOpen(false)}
      />
    </div>
  );
}
