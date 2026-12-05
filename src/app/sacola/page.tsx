import { CartPageContent } from "@/components/cart-page-content";
import { getCatalogProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const products = await getCatalogProducts();
  return <CartPageContent products={products} />;
}
