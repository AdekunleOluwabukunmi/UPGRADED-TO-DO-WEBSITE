"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { AuthShell } from "@/components/AuthShell";
import { GoogleAuthButton } from "@/components/GoogleAuthButton";
import { OfflineBanner } from "@/components/OfflineBanner";
import { isValidEmail, isValidUsername, validatePassword } from "@/lib/validation";

type SignupFields = "firstName" | "lastName" | "username" | "email" | "password";

export default function SignupPage() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<SignupFields, string>>>({});
  const [submitting, setSubmitting] = useState(false);

  const clearFieldErr = (field: SignupFields) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Partial<Record<SignupFields, string>> = {};

    if (!firstName.trim()) errs.firstName = "First name is required.";
    if (!lastName.trim()) errs.lastName = "Last name is required.";

    if (!username.trim()) {
      errs.username = "Username is required.";
    } else if (!isValidUsername(username)) {
      errs.username = "3-24 chars: letters, numbers, or underscores.";
    }

    if (!email.trim()) {
      errs.email = "Email address is required.";
    } else if (!isValidEmail(email)) {
      errs.email = "Enter a valid email address.";
    }

    const passErr = validatePassword(password);
    if (passErr) errs.password = passErr;

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setError(null);
      return;
    }

    setFieldErrors({});
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          username: username.trim(),
          email: email.trim(),
          password,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data?.field && ["firstName", "lastName", "username", "email", "password"].includes(data.field)) {
          setFieldErrors({ [data.field as SignupFields]: data.error });
        } else {
          setError(data?.error || "Could not create account.");
        }
        setSubmitting(false);
        return;
      }

      if (data.needsVerification) {
        router.push(`/verify-email?email=${encodeURIComponent(data.email)}`);
      } else {
        router.push("/app");
        router.refresh();
      }
    } catch {
      setError("Network error. Please check your connection and try again.");
      setSubmitting(false);
    }
  };

  return (
    <>
      <OfflineBanner />
      <AuthShell
        title="Create your account"
        subtitle="A little more room to get things done."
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

          <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="signup-first-name" className="block text-sm font-semibold mb-1">
                  First name
                </label>
                <input
                  id="signup-first-name"
                  type="text"
                  autoComplete="given-name"
                  autoFocus
                  value={firstName}
                  onChange={(e) => {
                    setFirstName(e.target.value);
                    clearFieldErr("firstName");
                  }}
                  placeholder="Alex"
                  className={`w-full px-3.5 py-2.5 rounded-xl border-[1.5px] bg-[var(--bg-elevated)] text-base placeholder:text-[var(--text-muted)] ${
                    fieldErrors.firstName
                      ? "border-[var(--color-accent)]"
                      : "border-[var(--border-strong)]"
                  }`}
                />
                {fieldErrors.firstName && (
                  <p role="alert" className="mt-1 text-xs font-semibold text-[var(--color-error-text)]">
                    {fieldErrors.firstName}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="signup-last-name" className="block text-sm font-semibold mb-1">
                  Last name
                </label>
                <input
                  id="signup-last-name"
                  type="text"
                  autoComplete="family-name"
                  value={lastName}
                  onChange={(e) => {
                    setLastName(e.target.value);
                    clearFieldErr("lastName");
                  }}
                  placeholder="Morgan"
                  className={`w-full px-3.5 py-2.5 rounded-xl border-[1.5px] bg-[var(--bg-elevated)] text-base placeholder:text-[var(--text-muted)] ${
                    fieldErrors.lastName
                      ? "border-[var(--color-accent)]"
                      : "border-[var(--border-strong)]"
                  }`}
                />
                {fieldErrors.lastName && (
                  <p role="alert" className="mt-1 text-xs font-semibold text-[var(--color-error-text)]">
                    {fieldErrors.lastName}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="signup-username" className="block text-sm font-semibold mb-1">
                Username
              </label>
              <input
                id="signup-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  clearFieldErr("username");
                }}
                placeholder="alex_focus"
                className={`w-full px-3.5 py-2.5 rounded-xl border-[1.5px] bg-[var(--bg-elevated)] text-base placeholder:text-[var(--text-muted)] ${
                  fieldErrors.username
                    ? "border-[var(--color-accent)]"
                    : "border-[var(--border-strong)]"
                }`}
              />
              {fieldErrors.username && (
                <p role="alert" className="mt-1 text-xs font-semibold text-[var(--color-error-text)]">
                  {fieldErrors.username}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="signup-email" className="block text-sm font-semibold mb-1">
                Email address
              </label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearFieldErr("email");
                }}
                placeholder="you@example.com"
                className={`w-full px-3.5 py-2.5 rounded-xl border-[1.5px] bg-[var(--bg-elevated)] text-base placeholder:text-[var(--text-muted)] ${
                  fieldErrors.email
                    ? "border-[var(--color-accent)]"
                    : "border-[var(--border-strong)]"
                }`}
              />
              {fieldErrors.email && (
                <p role="alert" className="mt-1 text-xs font-semibold text-[var(--color-error-text)]">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="signup-password" className="block text-sm font-semibold mb-1">
                Password
              </label>
              <div className="flex items-stretch gap-2">
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearFieldErr("password");
                  }}
                  placeholder="Create a password"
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
              {fieldErrors.password ? (
                <p role="alert" className="mt-1 text-xs font-semibold text-[var(--color-error-text)]">
                  {fieldErrors.password}
                </p>
              ) : (
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Use at least 8 characters.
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
              Create account
            </button>
          </form>

          <p className="text-center text-sm text-[var(--text-muted)]">
            Already have an account?{" "}
            <Link href="/login" className="font-bold text-[var(--text-primary)] underline underline-offset-4">
              Log in
            </Link>
          </p>
        </div>
      </AuthShell>
    </>
  );
}
