import { NextResponse } from "next/server";
import { categories, products as existingProducts } from "@/data/products";
import { assertSameOrigin, isAdminAuthenticated } from "@/lib/admin-auth";
import {
  getInstagramConnectionStatus,
  getInstagramImportCounts,
  isInstagramOAuthConfigured,
  listInstagramImports,
  mirrorInstagramImage,
  removeInstagramConnection,
  syncInstagramMedia,
} from "@/lib/instagram";
import { createSupabaseAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase-admin";

function jsonError(error: unknown, status = 400) {
  const message = error instanceof Error ? error.message : "Ocorreu um erro inesperado.";
  return NextResponse.json({ error: message }, { status });
}

async function requireAdmin() {
  return isAdminAuthenticated();
}

export async function GET() {
  if (!(await requireAdmin())) return jsonError(new Error("Sessão administrativa inválida."), 401);
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({
      configured: false,
      instagramConfigured: isInstagramOAuthConfigured(),
      connection: null,
      media: [],
      metrics: { available: 0, imported: 0, drafts: 0, published: 0 },
    });
  }

  try {
    const [connection, media, metrics] = await Promise.all([
      getInstagramConnectionStatus(),
      listInstagramImports(),
      getInstagramImportCounts(),
    ]);
    return NextResponse.json({
      configured: true,
      instagramConfigured: isInstagramOAuthConfigured(),
      connection,
      media,
      metrics,
    });
  } catch (error) {
    return jsonError(error, 500);
  }
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) return jsonError(new Error("Sessão administrativa inválida."), 401);
  try {
    assertSameOrigin(request);
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || !("action" in body)) {
      return jsonError(new Error("Ação administrativa inválida."));
    }

    if (body.action === "sync") {
      if (!isSupabaseAdminConfigured()) {
        return jsonError(new Error("Configure o Supabase no servidor antes de sincronizar."), 503);
      }
      const result = await syncInstagramMedia();
      return NextResponse.json(result);
    }

    if (body.action === "create-draft" && "mediaId" in body && typeof body.mediaId === "string") {
      const client = createSupabaseAdminClient();
      const { data: media, error: lookupError } = await client
        .from("instagram_imports")
        .select("id,status")
        .eq("media_id", body.mediaId)
        .maybeSingle();
      if (lookupError) throw lookupError;
      if (!media || media.status !== "available") {
        return jsonError(new Error("Publicação indisponível ou já importada."), 409);
      }

      const { data, error } = await client
        .from("instagram_imports")
        .update({
          status: "draft",
          product_json: {
            name: "",
            story: "",
            description: "",
            price: null,
            sizes: [],
            colors: [],
            stock: null,
            collection: "",
            category: "",
            additionalImages: [],
          },
          updated_at: new Date().toISOString(),
        })
        .eq("id", media.id)
        .eq("status", "available")
        .select("id")
        .maybeSingle();
      if (error) throw error;
      if (!data) return jsonError(new Error("Publicação já foi importada."), 409);
      return NextResponse.json({ id: data.id }, { status: 201 });
    }

    return jsonError(new Error("Ação administrativa desconhecida."));
  } catch (error) {
    return jsonError(error, 500);
  }
}

export async function PATCH(request: Request) {
  if (!(await requireAdmin())) return jsonError(new Error("Sessão administrativa inválida."), 401);
  try {
    assertSameOrigin(request);
    const body: unknown = await request.json();
    if (
      !body ||
      typeof body !== "object" ||
      !("action" in body) ||
      !("id" in body) ||
      !("product" in body) ||
      typeof body.id !== "string" ||
      typeof body.product !== "object" ||
      body.product === null
    ) {
      return jsonError(new Error("Dados de produto incompletos."));
    }

    const input = body.product as Record<string, unknown>;
    const name = typeof input.name === "string" ? input.name.trim() : "";
    const story = typeof input.story === "string" ? input.story.trim() : "";
    const collection = typeof input.collection === "string" ? input.collection.trim() : "";
    const category = categories.find((item) => item.slug === input.category);
    const price = typeof input.price === "number" && Number.isFinite(input.price) ? input.price : null;
    const stock = typeof input.stock === "number" && Number.isInteger(input.stock) ? input.stock : null;
    const sizes = Array.isArray(input.sizes)
      ? input.sizes.filter((value): value is string => typeof value === "string").map((value) => value.trim()).filter(Boolean)
      : [];
    const colors = Array.isArray(input.colors)
      ? input.colors.filter((value): value is string => typeof value === "string").map((value) => value.trim()).filter(Boolean)
      : [];
    if (
      name.length > 120 ||
      story.length > 1500 ||
      collection.length > 80 ||
      sizes.length > 20 ||
      colors.length > 20 ||
      sizes.some((value) => value.length > 40) ||
      colors.some((value) => value.length > 40)
    ) {
      return jsonError(new Error("Revise os limites dos campos do produto antes de salvar."), 400);
    }
    const client = createSupabaseAdminClient();
    const { data: media, error: lookupError } = await client
      .from("instagram_imports")
      .select("id,media_id,caption,media_type,media_url,thumbnail_url,children,status,product_json")
      .eq("id", body.id)
      .maybeSingle();
    if (lookupError) throw lookupError;
    if (!media || media.status !== "draft") {
      return jsonError(new Error("Somente produtos em rascunho podem ser editados."), 409);
    }

    const children = Array.isArray(media.children) ? media.children : [];
    const sourceImages = [...new Set([
      media.media_type === "VIDEO" ? media.thumbnail_url : media.media_url,
      ...children.map((child) => {
        if (!child || typeof child !== "object") return null;
        const record = child as Record<string, unknown>;
        return record.media_type === "VIDEO" ? record.thumbnail_url : record.media_url;
      }),
    ].filter((value): value is string => typeof value === "string" && value.startsWith("https://")))];
    const previous = (media.product_json ?? {}) as Record<string, unknown>;
    const additionalImages = Array.isArray(previous.additionalImages)
      ? previous.additionalImages.filter((value): value is string => typeof value === "string")
      : [];
    const requestedImages = Array.isArray(input.additionalImages)
      ? input.additionalImages.filter((value): value is string => typeof value === "string")
      : additionalImages;
    if (
      requestedImages.length > additionalImages.length ||
      requestedImages.some((url) => !additionalImages.includes(url))
    ) {
      return jsonError(new Error("As fotografias complementares devem ser enviadas pelo painel."), 400);
    }
    const imageUrls = [...new Set([...sourceImages, ...requestedImages])];
    const slug = name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    let product = {
      name,
      slug,
      category: category?.slug ?? "",
      categoryLabel: category?.name ?? "",
      collection,
      price,
      sizes,
      colors,
      stock,
      image: imageUrls[0] ?? "",
      imageUrls,
      imageAlt: name,
      description: story,
      story,
      originalCaption: media.caption ?? "",
      details: media.caption ? [`Legenda original: ${media.caption}`] : [],
      additionalImages: requestedImages,
    };

    if (body.action === "publish") {
      if (
        !name ||
        !slug ||
        !story ||
        !category ||
        !collection ||
        price === null ||
        price <= 0 ||
        stock === null ||
        stock < 0 ||
        sizes.length === 0 ||
        colors.length === 0 ||
        imageUrls.length === 0
      ) {
        return jsonError(
          new Error("Antes de publicar, preencha nome, história, coleção, categoria, preço, tamanhos, cores e estoque."),
          422,
        );
      }
      if (existingProducts.some((existing) => existing.slug === slug)) {
        return jsonError(new Error("Já existe um produto com esse endereço no catálogo."), 409);
      }
      const { data: collision, error: collisionError } = await client
        .from("instagram_imports")
        .select("id")
        .eq("status", "published")
        .eq("product_json->>slug", slug)
        .neq("id", media.id)
        .maybeSingle();
      if (collisionError) throw collisionError;
      if (collision) return jsonError(new Error("Já existe um produto publicado com esse endereço."), 409);

      const mirroredImages = await Promise.all(
        sourceImages.map((url) => mirrorInstagramImage(url, media.media_id)),
      );
      const publishedImageUrls = [...new Set([...mirroredImages, ...requestedImages])];
      product = {
        ...product,
        image: publishedImageUrls[0] ?? "",
        imageUrls: publishedImageUrls,
      };

      const { data: published, error } = await client
        .from("instagram_imports")
        .update({
          status: "published",
          product_json: { ...product, featured: false, isNew: true },
          updated_at: new Date().toISOString(),
        })
        .eq("id", media.id)
        .eq("status", "draft")
        .select("id")
        .maybeSingle();
      if (error) {
        if (error.code === "23505") return jsonError(new Error("O endereço do produto já está em uso."), 409);
        throw error;
      }
      if (!published) return jsonError(new Error("Este rascunho já foi publicado ou alterado em outra sessão."), 409);
      return NextResponse.json({ status: "published" });
    }

    if (body.action !== "save") return jsonError(new Error("Ação de edição desconhecida."));
    const { data: saved, error } = await client
      .from("instagram_imports")
      .update({ product_json: product, updated_at: new Date().toISOString() })
      .eq("id", media.id)
      .eq("status", "draft")
      .select("id")
      .maybeSingle();
    if (error) throw error;
    if (!saved) return jsonError(new Error("Este rascunho foi alterado em outra sessão. Atualize o painel."), 409);
    return NextResponse.json({ status: "draft" });
  } catch (error) {
    return jsonError(error, 500);
  }
}

export async function DELETE(request: Request) {
  if (!(await requireAdmin())) return jsonError(new Error("Sessão administrativa inválida."), 401);
  try {
    assertSameOrigin(request);
    await removeInstagramConnection();
    return NextResponse.json({ disconnected: true });
  } catch (error) {
    return jsonError(error, 500);
  }
}
