import { NextResponse } from "next/server";
import {
  adminSessionCookieOptions,
  createAdminSession,
  isAdminAuthenticationConfigured,
  verifyAdminPassword,
  assertSameOrigin,
} from "@/lib/admin-auth";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    if (!isAdminAuthenticationConfigured()) {
      return NextResponse.json({ error: "Autenticação administrativa ainda não configurada." }, { status: 503 });
    }

    const body: unknown = await request.json();
    const password =
      typeof body === "object" && body !== null && "password" in body
        ? body.password
        : null;
    if (typeof password !== "string" || password.length > 256 || !verifyAdminPassword(password)) {
      return NextResponse.json({ error: "Senha incorreta." }, { status: 401 });
    }

    const session = createAdminSession();
    const response = NextResponse.json({ ok: true });
    response.cookies.set(
      "ara_admin_session",
      session.value,
      adminSessionCookieOptions(session.expiresAt),
    );
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Não foi possível iniciar a sessão.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
