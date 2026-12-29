"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ProfilePanel } from "@/components/Modals";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import type { Profile } from "@/types/facdi";

export function ProfilePageClient({ initialProfile }: { initialProfile: Profile }) {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile>(initialProfile);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <WorkspaceShell initialProfile={profile}>
      <div
        className="max-w-xl rounded-2xl border-[1.5px] border-[var(--border-strong)] p-6"
        style={{ backgroundColor: "var(--bg-elevated)" }}
      >
        <ProfilePanel
          profile={profile}
          onProfileUpdated={(updated) => setProfile(updated)}
          onLogout={handleLogout}
        />
      </div>
    </WorkspaceShell>
  );
}
