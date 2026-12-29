"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2, MailCheck } from "lucide-react";
import { AuthShell } from "@/components/AuthShell";
import { createClient } from "@/lib/supabase/client";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleResend = async () => {
    if (!email) {
      setError("Missing email address. Please return to sign up or log in.");
      return;
    }
    setSending(true);
    setError(null);
    setStatus(null);
    try {
      const supabase = createClient();
      const { error: resendErr } = await supabase.auth.resend({
        type: "signup",
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/api/auth/callback`,
        },
      });
      if (resendErr) {
        setError(resendErr.message);
      } else {
        setStatus("Verification email sent. Check your inbox and spam folder.");
      }
    } catch {
      setError("Could not resend verification email.");
    } finally {
      setSending(false);
    }
  };

  return (
    <AuthShell
      title="Verify your email"
      subtitle="One quick check before you enter your workspace."
    >
      <div
        className="rounded-2xl border-[1.5px] border-[var(--border-strong)] p-5 space-y-4"
        style={{ backgroundColor: "var(--bg-elevated)" }}
      >
        <div className="flex items-start gap-3">
          <div
            className="p-2.5 rounded-xl border border-[var(--border-strong)] shrink-0"
            style={{ backgroundColor: "var(--bg-surface)" }}
          >
            <MailCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-sm leading-relaxed text-[var(--text-primary)]">
            We sent a verification link to{" "}
            <strong className="font-bold">{email || "your email address"}</strong>.
            Click the link in your inbox to activate your Facdi account.
          </p>
        </div>

        {status && (
          <p className="text-xs font-semibold text-[var(--text-primary)]">{status}</p>
        )}
        {error && (
          <p role="alert" className="text-xs font-semibold text-[var(--color-error-text)]">
            {error}
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleResend}
            disabled={sending || !email}
            className="btn-tactile flex-1 py-2.5 px-4 rounded-xl border-[1.5px] border-[var(--border-strong)] text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60"
            style={{
              backgroundColor: "var(--color-primary)",
              color: "var(--text-on-primary)",
            }}
          >
            {sending && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            Resend email
          </button>

          <Link
            href="/login"
            className="py-2.5 px-4 rounded-xl border-[1.5px] border-[var(--border-subtle)] text-sm font-semibold text-center hover:bg-[var(--bg-subtle-hover)]"
          >
            Return to login
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailContent />
    </Suspense>
  );
}
