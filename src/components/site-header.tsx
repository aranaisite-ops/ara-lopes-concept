"use client";

import Link from "next/link";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/components/cart-provider";

const links = [
  { href: "/loja", label: "Loja" },
  { href: "/nossa-historia", label: "A marca" },
  { href: "/upcycling", label: "Upcycling" },
  { href: "/sob-medida", label: "Sob medida" },
  { href: "/personalizacao", label: "Pedrarias" },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { itemCount } = useCart();

  return (
    <>
      <div className="announcement">
        <span>Costura com alma. Peças com propósito.</span>
        <Link href="/contato">Atendimento pelo WhatsApp</Link>
      </div>
      <header className="site-header">
        <button
          type="button"
          className="icon-button mobile-menu-button"
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <Link href="/" className="brand-lockup" aria-label="Ara Lopes Concept, página inicial">
          <span className="brand-monogram">AL</span>
          <span className="brand-name">ARA LOPES <small>CONCEPT</small></span>
        </Link>
        <nav className="desktop-nav" aria-label="Navegação principal">
          {links.map((link) => (
            <Link href={link.href} key={link.href}>{link.label}</Link>
          ))}
        </nav>
        <Link href="/sacola" className="bag-link" aria-label={`Sacola, ${itemCount} itens`}>
          <ShoppingBag size={19} strokeWidth={1.5} />
          <span>Sacola</span>
          <span className="bag-count">{itemCount}</span>
        </Link>
        {menuOpen && (
          <nav className="mobile-nav" aria-label="Navegação mobile">
            {links.map((link) => (
              <Link href={link.href} key={link.href} onClick={() => setMenuOpen(false)}>
                {link.label}
              </Link>
            ))}
            <Link href="/perguntas-frequentes" onClick={() => setMenuOpen(false)}>Perguntas frequentes</Link>
            <Link href="/contato" onClick={() => setMenuOpen(false)}>Contato</Link>
          </nav>
        )}
      </header>
    </>
  );
}
