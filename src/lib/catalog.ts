import "server-only";

import type { Product } from "@/data/products";
import { products as demoProducts } from "@/data/products";
import { createSupabaseAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase-admin";

type InstagramProductRow = {
  media_id: string;
  product_json: Record<string, unknown>;
};

export async function getCatalogProducts(): Promise<Product[]> {
  if (!isSupabaseAdminConfigured()) return demoProducts;

  const { data, error } = await createSupabaseAdminClient()
    .from("instagram_imports")
    .select("media_id,product_json")
    .eq("status", "published")
    .order("published_at", { ascending: false });
  if (error) throw new Error(`Não foi possível carregar o catálogo publicado: ${error.message}`);

  const imported = ((data ?? []) as InstagramProductRow[]).map(({ media_id, product_json }) => {
    const imageUrls = Array.isArray(product_json.imageUrls)
      ? product_json.imageUrls.filter((url): url is string => typeof url === "string")
      : [];
    return {
      id: `instagram-${media_id}`,
      slug: String(product_json.slug),
      name: String(product_json.name),
      category: product_json.category as Product["category"],
      categoryLabel: String(product_json.categoryLabel),
      collection: String(product_json.collection ?? ""),
      price: Number(product_json.price),
      sizes: product_json.sizes as string[],
      colors: product_json.colors as string[],
      stock: Number(product_json.stock),
      image: String(product_json.image ?? imageUrls[0]),
      imageUrls,
      imageAlt: String(product_json.imageAlt ?? product_json.name),
      description: String(product_json.description ?? ""),
      originalCaption: String(product_json.originalCaption ?? ""),
      details: Array.isArray(product_json.details)
        ? (product_json.details as string[])
        : [],
      availability: "sob-consulta" as const,
      featured: Boolean(product_json.featured),
      isNew: Boolean(product_json.isNew),
      isDemo: false,
    } satisfies Product;
  });

  return [...imported, ...demoProducts];
}
