"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";
import { ListIcon } from "@/components/ListIcon";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import type { Profile, TodoListSummary } from "@/types/facdi";

interface ListsDirectoryClientProps {
  initialProfile: Profile;
  initialLists: TodoListSummary[];
}

export function ListsDirectoryClient({
  initialProfile,
  initialLists,
}: ListsDirectoryClientProps) {
  const [lists, setLists] = useState<TodoListSummary[]>(initialLists);
  const [createSignal, setCreateSignal] = useState(0);

  return (
    <WorkspaceShell
      initialProfile={initialProfile}
      openCreateSignal={createSignal}
      onListCreated={(newList) => setLists((prev) => [newList, ...prev])}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
              Your workspace
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight mt-0.5">
              My lists
            </h1>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Open a list to see what needs your attention.
            </p>
          </div>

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
            New list
          </button>
        </div>

        {lists.length === 0 ? (
          <div
            className="rounded-2xl border-[1.5px] border-[var(--border-strong)] p-10 text-center space-y-3"
            style={{ backgroundColor: "var(--bg-elevated)" }}
          >
            <h2 className="font-display text-xl font-bold">No lists yet</h2>
            <p className="text-sm text-[var(--text-muted)] max-w-sm mx-auto">
              Create your first list to organize work, errands, or personal goals.
            </p>
            <button
              type="button"
              onClick={() => setCreateSignal((s) => s + 1)}
              className="btn-tactile inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border-[1.5px] border-[var(--border-strong)] text-sm font-bold"
              style={{
                backgroundColor: "var(--color-primary)",
                color: "var(--text-on-primary)",
              }}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Create your first list
            </button>
          </div>
        ) : (
          <div
            className="rounded-2xl border-[1.5px] border-[var(--border-strong)] overflow-hidden"
            style={{ backgroundColor: "var(--bg-elevated)" }}
          >
            {lists.map((list) => (
              <Link
                key={list.id}
                href={`/app/lists/${list.id}`}
                prefetch
                className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[var(--border-subtle)] last:border-b-0 transition-colors hover:bg-[var(--bg-subtle-hover)]/60"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className="w-11 h-11 rounded-full border-[1.5px] border-[var(--border-strong)] flex items-center justify-center shrink-0"
                    style={{ backgroundColor: "var(--bg-surface)" }}
                  >
                    <ListIcon icon={list.icon} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-base font-bold truncate">{list.name}</p>
                    <p className="font-mono-num text-xs text-[var(--text-muted)]">
                      {list.open_count} open {list.open_count === 1 ? "task" : "tasks"}
                    </p>
                  </div>
                </div>

                <ChevronRight
                  className="w-5 h-5 text-[var(--text-muted)] shrink-0"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        )}
      </div>
    </WorkspaceShell>
  );
}
