import React from "react";
import { ListsDirectoryClient } from "@/components/ListsDirectoryClient";
import { getWorkspaceContext } from "@/lib/workspace-data";

export const dynamic = "force-dynamic";

export default async function ListsDirectoryPage() {
  const { profile, lists } = await getWorkspaceContext();
  return <ListsDirectoryClient initialProfile={profile} initialLists={lists} />;
}
