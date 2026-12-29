import { NextResponse } from "next/server";
import { requireVerifiedUser } from "@/lib/api-auth";
import { validateListName } from "@/lib/validation";

const ALLOWED_ICONS = new Set(["list", "briefcase", "heart", "cart", "sun", "book"]);

export async function GET() {
  const { supabase, user, errorResponse } = await requireVerifiedUser();
  if (errorResponse || !user) return errorResponse!;

  const { data: lists, error: listsErr } = await supabase
    .from("todo_lists")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (listsErr) {
    return NextResponse.json({ error: "Failed to load lists." }, { status: 500 });
  }

  const { data: items, error: itemsErr } = await supabase
    .from("todo_items")
    .select("list_id, is_done")
    .eq("user_id", user.id);

  if (itemsErr) {
    return NextResponse.json({ error: "Failed to load item counts." }, { status: 500 });
  }

  const counts = new Map<string, { open: number; done: number }>();
  for (const item of items ?? []) {
    const entry = counts.get(item.list_id) ?? { open: 0, done: 0 };
    if (item.is_done) entry.done += 1;
    else entry.open += 1;
    counts.set(item.list_id, entry);
  }

  const enriched = (lists ?? []).map((list) => {
    const c = counts.get(list.id) ?? { open: 0, done: 0 };
    return {
      ...list,
      open_count: c.open,
      done_count: c.done,
      total_count: c.open + c.done,
    };
  });

  return NextResponse.json({ lists: enriched });
}

export async function POST(request: Request) {
  const { supabase, user, errorResponse } = await requireVerifiedUser();
  if (errorResponse || !user) return errorResponse!;

  try {
    const body = await request.json();
    const name = String(body?.name ?? "").trim();
    const iconRaw = String(body?.icon ?? "list");
    const icon = ALLOWED_ICONS.has(iconRaw) ? iconRaw : "list";

    const err = validateListName(name);
    if (err) return NextResponse.json({ error: err }, { status: 400 });

    const { data: list, error } = await supabase
      .from("todo_lists")
      .insert({ user_id: user.id, name, icon })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: "Could not create list." }, { status: 500 });
    }

    return NextResponse.json(
      {
        list: {
          ...list,
          open_count: 0,
          done_count: 0,
          total_count: 0,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
