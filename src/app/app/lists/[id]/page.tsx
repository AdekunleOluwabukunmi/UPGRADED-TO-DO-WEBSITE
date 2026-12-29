import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ListDetailClient } from "@/components/ListDetailClient";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { createClient } from "@/lib/supabase/server";
import { isValidUuid } from "@/lib/validation";
import { getWorkspaceContext } from "@/lib/workspace-data";
import type { TodoItem, TodoList } from "@/types/facdi";

export const dynamic = "force-dynamic";

export default async function ListDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { profile } = await getWorkspaceContext();

  if (!isValidUuid(id)) {
    return (
      <WorkspaceShell initialProfile={profile}>
        <div
          className="max-w-md rounded-2xl border-[1.5px] border-[var(--border-strong)] p-8 space-y-3"
          style={{ backgroundColor: "var(--bg-elevated)" }}
        >
          <h1 className="font-display text-2xl font-bold">List not found</h1>
          <p className="text-sm text-[var(--text-muted)]">
            This list does not exist or you do not have permission to view it.
          </p>
          <Link
            href="/app/lists"
            className="btn-tactile inline-block px-4 py-2.5 rounded-xl border-[1.5px] border-[var(--border-strong)] text-sm font-bold"
            style={{
              backgroundColor: "var(--color-primary)",
              color: "var(--text-on-primary)",
            }}
          >
            Back to My lists
          </Link>
        </div>
      </WorkspaceShell>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const [{ data: listData }, { data: itemsData }] = await Promise.all([
    supabase
      .from("todo_lists")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("todo_items")
      .select("*")
      .eq("list_id", id)
      .eq("user_id", user.id)
      .order("is_done", { ascending: true })
      .order("created_at", { ascending: false }),
  ]);

  if (!listData) {
    return (
      <WorkspaceShell initialProfile={profile}>
        <div
          className="max-w-md rounded-2xl border-[1.5px] border-[var(--border-strong)] p-8 space-y-3"
          style={{ backgroundColor: "var(--bg-elevated)" }}
        >
          <h1 className="font-display text-2xl font-bold">List not found</h1>
          <p className="text-sm text-[var(--text-muted)]">
            This list does not exist or you do not have permission to view it.
          </p>
          <Link
            href="/app/lists"
            className="btn-tactile inline-block px-4 py-2.5 rounded-xl border-[1.5px] border-[var(--border-strong)] text-sm font-bold"
            style={{
              backgroundColor: "var(--color-primary)",
              color: "var(--text-on-primary)",
            }}
          >
            Back to My lists
          </Link>
        </div>
      </WorkspaceShell>
    );
  }

  return (
    <ListDetailClient
      initialProfile={profile}
      initialList={listData as TodoList}
      initialItems={(itemsData ?? []) as TodoItem[]}
    />
  );
}
