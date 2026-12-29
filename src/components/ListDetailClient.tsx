"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Pencil, Trash2, X } from "lucide-react";
import { DeleteListModal } from "@/components/Modals";
import { TaskRow } from "@/components/TaskRow";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import type { Profile, TodoItem, TodoList } from "@/types/facdi";

interface ListDetailClientProps {
  initialProfile: Profile;
  initialList: TodoList;
  initialItems: TodoItem[];
}

export function ListDetailClient({
  initialProfile,
  initialList,
  initialItems,
}: ListDetailClientProps) {
  const router = useRouter();

  const [list, setList] = useState<TodoList>(initialList);
  const [items, setItems] = useState<TodoItem[]>(initialItems);

  // Rename list state
  const [renaming, setRenaming] = useState(false);
  const [nameDraft, setNameDraft] = useState(initialList.name);
  const [renameError, setRenameError] = useState<string | null>(null);
  const [renameBusy, setRenameBusy] = useState(false);

  // Delete list modal
  const [deleteOpen, setDeleteOpen] = useState(false);

  // Add item state
  const [newTaskText, setNewTaskText] = useState("");
  const [addError, setAddError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  // Global mutation error
  const [actionError, setActionError] = useState<string | null>(null);

  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => {
      if (a.is_done !== b.is_done) return a.is_done ? 1 : -1;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [items]);

  const totalCount = items.length;
  const doneCount = items.filter((i) => i.is_done).length;
  const openCount = totalCount - doneCount;
  const progressPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const handleRenameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameDraft.trim();
    if (!trimmed) {
      setRenameError("List name cannot be empty.");
      return;
    }
    if (trimmed === list.name) {
      setRenaming(false);
      setRenameError(null);
      return;
    }

    setRenameBusy(true);
    setRenameError(null);
    try {
      const res = await fetch(`/api/lists/${list.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      if (res.status === 401) {
        router.push("/session-expired");
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not rename list.");
      }
      setList(data.list);
      setRenaming(false);
    } catch (err) {
      setRenameError(err instanceof Error ? err.message : "Could not rename list.");
    } finally {
      setRenameBusy(false);
    }
  };

  const handleConfirmDeleteList = async () => {
    const res = await fetch(`/api/lists/${list.id}`, { method: "DELETE" });
    if (res.status === 401) {
      router.push("/session-expired");
      return;
    }
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Could not delete list.");
    }
    router.push("/app/lists");
    router.refresh();
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskText.trim();
    if (!trimmed) {
      setAddError("Task text cannot be empty.");
      return;
    }
    setAdding(true);
    setAddError(null);
    setActionError(null);

    try {
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listId: list.id, text: trimmed }),
      });
      if (res.status === 401) {
        router.push("/session-expired");
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not add task.");
      }
      setItems((prev) => [data.item, ...prev]);
      setNewTaskText("");
    } catch (err) {
      setAddError(err instanceof Error ? err.message : "Could not add task.");
    } finally {
      setAdding(false);
    }
  };

  const handleToggleItem = async (item: TodoItem) => {
    const nextDone = !item.is_done;
    setActionError(null);
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, is_done: nextDone } : i))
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
      if (!res.ok) throw new Error("Failed to update item");
    } catch {
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, is_done: item.is_done } : i))
      );
      setActionError("Could not update task status. Please try again.");
    }
  };

  const handleEditItem = async (item: TodoItem, nextText: string) => {
    setActionError(null);
    const prevText = item.text;
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, text: nextText } : i))
    );

    const res = await fetch(`/api/items/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: nextText }),
    });
    if (res.status === 401) {
      router.push("/session-expired");
      return;
    }
    const data = await res.json();
    if (!res.ok) {
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, text: prevText } : i))
      );
      throw new Error(data.error || "Could not edit task.");
    }
    setItems((prev) => prev.map((i) => (i.id === item.id ? data.item : i)));
  };

  const handleDeleteItem = async (item: TodoItem) => {
    setActionError(null);
    const snapshot = items;
    setItems((prev) => prev.filter((i) => i.id !== item.id));

    try {
      const res = await fetch(`/api/items/${item.id}`, { method: "DELETE" });
      if (res.status === 401) {
        router.push("/session-expired");
        return;
      }
      if (!res.ok) throw new Error("Could not delete task.");
    } catch {
      setItems(snapshot);
      setActionError("Could not delete task. Please try again.");
    }
  };

  return (
    <WorkspaceShell initialProfile={initialProfile}>
      <div className="max-w-2xl space-y-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-4 text-sm font-semibold text-[var(--text-muted)]">
          <Link
            href="/app"
            className="inline-flex items-center gap-1.5 hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Overview
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/app/lists" className="hover:text-[var(--text-primary)]">
            My lists
          </Link>
        </div>

        {/* List Title Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
              My lists
            </p>

            {renaming ? (
              <form onSubmit={handleRenameSubmit} className="mt-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    autoFocus
                    maxLength={100}
                    value={nameDraft}
                    onChange={(e) => {
                      setNameDraft(e.target.value);
                      if (renameError) setRenameError(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        setRenaming(false);
                        setNameDraft(list.name);
                        setRenameError(null);
                      }
                    }}
                    aria-label="List name"
                    className="flex-1 min-w-[200px] px-3 py-1.5 rounded-xl border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-elevated)] font-display text-2xl font-bold"
                  />
                  <button
                    type="submit"
                    disabled={renameBusy}
                    className="btn-tactile px-4 py-2 rounded-xl border-[1.5px] border-[var(--border-strong)] text-sm font-bold"
                    style={{
                      backgroundColor: "var(--color-primary)",
                      color: "var(--text-on-primary)",
                    }}
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRenaming(false);
                      setNameDraft(list.name);
                      setRenameError(null);
                    }}
                    aria-label="Cancel rename"
                    className="p-2 rounded-xl border border-[var(--border-subtle)] text-[var(--text-muted)] hover:bg-[var(--bg-subtle-hover)]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {renameError && (
                  <p role="alert" className="text-xs font-semibold text-[var(--color-error-text)]">
                    {renameError}
                  </p>
                )}
              </form>
            ) : (
              <>
                <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-0.5 break-words">
                  {list.name}
                </h1>
                <p className="mt-1 font-mono-num text-sm text-[var(--text-muted)]">
                  {openCount} open {openCount === 1 ? "task" : "tasks"}
                </p>
              </>
            )}
          </div>

          {!renaming && (
            <div className="flex items-center gap-2 shrink-0 pt-2">
              <button
                type="button"
                onClick={() => {
                  setNameDraft(list.name);
                  setRenaming(true);
                }}
                aria-label="Rename list"
                className="w-10 h-10 rounded-xl border border-[var(--border-subtle)] flex items-center justify-center hover:bg-[var(--bg-subtle-hover)]"
                style={{ backgroundColor: "var(--bg-surface)" }}
              >
                <Pencil className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteOpen(true)}
                aria-label="Delete list"
                className="w-10 h-10 rounded-xl border border-[var(--color-accent)] flex items-center justify-center"
                style={{
                  backgroundColor: "var(--color-error-bg)",
                  color: "var(--color-error-text)",
                }}
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* Add Task Input */}
        <form onSubmit={handleAddItem} className="space-y-1.5">
          <div className="flex items-stretch gap-2.5">
            <input
              type="text"
              maxLength={500}
              value={newTaskText}
              onChange={(e) => {
                setNewTaskText(e.target.value);
                if (addError) setAddError(null);
              }}
              placeholder="Add a task..."
              aria-label="Add a task"
              className="flex-1 min-w-0 px-4 py-3 rounded-xl border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-elevated)] text-base placeholder:text-[var(--text-muted)]"
            />
            <button
              type="submit"
              disabled={adding}
              className="btn-tactile px-5 py-3 rounded-xl border-[1.5px] border-[var(--border-strong)] text-sm font-bold inline-flex items-center gap-2 disabled:opacity-60"
              style={{
                backgroundColor: "var(--color-primary)",
                color: "var(--text-on-primary)",
              }}
            >
              {adding && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              Add
            </button>
          </div>
          {addError && (
            <p role="alert" className="text-xs font-semibold text-[var(--color-error-text)]">
              {addError}
            </p>
          )}
        </form>

        {actionError && (
          <div
            role="alert"
            className="p-3 rounded-xl border border-[var(--color-accent)] text-sm font-semibold"
            style={{
              backgroundColor: "var(--color-error-bg)",
              color: "var(--color-error-text)",
            }}
          >
            {actionError}
          </div>
        )}

        {/* Tasks Card */}
        <section
          aria-labelledby="list-tasks-heading"
          className="rounded-2xl border-[1.5px] border-[var(--border-strong)] overflow-hidden"
          style={{ backgroundColor: "var(--bg-elevated)" }}
        >
          <div className="px-4 py-3.5 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <h2 id="list-tasks-heading" className="font-display text-lg font-bold">
              Tasks
            </h2>
            <span
              className="font-mono-num px-3 py-0.5 rounded-full text-xs font-bold border border-[var(--border-strong)]"
              style={{ backgroundColor: "var(--bg-surface)" }}
            >
              {openCount} open
            </span>
          </div>

          {sortedItems.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-[var(--text-muted)]">
                Nothing on &ldquo;{list.name}&rdquo; yet. Add your first task above.
              </p>
            </div>
          ) : (
            <div>
              {sortedItems.map((item) => (
                <TaskRow
                  key={item.id}
                  item={item}
                  onToggle={handleToggleItem}
                  onEdit={handleEditItem}
                  onDelete={handleDeleteItem}
                />
              ))}
            </div>
          )}
        </section>

        {/* Task Progress Footer Card */}
        <div
          className="rounded-2xl border-[1.5px] border-[var(--border-strong)] p-4 space-y-2.5"
          style={{ backgroundColor: "var(--bg-surface)" }}
        >
          <div className="flex items-center justify-between text-xs font-bold">
            <span>Task progress</span>
            <span className="font-mono-num">
              {doneCount} of {totalCount} {totalCount === 1 ? "task" : "tasks"} complete
            </span>
          </div>
          <div
            className="w-full h-2 rounded-full overflow-hidden border border-[var(--border-strong)]"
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
      </div>

      <DeleteListModal
        open={deleteOpen}
        listName={list.name}
        itemCount={totalCount}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleConfirmDeleteList}
      />
    </WorkspaceShell>
  );
}
