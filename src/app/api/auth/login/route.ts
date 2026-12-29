import { NextResponse } from "next/server";
import { createAdminClient, createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const identifier = String(body?.identifier ?? "").trim();
    const password = String(body?.password ?? "");

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Please enter your email (or username) and password." },
        { status: 400 }
      );
    }

    let emailToUse = identifier.toLowerCase();

    if (!identifier.includes("@")) {
      const admin = createAdminClient();
      if (!admin) {
        return NextResponse.json(
          { error: "Username login requires server configuration. Please sign in with your email." },
          { status: 400 }
        );
      }

      const { data: profile } = await admin
        .from("profiles")
        .select("email")
        .ilike("username", identifier)
        .maybeSingle();

      if (!profile?.email) {
        return NextResponse.json(
          { error: "That email/username and password don't match." },
          { status: 401 }
        );
      }
      emailToUse = profile.email.toLowerCase();
    }

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: emailToUse,
      password,
    });

    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes("email not confirmed")) {
        return NextResponse.json(
          {
            error: "Please verify your email address before logging in.",
            code: "EMAIL_NOT_VERIFIED",
            email: emailToUse,
          },
          { status: 403 }
        );
      }

      return NextResponse.json(
        { error: "That email/username and password don't match." },
        { status: 401 }
      );
    }

    if (!data.user?.email_confirmed_at) {
      return NextResponse.json(
        {
          error: "Please verify your email address before logging in.",
          code: "EMAIL_NOT_VERIFIED",
          email: emailToUse,
        },
        { status: 403 }
      );
    }

    return NextResponse.json({ user: { id: data.user.id, email: data.user.email } });
  } catch {
    return NextResponse.json(
      { error: "Unable to process login request." },
      { status: 400 }
    );
  }
}
