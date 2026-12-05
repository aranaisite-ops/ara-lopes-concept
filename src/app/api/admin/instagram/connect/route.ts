import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { isAdminAuthenticated, signOAuthState } from "@/lib/admin-auth";
import { instagramRedirectUri } from "@/lib/instagram";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.redirect(new URL("/admin?instagram=login", process.env.SITE_URL ?? "http://localhost:3000"));
  }

  try {
    const appId = process.env.INSTAGRAM_APP_ID;
    if (!appId) throw new Error("Configure INSTAGRAM_APP_ID no servidor.");
    const state = signOAuthState(randomBytes(32).toString("base64url"));
    const authorizationUrl = new URL("https://www.instagram.com/oauth/authorize");
    authorizationUrl.search = new URLSearchParams({
      client_id: appId,
      redirect_uri: instagramRedirectUri(),
      response_type: "code",
      scope: "instagram_business_basic",
      state,
      enable_fb_login: "false",
    }).toString();

    const response = NextResponse.redirect(authorizationUrl);
    response.cookies.set("ara_instagram_oauth_state", state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/api/admin/instagram",
      maxAge: 10 * 60,
    });
    return response;
  } catch {
    return NextResponse.redirect(new URL("/admin?error=configuration", process.env.SITE_URL ?? "http://localhost:3000"));
  }
}
