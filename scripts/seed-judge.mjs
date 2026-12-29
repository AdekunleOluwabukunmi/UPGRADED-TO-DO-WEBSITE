import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    const val = line.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const email = process.env.JUDGE_TEST_EMAIL || "judge@facdi.app";
const password = process.env.JUDGE_TEST_PASSWORD || "FacdiJudge2026!";

if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment / .env.local");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  const { data: listRes, error: listErr } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 200,
  });
  if (listErr) throw listErr;

  let user = listRes.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());

  if (!user) {
    const { data: created, error: createErr } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        first_name: "Judge",
        last_name: "Reviewer",
        username: "facdi_judge",
      },
    });
    if (createErr) throw createErr;
    user = created.user;
    console.log(`Created verified judge user: ${email}`);
  } else {
    const { error: updateErr } = await supabase.auth.admin.updateUserById(user.id, {
      password,
      email_confirm: true,
      user_metadata: {
        first_name: "Judge",
        last_name: "Reviewer",
        username: "facdi_judge",
      },
    });
    if (updateErr) throw updateErr;
    console.log(`Updated existing judge user: ${email}`);
  }

  // Ensure profile row has complete judge details
  await supabase.from("profiles").upsert({
    id: user.id,
    email,
    first_name: "Judge",
    last_name: "Reviewer",
    username: "facdi_judge",
    auth_provider: "email",
    theme_preference: "light",
  });

  // Check if lists already exist for judge user
  const { data: existingLists, error: listsFetchErr } = await supabase
    .from("todo_lists")
    .select("id, name")
    .eq("user_id", user.id);

  if (listsFetchErr) throw listsFetchErr;

  if (!existingLists || existingLists.length === 0) {
    const { data: insertedLists, error: insertListsErr } = await supabase
      .from("todo_lists")
      .insert([
        { user_id: user.id, name: "Work", icon: "briefcase" },
        { user_id: user.id, name: "Groceries", icon: "cart" },
      ])
      .select("id, name");

    if (insertListsErr) throw insertListsErr;

    const workList = insertedLists.find((l) => l.name === "Work");
    const groceriesList = insertedLists.find((l) => l.name === "Groceries");

    const itemsToInsert = [];
    if (workList) {
      itemsToInsert.push(
        { list_id: workList.id, user_id: user.id, text: "Review landing page copy", is_done: false },
        { list_id: workList.id, user_id: user.id, text: "Verify cross-device sync", is_done: false },
        { list_id: workList.id, user_id: user.id, text: "Confirm IDOR protection", is_done: true }
      );
    }
    if (groceriesList) {
      itemsToInsert.push(
        { list_id: groceriesList.id, user_id: user.id, text: "Coffee beans", is_done: false },
        { list_id: groceriesList.id, user_id: user.id, text: "Sourdough bread", is_done: true }
      );
    }

    if (itemsToInsert.length > 0) {
      const { error: itemsErr } = await supabase.from("todo_items").insert(itemsToInsert);
      if (itemsErr) throw itemsErr;
    }

    console.log("Seeded starter lists and mixed open/done items for judge account.");
  } else {
    console.log("Judge account already has lists; skipping list seeding.");
  }

  console.log("Judge seed complete.");
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
