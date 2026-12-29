import React from "react";
import { OverviewClient } from "@/components/OverviewClient";
import { getWorkspaceContext } from "@/lib/workspace-data";

export const dynamic = "force-dynamic";

export default async function OverviewPage() {
  const { profile, lists, items } = await getWorkspaceContext();
  return (
    <OverviewClient
      initialProfile={profile}
      initialLists={lists}
      initialItems={items}
    />
  );
}
