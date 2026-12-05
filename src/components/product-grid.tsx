"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { categories, type Product } from "@/data/products";
import { ProductCard } from "@/components/product-card";

export function ProductGrid({
  products,
  initialCategory,
}: {
  products: Product[];
  initialCategory?: string;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(initialCategory ?? "todas");
  const [size, setSize] = useState("todos");
  const [color, setColor] = useState("todas");
  const [availability, setAvailability] = useState("todas");
  const [sort, setSort] = useState("destaques");

  const colors = useMemo(
    () => Array.from(new Set(products.flatMap((product) => product.colors))).sort(),
    [products],
  );

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
    const result = products.filter((product) => {
      const matchesQuery =
        !normalizedQuery ||
        `${product.name} ${product.categoryLabel} ${product.description}`
          .toLocaleLowerCase("pt-BR")
          .includes(normalizedQuery);
      return (
        matchesQuery &&
        (category === "todas" || product.category === category) &&
        (size === "todos" || product.sizes.includes(size)) &&
        (color === "todas" || product.colors.includes(color)) &&
        (availability === "todas" || product.availability === availability)
      );
    });
    if (sort === "menor-preco") result.sort((a, b) => a.price - b.price);
    if (sort === "maior-preco") result.sort((a, b) => b.price - a.price);
    if (sort === "novidades") result.sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)));
    if (sort === "destaques") result.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    return result;
  }, [products, query, category, size, color, availability, sort]);

  return (
    <>
      <div className="catalog-controls">
        <label className="search-field">
          <Search size={17} />
          <span className="visually-hidden">Buscar produtos</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar uma peça" />
        </label>
        <label className="filter-field">
          <SlidersHorizontal size={16} />
          <span className="visually-hidden">Categoria</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="todas">Todas as categorias</option>
            {categories.map((item) => <option value={item.slug} key={item.slug}>{item.name}</option>)}
          </select>
        </label>
        <label className="filter-field">
          <span className="visually-hidden">Tamanho</span>
          <select value={size} onChange={(event) => setSize(event.target.value)}>
            <option value="todos">Todos os tamanhos</option>
            {Array.from(new Set(products.flatMap((product) => product.sizes))).sort().map((item) => (
              <option value={item} key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="filter-field">
          <span className="visually-hidden">Cor</span>
          <select value={color} onChange={(event) => setColor(event.target.value)}>
            <option value="todas">Todas as cores</option>
            {colors.map((item) => <option value={item} key={item}>{item}</option>)}
          </select>
        </label>
        <label className="filter-field">
          <span className="visually-hidden">Disponibilidade</span>
          <select value={availability} onChange={(event) => setAvailability(event.target.value)}>
            <option value="todas">Disponibilidade</option>
            <option value="sob-consulta">Sob consulta</option>
          </select>
        </label>
        <label className="filter-field sort-field">
          <span className="visually-hidden">Ordenar produtos</span>
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="destaques">Em destaque</option>
            <option value="novidades">Novidades</option>
            <option value="menor-preco">Menor preço</option>
            <option value="maior-preco">Maior preço</option>
          </select>
        </label>
      </div>
      <p className="results-count">{filtered.length} {filtered.length === 1 ? "peça" : "peças"} no catálogo</p>
      {filtered.length > 0 ? (
        <div className="product-grid">
          {filtered.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      ) : (
        <div className="empty-filter">
          <p>Nenhuma peça encontrada com esses filtros.</p>
          <button type="button" className="text-button" onClick={() => {
            setQuery("");
            setCategory("todas");
            setSize("todos");
            setColor("todas");
            setAvailability("todas");
          }}>Limpar filtros</button>
        </div>
      )}
    </>
  );
}
