import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function requireVerifiedUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      supabase,
      user: null,
      errorResponse: NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      ),
    };
  }

  if (!user.email_confirmed_at) {
    return {
      supabase,
      user: null,
      errorResponse: NextResponse.json(
        { error: "Please verify your email address first." },
        { status: 403 }
      ),
    };
  }

  return { supabase, user, errorResponse: null };
}
