import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isAdminAuthenticated, verifyOAuthState } from "@/lib/admin-auth";
import { exchangeInstagramCode } from "@/lib/instagram";

function adminRedirect(result: string) {
  const siteUrl = process.env.SITE_URL ?? "http://localhost:3000";
  return NextResponse.redirect(new URL(`/admin?instagram=${encodeURIComponent(result)}`, siteUrl));
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const cookieStore = await cookies();
  const expectedState = cookieStore.get("ara_instagram_oauth_state")?.value;
  const suppliedState = requestUrl.searchParams.get("state") ?? "";
  const clearState = (response: NextResponse) => {
    response.cookies.set("ara_instagram_oauth_state", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/api/admin/instagram",
      maxAge: 0,
    });
    return response;
  };

  if (!(await isAdminAuthenticated())) return clearState(adminRedirect("login"));
  if (!verifyOAuthState(suppliedState, expectedState)) return clearState(adminRedirect("invalid-state"));

  const providerError = requestUrl.searchParams.get("error");
  if (providerError) return clearState(adminRedirect("cancelled"));

  const code = requestUrl.searchParams.get("code");
  if (!code) return clearState(adminRedirect("failed"));

  try {
    await exchangeInstagramCode(code.replace(/#_$/, ""));
    return clearState(adminRedirect("connected"));
  } catch (error) {
    console.error("Falha ao concluir OAuth do Instagram.", error);
    return clearState(adminRedirect("failed"));
  }
}
