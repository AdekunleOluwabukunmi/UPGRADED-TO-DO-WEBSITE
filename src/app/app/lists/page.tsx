import React from "react";
import { ListsDirectoryClient } from "@/components/ListsDirectoryClient";
import { getListsDirectoryContext } from "@/lib/workspace-data";

export const dynamic = "force-dynamic";

export default async function ListsDirectoryPage() {
  const { profile, lists } = await getListsDirectoryContext();
  return <ListsDirectoryClient initialProfile={profile} initialLists={lists} />;
}
