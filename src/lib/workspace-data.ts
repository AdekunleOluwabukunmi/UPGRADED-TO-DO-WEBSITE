import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile, TodoItem, TodoListSummary } from "@/types/facdi";

export async function getWorkspaceContext() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  if (!user.email_confirmed_at) {
    redirect(`/verify-email?email=${encodeURIComponent(user.email ?? "")}`);
  }

  const [{ data: profileData }, { data: listsData }, { data: itemsData }] =
    await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      supabase
        .from("todo_lists")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("todo_items")
        .select("*")
        .eq("user_id", user.id)
        .order("is_done", { ascending: true })
        .order("created_at", { ascending: false }),
    ]);

  const profile: Profile = profileData ?? {
    id: user.id,
    email: user.email ?? "",
    first_name: String(user.user_metadata?.first_name ?? ""),
    last_name: String(user.user_metadata?.last_name ?? ""),
    username: (user.user_metadata?.username as string | undefined) ?? null,
    auth_provider: user.app_metadata?.provider === "google" ? "google" : "email",
    theme_preference: "light",
    created_at: user.created_at,
    updated_at: user.created_at,
  };

  const items = (itemsData ?? []) as TodoItem[];
  const counts = new Map<string, { open: number; done: number }>();
  for (const item of items) {
    const entry = counts.get(item.list_id) ?? { open: 0, done: 0 };
    if (item.is_done) entry.done += 1;
    else entry.open += 1;
    counts.set(item.list_id, entry);
  }

  const lists: TodoListSummary[] = (listsData ?? []).map((list) => {
    const c = counts.get(list.id) ?? { open: 0, done: 0 };
    return {
      ...list,
      open_count: c.open,
      done_count: c.done,
      total_count: c.open + c.done,
    };
  });

  return { profile, lists, items };
}
