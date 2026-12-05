import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { getCatalogProducts } from "@/lib/catalog";
import { PageHeading } from "@/components/page-heading";
import { ProductCard } from "@/components/product-card";
import { ProductPurchase } from "@/components/product-purchase";
import { formatCurrency } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const products = await getCatalogProducts();
  const product = products.find((item) => item.slug === slug);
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
  const products = await getCatalogProducts();
  const product = products.find((item) => item.slug === slug);
  if (!product) notFound();

  const relatedProducts = products
    .filter((item) => item.id !== product.id && item.category === product.category)
    .concat(products.filter((item) => item.id !== product.id && item.category !== product.category))
    .slice(0, 4);
  const productImages = product.imageUrls?.length ? product.imageUrls : [product.image];

  return (
    <main className="page-shell product-page">
      <div className="content-wrap">
        <Link href="/loja" className="back-link"><ArrowLeft size={15} /> Voltar à loja</Link>
        <div className="product-detail">
          <div className="product-detail-gallery">
            {productImages.map((image, index) => (
              <div className={`product-detail-image${index === 0 ? " product-detail-image-primary" : ""}`} key={`${image}-${index}`}>
                <Image
                  src={image}
                  alt={index === 0 ? product.imageAlt : `${product.name}, fotografia ${index + 1}`}
                  fill
                  priority={index === 0}
                  sizes="(max-width: 760px) 100vw, 55vw"
                  unoptimized={product.isDemo === false}
                />
                {index === 0 && product.isDemo !== false && <span className="demo-tag">EXEMPLO</span>}
              </div>
            ))}
          </div>
          <div className="product-detail-copy">
            <p className="eyebrow">
              {product.categoryLabel}{product.collection ? ` · ${product.collection}` : ""}
              {product.isDemo !== false ? " · PEÇA DEMONSTRATIVA" : ""}
            </p>
            <h1>{product.name}</h1>
            <p className="product-detail-price">{formatCurrency(product.price)}</p>
            {product.isDemo !== false ? (
              <p className="detail-disclaimer">Valor ilustrativo, não confirmado. Consulte o ateliê sobre preço e disponibilidade.</p>
            ) : (
              <p className="detail-disclaimer">Estoque informado: {product.stock}. Consulte o ateliê sobre disponibilidade e entrega.</p>
            )}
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
        <PageHeading eyebrow="CONTINUE DESCOBRINDO" title="Talvez você goste." copy="Conheça outras peças do universo Ara Lopes Concept." />
        <div className="product-grid">
          {relatedProducts.map((item) => <ProductCard key={item.id} product={item} />)}
        </div>
      </section>
    </main>
  );
}
