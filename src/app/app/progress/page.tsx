import React from "react";
import { ProgressClient } from "@/components/ProgressClient";
import { getWorkspaceContext } from "@/lib/workspace-data";

export const dynamic = "force-dynamic";

export default async function ProgressPage() {
  const { profile, lists, items } = await getWorkspaceContext();
  return (
    <ProgressClient
      initialProfile={profile}
      initialLists={lists}
      initialItems={items}
    />
  );
}
