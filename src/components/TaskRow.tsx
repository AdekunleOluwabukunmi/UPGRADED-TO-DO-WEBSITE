"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, ChevronRight, Pencil, Trash2, X } from "lucide-react";
import type { TodoItem } from "@/types/facdi";

interface TaskRowProps {
  item: TodoItem;
  listName?: string;
  showDate?: boolean;
  onToggle: (item: TodoItem) => Promise<void>;
  onEdit?: (item: TodoItem, nextText: string) => Promise<void>;
  onDelete?: (item: TodoItem) => Promise<void>;
}

function formatShortDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function TaskRow({
  item,
  listName,
  showDate = false,
  onToggle,
  onEdit,
  onDelete,
}: TaskRowProps) {
  const [editing, setEditing] = useState(false);
  const [draftText, setDraftText] = useState(item.text);
  const [editError, setEditError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [justToggled, setJustToggled] = useState(false);

  const handleToggle = async () => {
    if (busy) return;
    setBusy(true);
    setJustToggled(true);
    window.setTimeout(() => setJustToggled(false), 300);
    try {
      await onToggle(item);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onEdit) return;
    const trimmed = draftText.trim();
    if (!trimmed) {
      setEditError("Task text cannot be empty.");
      return;
    }
    if (trimmed === item.text) {
      setEditing(false);
      setEditError(null);
      return;
    }

    setBusy(true);
    setEditError(null);
    try {
      await onEdit(item, trimmed);
      setEditing(false);
    } catch (err) {
      setEditError(err instanceof Error ? err.message : "Could not save task.");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!onDelete || busy) return;
    setBusy(true);
    try {
      await onDelete(item);
    } finally {
      setBusy(false);
    }
  };

  const dateText = formatShortDate(item.is_done ? item.updated_at : item.created_at);

  return (
    <div className="group px-4 py-3.5 border-b border-[var(--border-subtle)] last:border-b-0 flex items-start justify-between gap-3 transition-colors hover:bg-[var(--bg-subtle-hover)]/45">
      <div className="flex items-start gap-3.5 flex-1 min-w-0">
        <button
          type="button"
          role="checkbox"
          aria-checked={item.is_done}
          aria-label={item.is_done ? `Mark "${item.text}" as not done` : `Mark "${item.text}" as done`}
          disabled={busy}
          onClick={handleToggle}
          className={`mt-0.5 w-6 h-6 rounded-md border-[1.5px] border-[var(--border-strong)] shrink-0 flex items-center justify-center transition-transform active:scale-90 hover:scale-105 disabled:opacity-60 ${
            justToggled ? "animate-facdi-check-pop" : ""
          }`}
          style={{
            backgroundColor: item.is_done ? "var(--color-primary)" : "var(--bg-canvas)",
            color: "var(--text-on-primary)",
          }}
        >
          {item.is_done && (
            <Check className="w-4 h-4 stroke-[2.75] animate-facdi-check-pop" aria-hidden="true" />
          )}
        </button>

        {editing ? (
          <form onSubmit={handleSaveEdit} className="flex-1 min-w-0 space-y-1.5">
            <div className="flex items-center gap-2">
              <input
                type="text"
                autoFocus
                maxLength={500}
                value={draftText}
                onChange={(e) => {
                  setDraftText(e.target.value);
                  if (editError) setEditError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setEditing(false);
                    setDraftText(item.text);
                    setEditError(null);
                  }
                }}
                aria-label="Edit task text"
                className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-canvas)] text-base"
              />
              <button
                type="submit"
                disabled={busy}
                className="px-3 py-1.5 rounded-lg border-[1.5px] border-[var(--border-strong)] text-xs font-bold"
                style={{
                  backgroundColor: "var(--color-primary)",
                  color: "var(--text-on-primary)",
                }}
              >
                Save
              </button>
              <button
                type="button"
                aria-label="Cancel edit"
                onClick={() => {
                  setEditing(false);
                  setDraftText(item.text);
                  setEditError(null);
                }}
                className="p-1.5 rounded-lg border border-[var(--border-subtle)] text-[var(--text-muted)] hover:bg-[var(--bg-subtle-hover)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {editError && (
              <p role="alert" className="text-xs font-semibold text-[var(--color-error-text)]">
                {editError}
              </p>
            )}
          </form>
        ) : (
          <div className="flex-1 min-w-0 pt-0.5">
            <p
              className={`text-sm sm:text-base break-words leading-snug transition-opacity ${
                item.is_done
                  ? "line-through text-[var(--text-muted)] opacity-80"
                  : "font-medium text-[var(--text-primary)]"
              }`}
            >
              {item.text}
            </p>
            {showDate && dateText && (
              <p className="mt-1 font-mono-num text-[11px] text-[var(--text-muted)]">
                {item.is_done ? `Done ${dateText}` : `Pending · ${dateText}`}
              </p>
            )}
          </div>
        )}
      </div>

      {!editing && (
        <div className="flex items-center gap-1.5 shrink-0">
          {listName && (
            <Link
              href={`/app/lists/${item.list_id}`}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border border-[var(--border-subtle)] hover:bg-[var(--bg-surface)]"
              style={{ backgroundColor: "var(--bg-canvas)" }}
            >
              <span className="max-w-[90px] truncate">{listName}</span>
              <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            </Link>
          )}

          {onEdit && (
            <button
              type="button"
              onClick={() => {
                setDraftText(item.text);
                setEditing(true);
              }}
              aria-label={`Edit "${item.text}"`}
              className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle-hover)] md:opacity-75 md:group-hover:opacity-100 focus:opacity-100"
            >
              <Pencil className="w-4 h-4" aria-hidden="true" />
            </button>
          )}

          {onDelete && (
            <button
              type="button"
              disabled={busy}
              onClick={handleDelete}
              aria-label={`Delete "${item.text}"`}
              className="p-2 rounded-lg text-[var(--color-error-text)] hover:bg-[var(--color-error-bg)] md:opacity-75 md:group-hover:opacity-100 focus:opacity-100 disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
