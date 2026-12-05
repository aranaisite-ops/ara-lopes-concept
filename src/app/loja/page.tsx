import type { Metadata } from "next";
import { categories } from "@/data/products";
import { getCatalogProducts } from "@/lib/catalog";
import { PageHeading } from "@/components/page-heading";
import { ProductGrid } from "@/components/product-grid";

export const metadata: Metadata = {
  title: "Loja",
  description: "Explore as categorias e peças demonstrativas da Ara Lopes Concept.",
};

export const dynamic = "force-dynamic";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string }>;
}) {
  const { categoria } = await searchParams;
  const initialCategory = categories.some((item) => item.slug === categoria) ? categoria : undefined;
  const products = await getCatalogProducts();

  return (
    <main className="page-shell">
      <PageHeading
        eyebrow="ARA LOPES CONCEPT"
        title="Peças com presença."
        copy="Explore as peças da Ara Lopes Concept e encontre sua próxima história."
      />
      <section className="catalog-section content-wrap">
        <ProductGrid products={products} initialCategory={initialCategory} />
      </section>
    </main>
  );
}
