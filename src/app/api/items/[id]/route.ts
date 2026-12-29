import { NextResponse } from "next/server";
import { requireVerifiedUser } from "@/lib/api-auth";
import { isValidUuid, validateItemText } from "@/lib/validation";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { supabase, user, errorResponse } = await requireVerifiedUser();
  if (errorResponse || !user) return errorResponse!;

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Item not found." }, { status: 404 });
  }

  try {
    const body = await request.json();
    const updates: Record<string, string | boolean> = {};

    if (body?.text !== undefined) {
      const text = String(body.text).trim();
      const err = validateItemText(text);
      if (err) return NextResponse.json({ error: err }, { status: 400 });
      updates.text = text;
    }

    if (body?.isDone !== undefined) {
      if (typeof body.isDone !== "boolean") {
        return NextResponse.json({ error: "Invalid completion status." }, { status: 400 });
      }
      updates.is_done = body.isDone;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "No valid fields to update." }, { status: 400 });
    }

    const { data: item, error } = await supabase
      .from("todo_items")
      .update(updates)
      .eq("id", id)
      .eq("user_id", user.id)
      .select("*")
      .maybeSingle();

    if (error || !item) {
      return NextResponse.json({ error: "Item not found." }, { status: 404 });
    }

    return NextResponse.json({ item });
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
    return NextResponse.json({ error: "Item not found." }, { status: 404 });
  }

  const { data: deleted, error } = await supabase
    .from("todo_items")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error || !deleted) {
    return NextResponse.json({ error: "Item not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, id: deleted.id });
}
