"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Eye, EyeOff, Loader2 } from "lucide-react";
import { AuthShell } from "@/components/AuthShell";
import { useAuthTransition } from "@/components/AuthTransitionProvider";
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
  const [shakeCount, setShakeCount] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);
  const { startTransition } = useAuthTransition();

  useEffect(() => {
    router.prefetch("/app");
  }, [router]);

  const triggerShake = () => setShakeCount((c) => c + 1);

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
      if (nextFieldErrors.password) triggerShake();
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
        triggerShake();
        setSubmitting(false);
        return;
      }

      // Micro-interaction: morph button to checkmark, then trigger fly-through slide
      setLoginSuccess(true);
      window.setTimeout(() => {
        startTransition(() => {
          router.push("/app");
        });
      }, 380);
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
              <div
                key={shakeCount}
                className={`flex items-center rounded-xl border-[1.5px] bg-[var(--bg-elevated)] pr-1.5 focus-within:outline focus-within:outline-2 focus-within:outline-[var(--color-accent)] focus-within:outline-offset-2 ${
                  fieldErrors.password || error
                    ? "border-[var(--color-accent)]"
                    : "border-[var(--border-strong)]"
                } ${shakeCount > 0 ? "animate-facdi-shake" : ""}`}
              >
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
                  className="flex-1 min-w-0 px-3.5 py-2.5 bg-transparent text-base placeholder:text-[var(--text-muted)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle-hover)] transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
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
              disabled={submitting || loginSuccess}
              className="btn-tactile w-full py-3 px-4 rounded-xl border-[1.5px] border-[var(--border-strong)] text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-90"
              style={{
                backgroundColor: loginSuccess ? "var(--bg-surface)" : "var(--color-primary)",
                color: "var(--text-on-primary)",
              }}
            >
              {loginSuccess ? (
                <>
                  <Check className="w-4 h-4 stroke-[2.75] animate-facdi-check-pop" aria-hidden="true" />
                  <span>Signed in</span>
                </>
              ) : submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Signing in...</span>
                </>
              ) : (
                "Log in"
              )}
            </button>
          </form>

          <div className="relative flex items-center">
            <div className="flex-grow border-t border-[var(--border-subtle)]" />
            <span className="mx-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              or
            </span>
            <div className="flex-grow border-t border-[var(--border-subtle)]" />
          </div>

          <GoogleAuthButton onError={(msg) => setError(msg)} />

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
