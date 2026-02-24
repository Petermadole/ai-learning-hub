import { NextRequest, NextResponse } from "next/server";
import { signIn } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const { email, password } = await request.json();

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password required" },
      { status: 400 }
    );
  }

  const { user, error } = await signIn(email, password);
  if (error) {
    return NextResponse.json({ error }, { status: 401 });
  }

  return NextResponse.json({ user });
}
