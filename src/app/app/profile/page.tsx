import React from "react";
import { ProfilePageClient } from "@/components/ProfilePageClient";
import { getAuthProfile } from "@/lib/workspace-data";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const { profile } = await getAuthProfile();
  return <ProfilePageClient initialProfile={profile} />;
}
