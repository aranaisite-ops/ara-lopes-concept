import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { PageHeading } from "@/components/page-heading";
import { WhatsAppRequestForm } from "@/components/whatsapp-request-form";

export const metadata: Metadata = { title: "Sob medida" };

export default function MadeToMeasurePage() {
  return (
    <main className="page-shell">
      <PageHeading eyebrow="UM PROCESSO EM DIÁLOGO" title="Feito para você." copy="Uma ideia começa com uma conversa. Conte o que imagina e o ateliê retorna para entender os próximos passos." />
      <section className="request-layout content-wrap">
        <div className="request-aside">
          <p className="eyebrow">SOB MEDIDA</p>
          <h2>Seu jeito de imaginar merece espaço.</h2>
          <p>Compartilhe uma referência, uma ocasião ou apenas uma ideia inicial. Cada criação é avaliada individualmente; valores, materiais e prazos são combinados com você antes de seguir.</p>
          <div className="request-aside-note"><span>O primeiro ponto?</span><strong>Uma conversa sem compromisso.</strong></div>
          <a href="#formulario" className="underlined-link">Começar meu pedido <ArrowRight size={15} /></a>
        </div>
        <div className="request-form-card" id="formulario">
          <h2>Conte sua ideia</h2>
          <p>Campos com * são obrigatórios.</p>
          <WhatsAppRequestForm type="sob-medida" />
        </div>
      </section>
    </main>
  );
}
