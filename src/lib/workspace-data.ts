import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isValidUuid } from "@/lib/validation";
import type { Profile, TodoItem, TodoList, TodoListSummary } from "@/types/facdi";

async function requireSessionUser() {
  const supabase = await createClient();

  // Fast path: decode local JWT session (0ms) when verified and fresh;
  // Postgres RLS still cryptographically verifies the JWT on every query.
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const tokenFresh =
    Boolean(session?.user?.email_confirmed_at) &&
    Boolean(session?.expires_at) &&
    (session?.expires_at ?? 0) * 1000 > Date.now() + 60_000;

  if (tokenFresh && session?.user) {
    return { supabase, user: session.user };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  if (!user.email_confirmed_at) {
    redirect(`/verify-email?email=${encodeURIComponent(user.email ?? "")}`);
  }

  return { supabase, user };
}

function buildFallbackProfile(user: {
  id: string;
  email?: string;
  created_at: string;
  user_metadata?: Record<string, unknown>;
  app_metadata?: Record<string, unknown>;
}): Profile {
  return {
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
}

export async function getAuthProfile() {
  const { supabase, user } = await requireSessionUser();
  const { data: profileData } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return { profile: (profileData as Profile | null) ?? buildFallbackProfile(user) };
}

export async function getListsDirectoryContext() {
  const { supabase, user } = await requireSessionUser();

  const [{ data: profileData }, { data: listsData }, { data: itemCountsData }] =
    await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      supabase
        .from("todo_lists")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("todo_items")
        .select("list_id, is_done")
        .eq("user_id", user.id),
    ]);

  const counts = new Map<string, { open: number; done: number }>();
  for (const item of itemCountsData ?? []) {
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

  return {
    profile: (profileData as Profile | null) ?? buildFallbackProfile(user),
    lists,
  };
}

export async function getListDetailContext(listId: string) {
  const { supabase, user } = await requireSessionUser();

  if (!isValidUuid(listId)) {
    const { data: profileData } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    return {
      profile: (profileData as Profile | null) ?? buildFallbackProfile(user),
      list: null,
      items: [] as TodoItem[],
    };
  }

  const [{ data: profileData }, { data: listData }, { data: itemsData }] =
    await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      supabase
        .from("todo_lists")
        .select("*")
        .eq("id", listId)
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("todo_items")
        .select("*")
        .eq("list_id", listId)
        .eq("user_id", user.id)
        .order("is_done", { ascending: true })
        .order("created_at", { ascending: false }),
    ]);

  return {
    profile: (profileData as Profile | null) ?? buildFallbackProfile(user),
    list: (listData as TodoList | null) ?? null,
    items: (itemsData ?? []) as TodoItem[],
  };
}

export async function getWorkspaceContext() {
  const { supabase, user } = await requireSessionUser();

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

  return {
    profile: (profileData as Profile | null) ?? buildFallbackProfile(user),
    lists,
    items,
  };
}
