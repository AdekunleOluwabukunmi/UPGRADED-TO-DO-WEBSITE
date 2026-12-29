import { NextResponse } from "next/server";
import { requireVerifiedUser } from "@/lib/api-auth";
import { isValidUuid, validateItemText } from "@/lib/validation";

export async function POST(request: Request) {
  const { supabase, user, errorResponse } = await requireVerifiedUser();
  if (errorResponse || !user) return errorResponse!;

  try {
    const body = await request.json();
    const listId = String(body?.listId ?? "");
    const text = String(body?.text ?? "").trim();

    if (!isValidUuid(listId)) {
      return NextResponse.json({ error: "List not found." }, { status: 404 });
    }

    const textErr = validateItemText(text);
    if (textErr) return NextResponse.json({ error: textErr }, { status: 400 });

    // Verify ownership of the target list explicitly
    const { data: ownedList } = await supabase
      .from("todo_lists")
      .select("id")
      .eq("id", listId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (!ownedList) {
      return NextResponse.json({ error: "List not found." }, { status: 404 });
    }

    const { data: item, error } = await supabase
      .from("todo_items")
      .insert({
        list_id: listId,
        user_id: user.id,
        text,
        is_done: false,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: "Could not add item." }, { status: 500 });
    }

    return NextResponse.json({ item }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
