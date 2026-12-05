import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/data/products";
import { formatCurrency } from "@/lib/format";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="product-card">
      <Link href={`/produto/${product.slug}`} className="product-image-link">
        <div className="product-image-frame">
          <Image
            src={product.image}
            alt={product.imageAlt}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="product-image"
            unoptimized={product.isDemo === false}
          />
          {product.isDemo !== false && <span className="demo-tag">EXEMPLO</span>}
          {product.isNew && <span className="new-tag">NOVO</span>}
        </div>
      </Link>
      <div className="product-card-copy">
        <div>
          <span className="eyebrow">{product.categoryLabel}</span>
          <Link href={`/produto/${product.slug}`} className="product-name">{product.name}</Link>
        </div>
        <span className="product-price">{formatCurrency(product.price)}</span>
      </div>
      <span className="availability-note">
        {product.isDemo === false ? `Estoque: ${product.stock ?? 0}` : "Preço demonstrativo · sob consulta"}
      </span>
    </article>
  );
}
