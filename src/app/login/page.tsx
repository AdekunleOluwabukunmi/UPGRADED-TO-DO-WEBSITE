"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { AuthShell } from "@/components/AuthShell";
import { GoogleAuthButton } from "@/components/GoogleAuthButton";
import { OfflineBanner } from "@/components/OfflineBanner";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackErr = searchParams.get("error");

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(
    callbackErr ? "Authentication could not be completed. Please try again." : null
  );
  const [fieldErrors, setFieldErrors] = useState<{
    identifier?: string;
    password?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextFieldErrors: { identifier?: string; password?: string } = {};

    if (!identifier.trim()) {
      nextFieldErrors.identifier = "Email address or username is required.";
    }
    if (!password) {
      nextFieldErrors.password = "Password is required.";
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      setError(null);
      return;
    }

    setFieldErrors({});
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data?.code === "EMAIL_NOT_VERIFIED" && data?.email) {
          router.push(`/verify-email?email=${encodeURIComponent(data.email)}`);
          return;
        }
        setError(data?.error || "That email/username and password don't match.");
        setSubmitting(false);
        return;
      }

      router.push("/app");
      router.refresh();
    } catch {
      setError("Network error. Please check your connection and try again.");
      setSubmitting(false);
    }
  };

  return (
    <>
      <OfflineBanner />
      <AuthShell
        title="Welcome back"
        subtitle="Log in to bring your tasks back into focus."
      >
        <div className="space-y-5">
          <GoogleAuthButton onError={(msg) => setError(msg)} />

          <div className="relative flex items-center">
            <div className="flex-grow border-t border-[var(--border-subtle)]" />
            <span className="mx-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              or
            </span>
            <div className="flex-grow border-t border-[var(--border-subtle)]" />
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {error && (
              <div
                role="alert"
                className="p-3 rounded-xl border border-[var(--color-accent)] text-sm font-semibold"
                style={{
                  backgroundColor: "var(--color-error-bg)",
                  color: "var(--color-error-text)",
                }}
              >
                {error}
              </div>
            )}

            <div>
              <label htmlFor="login-identifier" className="block text-sm font-semibold mb-1.5">
                Email or username
              </label>
              <input
                id="login-identifier"
                type="text"
                autoComplete="username"
                autoFocus
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  if (fieldErrors.identifier) {
                    setFieldErrors((prev) => ({ ...prev, identifier: undefined }));
                  }
                }}
                placeholder="alex@example.com or alex_focus"
                className={`w-full px-3.5 py-2.5 rounded-xl border-[1.5px] bg-[var(--bg-elevated)] text-base placeholder:text-[var(--text-muted)] ${
                  fieldErrors.identifier
                    ? "border-[var(--color-accent)]"
                    : "border-[var(--border-strong)]"
                }`}
              />
              {fieldErrors.identifier && (
                <p role="alert" className="mt-1.5 text-xs font-semibold text-[var(--color-error-text)]">
                  {fieldErrors.identifier}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-semibold mb-1.5">
                Password
              </label>
              <div className="flex items-stretch gap-2">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: undefined }));
                    }
                  }}
                  placeholder="Enter your password"
                  className={`flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border-[1.5px] bg-[var(--bg-elevated)] text-base placeholder:text-[var(--text-muted)] ${
                    fieldErrors.password
                      ? "border-[var(--color-accent)]"
                      : "border-[var(--border-strong)]"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="px-3.5 rounded-xl border-[1.5px] border-[var(--border-subtle)] text-xs font-bold hover:bg-[var(--bg-subtle-hover)]"
                  style={{ backgroundColor: "var(--bg-surface)" }}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              {fieldErrors.password && (
                <p role="alert" className="mt-1.5 text-xs font-semibold text-[var(--color-error-text)]">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-tactile w-full py-3 px-4 rounded-xl border-[1.5px] border-[var(--border-strong)] text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60"
              style={{
                backgroundColor: "var(--color-primary)",
                color: "var(--text-on-primary)",
              }}
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              Log in
            </button>
          </form>

          <p className="text-center text-sm text-[var(--text-muted)]">
            New to Facdi?{" "}
            <Link href="/signup" className="font-bold text-[var(--text-primary)] underline underline-offset-4">
              Sign up
            </Link>
          </p>
        </div>
      </AuthShell>
    </>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginFormContent />
    </Suspense>
  );
}
