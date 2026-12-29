import React from "react";
import { ProfilePageClient } from "@/components/ProfilePageClient";
import { getWorkspaceContext } from "@/lib/workspace-data";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const { profile } = await getWorkspaceContext();
  return <ProfilePageClient initialProfile={profile} />;
}
