"use client";

import React, { useEffect, useState } from "react";
import { Check, Loader2, LogOut, Moon, Sun, Trash2, X } from "lucide-react";
import { LIST_ICON_OPTIONS, ListIcon } from "@/components/ListIcon";
import { useTheme } from "@/components/ThemeProvider";
import type { ListIconKey, Profile, ThemePreference } from "@/types/facdi";

interface CreateListModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string, icon: ListIconKey) => Promise<void>;
}

export function CreateListModal({ open, onClose, onCreate }: CreateListModalProps) {
  const [name, setName] = useState("");
  const [icon, setIcon] = useState<ListIconKey>("list");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) {
      setName("");
      setIcon("list");
      setError(null);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("List name cannot be empty.");
      return;
    }
    if (trimmed.length > 100) {
      setError("List name must be 100 characters or fewer.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onCreate(trimmed, icon);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create list.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-list-title"
    >
      <div
        className="w-full max-w-md rounded-2xl border-[1.5px] border-[var(--border-strong)] p-6"
        style={{
          backgroundColor: "var(--bg-elevated)",
          boxShadow: "var(--shadow-modal)",
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 id="create-list-title" className="font-display text-xl font-bold">
            Create a new list
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="p-2 rounded-lg hover:bg-[var(--bg-subtle-hover)] text-[var(--text-muted)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="new-list-name" className="block text-sm font-semibold mb-1.5">
              List name
            </label>
            <input
              id="new-list-name"
              type="text"
              autoFocus
              maxLength={100}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. Work, Groceries, Weekend"
              className="w-full px-3.5 py-2.5 rounded-xl border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-canvas)] text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
            {error && (
              <p role="alert" className="mt-1.5 text-xs font-semibold text-[var(--color-error-text)]">
                {error}
              </p>
            )}
          </div>

          <div>
            <span className="block text-sm font-semibold mb-2">Icon</span>
            <div className="grid grid-cols-6 gap-2">
              {LIST_ICON_OPTIONS.map((opt) => {
                const selected = icon === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setIcon(opt.key)}
                    aria-label={opt.label}
                    aria-pressed={selected}
                    className={`flex items-center justify-center h-11 rounded-xl border-[1.5px] transition-colors ${
                      selected
                        ? "border-[var(--border-strong)] bg-[var(--color-primary)] text-[var(--text-on-primary)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle-hover)]"
                    }`}
                  >
                    <ListIcon icon={opt.key} className="w-5 h-5" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2.5 rounded-xl border-[1.5px] border-[var(--border-subtle)] text-sm font-semibold hover:bg-[var(--bg-subtle-hover)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-tactile px-5 py-2.5 rounded-xl border-[1.5px] border-[var(--border-strong)] text-sm font-bold inline-flex items-center gap-2 disabled:opacity-60"
              style={{
                backgroundColor: "var(--color-primary)",
                color: "var(--text-on-primary)",
              }}
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Create list
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface DeleteListModalProps {
  open: boolean;
  listName: string;
  itemCount: number;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

export function DeleteListModal({
  open,
  listName,
  itemCount,
  onClose,
  onConfirm,
}: DeleteListModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) setError(null);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const handleConfirm = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete list.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-list-title"
    >
      <div
        className="w-full max-w-md rounded-2xl border-[1.5px] border-[var(--border-strong)] p-6"
        style={{
          backgroundColor: "var(--bg-elevated)",
          boxShadow: "var(--shadow-modal)",
        }}
      >
        <div className="flex items-start gap-3 mb-3">
          <div
            className="p-2.5 rounded-xl shrink-0"
            style={{
              backgroundColor: "var(--color-error-bg)",
              color: "var(--color-error-text)",
            }}
          >
            <Trash2 className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 id="delete-list-title" className="font-display text-xl font-bold">
              Delete &ldquo;{listName}&rdquo;?
            </h2>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">
              This permanently removes this list and{" "}
              {itemCount === 0
                ? "its tasks"
                : itemCount === 1
                ? "the 1 task inside it"
                : `all ${itemCount} tasks inside it`}
              . This action cannot be undone.
            </p>
          </div>
        </div>

        {error && (
          <p role="alert" className="mb-3 text-xs font-semibold text-[var(--color-error-text)]">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-3">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="px-4 py-2.5 rounded-xl border-[1.5px] border-[var(--border-subtle)] text-sm font-semibold hover:bg-[var(--bg-subtle-hover)]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={submitting}
            className="px-5 py-2.5 rounded-xl border-[1.5px] border-[var(--color-accent)] text-sm font-bold inline-flex items-center gap-2 disabled:opacity-60"
            style={{
              backgroundColor: "var(--color-error-bg)",
              color: "var(--color-error-text)",
            }}
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            Delete list
          </button>
        </div>
      </div>
    </div>
  );
}

interface ProfilePanelProps {
  profile: Profile;
  onProfileUpdated: (updated: Profile) => void;
  onLogout: () => Promise<void>;
  onClose?: () => void;
}

export function ProfilePanel({
  profile,
  onProfileUpdated,
  onLogout,
  onClose,
}: ProfilePanelProps) {
  const { theme, setTheme } = useTheme();
  const [firstName, setFirstName] = useState(profile.first_name);
  const [lastName, setLastName] = useState(profile.last_name);
  const [username, setUsername] = useState(profile.username ?? "");
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setFirstName(profile.first_name);
    setLastName(profile.last_name);
    setUsername(profile.username ?? "");
  }, [profile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedNotice(false);

    try {
      const payload: Record<string, string> = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      };
      if (username.trim()) {
        payload.username = username.trim();
      } else if (profile.username) {
        setError("Username cannot be cleared once set.");
        setSaving(false);
        return;
      }

      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Could not update profile.");
      }

      onProfileUpdated(data.profile);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleThemeChange = (next: ThemePreference) => {
    if (next === theme) return;
    setTheme(next);
    void fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ themePreference: next }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.profile) {
          onProfileUpdated(data.profile);
        }
      })
      .catch(() => {
        // Local theme already applied; ignore background sync failure
      });
  };

  const handleLogoutClick = async () => {
    setLoggingOut(true);
    await onLogout();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold">Your profile</h2>
          <p className="text-sm text-[var(--text-muted)]">
            Manage your Facdi identity, theme, and session.
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile"
            className="p-2 rounded-lg hover:bg-[var(--bg-subtle-hover)] text-[var(--text-muted)]"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Email & Provider Read-only Box */}
      <div
        className="rounded-xl border border-[var(--border-subtle)] p-3.5 flex flex-wrap items-center justify-between gap-2"
        style={{ backgroundColor: "var(--bg-canvas)" }}
      >
        <div>
          <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Email address
          </span>
          <span className="text-sm font-semibold">{profile.email}</span>
        </div>
        <span
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border border-[var(--border-strong)]"
          style={{ backgroundColor: "var(--bg-surface)" }}
        >
          <Check className="w-3.5 h-3.5" aria-hidden="true" />
          Verified ({profile.auth_provider === "google" ? "Google" : "Email"})
        </span>
      </div>

      {/* Theme Toggle */}
      <div>
        <span className="block text-sm font-semibold mb-2">Appearance</span>
        <div
          className="grid grid-cols-2 gap-2 p-1 rounded-xl border border-[var(--border-subtle)]"
          style={{ backgroundColor: "var(--bg-canvas)" }}
        >
          <button
            type="button"
            onClick={() => handleThemeChange("light")}
            aria-pressed={theme === "light"}
            className={`py-2 px-3 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 ${
              theme === "light"
                ? "bg-[var(--color-primary)] text-[var(--text-on-primary)] border border-[var(--border-strong)]"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Sun className="w-4 h-4" aria-hidden="true" />
            Light
          </button>
          <button
            type="button"
            onClick={() => handleThemeChange("dark")}
            aria-pressed={theme === "dark"}
            className={`py-2 px-3 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 ${
              theme === "dark"
                ? "bg-[var(--color-primary)] text-[var(--text-on-primary)] border border-[var(--border-strong)]"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Moon className="w-4 h-4" aria-hidden="true" />
            Dark
          </button>
        </div>
      </div>

      {/* Editable Identity Form */}
      <form onSubmit={handleSaveProfile} className="space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="profile-first-name" className="block text-xs font-semibold mb-1">
              First name
            </label>
            <input
              id="profile-first-name"
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-canvas)] text-base"
            />
          </div>
          <div>
            <label htmlFor="profile-last-name" className="block text-xs font-semibold mb-1">
              Last name
            </label>
            <input
              id="profile-last-name"
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-canvas)] text-base"
            />
          </div>
        </div>

        <div>
          <label htmlFor="profile-username" className="block text-xs font-semibold mb-1">
            Username{" "}
            {!profile.username && (
              <span className="text-[var(--color-accent)]">(Add a username)</span>
            )}
          </label>
          <input
            id="profile-username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g. alex_focus"
            className="w-full px-3 py-2 rounded-xl border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-canvas)] text-base"
          />
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            3-24 characters: letters, numbers, or underscores.
          </p>
        </div>

        {error && (
          <p role="alert" className="text-xs font-semibold text-[var(--color-error-text)]">
            {error}
          </p>
        )}

        {savedNotice && (
          <p className="text-xs font-semibold text-[var(--text-primary)]">
            Profile saved.
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={handleLogoutClick}
            disabled={loggingOut}
            className="px-4 py-2.5 rounded-xl border-[1.5px] border-[var(--border-subtle)] text-sm font-semibold text-[var(--color-error-text)] hover:bg-[var(--color-error-bg)] inline-flex items-center gap-2"
          >
            {loggingOut ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <LogOut className="w-4 h-4" aria-hidden="true" />
            )}
            Log out
          </button>

          <button
            type="submit"
            disabled={saving}
            className="btn-tactile px-5 py-2.5 rounded-xl border-[1.5px] border-[var(--border-strong)] text-sm font-bold inline-flex items-center gap-2 disabled:opacity-60"
            style={{
              backgroundColor: "var(--color-primary)",
              color: "var(--text-on-primary)",
            }}
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            Save changes
          </button>
        </div>
      </form>
    </div>
  );
}

export function ProfileModal({
  open,
  profile,
  onProfileUpdated,
  onLogout,
  onClose,
}: ProfilePanelProps & { open: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-label="Your profile"
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border-[1.5px] border-[var(--border-strong)] p-6"
        style={{
          backgroundColor: "var(--bg-elevated)",
          boxShadow: "var(--shadow-modal)",
        }}
      >
        <ProfilePanel
          profile={profile}
          onProfileUpdated={onProfileUpdated}
          onLogout={onLogout}
          onClose={onClose}
        />
      </div>
    </div>
  );
}
