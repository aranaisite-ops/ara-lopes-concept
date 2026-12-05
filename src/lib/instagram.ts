import "server-only";

import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";

export type InstagramMedia = {
  id: string;
  caption?: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM" | string;
  media_url?: string;
  thumbnail_url?: string;
  permalink: string;
  timestamp: string;
  username?: string;
  children?: { data?: InstagramMedia[] };
};

type InstagramTokenResponse = {
  access_token: string;
  token_type?: string;
  expires_in: number;
};

type StoredConnection = {
  instagram_user_id: string;
  username: string;
  encrypted_token: string;
  expires_at: string;
};

function encryptionKey() {
  const value = process.env.INSTAGRAM_TOKEN_ENCRYPTION_KEY ?? "";
  if (!/^[\da-f]{64}$/i.test(value)) {
    throw new Error("INSTAGRAM_TOKEN_ENCRYPTION_KEY precisa ser uma chave hexadecimal de 32 bytes.");
  }
  return Buffer.from(value, "hex");
}

export function encryptInstagramToken(token: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), encrypted].map((part) => part.toString("base64url")).join(".");
}

function decryptInstagramToken(value: string) {
  const [ivValue, tagValue, encryptedValue] = value.split(".");
  if (!ivValue || !tagValue || !encryptedValue) {
    throw new Error("Token do Instagram armazenado em formato inválido.");
  }
  const decipher = createDecipheriv(
    "aes-256-gcm",
    encryptionKey(),
    Buffer.from(ivValue, "base64url"),
  );
  decipher.setAuthTag(Buffer.from(tagValue, "base64url"));
  return Buffer.concat([
    decipher.update(Buffer.from(encryptedValue, "base64url")),
    decipher.final(),
  ]).toString("utf8");
}

export function instagramRedirectUri() {
  const siteUrl = process.env.SITE_URL;
  if (!siteUrl) throw new Error("Configure SITE_URL antes de conectar o Instagram.");
  return new URL("/api/admin/instagram/callback", siteUrl).toString();
}

function graphVersion() {
  const version = process.env.INSTAGRAM_GRAPH_API_VERSION ?? "";
  if (!/^v\d+\.\d+$/.test(version)) {
    throw new Error("Configure INSTAGRAM_GRAPH_API_VERSION conforme a versão habilitada no Meta for Developers.");
  }
  return version;
}

export function isInstagramOAuthConfigured() {
  return Boolean(
    process.env.INSTAGRAM_APP_ID &&
    process.env.INSTAGRAM_APP_SECRET &&
    /^[\da-f]{64}$/i.test(process.env.INSTAGRAM_TOKEN_ENCRYPTION_KEY ?? "") &&
    /^v\d+\.\d+$/.test(process.env.INSTAGRAM_GRAPH_API_VERSION ?? "") &&
    process.env.SITE_URL,
  );
}

async function graphRequest<T>(url: URL, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { ...init, cache: "no-store" });
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      typeof data === "object" && data !== null && "error" in data
        ? JSON.stringify(data.error)
        : `Instagram API respondeu com HTTP ${response.status}.`;
    throw new Error(message);
  }
  return data as T;
}

export async function exchangeInstagramCode(code: string) {
  const appId = process.env.INSTAGRAM_APP_ID;
  const appSecret = process.env.INSTAGRAM_APP_SECRET;
  if (!appId || !appSecret) throw new Error("Credenciais do Instagram não configuradas.");

  const shortTokenForm = new FormData();
  shortTokenForm.set("client_id", appId);
  shortTokenForm.set("client_secret", appSecret);
  shortTokenForm.set("grant_type", "authorization_code");
  shortTokenForm.set("redirect_uri", instagramRedirectUri());
  shortTokenForm.set("code", code);
  const shortResponse = await graphRequest<
    InstagramTokenResponse | { data: InstagramTokenResponse[] }
  >(new URL("https://api.instagram.com/oauth/access_token"), {
    method: "POST",
    body: shortTokenForm,
  });
  const shortToken =
    "data" in shortResponse ? shortResponse.data[0] : shortResponse;
  if (!shortToken?.access_token) throw new Error("Meta não retornou um token de acesso.");

  const longTokenUrl = new URL("https://graph.instagram.com/access_token");
  longTokenUrl.search = new URLSearchParams({
    grant_type: "ig_exchange_token",
    client_secret: appSecret,
    access_token: shortToken.access_token,
  }).toString();
  const longToken = await graphRequest<InstagramTokenResponse>(longTokenUrl);
  if (!longToken.access_token || !Number.isFinite(longToken.expires_in)) {
    throw new Error("Meta não retornou um token de longa duração válido.");
  }

  const accountUrl = new URL(`https://graph.instagram.com/${graphVersion()}/me`);
  accountUrl.search = new URLSearchParams({
    fields: "user_id,username",
    access_token: longToken.access_token,
  }).toString();
  const account = await graphRequest<{ user_id?: string; id?: string; username?: string }>(
    accountUrl,
  );
  if (
    !account.username ||
    account.username.toLowerCase() !== "aralopesconcept" ||
    !(account.user_id ?? account.id)
  ) {
    throw new Error("Conecte a conta profissional @aralopesconcept para continuar.");
  }

  const expiresAt = new Date(Date.now() + longToken.expires_in * 1000).toISOString();
  const { error } = await createSupabaseAdminClient()
    .from("instagram_connection")
    .upsert(
      {
        id: 1,
        instagram_user_id: account.user_id ?? account.id,
        username: account.username,
        encrypted_token: encryptInstagramToken(longToken.access_token),
        expires_at: expiresAt,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );
  if (error) throw new Error(`Não foi possível salvar a conexão do Instagram: ${error.message}`);
  return { username: account.username, expiresAt };
}

async function getStoredConnection(): Promise<StoredConnection | null> {
  const { data, error } = await createSupabaseAdminClient()
    .from("instagram_connection")
    .select("instagram_user_id,username,encrypted_token,expires_at")
    .eq("id", 1)
    .maybeSingle();
  if (error) throw new Error(`Não foi possível consultar a conexão: ${error.message}`);
  return data as StoredConnection | null;
}

export async function removeInstagramConnection() {
  const { error } = await createSupabaseAdminClient()
    .from("instagram_connection")
    .delete()
    .eq("id", 1);
  if (error) throw new Error(`Não foi possível remover a conexão: ${error.message}`);
}

async function getValidConnection() {
  const connection = await getStoredConnection();
  if (!connection) throw new Error("A conta do Instagram não está conectada.");
  let token = decryptInstagramToken(connection.encrypted_token);
  let expiresAt = new Date(connection.expires_at);

  if (expiresAt.getTime() <= Date.now()) {
    throw new Error("A autorização do Instagram expirou. Reconecte a conta.");
  }

  if (expiresAt.getTime() - Date.now() < 7 * 24 * 60 * 60 * 1000) {
    const refreshUrl = new URL("https://graph.instagram.com/refresh_access_token");
    refreshUrl.search = new URLSearchParams({
      grant_type: "ig_refresh_token",
      access_token: token,
    }).toString();
    const refreshed = await graphRequest<InstagramTokenResponse>(refreshUrl);
    if (!refreshed.access_token || !Number.isFinite(refreshed.expires_in)) {
      throw new Error("Meta não conseguiu renovar o token. Reconecte a conta.");
    }
    token = refreshed.access_token;
    expiresAt = new Date(Date.now() + refreshed.expires_in * 1000);
    const { error } = await createSupabaseAdminClient()
      .from("instagram_connection")
      .update({
        encrypted_token: encryptInstagramToken(token),
        expires_at: expiresAt.toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);
    if (error) throw new Error(`Token renovado, mas não foi possível persistir a renovação: ${error.message}`);
  }
  return { token, connection, expiresAt };
}

export async function getInstagramConnectionStatus() {
  const connection = await getStoredConnection();
  if (!connection) return null;
  return {
    username: connection.username,
    expiresAt: connection.expires_at,
    expired: new Date(connection.expires_at).getTime() <= Date.now(),
  };
}

export async function fetchInstagramMedia() {
  const { token, connection } = await getValidConnection();
  const media: InstagramMedia[] = [];
  let after: string | undefined;

  for (let page = 0; page < 10; page += 1) {
    const url = new URL(
      `https://graph.instagram.com/${graphVersion()}/${connection.instagram_user_id}/media`,
    );
    const params = new URLSearchParams({
      fields:
        "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,username,children{id,media_type,media_url,thumbnail_url}",
      limit: "50",
      access_token: token,
    });
    if (after) params.set("after", after);
    url.search = params.toString();
    const response = await graphRequest<{
      data: InstagramMedia[];
      paging?: { cursors?: { after?: string }; next?: string };
    }>(url);
    media.push(...(response.data ?? []));
    const next = response.paging?.cursors?.after;
    if (!response.paging?.next || !next || next === after) break;
    after = next;
  }
  return media;
}

export type InstagramStoredMedia = {
  id: string;
  media_id: string;
  caption: string;
  media_type: string;
  media_url: string | null;
  thumbnail_url: string | null;
  permalink: string;
  published_at: string;
  children: { id?: string; media_type?: string; media_url?: string; thumbnail_url?: string }[];
  status: "available" | "draft" | "published";
  product_json: Record<string, unknown>;
  draft_id: string;
};

export async function syncInstagramMedia() {
  const media = await fetchInstagramMedia();
  if (media.length === 0) return { fetched: 0, added: 0 };
  const client = createSupabaseAdminClient();
  const ids = media.map((item) => item.id);
  const { data: existing, error: existingError } = await client
    .from("instagram_imports")
    .select("media_id")
    .in("media_id", ids);
  if (existingError) throw new Error(`Não foi possível verificar publicações já importadas: ${existingError.message}`);

  const existingIds = new Set((existing ?? []).map((row) => row.media_id as string));
  const added = media.filter((item) => !existingIds.has(item.id));
  const updated = media.filter((item) => existingIds.has(item.id));

  if (added.length) {
    const { error } = await client.from("instagram_imports").upsert(
      added.map((item) => ({
        media_id: item.id,
        caption: item.caption ?? "",
        media_type: item.media_type,
        media_url: item.media_url ?? null,
        thumbnail_url: item.thumbnail_url ?? null,
        permalink: item.permalink,
        published_at: item.timestamp,
        children: item.children?.data ?? [],
        status: "available",
      })),
      { onConflict: "media_id", ignoreDuplicates: true },
    );
    if (error) throw new Error(`Não foi possível registrar publicações disponíveis: ${error.message}`);
  }

  for (const item of updated) {
    const { error } = await client
      .from("instagram_imports")
      .update({
        caption: item.caption ?? "",
        media_type: item.media_type,
        media_url: item.media_url ?? null,
        thumbnail_url: item.thumbnail_url ?? null,
        permalink: item.permalink,
        published_at: item.timestamp,
        children: item.children?.data ?? [],
        updated_at: new Date().toISOString(),
      })
      .eq("media_id", item.id);
    if (error) throw new Error(`Não foi possível atualizar a publicação ${item.id}: ${error.message}`);
  }
  return { fetched: media.length, added: added.length };
}

export async function listInstagramImports() {
  const { data, error } = await createSupabaseAdminClient()
    .from("instagram_imports")
    .select(
      "id,media_id,caption,media_type,media_url,thumbnail_url,permalink,published_at,children,status,product_json",
    )
    .order("published_at", { ascending: false })
    .limit(500);
  if (error) throw new Error(`Não foi possível carregar as publicações: ${error.message}`);
  return (data ?? []).map((row) => ({
    ...row,
    draft_id: row.id as string,
    product_json: (row.product_json ?? {}) as Record<string, unknown>,
  })) as InstagramStoredMedia[];
}

export async function getInstagramImportCounts() {
  const client = createSupabaseAdminClient();
  const statuses = ["available", "draft", "published"] as const;
  const results = await Promise.all(
    statuses.map((status) =>
      client
        .from("instagram_imports")
        .select("id", { count: "exact", head: true })
        .eq("status", status),
    ),
  );
  const counts = results.map((result, index) => {
    if (result.error) {
      throw new Error(`Não foi possível contar publicações ${statuses[index]}: ${result.error.message}`);
    }
    return result.count ?? 0;
  });
  return {
    available: counts[0],
    imported: counts[1] + counts[2],
    drafts: counts[1],
    published: counts[2],
  };
}

export async function mirrorInstagramImage(urlValue: string, mediaId: string) {
  const url = new URL(urlValue);
  const safeHost =
    url.protocol === "https:" &&
    (url.hostname.endsWith(".cdninstagram.com") ||
      url.hostname.endsWith(".fbcdn.net"));
  if (!safeHost) throw new Error("A URL da imagem não pertence a um domínio de mídia do Instagram.");

  const response = await fetch(url, {
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`Não foi possível baixar uma imagem do Instagram (HTTP ${response.status}).`);
  const contentType = response.headers.get("content-type")?.split(";")[0];
  if (!contentType || !["image/jpeg", "image/png", "image/webp"].includes(contentType)) {
    throw new Error("O Instagram retornou uma imagem em formato não suportado.");
  }
  const image = Buffer.from(await response.arrayBuffer());
  if (!image.length || image.length > 5 * 1024 * 1024) {
    throw new Error("Cada fotografia do Instagram deve ter no máximo 5 MB.");
  }

  const extension = contentType === "image/jpeg" ? "jpg" : contentType.split("/")[1];
  const path = `${mediaId}/${randomBytes(16).toString("hex")}.${extension}`;
  const client = createSupabaseAdminClient();
  const { error } = await client.storage
    .from("instagram-products")
    .upload(path, image, { contentType, upsert: false });
  if (error) throw new Error(`Não foi possível copiar a fotografia para o catálogo: ${error.message}`);

  const { data } = client.storage.from("instagram-products").getPublicUrl(path);
  return data.publicUrl;
}
