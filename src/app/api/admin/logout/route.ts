import { NextResponse } from "next/server";
import { adminSessionCookieName, assertSameOrigin } from "@/lib/admin-auth";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const response = NextResponse.json({ ok: true });
    response.cookies.set(adminSessionCookieName, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Não foi possível encerrar a sessão.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
