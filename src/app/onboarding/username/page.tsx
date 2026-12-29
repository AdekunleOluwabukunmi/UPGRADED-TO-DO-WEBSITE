"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { AuthShell } from "@/components/AuthShell";
import { isValidUsername } from "@/lib/validation";

export default function UsernameOnboardingPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (!trimmed) {
      setError("Enter a username or choose Skip for now.");
      return;
    }
    if (!isValidUsername(trimmed)) {
      setError("Username must be 3-24 characters using letters, numbers, or underscores.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Could not save username.");
        setSaving(false);
        return;
      }
      router.push("/app");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setSaving(false);
    }
  };

  return (
    <AuthShell
      title="Add a username"
      subtitle="Pick a unique handle for your Facdi profile—or skip and add it later."
    >
      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label htmlFor="onboarding-username" className="block text-sm font-semibold mb-1.5">
            Username
          </label>
          <input
            id="onboarding-username"
            type="text"
            autoFocus
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              if (error) setError(null);
            }}
            placeholder="alex_focus"
            className="w-full px-3.5 py-2.5 rounded-xl border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-elevated)] text-base placeholder:text-[var(--text-muted)]"
          />
          <p className="mt-1.5 text-xs text-[var(--text-muted)]">
            3-24 characters: letters, numbers, or underscores.
          </p>
          {error && (
            <p role="alert" className="mt-1.5 text-xs font-semibold text-[var(--color-error-text)]">
              {error}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="btn-tactile flex-1 py-3 px-4 rounded-xl border-[1.5px] border-[var(--border-strong)] text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60"
            style={{
              backgroundColor: "var(--color-primary)",
              color: "var(--text-on-primary)",
            }}
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            Save username
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => router.push("/app")}
            className="py-3 px-4 rounded-xl border-[1.5px] border-[var(--border-subtle)] text-sm font-semibold hover:bg-[var(--bg-subtle-hover)]"
          >
            Skip for now
          </button>
        </div>
      </form>
    </AuthShell>
  );
}
