import { NextResponse } from "next/server";
import { requireVerifiedUser } from "@/lib/api-auth";
import { isValidUsername, validateName } from "@/lib/validation";

export async function GET() {
  const { supabase, user, errorResponse } = await requireVerifiedUser();
  if (errorResponse || !user) return errorResponse!;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error) {
    return NextResponse.json({ error: "Could not load profile." }, { status: 500 });
  }

  return NextResponse.json({
    profile,
    emailVerified: Boolean(user.email_confirmed_at),
  });
}

export async function PATCH(request: Request) {
  const { supabase, user, errorResponse } = await requireVerifiedUser();
  if (errorResponse || !user) return errorResponse!;

  try {
    const body = await request.json();
    const updates: Record<string, string | null> = {};

    if (body?.firstName !== undefined) {
      const firstErr = validateName(String(body.firstName), "First name");
      if (firstErr) return NextResponse.json({ error: firstErr, field: "firstName" }, { status: 400 });
      updates.first_name = String(body.firstName).trim();
    }

    if (body?.lastName !== undefined) {
      const lastErr = validateName(String(body.lastName), "Last name");
      if (lastErr) return NextResponse.json({ error: lastErr, field: "lastName" }, { status: 400 });
      updates.last_name = String(body.lastName).trim();
    }

    if (body?.username !== undefined) {
      const rawUsername = String(body.username).trim();
      if (!rawUsername) {
        return NextResponse.json(
          { error: "Username cannot be empty.", field: "username" },
          { status: 400 }
        );
      }
      if (!isValidUsername(rawUsername)) {
        return NextResponse.json(
          {
            error: "Username must be 3-24 characters using letters, numbers, or underscores.",
            field: "username",
          },
          { status: 400 }
        );
      }
      updates.username = rawUsername;
    }

    if (body?.themePreference !== undefined) {
      const theme = String(body.themePreference);
      if (theme !== "light" && theme !== "dark") {
        return NextResponse.json({ error: "Invalid theme preference." }, { status: 400 });
      }
      updates.theme_preference = theme;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "No valid fields to update." }, { status: 400 });
    }

    const { data: profile, error } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", user.id)
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { error: "That username is already taken.", field: "username" },
          { status: 409 }
        );
      }
      return NextResponse.json({ error: "Could not update profile." }, { status: 500 });
    }

    return NextResponse.json({ profile });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
