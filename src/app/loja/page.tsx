import type { Metadata } from "next";
import { categories } from "@/data/products";
import { PageHeading } from "@/components/page-heading";
import { ProductGrid } from "@/components/product-grid";

export const metadata: Metadata = {
  title: "Loja",
  description: "Explore as categorias e peças demonstrativas da Ara Lopes Concept.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string }>;
}) {
  const { categoria } = await searchParams;
  const initialCategory = categories.some((item) => item.slug === categoria) ? categoria : undefined;

  return (
    <main className="page-shell">
      <PageHeading
        eyebrow="ARA LOPES CONCEPT"
        title="Peças com presença."
        copy="Conheça a linguagem da marca. Os itens abaixo são exemplos ilustrativos, com preços e disponibilidade a confirmar."
      />
      <section className="catalog-section content-wrap">
        <ProductGrid initialCategory={initialCategory} />
      </section>
    </main>
  );
}
