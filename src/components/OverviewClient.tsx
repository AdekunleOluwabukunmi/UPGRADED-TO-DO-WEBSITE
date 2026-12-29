"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Plus, Sparkles } from "lucide-react";
import { FacdiOwlIcon } from "@/components/FacdiLogo";
import { ListIcon } from "@/components/ListIcon";
import { TaskRow } from "@/components/TaskRow";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import type { Profile, TodoItem, TodoListSummary } from "@/types/facdi";

interface OverviewClientProps {
  initialProfile: Profile;
  initialLists: TodoListSummary[];
  initialItems: TodoItem[];
}

type OverviewFilter = "all" | "pending" | "history";

function getGreetingPrefix() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function OverviewClient({
  initialProfile,
  initialLists,
  initialItems,
}: OverviewClientProps) {
  const router = useRouter();
  const [lists, setLists] = useState<TodoListSummary[]>(initialLists);
  const [items, setItems] = useState<TodoItem[]>(initialItems);
  const [filter, setFilter] = useState<OverviewFilter>("all");
  const [createSignal, setCreateSignal] = useState(0);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const listMap = useMemo(() => {
    const map = new Map<string, TodoListSummary>();
    for (const l of lists) map.set(l.id, l);
    return map;
  }, [lists]);

  const totalCount = items.length;
  const doneCount = items.filter((i) => i.is_done).length;
  const openCount = totalCount - doneCount;
  const progressPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const visibleTasks = useMemo(() => {
    const open = items.filter((i) => !i.is_done);
    const done = items.filter((i) => i.is_done);
    if (filter === "pending") return open;
    if (filter === "history") return done;
    return [...open, ...done];
  }, [items, filter]);

  const displayName =
    initialProfile.first_name?.trim() ||
    initialProfile.username?.trim() ||
    "there";

  const handleToggleItem = async (item: TodoItem) => {
    const nextDone = !item.is_done;
    const nowIso = new Date().toISOString();
    setErrorBanner(null);

    // Optimistic update
    setItems((prev) =>
      prev.map((i) =>
        i.id === item.id ? { ...i, is_done: nextDone, updated_at: nowIso } : i
      )
    );
    setLists((prev) =>
      prev.map((l) => {
        if (l.id !== item.list_id) return l;
        const deltaOpen = nextDone ? -1 : 1;
        return {
          ...l,
          open_count: Math.max(0, l.open_count + deltaOpen),
          done_count: Math.max(0, l.done_count - deltaOpen),
        };
      })
    );

    try {
      const res = await fetch(`/api/items/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isDone: nextDone }),
      });

      if (res.status === 401) {
        router.push("/session-expired");
        return;
      }

      if (!res.ok) {
        throw new Error("Could not update task.");
      }
    } catch {
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, is_done: item.is_done } : i))
      );
      setLists((prev) =>
        prev.map((l) => {
          if (l.id !== item.list_id) return l;
          const deltaOpen = nextDone ? 1 : -1;
          return {
            ...l,
            open_count: Math.max(0, l.open_count + deltaOpen),
            done_count: Math.max(0, l.done_count - deltaOpen),
          };
        })
      );
      setErrorBanner("Could not save task update. Please try again.");
    }
  };

  return (
    <WorkspaceShell
      initialProfile={initialProfile}
      openCreateSignal={createSignal}
      onListCreated={(newList) => setLists((prev) => [newList, ...prev])}
    >
      <div className="space-y-8">
        {/* Top Header Row */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)] md:hidden mb-1">
              Your workspace
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              {getGreetingPrefix()}, {displayName}.
            </h1>
            <p className="mt-1 text-sm sm:text-base text-[var(--text-muted)]">
              A little focus goes a long way.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCreateSignal((s) => s + 1)}
            className="btn-tactile hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-[1.5px] border-[var(--border-strong)] text-sm font-bold"
            style={{
              backgroundColor: "var(--color-primary)",
              color: "var(--text-on-primary)",
            }}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            New list
          </button>
        </div>

        {errorBanner && (
          <div
            role="alert"
            className="p-3 rounded-xl border border-[var(--color-accent)] text-sm font-semibold"
            style={{
              backgroundColor: "var(--color-error-bg)",
              color: "var(--color-error-text)",
            }}
          >
            {errorBanner}
          </div>
        )}

        {/* My Lists Quick-Access Strip */}
        <section aria-labelledby="overview-lists-heading" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 id="overview-lists-heading" className="font-display text-lg font-bold">
              My lists
            </h2>
            <Link
              href="/app/lists"
              className="font-mono-num text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              {lists.length} {lists.length === 1 ? "list" : "lists"}
            </Link>
          </div>

          <div className="flex items-start gap-4 overflow-x-auto pb-2">
            {lists.map((list) => (
              <Link
                key={list.id}
                href={`/app/lists/${list.id}`}
                prefetch
                className="group flex flex-col items-center text-center w-20 shrink-0"
              >
                <div
                  className="w-14 h-14 rounded-full border-[1.5px] border-[var(--border-strong)] flex items-center justify-center transition-transform group-hover:-translate-y-0.5"
                  style={{ backgroundColor: "var(--bg-surface)" }}
                >
                  <ListIcon icon={list.icon} className="w-6 h-6" />
                </div>
                <span className="mt-2 text-xs font-bold truncate w-full">
                  {list.name}
                </span>
                <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                  {list.open_count} open
                </span>
              </Link>
            ))}

            <button
              type="button"
              onClick={() => setCreateSignal((s) => s + 1)}
              className="flex flex-col items-center text-center w-20 shrink-0 group"
            >
              <div
                className="w-14 h-14 rounded-full border-[1.5px] border-dashed border-[var(--border-strong)] flex items-center justify-center transition-colors group-hover:bg-[var(--bg-subtle-hover)]"
                style={{ backgroundColor: "var(--bg-elevated)" }}
              >
                <Plus className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="mt-2 text-xs font-semibold text-[var(--text-muted)] group-hover:text-[var(--text-primary)]">
                New list
              </span>
            </button>
          </div>
        </section>

        {/* Main 2-Column Overview Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Tasks Card with All / Pending / History */}
          <section
            aria-labelledby="open-tasks-heading"
            className="lg:col-span-2 rounded-2xl border-[1.5px] border-[var(--border-strong)] overflow-hidden"
            style={{ backgroundColor: "var(--bg-elevated)" }}
          >
            <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 id="open-tasks-heading" className="font-display text-xl font-bold">
                  {filter === "history"
                    ? "Completed history"
                    : filter === "pending"
                    ? "Pending work"
                    : "Your tasks"}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {filter === "history"
                    ? "Previously completed tasks across your lists."
                    : filter === "pending"
                    ? "Unchecked work with creation dates."
                    : "Check tasks off directly or filter by pending & history."}
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                {(
                  [
                    { key: "all", label: `All (${totalCount})` },
                    { key: "pending", label: `Pending (${openCount})` },
                    { key: "history", label: `History (${doneCount})` },
                  ] as const
                ).map((tab) => {
                  const active = filter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setFilter(tab.key)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                        active
                          ? "border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                          : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {lists.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <p className="text-sm font-medium text-[var(--text-muted)]">
                  No lists yet. Create your first list to start capturing tasks.
                </p>
                <button
                  type="button"
                  onClick={() => setCreateSignal((s) => s + 1)}
                  className="btn-tactile inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-[1.5px] border-[var(--border-strong)] text-sm font-bold"
                  style={{
                    backgroundColor: "var(--color-primary)",
                    color: "var(--text-on-primary)",
                  }}
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  Create your first list
                </button>
              </div>
            ) : visibleTasks.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <p className="text-sm font-medium text-[var(--text-muted)]">
                  {filter === "history"
                    ? "No completed tasks in history yet."
                    : filter === "pending"
                    ? "All caught up! No pending tasks left."
                    : "Your lists are clear. Open any list to add a task."}
                </p>
                {filter === "all" && (
                  <Link
                    href={`/app/lists/${lists[0].id}`}
                    className="btn-tactile inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-[1.5px] border-[var(--border-strong)] text-sm font-bold"
                    style={{
                      backgroundColor: "var(--color-primary)",
                      color: "var(--text-on-primary)",
                    }}
                  >
                    Open &ldquo;{lists[0].name}&rdquo;
                  </Link>
                )}
              </div>
            ) : (
              <div>
                {visibleTasks.map((item) => (
                  <TaskRow
                    key={item.id}
                    item={item}
                    listName={listMap.get(item.list_id)?.name}
                    showDate={filter !== "all"}
                    onToggle={handleToggleItem}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Right Rail: Clickable Progress + Tip */}
          <div className="space-y-4">
            <Link
              href="/app/progress"
              className="group block rounded-2xl border-[1.5px] border-[var(--border-strong)] p-5 space-y-3 transition-transform hover:-translate-y-0.5"
              style={{
                backgroundColor: "var(--bg-surface)",
                boxShadow: "var(--shadow-tactile)",
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
                    Task progress
                  </p>
                  <h3 className="font-display text-lg font-bold mt-0.5">
                    Every task counts.
                  </h3>
                </div>
                <FacdiOwlIcon className="w-11 h-11 shrink-0" />
              </div>

              <div
                className="w-full h-2.5 rounded-full overflow-hidden border border-[var(--border-strong)]"
                style={{ backgroundColor: "var(--bg-canvas)" }}
                role="progressbar"
                aria-valuenow={progressPct}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${progressPct}%`,
                    backgroundColor: "var(--color-accent)",
                  }}
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                  {doneCount} of {totalCount} {totalCount === 1 ? "task" : "tasks"} complete
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--text-primary)] group-hover:underline">
                  Details
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </div>
            </Link>

            <div
              className="rounded-2xl border border-[var(--border-subtle)] p-5 space-y-1.5"
              style={{ backgroundColor: "var(--bg-elevated)" }}
            >
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
                <Sparkles className="w-3.5 h-3.5 text-[var(--color-accent)]" aria-hidden="true" />
                Facdi tip
              </p>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                Start with one small task. Momentum will follow.
              </p>
            </div>
          </div>
        </div>
      </div>
    </WorkspaceShell>
  );
}
