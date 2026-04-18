import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(req: NextRequest) {
  const { name, email, password, date_of_birth } = await req.json();

  const admin = createAdminClient();

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (error || !data.user) {
    return NextResponse.json({ error: error?.message ?? "Signup failed" }, { status: 400 });
  }

  const { error: profileError } = await admin.from("students").insert({
    id: data.user.id,
    name,
    email,
    date_of_birth,
  });

  if (profileError) {
    await admin.auth.admin.deleteUser(data.user.id);
    return NextResponse.json({ error: "Profile creation failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
