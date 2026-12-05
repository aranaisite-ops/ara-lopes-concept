import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { getProductBySlug, products } from "@/data/products";
import { PageHeading } from "@/components/page-heading";
import { ProductCard } from "@/components/product-card";
import { ProductPurchase } from "@/components/product-purchase";
import { formatCurrency } from "@/lib/format";

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  return product
    ? { title: product.name, description: product.description }
    : { title: "Peça não encontrada" };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const relatedProducts = products
    .filter((item) => item.id !== product.id && item.category === product.category)
    .concat(products.filter((item) => item.id !== product.id && item.category !== product.category))
    .slice(0, 4);

  return (
    <main className="page-shell product-page">
      <div className="content-wrap">
        <Link href="/loja" className="back-link"><ArrowLeft size={15} /> Voltar à loja</Link>
        <div className="product-detail">
          <div className="product-detail-image">
            <Image src={product.image} alt={product.imageAlt} fill priority sizes="(max-width: 760px) 100vw, 55vw" />
            <span className="demo-tag">EXEMPLO</span>
          </div>
          <div className="product-detail-copy">
            <p className="eyebrow">{product.categoryLabel} · PEÇA DEMONSTRATIVA</p>
            <h1>{product.name}</h1>
            <p className="product-detail-price">{formatCurrency(product.price)}</p>
            <p className="detail-disclaimer">Valor ilustrativo, não confirmado. Consulte o ateliê sobre preço e disponibilidade.</p>
            <p className="product-description">{product.description}</p>
            <ProductPurchase product={product} />
            <div className="product-details-list">
              <h2>Detalhes</h2>
              {product.details.map((detail) => <p key={detail}>{detail}</p>)}
            </div>
            <Link href="/contato" className="underlined-link">Tem uma dúvida? Fale com a gente <ArrowRight size={15} /></Link>
          </div>
        </div>
      </div>
      <section className="related-section content-wrap">
        <PageHeading eyebrow="CONTINUE DESCOBRINDO" title="Talvez você goste." copy="Outras peças demonstrativas do universo Ara Lopes Concept." />
        <div className="product-grid">
          {relatedProducts.map((item) => <ProductCard key={item.id} product={item} />)}
        </div>
      </section>
    </main>
  );
}
