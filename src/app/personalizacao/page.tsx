import type { Metadata } from "next";
import Image from "next/image";
import { Sparkles } from "lucide-react";
import { PageHeading } from "@/components/page-heading";
import { WhatsAppRequestForm } from "@/components/whatsapp-request-form";

export const metadata: Metadata = { title: "Pedrarias e personalização" };

export default function PersonalizationPage() {
  return (
    <main className="page-shell">
      <section className="jewelry-hero content-wrap">
        <div className="jewelry-copy">
          <p className="eyebrow">DETALHES FEITOS À MÃO</p>
          <h1>Pedrarias que<br /><em>eternizam momentos.</em></h1>
          <p>Um brilho escolhido com intenção pode transformar uma peça em lembrança. Imagine junto com o ateliê como esse detalhe pode contar a sua história.</p>
        </div>
        <div className="jewelry-image">
          <Image src="https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1400&q=85" alt="Detalhes de joias artesanais sob luz suave" fill sizes="(max-width: 760px) 100vw, 48vw" />
          <span className="jewelry-image-caption"><Sparkles size={14} /> CADA DETALHE COMEÇA COM UMA IDEIA</span>
        </div>
      </section>
      <section className="jewelry-options content-wrap">
        <p className="eyebrow">UM DETALHE SÓ SEU</p>
        <PageHeading eyebrow="" title="Possibilidades para conversar." copy="Pedrarias, bordados e outros acabamentos dependem da peça, do material e da proposta. A avaliação é feita caso a caso." />
      </section>
      <section className="request-layout content-wrap request-layout-single">
        <div className="request-aside">
          <p className="eyebrow">PERSONALIZAÇÃO</p>
          <h2>Vamos imaginar os detalhes?</h2>
          <p>Conte qual peça gostaria de personalizar, a ocasião e o estilo que tem em mente. O ateliê conversa com você sobre as possibilidades antes de combinar valores e prazos.</p>
        </div>
        <div className="request-form-card">
          <h2>Conte o que imaginou</h2>
          <p>Campos com * são obrigatórios.</p>
          <WhatsAppRequestForm type="personalizacao" />
        </div>
      </section>
    </main>
  );
}
