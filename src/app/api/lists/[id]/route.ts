import { NextResponse } from "next/server";
import { requireVerifiedUser } from "@/lib/api-auth";
import { isValidUuid, validateListName } from "@/lib/validation";

const ALLOWED_ICONS = new Set(["list", "briefcase", "heart", "cart", "sun", "book"]);

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { supabase, user, errorResponse } = await requireVerifiedUser();
  if (errorResponse || !user) return errorResponse!;

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "List not found." }, { status: 404 });
  }

  const { data: list, error: listErr } = await supabase
    .from("todo_lists")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (listErr || !list) {
    return NextResponse.json({ error: "List not found." }, { status: 404 });
  }

  const { data: items, error: itemsErr } = await supabase
    .from("todo_items")
    .select("*")
    .eq("list_id", id)
    .eq("user_id", user.id)
    .order("is_done", { ascending: true })
    .order("created_at", { ascending: false });

  if (itemsErr) {
    return NextResponse.json({ error: "Could not load items." }, { status: 500 });
  }

  return NextResponse.json({ list, items: items ?? [] });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { supabase, user, errorResponse } = await requireVerifiedUser();
  if (errorResponse || !user) return errorResponse!;

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "List not found." }, { status: 404 });
  }

  try {
    const body = await request.json();
    const updates: Record<string, string> = {};

    if (body?.name !== undefined) {
      const name = String(body.name).trim();
      const err = validateListName(name);
      if (err) return NextResponse.json({ error: err }, { status: 400 });
      updates.name = name;
    }

    if (body?.icon !== undefined) {
      const iconRaw = String(body.icon);
      if (ALLOWED_ICONS.has(iconRaw)) updates.icon = iconRaw;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "No valid fields to update." }, { status: 400 });
    }

    const { data: list, error } = await supabase
      .from("todo_lists")
      .update(updates)
      .eq("id", id)
      .eq("user_id", user.id)
      .select("*")
      .maybeSingle();

    if (error || !list) {
      return NextResponse.json({ error: "List not found." }, { status: 404 });
    }

    return NextResponse.json({ list });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { supabase, user, errorResponse } = await requireVerifiedUser();
  if (errorResponse || !user) return errorResponse!;

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "List not found." }, { status: 404 });
  }

  const { data: deleted, error } = await supabase
    .from("todo_lists")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error || !deleted) {
    return NextResponse.json({ error: "List not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, id: deleted.id });
}
