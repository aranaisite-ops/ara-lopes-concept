import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = { title: "Nossa história" };

export default function StoryPage() {
  return (
    <main className="page-shell">
      <section className="story-hero content-wrap">
        <div className="story-copy">
          <p className="eyebrow">ARA LOPES CONCEPT</p>
          <h1>Costura com alma.<br /><em>Moda com intenção.</em></h1>
          <p>Uma marca que acredita no valor de criar com as mãos, no tempo certo e com espaço para que cada peça conte uma história.</p>
          <Link href="/contato" className="underlined-link">Converse com o ateliê <ArrowRight size={15} /></Link>
        </div>
        <div className="story-image">
          <Image src="https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1400&q=85" alt="Mãos trabalhando em um caderno de ideias" fill sizes="(max-width: 760px) 100vw, 52vw" />
        </div>
      </section>
      <section className="manifesto-band">
        <div className="content-wrap manifesto-inner">
          <p className="eyebrow">NOSSO MANIFESTO</p>
          <h2>Fazer menos.<br />Fazer melhor.<br /><em>Fazer com significado.</em></h2>
        </div>
      </section>
      <section className="story-values content-wrap">
        <article><span>01</span><h2>Autoria</h2><p>Ideias que ganham forma pelas mãos e pelo olhar de quem cria.</p></article>
        <article><span>02</span><h2>Presença</h2><p>Um processo atento, em diálogo com quem vai vestir a peça.</p></article>
        <article><span>03</span><h2>Transformação</h2><p>Um convite para enxergar novas possibilidades nos materiais e nas roupas.</p></article>
      </section>
      <section className="story-cta content-wrap">
        <p className="eyebrow">VAMOS CRIAR UMA HISTÓRIA?</p>
        <h2>A próxima pode ser <em>a sua.</em></h2>
        <Link href="/sob-medida" className="button button-dark">Conheça o sob medida <ArrowRight size={16} /></Link>
      </section>
    </main>
  );
}
