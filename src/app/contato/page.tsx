import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Camera, MessageCircle } from "lucide-react";
import { INSTAGRAM_URL, WHATSAPP_NUMBER } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Contato" };

export default function ContactPage() {
  return (
    <main className="page-shell">
      <section className="contact-page content-wrap">
        <div className="contact-intro">
          <p className="eyebrow">ESTAMOS POR AQUI</p>
          <h1>Uma boa conversa<br /><em>pode começar agora.</em></h1>
          <p>Quer saber mais sobre uma peça, propor uma transformação ou dividir uma ideia? Escolha por onde prefere falar.</p>
        </div>
        <div className="contact-options">
          <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer" className="contact-option">
            <span className="contact-option-icon"><MessageCircle size={20} /></span>
            <span><small>FALE DIRETO COM O ATELIÊ</small><strong>WhatsApp</strong><em>+55 31 99108-0366</em></span>
            <ArrowUpRight size={18} />
          </a>
          <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="contact-option">
            <span className="contact-option-icon"><Camera size={20} /></span>
            <span><small>ACOMPANHE A MARCA</small><strong>Instagram</strong><em>@aralopesconcept</em></span>
            <ArrowUpRight size={18} />
          </a>
          <div className="contact-note">
            <p className="eyebrow">SUA IDEIA, SEU TEMPO</p>
            <p>Para pedidos sob medida ou personalização, conte um pouco sobre o que imagina nos formulários dedicados.</p>
            <div className="contact-form-links">
              <Link href="/sob-medida">Sob medida <ArrowUpRight size={14} /></Link>
              <Link href="/personalizacao">Pedrarias <ArrowUpRight size={14} /></Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
