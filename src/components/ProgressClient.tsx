"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock } from "lucide-react";
import { TaskRow } from "@/components/TaskRow";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import type { Profile, TodoItem, TodoListSummary } from "@/types/facdi";

interface ProgressClientProps {
  initialProfile: Profile;
  initialLists: TodoListSummary[];
  initialItems: TodoItem[];
}

export function ProgressClient({
  initialProfile,
  initialLists,
  initialItems,
}: ProgressClientProps) {
  const router = useRouter();
  const [items, setItems] = useState<TodoItem[]>(initialItems);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const listMap = useMemo(() => {
    const map = new Map<string, TodoListSummary>();
    for (const l of initialLists) map.set(l.id, l);
    return map;
  }, [initialLists]);

  const pendingItems = useMemo(() => items.filter((i) => !i.is_done), [items]);
  const doneItems = useMemo(() => items.filter((i) => i.is_done), [items]);
  const totalCount = items.length;
  const progressPct =
    totalCount > 0 ? Math.round((doneItems.length / totalCount) * 100) : 0;

  const handleToggleItem = async (item: TodoItem) => {
    const nextDone = !item.is_done;
    const nowIso = new Date().toISOString();
    setErrorBanner(null);

    setItems((prev) =>
      prev.map((i) =>
        i.id === item.id ? { ...i, is_done: nextDone, updated_at: nowIso } : i
      )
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

      if (!res.ok) throw new Error("Failed to update task.");
    } catch {
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, is_done: item.is_done } : i))
      );
      setErrorBanner("Could not update task status. Please try again.");
    }
  };

  return (
    <WorkspaceShell initialProfile={initialProfile}>
      <div className="space-y-6">
        <Link
          href="/app"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Overview
        </Link>

        {/* Summary Header Card */}
        <div
          className="rounded-2xl border-[1.5px] border-[var(--border-strong)] p-6 space-y-3"
          style={{ backgroundColor: "var(--bg-surface)" }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
                Task progress
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold mt-0.5">
                Pending & Completed History
              </h1>
            </div>
            <span className="font-mono-num text-sm font-bold px-3 py-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)]">
              {doneItems.length} / {totalCount} done ({progressPct}%)
            </span>
          </div>

          <div
            className="w-full h-3 rounded-full overflow-hidden border border-[var(--border-strong)]"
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Pending Work Section */}
          <section
            aria-labelledby="pending-work-heading"
            className="rounded-2xl border-[1.5px] border-[var(--border-strong)] overflow-hidden"
            style={{ backgroundColor: "var(--bg-elevated)" }}
          >
            <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[var(--color-accent)]" aria-hidden="true" />
                <h2 id="pending-work-heading" className="font-display text-lg font-bold">
                  Pending work
                </h2>
              </div>
              <span
                className="font-mono-num px-2.5 py-0.5 rounded-full text-xs font-bold border border-[var(--border-strong)]"
                style={{ backgroundColor: "var(--bg-surface)" }}
              >
                {pendingItems.length} open
              </span>
            </div>

            {pendingItems.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm text-[var(--text-muted)]">
                  Nothing pending—every task has been checked off!
                </p>
              </div>
            ) : (
              <div>
                {pendingItems.map((item) => (
                  <TaskRow
                    key={item.id}
                    item={item}
                    listName={listMap.get(item.list_id)?.name}
                    showDate
                    onToggle={handleToggleItem}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Completed History Section */}
          <section
            aria-labelledby="completed-history-heading"
            className="rounded-2xl border-[1.5px] border-[var(--border-strong)] overflow-hidden"
            style={{ backgroundColor: "var(--bg-elevated)" }}
          >
            <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--color-primary)]" aria-hidden="true" />
                <h2 id="completed-history-heading" className="font-display text-lg font-bold">
                  History (Done)
                </h2>
              </div>
              <span
                className="font-mono-num px-2.5 py-0.5 rounded-full text-xs font-bold border border-[var(--border-strong)]"
                style={{ backgroundColor: "var(--bg-surface)" }}
              >
                {doneItems.length} done
              </span>
            </div>

            {doneItems.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm text-[var(--text-muted)]">
                  Completed tasks will appear here so you can always review your history.
                </p>
              </div>
            ) : (
              <div>
                {doneItems.map((item) => (
                  <TaskRow
                    key={item.id}
                    item={item}
                    listName={listMap.get(item.list_id)?.name}
                    showDate
                    onToggle={handleToggleItem}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </WorkspaceShell>
  );
}
