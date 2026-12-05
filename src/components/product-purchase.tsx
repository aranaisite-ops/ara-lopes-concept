"use client";

import { useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import type { Product } from "@/data/products";
import { useCart } from "@/components/cart-provider";

export function ProductPurchase({ product }: { product: Product }) {
  const [size, setSize] = useState(product.sizes[0] ?? "");
  const [color, setColor] = useState(product.colors[0] ?? "");
  const [added, setAdded] = useState(false);
  const [stockLimitReached, setStockLimitReached] = useState(false);
  const { addItem } = useCart();
  const soldOut = product.isDemo === false && product.stock === 0;

  function handleAdd() {
    if (!addItem(product, size, color)) {
      setStockLimitReached(true);
      window.setTimeout(() => setStockLimitReached(false), 2200);
      return;
    }
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2200);
  }

  return (
    <div className="purchase-panel">
      <span className="select-label">Tamanho</span>
      <div className="choice-row" role="group" aria-label="Escolher tamanho">
        {product.sizes.map((option) => (
          <button
            type="button"
            className={`choice-button ${size === option ? "selected" : ""}`}
            aria-pressed={size === option}
            onClick={() => setSize(option)}
            key={option}
          >{option}</button>
        ))}
      </div>
      <label className="select-label" htmlFor="product-color">Cor</label>
      <select id="product-color" className="form-select" value={color} onChange={(event) => setColor(event.target.value)}>
        {product.colors.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
      <button type="button" className="button button-dark button-wide" onClick={handleAdd} disabled={soldOut}>
        {added ? <><Check size={17} /> Adicionado à sacola</> : stockLimitReached ? "Estoque disponível já está na sacola" : <><ShoppingBag size={17} /> Adicionar à sacola</>}
      </button>
      <p className="purchase-disclaimer">
        {soldOut
          ? "Produto sem estoque no momento."
          : product.isDemo === false
            ? `Estoque informado: ${product.stock}. Confirme disponibilidade com o ateliê.`
            : "Exemplo de produto e valor. Confirme disponibilidade e condições com o ateliê."}
      </p>
    </div>
  );
}
