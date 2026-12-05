import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import { categories } from "@/data/products";
import { ProductCard } from "@/components/product-card";
import { INSTAGRAM_URL } from "@/lib/whatsapp";
import { getCatalogProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function Home() {
  const products = await getCatalogProducts();
  return (
    <main>
      <section className="hero">
        <Image
          src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=2400&q=90"
          alt="Editorial de moda feminina em tons neutros"
          fill
          priority
          sizes="100vw"
          className="hero-image"
        />
        <div className="hero-shade" />
        <div className="hero-content">
          <span className="hero-kicker">ARA LOPES CONCEPT · MODA AUTORAL</span>
          <h1>Vista o que<br /><em>faz sentido.</em></h1>
          <p>Peças com alma, feitas para acompanhar histórias reais.</p>
          <Link href="/loja" className="button button-light">
            Descubra a coleção <ArrowRight size={16} />
          </Link>
        </div>
        <span className="hero-index">01 — FEITO COM INTENÇÃO</span>
        <Link href="#manifesto" className="hero-scroll" aria-label="Rolar para conhecer a marca">
          <ArrowDownRight size={20} />
        </Link>
      </section>

      <section className="intro-section content-wrap" id="manifesto">
        <p className="eyebrow">ROUPA, MEMÓRIA E INTENÇÃO</p>
        <h2>Mais do que vestir.<br /><em>É sentir de onde veio.</em></h2>
        <p className="intro-copy">
          A Ara Lopes Concept acredita na beleza de criar com calma. Na costura autoral,
          no cuidado de cada detalhe e na possibilidade de transformar o que já existe
          em algo que tenha a sua cara.
        </p>
        <Link href="/nossa-historia" className="underlined-link">Conheça a nossa história <ArrowRight size={15} /></Link>
      </section>

      <section className="collection-section">
        <div className="section-heading content-wrap">
          <div><p className="eyebrow">ESCOLHAS COM PROPÓSITO</p><h2>Um universo para <em>descobrir.</em></h2></div>
          <Link href="/loja" className="underlined-link">Ver todas as peças <ArrowRight size={15} /></Link>
        </div>
        <div className="collection-grid content-wrap">
          {categories.slice(0, 4).map((category, index) => {
            const image = products.find((product) => product.category === category.slug)?.image ?? products[index].image;
            return (
              <Link href={`/loja?categoria=${category.slug}`} className={`collection-tile collection-tile-${index + 1}`} key={category.slug}>
                <Image src={image} alt="" fill sizes="(max-width: 720px) 50vw, 25vw" />
                <span className="collection-overlay" />
                <span className="collection-copy"><small>EXPLORE</small><strong>{category.name}</strong></span>
                <span className="collection-arrow"><ArrowUpRight size={19} /></span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="product-section content-wrap">
        <div className="section-heading">
          <div><p className="eyebrow">UMA PRIMEIRA IMPRESSÃO</p><h2>Peças em <em>destaque.</em></h2></div>
          <Link href="/loja" className="underlined-link">Explorar a loja <ArrowRight size={15} /></Link>
        </div>
        <div className="product-grid">
          {products.filter((product) => product.featured).slice(0, 4).map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
        <p className="demo-disclaimer">Peças demonstrativas são exemplos ilustrativos; os produtos publicados foram revisados pela marca.</p>
      </section>

      <section className="new-arrivals content-wrap">
        <div className="section-heading">
          <div><p className="eyebrow">RECÉM-CHEGADAS AO NOSSO UNIVERSO</p><h2>Novas ideias, <em>novos começos.</em></h2></div>
          <Link href="/loja" className="underlined-link">Ver novidades <ArrowRight size={15} /></Link>
        </div>
        <div className="product-grid">
          {products.filter((product) => product.isNew).slice(0, 3).map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
        <p className="demo-disclaimer">Consulte cada produto para conferir os dados e o estoque informado.</p>
      </section>

      <section className="editorial-split">
        <div className="editorial-image">
          <Image
            src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1500&q=85"
            alt="Modelo em editorial com look contemporâneo"
            fill
            sizes="(max-width: 760px) 100vw, 50vw"
          />
        </div>
        <div className="editorial-copy">
          <p className="eyebrow">O QUE JÁ EXISTE PODE RENASCER</p>
          <h2>Uma nova história<br />para vestir.</h2>
          <p>Upcycling é olhar de novo. É ressignificar materiais, preservar memórias e imaginar futuros possíveis — uma peça por vez.</p>
          <Link href="/upcycling" className="button button-outline">Conheça o upcycling <ArrowRight size={16} /></Link>
        </div>
      </section>

      <section className="personalization-band">
        <div className="personalization-copy">
          <p className="eyebrow">UM BRILHO SÓ SEU</p>
          <h2>Detalhes que<br /><em>eternizam momentos.</em></h2>
          <p>Pedrarias e acabamentos artesanais para imaginar, conversar e criar em conjunto com o ateliê.</p>
          <Link href="/personalizacao" className="underlined-link">Descubra a personalização <ArrowRight size={15} /></Link>
        </div>
        <div className="personalization-mark" aria-hidden="true">AL<span>feito à mão</span></div>
      </section>

      <section className="made-to-measure content-wrap">
        <div className="made-to-measure-copy">
          <p className="eyebrow">CRIADO AO SEU TEMPO</p>
          <h2>Uma ideia sua.<br /><em>Feita para você.</em></h2>
          <p>Do primeiro desenho aos últimos pontos, uma conversa para transformar desejo em peça.</p>
          <Link href="/sob-medida" className="underlined-link">Comece uma conversa <ArrowRight size={15} /></Link>
        </div>
        <div className="made-to-measure-image">
          <Image
            src="https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&w=1400&q=85"
            alt="Detalhe de look feminino sob luz natural"
            fill
            sizes="(max-width: 760px) 100vw, 50vw"
          />
          <span>FEITO À MÃO, FEITO COM CALMA</span>
        </div>
      </section>

      <section className="instagram-section">
        <div className="content-wrap instagram-inner">
          <p className="eyebrow">ACOMPANHE DE PERTO</p>
          <h2>Um pouco do nosso <em>dia a dia.</em></h2>
          <p>Processos, detalhes e novas histórias no ateliê.</p>
          <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="underlined-link">
            @aralopesconcept <ArrowUpRight size={15} />
          </a>
        </div>
      </section>
    </main>
  );
}
