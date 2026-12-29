import React from "react";
import Link from "next/link";
import { AuthShell } from "@/components/AuthShell";

export default function SessionExpiredPage() {
  return (
    <AuthShell
      title="Session expired"
      subtitle="For your security, please log in again."
    >
      <Link
        href="/login"
        className="btn-tactile w-full py-3 px-4 rounded-xl border-[1.5px] border-[var(--border-strong)] text-sm font-bold inline-flex items-center justify-center"
        style={{
          backgroundColor: "var(--color-primary)",
          color: "var(--text-on-primary)",
        }}
      >
        Return to login
      </Link>
    </AuthShell>
  );
}
