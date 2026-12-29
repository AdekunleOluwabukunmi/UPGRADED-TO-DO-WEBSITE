import { NextResponse } from "next/server";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import {
  isValidEmail,
  isValidUsername,
  validateName,
  validatePassword,
} from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const firstName = String(body?.firstName ?? "").trim();
    const lastName = String(body?.lastName ?? "").trim();
    const username = String(body?.username ?? "").trim();
    const email = String(body?.email ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");

    const firstErr = validateName(firstName, "First name");
    if (firstErr) return NextResponse.json({ error: firstErr, field: "firstName" }, { status: 400 });

    const lastErr = validateName(lastName, "Last name");
    if (lastErr) return NextResponse.json({ error: lastErr, field: "lastName" }, { status: 400 });

    if (!username) {
      return NextResponse.json({ error: "Username is required.", field: "username" }, { status: 400 });
    }
    if (!isValidUsername(username)) {
      return NextResponse.json(
        {
          error: "Username must be 3-24 characters using letters, numbers, or underscores.",
          field: "username",
        },
        { status: 400 }
      );
    }

    if (!email) {
      return NextResponse.json({ error: "Email address is required.", field: "email" }, { status: 400 });
    }
    if (!isValidEmail(email)) {
      return NextResponse.json({ error: "Enter a valid email address.", field: "email" }, { status: 400 });
    }

    const passErr = validatePassword(password);
    if (passErr) return NextResponse.json({ error: passErr, field: "password" }, { status: 400 });

    const admin = createAdminClient();
    if (admin) {
      const { data: existingUsername } = await admin
        .from("profiles")
        .select("id")
        .ilike("username", username)
        .maybeSingle();

      if (existingUsername) {
        return NextResponse.json(
          { error: "That username is already taken.", field: "username" },
          { status: 409 }
        );
      }

      const { data: existingEmail } = await admin
        .from("profiles")
        .select("id")
        .ilike("email", email)
        .maybeSingle();

      if (existingEmail) {
        return NextResponse.json(
          { error: "An account with this email already exists.", field: "email" },
          { status: 409 }
        );
      }
    }

    const origin =
      process.env.NEXT_PUBLIC_SITE_URL ||
      request.headers.get("origin") ||
      "http://localhost:3000";

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${origin.replace(/\/$/, "")}/api/auth/callback`,
        data: {
          first_name: firstName,
          last_name: lastName,
          username,
        },
      },
    });

    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes("already registered") || msg.includes("already exists")) {
        return NextResponse.json(
          { error: "An account with this email already exists.", field: "email" },
          { status: 409 }
        );
      }
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    // Supabase returns an obfuscated user with identities: [] when email already exists
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return NextResponse.json(
        { error: "An account with this email already exists.", field: "email" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        needsVerification: !data.user?.email_confirmed_at,
        email,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to create account." },
      { status: 400 }
    );
  }
}
