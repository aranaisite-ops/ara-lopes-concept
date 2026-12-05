import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = { title: "Upcycling" };

export default function UpcyclingPage() {
  return (
    <main className="page-shell">
      <section className="atelier-hero">
        <div className="atelier-hero-image">
          <Image src="https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=2200&q=90" alt="Composição de roupas em tons naturais" fill priority sizes="100vw" />
          <span className="atelier-hero-shade" />
          <div className="atelier-hero-content">
            <p className="eyebrow">UPCYCLING · TRANSFORMAR COM INTENÇÃO</p>
            <h1>O que já existe<br /><em>pode renascer.</em></h1>
          </div>
        </div>
      </section>
      <section className="split-story content-wrap">
        <div>
          <p className="eyebrow">UM NOVO OLHAR</p>
          <h2>Transformar também é <em>cuidar.</em></h2>
        </div>
        <div className="split-story-copy">
          <p>Upcycling é um processo criativo que dá novos caminhos a roupas e materiais existentes. Em vez de começar do zero, começa com uma conversa: o que essa peça pode se tornar?</p>
          <p>Cada transformação depende das condições do material, da ideia e das possibilidades técnicas. Por isso, o primeiro passo é conhecer a peça e imaginar junto.</p>
          <Link href="/contato" className="underlined-link">Converse sobre uma peça <ArrowRight size={15} /></Link>
        </div>
      </section>
      <section className="process-section">
        <div className="content-wrap">
          <p className="eyebrow">COMO COMEÇA</p>
          <h2>Uma peça. Uma ideia.<br /><em>Novas possibilidades.</em></h2>
          <div className="process-grid">
            <article><span>01</span><h3>Conte a história</h3><p>Fale sobre a peça, o que significa para você e o que gostaria de transformar.</p></article>
            <article><span>02</span><h3>Olhar de perto</h3><p>O ateliê avalia o material, as condições e as possibilidades de criação.</p></article>
            <article><span>03</span><h3>Criar em diálogo</h3><p>Ideia, valor, prazo e próximos passos são combinados antes de qualquer trabalho.</p></article>
          </div>
          <Link href="/contato" className="button button-dark">Fale sobre sua peça <ArrowRight size={16} /></Link>
        </div>
      </section>
    </main>
  );
}
