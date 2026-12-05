import "server-only";

import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const SESSION_COOKIE = "ara_admin_session";
const SESSION_SECONDS = 60 * 60 * 8;

function sessionSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error("ADMIN_SESSION_SECRET precisa ter pelo menos 32 bytes.");
  }
  return secret;
}

function signature(value: string) {
  return createHmac("sha256", sessionSecret()).update(value).digest("base64url");
}

export function isAdminAuthenticationConfigured() {
  return Boolean(
    process.env.ADMIN_PASSWORD &&
    process.env.ADMIN_SESSION_SECRET &&
    Buffer.byteLength(process.env.ADMIN_SESSION_SECRET) >= 32,
  );
}

export function verifyAdminPassword(password: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  const providedBuffer = Buffer.from(password);
  const expectedBuffer = Buffer.from(expected);
  return (
    providedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(providedBuffer, expectedBuffer)
  );
}

export function createAdminSession() {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const payload = `admin:${expiresAt}:${randomBytes(16).toString("hex")}`;
  return { value: `${payload}.${signature(payload)}`, expiresAt };
}

export async function isAdminAuthenticated() {
  if (!isAdminAuthenticationConfigured()) return false;
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!value) return false;

  const separator = value.lastIndexOf(".");
  if (separator < 0) return false;
  const payload = value.slice(0, separator);
  const supplied = Buffer.from(value.slice(separator + 1));
  const expected = Buffer.from(signature(payload));
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
    return false;
  }

  const [, expiresAt] = payload.split(":");
  return payload.startsWith("admin:") && Number(expiresAt) > Math.floor(Date.now() / 1000);
}

export function adminSessionCookieOptions(expiresAt: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    expires: new Date(expiresAt * 1000),
  };
}

export const adminSessionCookieName = SESSION_COOKIE;

export function assertSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const siteUrl = process.env.SITE_URL;
  if (!origin || !siteUrl) {
    throw new Error("Origem da solicitação não pôde ser validada.");
  }

  let expectedOrigin: string;
  try {
    expectedOrigin = new URL(siteUrl).origin;
  } catch {
    throw new Error("SITE_URL precisa ser uma URL válida.");
  }

  if (origin !== expectedOrigin) {
    throw new Error("Origem da solicitação não autorizada.");
  }
}

export function signOAuthState(value: string) {
  return `${value}.${signature(`instagram-oauth:${value}`)}`;
}

export function verifyOAuthState(value: string, expected: string | undefined) {
  if (!expected || value.length > 256) return false;
  const supplied = Buffer.from(value);
  const wanted = Buffer.from(expected);
  return supplied.length === wanted.length && timingSafeEqual(supplied, wanted);
}
