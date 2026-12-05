"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Minus, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/data/products";
import { useCart } from "@/components/cart-provider";
import { formatCurrency } from "@/lib/format";
import { WHATSAPP_NUMBER } from "@/lib/whatsapp";

export function CartPageContent({ products }: { products: Product[] }) {
  const { items, hydrated, updateQuantity, removeItem, clearCart } = useCart();
  const [checkoutError, setCheckoutError] = useState("");

  const cartProducts = items.flatMap((line) => {
    const product = products.find((candidate) => candidate.id === line.productId);
    return product ? [{ line, product }] : [];
  });
  const subtotal = cartProducts.reduce((total, { line, product }) => total + line.quantity * product.price, 0);
  const hasUnavailableStock = cartProducts.some(
    ({ line, product }) => product.isDemo === false && line.quantity > (product.stock ?? 0),
  );

  function handleCheckout(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCheckoutError("");
    const formData = new FormData(event.currentTarget);
    const customerName = String(formData.get("name") ?? "").trim();
    const deliveryInfo = String(formData.get("delivery") ?? "").trim();
    if (!customerName || !deliveryInfo || cartProducts.length === 0) {
      setCheckoutError("Preencha seu nome e as informações de entrega para continuar.");
      return;
    }

    const orderId = `ALC-${new Date().toISOString().replace(/[-:.TZ]/g, "")}`;
    const lines = cartProducts.map(({ line, product }) =>
      `• ${product.name} — ${line.quantity} un. | Tam.: ${line.size} | Cor: ${line.color} | ${formatCurrency(product.price * line.quantity)}`,
    );
    const message = [
      `Olá! Gostaria de conversar sobre este pedido: ${orderId}`,
      "",
      ...lines,
      "",
      `Total estimado (frete a combinar): ${formatCurrency(subtotal)}`,
      "",
      `Nome: ${customerName}`,
      `Informações de entrega: ${deliveryInfo}`,
      "",
      "Gostaria de confirmar disponibilidade, valor e entrega com o ateliê.",
    ].join("\n");
    window.location.assign(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`);
  }

  if (!hydrated) {
    return <main className="page-shell"><div className="content-wrap cart-loading">Carregando sua sacola...</div></main>;
  }

  return (
    <main className="page-shell">
      <section className="content-wrap cart-page">
        <Link href="/loja" className="back-link"><ArrowLeft size={15} /> Continuar explorando</Link>
        <div className="cart-heading">
          <p className="eyebrow">SEU PRÓXIMO CAPÍTULO</p>
          <h1>Sacola <em>de escolhas.</em></h1>
          <p>Seu pedido será confirmado diretamente com o ateliê pelo WhatsApp. Nenhum pagamento é realizado nesta loja.</p>
        </div>

        {cartProducts.length === 0 ? (
          <div className="empty-cart">
            <p>Sua sacola ainda está vazia.</p>
            <Link href="/loja" className="button button-dark">Conhecer as peças <ArrowLeft size={15} /></Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items">
              {cartProducts.map(({ line, product }) => (
                <article className="cart-item" key={`${line.productId}-${line.size}-${line.color}`}>
                  <Link href={`/produto/${product.slug}`} className="cart-item-image">
                    <Image src={product.image} alt={product.imageAlt} fill sizes="112px" unoptimized={product.isDemo === false} />
                  </Link>
                  <div className="cart-item-info">
                    <span className="eyebrow">{product.categoryLabel}{product.isDemo !== false ? " · EXEMPLO" : ""}</span>
                    <Link href={`/produto/${product.slug}`} className="cart-item-name">{product.name}</Link>
                    <span className="cart-item-variant">Tamanho {line.size} · {line.color}</span>
                    <span className="cart-item-price">{formatCurrency(product.price)}</span>
                  </div>
                  <div className="cart-item-actions">
                    <div className="quantity-control">
                      <button type="button" aria-label={`Diminuir quantidade de ${product.name}`} onClick={() => updateQuantity(line, line.quantity - 1)}><Minus size={13} /></button>
                      <span>{line.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Aumentar quantidade de ${product.name}`}
                        disabled={product.isDemo === false && line.quantity >= (product.stock ?? 0)}
                        onClick={() => updateQuantity({
                          ...line,
                          maxQuantity: product.isDemo === false ? product.stock ?? 0 : undefined,
                        }, line.quantity + 1)}
                      ><Plus size={13} /></button>
                    </div>
                    <button type="button" className="remove-button" onClick={() => removeItem(line)}><Trash2 size={14} /> Remover</button>
                  </div>
                </article>
              ))}
              <button type="button" className="text-button clear-cart" onClick={clearCart}>Esvaziar sacola</button>
            </div>

            <aside className="checkout-card">
              <h2>Resumo do pedido</h2>
              <div className="summary-row"><span>Subtotal</span><strong>{formatCurrency(subtotal)}</strong></div>
              <p className="checkout-note">Frete e valores finais serão combinados com o ateliê.</p>
              {hasUnavailableStock && (
                <p className="form-error" role="alert">Ajuste ou remova os itens acima do estoque atual para continuar.</p>
              )}
              <form className="checkout-form" onSubmit={handleCheckout}>
                <label htmlFor="checkout-name">Seu nome</label>
                <input id="checkout-name" name="name" autoComplete="name" required maxLength={100} placeholder="Como podemos te chamar?" />
                <label htmlFor="checkout-delivery">Informações de entrega</label>
                <textarea id="checkout-delivery" name="delivery" required maxLength={500} placeholder="Cidade, bairro e preferência de entrega" rows={3} />
                {checkoutError && <p className="form-error" role="alert">{checkoutError}</p>}
                <button type="submit" className="button button-dark button-wide" disabled={hasUnavailableStock}>Conversar sobre o pedido</button>
              </form>
              <p className="privacy-hint">Ao continuar, os dados preenchidos serão enviados ao WhatsApp informado acima.</p>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
}
